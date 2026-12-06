'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { formatTrackDuration, type MediaStateSnapshot } from '@core/index.ts';
import { SourceAppMark, SpotifyMark } from '@ui/components/icons';
import {
  Button,
  EmptyState,
  RowItem,
  SegmentedTabs,
  SurfaceList,
  type SegmentedTabItem,
} from '@ui/components/ui';
import type { ViewKeyboardAdapter } from '../types';

type MusicFilter = 'all' | 'playlists';

const FILTER_TABS: ReadonlyArray<SegmentedTabItem<MusicFilter>> = [
  { id: 'all', label: 'All' },
  { id: 'playlists', label: 'Playlists' },
];

export function MusicView({
  media,
  simulatedActions,
  selectedRowIndex,
  onConnectSpotify,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onSwitchSession,
  onRegisterKeyboard,
}: {
  media: MediaStateSnapshot;
  simulatedActions: boolean;
  selectedRowIndex: number;
  onConnectSpotify: () => void;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  onSeek: (sec: number) => void;
  onSwitchSession?: (sessionId: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [filter, setFilter] = useState<MusicFilter>('all');
  const rowsRef = useRef<HTMLDivElement>(null);
  const previousSelection = useRef(selectedRowIndex);
  const current = media.currentTrack;
  const isPlaylistFilter = media.spotifyConnected && filter === 'playlists';

  const matchingTracks = useMemo(() => (isPlaylistFilter ? [] : media.tracks), [isPlaylistFilter, media.tracks]);
  const matchingPlaylists = useMemo(() => (media.spotifyConnected ? media.playlists : []), [media.spotifyConnected, media.playlists]);
  const totalRows = matchingTracks.length + matchingPlaylists.length;

  useEffect(() => {
    if (previousSelection.current !== selectedRowIndex) {
      rowsRef.current?.querySelectorAll<HTMLElement>('[role="button"]')[selectedRowIndex]?.scrollIntoView({ block: 'nearest' });
      previousSelection.current = selectedRowIndex;
    }
  }, [selectedRowIndex]);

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
    <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-hidden pt-0.5">
      {media.hasActiveMedia && current && (
        <section aria-label="Now playing" className="card-elevated shrink-0 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-feature-music-bg text-feature-music ring-1 ring-black/[0.05]">
              {current.artworkDataUrl ? (
                <img src={current.artworkDataUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <SourceAppMark app={current.sourceApp} size={20} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-semibold tracking-tight text-ink">
                {current.title}
              </div>
              <div className="truncate text-[11.5px] text-muted">
                {current.artist} · {current.sourceApp}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1" aria-label="Playback controls">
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
              <Button variant="ghost" size="icon" onClick={onPrevTrack} aria-label="Previous track">
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
              <Button
                variant="primary"
                tone="green"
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
              <Button variant="ghost" size="icon" onClick={onNextTrack} aria-label="Next track">
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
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
                background: `linear-gradient(to right, var(--color-feature-music) ${progressPct}%, var(--color-hairline) ${progressPct}%)`,
              }}
            />
            <span className="w-8 text-right text-[11px] font-medium tabular-nums text-muted">
              {formatTrackDuration(current.durationSec)}
            </span>
          </div>
        </section>
      )}

      {(media.spotifyConnected || totalRows > 0) && (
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
            <span className="text-[12px] font-semibold text-ink">Queue</span>
          )}

          <div className="flex items-center gap-2">
            {!media.spotifyConnected && (
              <Button variant="primary" tone="green" size="xs" onClick={onConnectSpotify}>
                <SpotifyMark size={12} monochrome />
                {simulatedActions ? 'Connect sample' : 'Connect Spotify'}
              </Button>
            )}
            <span className="text-[11px] tabular-nums text-muted">
              {totalRows} {totalRows === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      )}

      <div className="beam-scroll flex min-h-0 flex-1 flex-col overflow-y-auto pb-2">
        {totalRows === 0 ? (
          <EmptyState
            className="min-h-0 flex-1"
            icon={<Music2 className="h-4 w-4 text-feature-music" strokeWidth={1.75} />}
            title={
              isPlaylistFilter
                ? 'No playlists yet'
                : media.spotifyConnected
                  ? 'Nothing queued'
                  : 'Nothing playing'
            }
            description={
              isPlaylistFilter
                ? 'Your Spotify playlists show up here once loaded.'
                : media.spotifyConnected
                  ? 'Start music in Spotify or pick a playlist.'
                  : 'Play audio in any Windows app, or connect Spotify (Premium needed to start tracks).'
            }
            action={
              isPlaylistFilter ? (
                <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                  Show all
                </Button>
              ) : !media.spotifyConnected ? (
                <Button variant="primary" tone="green" size="sm" onClick={onConnectSpotify}>
                  <SpotifyMark size={13} monochrome />
                  {simulatedActions ? 'Connect sample' : 'Connect Spotify'}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div ref={rowsRef} className="shrink-0">
            <SurfaceList>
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
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-feature-music-bg px-2 py-0.5 text-[11px] font-semibold text-feature-music">
                          <span className={`h-1.5 w-1.5 rounded-full bg-feature-music ${media.isPlaying ? '' : 'opacity-45'}`} aria-hidden="true" />
                          {media.isPlaying ? 'Playing' : 'Paused'}
                        </span>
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
                    leading={
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-feature-music-bg">
                        <SpotifyMark size={15} />
                      </span>
                    }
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
            </SurfaceList>
          </div>
        )}
      </div>
    </div>
  );
}
