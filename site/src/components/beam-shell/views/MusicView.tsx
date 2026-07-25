'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Music2, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
import { formatTrackDuration } from '@core/index.ts';
import { SourceAppMark, SpotifyMark } from '../../icons';
import { SEED_MUSIC_TRACKS, SEED_SPOTIFY_PLAYLISTS, type MusicTrack } from '../seed-data';
import type { ViewKeyboardAdapter } from '../types';

/** Universal Now Playing (SMTC) + Spotify Connect queue view. */
export function MusicView({
  tracks,
  filterQuery,
  selectedRowIndex,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onStopMedia,
  onSeek,
  onClearSearch,
  onRegisterKeyboard,
}: {
  tracks: MusicTrack[];
  filterQuery: string;
  selectedRowIndex: number;
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onSeek: (sec: number) => void;
  onClearSearch: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [wakingSpotify, setWakingSpotify] = useState(false);
  const wakeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wakeTimeoutRef.current !== null) {
        window.clearTimeout(wakeTimeoutRef.current);
      }
    };
  }, []);

  const handleTrackPick = useCallback(
    (trackId: string) => {
      if (hasActiveMedia) {
        onSelectTrack(trackId);
        return;
      }
      if (wakeTimeoutRef.current !== null) {
        window.clearTimeout(wakeTimeoutRef.current);
      }
      setWakingSpotify(true);
      wakeTimeoutRef.current = window.setTimeout(() => {
        wakeTimeoutRef.current = null;
        setWakingSpotify(false);
        onSelectTrack(trackId);
      }, 400);
    },
    [hasActiveMedia, onSelectTrack]
  );

  const q = filterQuery.trim().toLowerCase();
  const current = tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];

  const matchingTracks = useMemo(() => {
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.sourceApp.toLowerCase().includes(q)
    );
  }, [tracks, q]);

  const matchingPlaylists = useMemo(() => {
    if (!q) return SEED_SPOTIFY_PLAYLISTS;
    return SEED_SPOTIFY_PLAYLISTS.filter((p) => p.name.toLowerCase().includes(q));
  }, [q]);

  const totalRows = matchingTracks.length + matchingPlaylists.length;

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: totalRows,
      onExecute: (idx) => {
        if (idx < matchingTracks.length) {
          const track = matchingTracks[idx];
          if (track) handleTrackPick(track.id);
        } else {
          const pl = matchingPlaylists[idx - matchingTracks.length];
          if (pl) handleTrackPick(pl.leadTrackId);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [totalRows, matchingTracks, matchingPlaylists, handleTrackPick, onRegisterKeyboard]);

  const progressPct = Math.min(100, Math.round((seekSec / current.durationSec) * 100));

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      {hasActiveMedia ? (
        <div className="recessed-tray shrink-0 rounded-lg p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface">
                <SourceAppMark app={current.sourceApp} size={22} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink">
                  {current.title}
                </div>
                <div className="truncate text-[11px] text-muted">
                  {current.artist} · {current.sourceApp}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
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
                onClick={onNextTrack}
                aria-label="Next track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onStopMedia}
                aria-label="Stop session"
                title="Stop session"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <Square className="h-3 w-3" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <span className="w-8 text-[11px] tabular-nums text-muted">
              {formatTrackDuration(seekSec)}
            </span>
            <input
              type="range"
              min={0}
              max={current.durationSec}
              value={seekSec}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek track position"
              className="beam-range flex-1 cursor-pointer bg-hairline"
              style={{
                background: `linear-gradient(to right, #10A760 ${progressPct}%, #E2E2DA ${progressPct}%)`,
              }}
            />
            <span className="w-8 text-right text-[11px] tabular-nums text-muted">
              {formatTrackDuration(current.durationSec)}
            </span>
          </div>
        </div>
      ) : (
        <div className="recessed-tray flex shrink-0 items-center justify-between rounded-lg px-3 py-2.5 text-[12px] text-muted">
          <span className="inline-flex items-center gap-2">
            <Music2 className="h-4 w-4 text-emerald" strokeWidth={1.75} />
            {wakingSpotify ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
                Waking Spotify...
              </span>
            ) : (
              'Nothing playing — pick a track below'
            )}
          </span>
          <SpotifyMark size={20} />
        </div>
      )}

      <div className="flex shrink-0 items-center justify-between px-0.5">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink">
          <SpotifyMark size={20} />
          <span>Spotify &amp; Queue</span>
        </span>
        <span className="text-[11px] tabular-nums text-muted">
          {totalRows} items
        </span>
      </div>

      <div className="beam-scroll recessed-tray min-h-0 flex-1 space-y-1.5 overflow-y-auto rounded-lg p-2">
        {totalRows === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-hairline bg-surface p-3 text-center">
            <span className="text-[12px] text-muted">No matching tracks or playlists</span>
            <button
              type="button"
              onClick={onClearSearch}
              className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              Clear search
            </button>
          </div>
        ) : (
          <>
            {matchingTracks.map((track, idx) => {
              const active = hasActiveMedia && track.id === current.id;
              const isSelected = idx === selectedRowIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleTrackPick(track.id)}
                  className={`group flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-1.5 text-left transition-colors ${
                    isSelected
                      ? 'border-ink'
                      : active
                        ? 'border-emerald/55'
                        : 'border-hairline hover:border-bevel'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SourceAppMark app={track.sourceApp} size={16} />
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-medium text-ink">
                        {track.title}
                      </div>
                      <div className="truncate text-[11px] text-muted">{track.artist}</div>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
                      active ? 'text-emerald' : 'text-muted group-hover:text-ink'
                    }`}
                  >
                    <Play className="h-3 w-3 text-emerald" strokeWidth={1.75} />
                    {active && isPlaying ? 'Playing' : 'Play'}
                  </span>
                </button>
              );
            })}

            {matchingPlaylists.map((pl, plIdx) => {
              const rowIdx = matchingTracks.length + plIdx;
              const isSelected = rowIdx === selectedRowIndex;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => handleTrackPick(pl.leadTrackId)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-1.5 text-left transition-colors ${
                    isSelected ? 'border-ink' : 'border-hairline hover:border-bevel'
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <SpotifyMark size={16} />
                    <span className="truncate text-[12px] font-medium text-ink">{pl.name}</span>
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted">
                    {pl.trackCount} tracks
                  </span>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
