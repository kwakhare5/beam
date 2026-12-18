'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Music2, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
import { formatTrackDuration, type MediaStateSnapshot } from '@core/index.ts';
import { SourceAppMark, SpotifyMark } from '@ui/components/icons';
import {
  Button,
  EmptyState,
  RowItem,
  SearchInput,
  SegmentedTabs,
  SurfaceTray,
  type SegmentedTabItem,
} from '@ui/components/ui';
import type { ViewKeyboardAdapter } from '../types';

type MusicFilter = 'all' | 'playlists';

const FILTER_TABS: ReadonlyArray<SegmentedTabItem<MusicFilter>> = [
  { id: 'all', label: 'All' },
  { id: 'playlists', label: 'Playlists' },
];

/** Monochrome Hardware Paper SMTC Now Playing deck + Spotify search/playlists. */
export function MusicView({
  media,
  selectedRowIndex,
  onConnectSpotify,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onStopMedia,
  onSeek,
  onSwitchSession,
  onSearchSpotify,
  onRegisterKeyboard,
}: {
  media: MediaStateSnapshot;
  selectedRowIndex: number;
  onConnectSpotify: () => void;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onSeek: (sec: number) => void;
  onSwitchSession?: (sessionId: string) => void;
  onSearchSpotify?: (query: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [filter, setFilter] = useState<MusicFilter>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const current = media.currentTrack;
  const isPlaylistFilter = media.spotifyConnected && filter === 'playlists';

  useEffect(() => {
    if (!media.spotifyConnected || !onSearchSpotify) return;
    const t = window.setTimeout(() => {
      onSearchSpotify(query.trim());
    }, 250);
    return () => window.clearTimeout(t);
  }, [media.spotifyConnected, onSearchSpotify, query]);

  const matchingTracks = useMemo(() => {
    if (isPlaylistFilter) return [];
    if (!q) return media.tracks;
    return media.tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.sourceApp.toLowerCase().includes(q),
    );
  }, [isPlaylistFilter, media.tracks, q]);

  const matchingPlaylists = useMemo(() => {
    if (!media.spotifyConnected) return [];
    if (!q) return media.playlists;
    return media.playlists.filter((p) => p.name.toLowerCase().includes(q));
  }, [media.spotifyConnected, media.playlists, q]);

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
          if (pl) onSelectTrack(pl.leadTrackId || pl.uri);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [totalRows, matchingTracks, matchingPlaylists, onSelectTrack, onRegisterKeyboard]);

  const progressPct =
    current && current.durationSec > 0
      ? Math.min(100, Math.round((media.seekSec / current.durationSec) * 100))
      : 0;

  const nextSession =
    media.sessions.length > 1
      ? media.sessions[
          (Math.max(0, media.sessions.findIndex((s) => s.id === media.activeSessionId)) + 1) %
            media.sessions.length
        ]
      : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <SurfaceTray className="shrink-0 space-y-1.5">
        {media.hasActiveMedia && current ? (
          <>
            <RowItem
              leading={
                <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-hairline bg-paper">
                  {current.artworkDataUrl ? (
                    <img src={current.artworkDataUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <SourceAppMark app={current.sourceApp} size={18} />
                  )}
                </div>
              }
              primary={<span className="truncate font-semibold">{current.title}</span>}
              secondary={`${current.artist} · ${current.sourceApp}`}
              actions={
                <>
                  {nextSession && onSwitchSession && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onSwitchSession(nextSession.id)}
                      aria-label={`Switch to ${nextSession.appName}`}
                      title={`Switch player (${nextSession.appName})`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                  )}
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
                    tone="ink"
                    size="icon"
                    onClick={onTogglePlay}
                    aria-label={media.isPlaying ? 'Pause' : 'Play'}
                  >
                    {media.isPlaying ? (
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
                    aria-label="Stop"
                    title="Stop"
                  >
                    <Square className="h-3 w-3" strokeWidth={1.75} />
                  </Button>
                </>
              }
            />

            <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1.5">
              <span className="w-8 text-[11px] font-medium tabular-nums text-muted">
                {formatTrackDuration(media.seekSec)}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(1, current.durationSec)}
                value={Math.min(media.seekSec, Math.max(1, current.durationSec))}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek track position"
                className="beam-range flex-1 cursor-pointer bg-hairline"
                style={{
                  background: `linear-gradient(to right, var(--color-ink) ${progressPct}%, var(--color-hairline) ${progressPct}%)`,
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
            secondary="Play music in Spotify, your browser, or any Windows app"
            actions={
              media.tracks.length > 0 ? (
                <Button
                  variant="primary"
                  tone="ink"
                  size="icon"
                  onClick={onTogglePlay}
                  aria-label="Resume playback"
                >
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              ) : undefined
            }
          />
        )}

        {!media.spotifyConnected && (
          <RowItem
            leading={<SpotifyMark size={16} />}
            primary="Connect Spotify to search songs and playlists"
            actions={
              <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                Connect Spotify
              </Button>
            }
          />
        )}
      </SurfaceTray>

      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        {media.spotifyConnected ? (
          <SegmentedTabs
            items={FILTER_TABS}
            value={filter}
            onChange={setFilter}
            tone="ink"
            ariaLabel="Filter music library"
          />
        ) : (
          <span className="text-[12px] font-semibold text-ink">Tracks</span>
        )}

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={
            media.spotifyConnected ? 'Search Spotify...' : 'Filter tracks...'
          }
          ariaLabel="Search songs and playlists"
          className="w-48"
        />
      </div>

      {totalRows === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<Music2 className="h-4 w-4" strokeWidth={1.75} />}
          title={
            isPlaylistFilter
              ? q
                ? 'No matching playlists'
                : 'No playlists yet'
              : q
                ? 'No matching tracks'
                : media.spotifyConnected
                  ? 'Search Spotify above'
                  : 'Play audio or connect Spotify'
          }
          description={
            isPlaylistFilter
              ? q
                ? 'Try another playlist name or clear the filter.'
                : 'Your Spotify playlists appear here once loaded.'
              : q
                ? 'Try another song, artist, or playlist.'
                : media.spotifyConnected
                  ? 'Your playlists and search results appear here.'
                  : 'Start playback in any app or connect Spotify above.'
          }
          action={
            query || isPlaylistFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
              >
                Clear filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <SurfaceTray className="beam-scroll min-h-0 flex-1 space-y-1 overflow-y-auto">
          {matchingTracks.map((track, idx) => {
            const active = media.hasActiveMedia && current?.id === track.id;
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
                    media.isPlaying ? (
                      <span className="rounded-md bg-emerald/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald">
                        Playing
                      </span>
                    ) : (
                      <span className="rounded-md border border-hairline bg-paper px-1.5 py-0.5 text-[11px] font-medium text-muted">
                        Paused
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-1 text-[11px] tabular-nums text-muted">
                      {formatTrackDuration(track.durationSec)}
                      <Play className="h-3 w-3 text-muted" strokeWidth={1.75} />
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
                onClick={() => onSelectTrack(pl.leadTrackId || pl.uri)}
                leading={<SpotifyMark size={16} />}
                primary={pl.name}
                actions={
                  <span className="inline-flex items-center gap-1.5 px-1 text-[11px] tabular-nums text-muted">
                    {pl.trackCount} {pl.trackCount === 1 ? 'track' : 'tracks'}
                    <Play className="h-3 w-3 text-muted" strokeWidth={1.75} />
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
