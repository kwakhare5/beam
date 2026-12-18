'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Music2, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
import { formatTrackDuration } from '@core/index.ts';
import { SourceAppMark, SpotifyMark } from '../../icons';
import { Button, EmptyState, RowItem, SearchInput, SurfaceTray } from '../../ui';
import { SEED_MUSIC_TRACKS, SEED_SPOTIFY_PLAYLISTS, type MusicTrack } from '../seed-data';
import type { ViewKeyboardAdapter } from '../types';

/** Monochrome Hardware Paper SMTC Now Playing deck + Queue inside the Beam panel. */
export function MusicView({
  tracks,
  selectedRowIndex,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  spotifyConnected,
  onConnectSpotify,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onStopMedia,
  onSeek,
  onRegisterKeyboard,
}: {
  tracks: MusicTrack[];
  selectedRowIndex: number;
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  spotifyConnected: boolean;
  onConnectSpotify: () => void;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onSeek: (sec: number) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const current = tracks[currentTrackIndex % Math.max(1, tracks.length)] ?? SEED_MUSIC_TRACKS[0];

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
    if (!spotifyConnected) return [];
    if (!q) return SEED_SPOTIFY_PLAYLISTS;
    return SEED_SPOTIFY_PLAYLISTS.filter((p) => p.name.toLowerCase().includes(q));
  }, [spotifyConnected, q]);

  const totalRows = matchingTracks.length + matchingPlaylists.length;

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: totalRows,
      onExecute: (idx) => {
        if (idx < matchingTracks.length) {
          const track = matchingTracks[idx];
          if (track) onSelectTrack(track.id);
        } else {
          const pl = matchingPlaylists[idx - matchingTracks.length];
          if (pl) onSelectTrack(pl.leadTrackId);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [totalRows, matchingTracks, matchingPlaylists, onSelectTrack, onRegisterKeyboard]);

  const progressPct =
    current.durationSec > 0
      ? Math.min(100, Math.round((seekSec / current.durationSec) * 100))
      : 0;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <SurfaceTray className="shrink-0 space-y-2">
        {hasActiveMedia ? (
          <>
            <RowItem
              leading={
                <div className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-paper">
                  <SourceAppMark app={current.sourceApp} size={18} />
                </div>
              }
              primary={
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      isPlaying ? 'bg-emerald' : 'bg-muted/40'
                    }`}
                  />
                  <span className="truncate font-semibold">{current.title}</span>
                </span>
              }
              secondary={`${current.artist} · ${current.sourceApp} · SMTC`}
              actions={
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onPrevTrack}
                    aria-label="Previous track"
                  >
                    <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Button>
                  <Button
                    variant="primary"
                    size="icon"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ) : (
                      <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onNextTrack}
                    aria-label="Next track"
                  >
                    <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onStopMedia}
                    aria-label="Stop session"
                    title="Stop session"
                  >
                    <Square className="h-3 w-3" strokeWidth={1.75} />
                  </Button>
                </>
              }
            />

            <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1.5">
              <span className="w-8 text-[11px] font-medium tabular-nums text-muted">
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
                  background: `linear-gradient(to right, #1C1D22 ${progressPct}%, #E2E2DA ${progressPct}%)`,
                }}
              />
              <span className="w-8 text-right text-[11px] font-medium tabular-nums text-muted">
                {formatTrackDuration(current.durationSec)}
              </span>
            </div>
          </>
        ) : (
          <RowItem
            leading={
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-paper text-muted">
                <Music2 className="h-4 w-4" strokeWidth={1.75} />
              </div>
            }
            primary="Nothing playing"
            secondary="Windows SMTC · Pick a track below to play"
            actions={
              <Button
                variant="primary"
                size="icon"
                onClick={onTogglePlay}
                aria-label="Resume playback"
              >
                <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
            }
          />
        )}
      </SurfaceTray>

      {!spotifyConnected && (
        <RowItem
          className="shrink-0"
          leading={<SpotifyMark size={16} />}
          primary="Connect Spotify for playlists & full catalog search"
          actions={
            <Button variant="secondary" size="sm" onClick={onConnectSpotify}>
              Connect Spotify
            </Button>
          }
        />
      )}

      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        <span className="text-[12px] font-semibold text-ink">Queue &amp; Search</span>

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Filter tracks…"
          ariaLabel="Filter tracks and playlists"
          className="w-44"
        />
      </div>

      {totalRows === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<Music2 className="h-4 w-4" strokeWidth={1.75} />}
          title="No matching tracks"
          description="Try another title, artist, or source app."
          action={
            query ? (
              <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                Reset filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <SurfaceTray className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto">
          {matchingTracks.map((track, idx) => {
            const active = hasActiveMedia && track.id === current.id;
            return (
              <RowItem
                key={track.id}
                selected={idx === selectedRowIndex}
                onClick={() => onSelectTrack(track.id)}
                leading={<SourceAppMark app={track.sourceApp} size={16} />}
                primary={track.title}
                secondary={`${track.artist} · ${track.sourceApp}`}
                actions={
                  active ? (
                    <span className="inline-flex items-center gap-1.5 px-1 text-[11px] font-semibold text-ink">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isPlaying ? 'bg-emerald' : 'bg-muted/50'
                        }`}
                      />
                      {isPlaying ? 'Playing' : 'Paused'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-1 text-[11px] tabular-nums text-muted">
                      {formatTrackDuration(track.durationSec)}
                    </span>
                  )
                }
              />
            );
          })}

          {matchingPlaylists.map((pl, plIdx) => {
            const rowIdx = matchingTracks.length + plIdx;
            return (
              <RowItem
                key={pl.id}
                selected={rowIdx === selectedRowIndex}
                onClick={() => onSelectTrack(pl.leadTrackId)}
                leading={<SpotifyMark size={16} />}
                primary={pl.name}
                actions={
                  <span className="px-1 text-[11px] tabular-nums text-muted">
                    {pl.trackCount} tracks
                  </span>
                }
              />
            );
          })}
        </SurfaceTray>
      )}
    </div>
  );
}
