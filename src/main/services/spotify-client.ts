import type { SpotifyPlaylistSummary } from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';
import { decryptSecret, encryptSecret } from '../security/secrets.ts';
import {
  exchangeTokenForm,
  runLoopbackPkceFlow,
  toOAuthErrorMessage,
  type StoredOAuthTokens,
} from './oauth-pkce.ts';

export class SpotifyClient {
  private readonly getTokenStmt;
  private readonly upsertTokenStmt;
  private readonly deleteTokenStmt;
  private playlists: SpotifyPlaylistSummary[] = [];

  constructor(
    db: BeamDatabase,
    private readonly openExternal: (url: string) => Promise<void>,
    private readonly getClientId: () => string,
    private readonly onChanged: () => void,
  ) {
    this.getTokenStmt = db.prepare(
      "SELECT encrypted_tokens_b64 FROM oauth_tokens WHERE provider = 'spotify'",
    );
    this.upsertTokenStmt = db.prepare(
      "INSERT INTO oauth_tokens (provider, encrypted_tokens_b64, updated_at) VALUES ('spotify', ?, ?) ON CONFLICT(provider) DO UPDATE SET encrypted_tokens_b64 = excluded.encrypted_tokens_b64, updated_at = excluded.updated_at",
    );
    this.deleteTokenStmt = db.prepare("DELETE FROM oauth_tokens WHERE provider = 'spotify'");
  }

  getPlaylists(): SpotifyPlaylistSummary[] {
    return this.playlists;
  }

  isConnected(): boolean {
    return Boolean(this.getTokenStmt.get());
  }

  async connect(): Promise<{ ok: boolean; error?: string }> {
    const clientId = this.getClientId().trim();
    if (!clientId) {
      return { ok: false, error: 'Add your Spotify Client ID in Settings first' };
    }

    try {
      const { code, verifier, redirectUri } = await runLoopbackPkceFlow({
        authEndpoint: 'https://accounts.spotify.com/authorize',
        clientId,
        scopes: [
          'user-read-playback-state',
          'user-modify-playback-state',
          'playlist-read-private',
          'playlist-read-collaborative',
        ],
        preferredPorts: [43821],
        openExternal: this.openExternal,
      });

      const tokens = await exchangeTokenForm('https://accounts.spotify.com/api/token', {
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        code_verifier: verifier,
      });

      this.saveTokens(tokens);
      await this.loadPlaylists();
      this.onChanged();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: toOAuthErrorMessage(error, 'Could not connect Spotify') };
    }
  }

  disconnect(): void {
    this.deleteTokenStmt.run();
    this.playlists = [];
    this.onChanged();
  }

  async loadPlaylists(): Promise<void> {
    const token = await this.getValidAccessToken();
    if (!token) return;
    const resp = await fetch('https://api.spotify.com/v1/me/playlists?limit=10', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return;
    const data = (await resp.json()) as {
      items?: Array<{ id: string; name: string; uri: string; tracks?: { total?: number } }>;
    };
    this.playlists = (data.items ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      uri: p.uri,
      trackCount: p.tracks?.total ?? 0,
      leadTrackId: p.uri,
    }));
    this.onChanged();
  }

  async playUri(uri: string): Promise<void> {
    const token = await this.getValidAccessToken();
    if (!token) {
      await this.openExternal(uri);
      return;
    }

    const body = uri.startsWith('spotify:track:') ? { uris: [uri] } : { context_uri: uri };
    const resp = await fetch('https://api.spotify.com/v1/me/player/play', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (resp.status === 404 || resp.status === 403) {
      await this.openExternal(uri);
    }
  }

  private loadTokens(): StoredOAuthTokens | null {
    const row = this.getTokenStmt.get() as { encrypted_tokens_b64: string } | undefined;
    if (!row) return null;
    try {
      return JSON.parse(decryptSecret(row.encrypted_tokens_b64)) as StoredOAuthTokens;
    } catch {
      return null;
    }
  }

  private saveTokens(tokens: StoredOAuthTokens): void {
    this.upsertTokenStmt.run(encryptSecret(JSON.stringify(tokens)), Date.now());
  }

  private async getValidAccessToken(): Promise<string | null> {
    const tokens = this.loadTokens();
    if (!tokens) return null;
    if (Date.now() < tokens.expiresAtMs) return tokens.accessToken;
    if (!tokens.refreshToken) return null;

    const clientId = this.getClientId().trim();
    if (!clientId) return null;

    try {
      const refreshed = await exchangeTokenForm('https://accounts.spotify.com/api/token', {
        grant_type: 'refresh_token',
        refresh_token: tokens.refreshToken,
        client_id: clientId,
      });
      const merged: StoredOAuthTokens = {
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken ?? tokens.refreshToken,
        expiresAtMs: refreshed.expiresAtMs,
      };
      this.saveTokens(merged);
      return merged.accessToken;
    } catch {
      return null;
    }
  }
}
