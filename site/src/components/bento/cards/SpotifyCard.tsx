'use client';

import React, { useEffect, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { formatTrackDuration } from '@core/index.ts';
import { SEED_MUSIC_TRACKS } from '../../beam-shell/seed-data';
import { SourceAppMark } from '../../icons';

/** Interactive Spotify & Now Playing card in the Bento grid. */
export function SpotifyCard() {
  const tracks = SEED_MUSIC_TRACKS.slice(0, 3);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waking, setWaking] = useState(false);
  const [seekSec, setSeekSec] = useState(134);

  const currentTrack = tracks[trackIndex] ?? tracks[0];

  useEffect(() => {
    if (!isPlaying || waking) return;
    const id = window.setInterval(() => {
      setSeekSec((prev) => (prev + 1 >= currentTrack.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, waking, currentTrack.durationSec]);

  useEffect(() => {
    if (!waking) return;
    const t = window.setTimeout(() => {
      setWaking(false);
      setIsPlaying(true);
    }, 750);
    return () => window.clearTimeout(t);
  }, [waking]);

  const progressPct = Math.min(100, Math.round((seekSec / currentTrack.durationSec) * 100));

  const triggerWakePlay = (nextIdx: number) => {
    setTrackIndex(nextIdx);
    setSeekSec(0);
    setIsPlaying(false);
    setWaking(true);
  };

  return (
    <div className="recessed-tray space-y-2.5 rounded-lg p-3 text-ink">
      <div className="rounded-lg border border-hairline bg-surface p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hairline bg-paper/60">
              <SourceAppMark app={currentTrack.sourceApp} size={24} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-semibold text-ink">
                {currentTrack.title}
              </div>
              <div className="truncate text-[11px] text-muted">
                {waking ? 'Waking Spotify...' : `${currentTrack.artist} · ${currentTrack.sourceApp}`}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => {
                setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length);
                setSeekSec(0);
              }}
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={() => {
                setWaking(false);
                setIsPlaying((p) => !p);
              }}
              className="btn-accent inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald text-white"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => {
                setTrackIndex((i) => (i + 1) % tracks.length);
                setSeekSec(0);
              }}
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <span className="text-[11px] tabular-nums text-muted">
            {formatTrackDuration(seekSec)}
          </span>
          <input
            type="range"
            min={0}
            max={currentTrack.durationSec}
            value={seekSec}
            onChange={(e) => setSeekSec(Number(e.target.value))}
            aria-label="Scrub track progress"
            className="beam-range flex-1 cursor-pointer bg-hairline"
            style={{
              background: `linear-gradient(to right, #10A760 ${progressPct}%, #E2E2DA ${progressPct}%)`,
            }}
          />
          <span className="text-[11px] tabular-nums text-muted">
            {formatTrackDuration(currentTrack.durationSec)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {tracks.map((trk, idx) => {
          const active = idx === trackIndex;
          return (
            <button
              key={trk.id}
              type="button"
              onClick={() => triggerWakePlay(idx)}
              className={`btn-chip inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold ${
                active
                  ? 'border-emerald/45 bg-emerald/8 text-emerald'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Play className="h-2.5 w-2.5 text-emerald" strokeWidth={1.75} />
              <span>{trk.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
