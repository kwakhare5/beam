import type {
  MediaSessionInfo,
  MediaStateSnapshot,
  MediaTrack,
} from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';
import { SpotifyClient } from './spotify-client.ts';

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
  private readonly spotify: SpotifyClient;

  private smtcTrack: MediaTrack | null = null;
  private smtcPlaying = false;
  private smtcSeekSec = 0;
  private smtcSessions: MediaSessionInfo[] = [];
  private activeSessionId: string | undefined;

  constructor(
    db: BeamDatabase,
    private readonly bridge: MusicBridgePort,
    openExternal: (url: string) => Promise<void>,
    getClientId: () => string,
    private readonly onChanged: (state: MediaStateSnapshot) => void = () => {},
  ) {
    this.spotify = new SpotifyClient(db, openExternal, getClientId, () => {
      this.onChanged(this.getState());
    });
  }

  getState(): MediaStateSnapshot {
    const tracks = this.smtcTrack ? [this.smtcTrack] : [];
    return {
      hasActiveMedia: Boolean(this.smtcTrack),
      isPlaying: this.smtcPlaying,
      seekSec: this.smtcSeekSec,
      currentTrack: this.smtcTrack,
      tracks,
      playlists: this.spotify.getPlaylists(),
      sessions: this.smtcSessions,
      activeSessionId: this.activeSessionId,
      spotifyConnected: this.spotify.isConnected(),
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
    if (this.spotify.isConnected() && this.spotify.getPlaylists().length === 0) {
      void this.spotify.loadPlaylists().catch((err) => {
        console.warn('[music] loadPlaylists failed:', err);
      });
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

  async seek(sec: number): Promise<void> {
    await this.bridge.musicSeek(Math.max(0, Math.round(sec)) * 1000);
  }

  async switchSession(): Promise<void> {
    await this.bridge.musicCommand('music.cycle');
  }

  async selectTrack(trackOrUri: string): Promise<void> {
    if (trackOrUri.startsWith('spotify:')) {
      await this.spotify.playUri(trackOrUri);
    }
  }

  async connectSpotify(): Promise<{ ok: boolean; error?: string }> {
    return this.spotify.connect();
  }

  disconnectSpotify(): void {
    this.spotify.disconnect();
  }
}
