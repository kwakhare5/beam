import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBeamDatabase } from '../db/client.ts';
import { MusicService } from '../services/music-service.ts';

const tempDirs: string[] = [];

function makeTempDb(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-music-'));
  tempDirs.push(dir);
  return join(dir, 'beam.db');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('MusicService', () => {
  it('starts empty and mirrors SMTC music.changed events cleanly', async () => {
    const db = openBeamDatabase(makeTempDb());
    const bridge = {
      musicCommand: vi.fn().mockResolvedValue({ ok: true }),
      musicSeek: vi.fn().mockResolvedValue({ ok: true }),
    };
    const svc = new MusicService(db, bridge, async () => {}, () => '');

    expect(svc.getState().hasActiveMedia).toBe(false);
    expect(svc.getState().currentTrack).toBeNull();

    svc.handleBridgeMusicEvent({
      app: 'Spotify.exe',
      title: 'Midnight City',
      artist: 'M83',
      playing: true,
      positionMs: 42_000,
      durationMs: 243_000,
      sessions: [{ id: '0:Spotify.exe', appId: 'Spotify.exe', isCurrent: true }],
    });

    const live = svc.getState();
    expect(live.hasActiveMedia).toBe(true);
    expect(live.isPlaying).toBe(true);
    expect(live.seekSec).toBe(42);
    expect(live.currentTrack?.title).toBe('Midnight City');
    expect(live.currentTrack?.sourceApp).toBe('Spotify');
    expect(live.sessions).toHaveLength(1);

    await svc.togglePlay();
    await svc.seek(90);
    expect(bridge.musicCommand).toHaveBeenCalledWith('music.toggle');
    expect(bridge.musicSeek).toHaveBeenCalledWith(90_000);

    svc.handleBridgeMusicEvent(null);
    expect(svc.getState().hasActiveMedia).toBe(false);
    db.close();
  });
});
