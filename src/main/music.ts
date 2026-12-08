import type { MusicState } from '../shared/ipc';

export type MusicPayload = {
  app: string;
  title: string;
  artist: string;
  art: string | null;
  playing: boolean;
  positionMs: number;
  durationMs: number;
  sessionCount?: number;
};

const KNOWN_APPS: Record<string, string> = {
  spotify: 'Spotify',
  chrome: 'Chrome',
  msedge: 'Edge',
  firefox: 'Firefox',
  brave: 'Brave',
  opera: 'Opera',
  vlc: 'VLC',
  zunemusic: 'Media Player',
  itunes: 'iTunes',
  applemusic: 'Apple Music',
  music: 'Music'
};

export function formatAppName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const withoutBang = trimmed.split('!')[0] ?? trimmed;
  const withoutPkg = withoutBang.split('_')[0] ?? withoutBang;
  const base = (withoutPkg.split(/[\\/]/).pop() ?? withoutPkg).replace(/\.exe$/i, '');
  const seg = base.includes('.') ? base.split('.').pop() ?? base : base;
  const lower = seg.toLowerCase();
  if (KNOWN_APPS[lower]) return KNOWN_APPS[lower];
  return seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : '';
}

export class MusicService {
  private view: MusicState | null = null;

  constructor(private readonly send: (view: MusicState | null) => void) {}

  get current(): MusicState | null {
    return this.view;
  }

  sendCurrent(): void {
    this.send(this.view);
  }

  apply(payload: MusicPayload | null): void {
    if (!payload || (!payload.title && !payload.artist)) {
      this.view = null;
      this.send(null);
      return;
    }
    const app = formatAppName(payload.app);
    this.view = {
      title: payload.title,
      artist: payload.artist,
      ...(app ? { app } : {}),
      playing: payload.playing,
      art: payload.art ? `data:image/png;base64,${payload.art}` : null,
      positionMs: payload.positionMs,
      durationMs: payload.durationMs,
      ...(typeof payload.sessionCount === 'number' ? { sessionCount: payload.sessionCount } : {})
    };
    this.send(this.view);
  }
}
