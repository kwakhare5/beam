import type {
  MediaSessionInfo,
  MediaStateSnapshot,
  MediaTrack,
  SpotifyPlaylistSummary,
} from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';
import { decryptSecret, encryptSecret } from '../security/secrets.ts';
import {
  exchangeTokenForm,
  runLoopbackPkceFlow,
  toOAuthErrorMessage,
  type StoredOAuthTokens,
} from './oauth-pkce.ts';

export interface MusicBridgePort {
  musicCommand(
    cmd: 'music.toggle' | 'music.pause' | 'music.next' | 'music.prev' | 'music.cycle' | 'music.snapshot',
  ): Promise<{ ok: boolean; error?: string }>;
  musicSeek(positionMs: number): Promise<{ ok: boolean; error?: string }>;
}

interface SmtcPayload {
  app?: string;
  title?: string;
  artist?: string;
  album?: string;
  art?: string | null;
  playing?: boolean;
  positionMs?: number;
  durationMs?: number;
  sessions?: Array<{ id?: string; appId?: string; isCurrent?: boolean }>;
}

function friendlyAppName(appId: string): string {
  const lower = appId.toLowerCase();
  if (!appId) return 'Windows';
  if (lower.includes('spotify')) return 'Spotify';
  if (lower.includes('chrome')) return 'Chrome';
  if (lower.includes('msedge')) return 'Edge';
  if (lower.includes('firefox')) return 'Firefox';
  if (lower.includes('applemusic') || lower.includes('apple.music')) return 'Apple Music';
  const cleaned = appId.split('!')[0].split('.').pop() || appId;
  return cleaned.replace(/\.exe$/i, '');
}

/**
 * Combines live Windows SMTC playback (`BeamBridge`) with optional Spotify PKCE OAuth
 * library/search/playback. Shows an honest empty state when no media is active.
 */
export class MusicService {
  private readonly getTokenStmt;
  private readonly upsertTokenStmt;
  private readonly deleteTokenStmt;

  private smtcTrack: MediaTrack | null = null;
  private smtcPlaying = false;
  private smtcSeekSec = 0;
  private smtcSessions: MediaSessionInfo[] = [];
  private activeSessionId: string | undefined;

  private spotifyTracks: MediaTrack[] = [];
  private spotifyPlaylists: SpotifyPlaylistSummary[] = [];

  constructor(
    private readonly db: BeamDatabase,
    private readonly bridge: MusicBridgePort,
    private readonly openExternal: (url: string) => Promise<void>,
    private readonly getClientId: () => string,
    private readonly onChanged: (state: MediaStateSnapshot) => void = () => {},
  ) {
    this.getTokenStmt = this.db.prepare(
      "SELECT encrypted_tokens_b64 FROM oauth_tokens WHERE provider = 'spotify'",
    );
    this.upsertTokenStmt = this.db.prepare(
      "INSERT INTO oauth_tokens (provider, encrypted_tokens_b64, updated_at) VALUES ('spotify', ?, ?) ON CONFLICT(provider) DO UPDATE SET encrypted_tokens_b64 = excluded.encrypted_tokens_b64, updated_at = excluded.updated_at",
    );
    this.deleteTokenStmt = this.db.prepare("DELETE FROM oauth_tokens WHERE provider = 'spotify'");
  }

  getState(): MediaStateSnapshot {
    const tracks = [...this.spotifyTracks];
    if (this.smtcTrack && !tracks.some((t) => t.id === this.smtcTrack!.id)) {
      tracks.unshift(this.smtcTrack);
    }
    return {
      hasActiveMedia: Boolean(this.smtcTrack),
      isPlaying: this.smtcPlaying,
      seekSec: this.smtcSeekSec,
      currentTrack: this.smtcTrack,
      tracks,
      playlists: this.spotifyPlaylists,
      sessions: this.smtcSessions,
      activeSessionId: this.activeSessionId,
      spotifyConnected: this.isSpotifyConnected(),
    };
  }

  handleBridgeMusicEvent(rawPayload: Record<string, unknown> | null | undefined): void {
    if (!rawPayload) {
      this.smtcTrack = null;
      this.smtcPlaying = false;
      this.smtcSeekSec = 0;
      this.smtcSessions = [];
      this.activeSessionId = undefined;
      this.onChanged(this.getState());
      return;
    }

    const p = rawPayload as unknown as SmtcPayload;
    const appId = typeof p.app === 'string' ? p.app : '';
    const appName = friendlyAppName(appId);
    const title = typeof p.title === 'string' ? p.title.trim() : '';
    const artist = typeof p.artist === 'string' ? p.artist.trim() : '';
    const durationSec = Math.max(0, Math.round((p.durationMs ?? 0) / 1000));
    const seekSec = Math.max(0, Math.round((p.positionMs ?? 0) / 1000));
    const artworkDataUrl =
      typeof p.art === 'string' && p.art.length > 0
        ? `data:image/png;base64,${p.art}`
        : undefined;

    this.smtcTrack = title
      ? {
          id: `smtc:${appName}:${title}`,
          title,
          artist: artist || appName,
          album: typeof p.album === 'string' ? p.album : undefined,
          durationSec,
          sourceApp: appName,
          artworkDataUrl,
        }
      : null;
    this.smtcPlaying = Boolean(p.playing);
    this.smtcSeekSec = seekSec;
    this.activeSessionId = undefined;
    this.smtcSessions = Array.isArray(p.sessions)
      ? p.sessions.map((s, idx) => {
          const sAppId = typeof s.appId === 'string' ? s.appId : '';
          const session: MediaSessionInfo = {
            id: typeof s.id === 'string' ? s.id : `${idx}:${sAppId}`,
            appId: sAppId,
            appName: friendlyAppName(sAppId),
            isCurrent: Boolean(s.isCurrent),
          };
          if (session.isCurrent) this.activeSessionId = session.id;
          return session;
        })
      : [];

    this.onChanged(this.getState());
  }

  async refreshFromBridge(): Promise<void> {
    await this.bridge.musicCommand('music.snapshot');
    if (this.isSpotifyConnected() && this.spotifyPlaylists.length === 0) {
      void this.loadSpotifyPlaylists().catch(() => {});
    }
  }

  async togglePlay(): Promise<void> {
    await this.bridge.musicCommand('music.toggle');
  }

  async nextTrack(): Promise<void> {
    await this.bridge.musicCommand('music.next');
  }

  async prevTrack(): Promise<void> {
    await this.bridge.musicCommand('music.prev');
  }

  async stopMedia(): Promise<void> {
    await this.bridge.musicCommand('music.pause');
  }

  async seek(sec: number): Promise<void> {
    await this.bridge.musicSeek(Math.max(0, Math.round(sec)) * 1000);
  }

  async switchSession(): Promise<void> {
    await this.bridge.musicCommand('music.cycle');
  }

  async selectTrack(trackOrUri: string): Promise<void> {
    if (trackOrUri.startsWith('spotify:')) {
      await this.playSpotifyUri(trackOrUri);
      return;
    }
    const match = this.spotifyTracks.find((t) => t.id === trackOrUri);
    if (match?.uri) {
      await this.playSpotifyUri(match.uri);
    }
  }

  async connectSpotify(): Promise<{ ok: boolean; error?: string }> {
    const clientId = this.getClientId().trim();
    if (!clientId) {
      return {
        ok: false,
        error: 'Add your Spotify Client ID in Settings first',
      };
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
      await this.loadSpotifyPlaylists();
      this.onChanged(this.getState());
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: toOAuthErrorMessage(error, 'Could not connect Spotify'),
      };
    }
  }

  disconnectSpotify(): void {
    this.deleteTokenStmt.run();
    this.spotifyTracks = [];
    this.spotifyPlaylists = [];
    this.onChanged(this.getState());
  }

  async searchSpotify(query: string): Promise<void> {
    const q = query.trim();
    if (!this.isSpotifyConnected()) return;
    if (!q) {
      this.spotifyTracks = [];
      await this.loadSpotifyPlaylists();
      this.onChanged(this.getState());
      return;
    }

    try {
      const token = await this.getValidAccessToken();
      if (!token) return;
      const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track,playlist&limit=8`;
      const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) return;
      const data = (await resp.json()) as {
        tracks?: {
          items?: Array<{
            id: string;
            name: string;
            uri: string;
            duration_ms: number;
            artists?: Array<{ name: string }>;
            album?: { name: string };
          }>;
        };
        playlists?: {
          items?: Array<{
            id: string;
            name: string;
            uri: string;
            tracks?: { total?: number };
          }>;
        };
      };

      this.spotifyTracks = (data.tracks?.items ?? []).map((t) => ({
        id: t.uri,
        uri: t.uri,
        title: t.name,
        artist: (t.artists ?? []).map((a) => a.name).join(', ') || 'Spotify',
        album: t.album?.name,
        durationSec: Math.round((t.duration_ms ?? 0) / 1000),
        sourceApp: 'Spotify',
      }));
      this.spotifyPlaylists = (data.playlists?.items ?? [])
        .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id))
        .map((p) => ({
          id: p.id,
          name: p.name,
          uri: p.uri,
          trackCount: p.tracks?.total ?? 0,
          leadTrackId: p.uri,
        }));
      this.onChanged(this.getState());
    } catch {
      // Offline or transient network error
    }
  }

  private async loadSpotifyPlaylists(): Promise<void> {
    const token = await this.getValidAccessToken();
    if (!token) return;
    const resp = await fetch('https://api.spotify.com/v1/me/playlists?limit=10', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return;
    const data = (await resp.json()) as {
      items?: Array<{ id: string; name: string; uri: string; tracks?: { total?: number } }>;
    };
    this.spotifyPlaylists = (data.items ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      uri: p.uri,
      trackCount: p.tracks?.total ?? 0,
      leadTrackId: p.uri,
    }));
    this.onChanged(this.getState());
  }

  private async playSpotifyUri(uri: string): Promise<void> {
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
      // Fallback to local Spotify protocol URI when no active Connect device exists or Premium check restricts remote API.
      await this.openExternal(uri);
    }
  }

  private isSpotifyConnected(): boolean {
    return Boolean(this.getTokenStmt.get());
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
    const blob = encryptSecret(JSON.stringify(tokens));
    this.upsertTokenStmt.run(blob, Date.now());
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
