'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Music2, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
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
  onStopMedia,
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

  const matchingTracks = useMemo(() => {
    if (isPlaylistFilter) return [];
    return media.tracks;
  }, [isPlaylistFilter, media.tracks]);

  const matchingPlaylists = useMemo(() => {
    if (!media.spotifyConnected) return [];
    return media.playlists;
  }, [media.spotifyConnected, media.playlists]);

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
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      {media.hasActiveMedia && current ? (
        <SurfaceList className="shrink-0 overflow-hidden rounded-[18px] border border-hairline bg-surface">
          <div className="bg-surface px-4 pt-3 text-[11px] font-semibold text-muted">{media.isPlaying ? 'Now playing' : 'Current session'}</div>
          <RowItem
            leading={
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-hover text-feature-music">
                {current.artworkDataUrl ? (
                  <img src={current.artworkDataUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <SourceAppMark app={current.sourceApp} size={18} />
                )}
              </div>
            }
            primary={<span className="truncate text-[15px] font-semibold tracking-tight">{current.title}</span>}
            secondary={`${current.artist} · ${current.sourceApp}`}

          />

          <div className="flex items-center justify-center gap-1 bg-surface px-3 py-2" aria-label="Playback controls">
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
          </div>

          <div className="flex items-center gap-2 bg-surface px-4 pb-3 pt-1">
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
                background: `linear-gradient(to right, var(--color-cobalt) ${progressPct}%, var(--color-hairline) ${progressPct}%)`,
              }}
            />
            <span className="w-8 text-right text-[11px] font-medium tabular-nums text-muted">
              {formatTrackDuration(current.durationSec)}
            </span>
          </div>

          {!media.spotifyConnected && totalRows > 0 && (
            <RowItem
              leading={<span className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-hover"><SpotifyMark size={16} /></span>}
              primary="Spotify playlists"
              secondary="Optional · Spotify Premium needed to start tracks"
              actions={
                <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                  {simulatedActions ? 'Connect sample' : 'Connect Spotify'}
                </Button>
              }
            />
          )}
        </SurfaceList>
      ) : totalRows > 0 ? (
        <SurfaceList className="shrink-0">
          <RowItem
            leading={
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-hover text-feature-music">
                <Music2 className="h-4 w-4" strokeWidth={1.75} />
              </div>
            }
            primary="Nothing playing"
            secondary="Play music in a compatible Windows media app"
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

          {!media.spotifyConnected && (
            <RowItem
              leading={<span className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-hover"><SpotifyMark size={16} /></span>}
              primary="Spotify playlists"
              secondary="Optional · Spotify Premium needed to start tracks"
              actions={
                <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                  {simulatedActions ? 'Connect sample' : 'Connect Spotify'}
                </Button>
              }
            />
          )}
        </SurfaceList>
      ) : null}

      <div className="beam-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
      {(media.spotifyConnected || totalRows > 0) && (
        <div className="flex shrink-0 items-center justify-between gap-2 px-1 pt-2">
          {media.spotifyConnected ? (
            <SegmentedTabs
              items={FILTER_TABS}
              value={filter}
              onChange={setFilter}
              tone="ink"
              ariaLabel="Filter music library"
            />
          ) : (
            <span className="text-[12px] font-semibold tracking-tight text-ink">Tracks</span>
          )}
          <span className="text-[11px] tabular-nums text-muted">{totalRows} {totalRows === 1 ? 'item' : 'items'}</span>
        </div>
      )}

      {totalRows === 0 ? (
        <EmptyState
          className="min-h-0 flex-1 rounded-xl border border-hairline bg-paper"
          icon={<Music2 className="h-4 w-4" strokeWidth={1.75} />}
          title={
            isPlaylistFilter
              ? 'No playlists yet'
              : media.spotifyConnected
                ? 'No tracks or playlists yet'
                : 'Play audio or connect Spotify'
          }
          description={
            isPlaylistFilter
              ? 'Your Spotify playlists appear here once loaded.'
              : media.spotifyConnected
                ? 'Start playback in Spotify or open a playlist.'
                : 'Start playback in a compatible app, or connect Spotify. Starting Spotify tracks requires Premium.'
          }
          action={
            isPlaylistFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFilter('all')}
              >
                Clear filter
              </Button>
            ) : !media.spotifyConnected ? (
              <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                {simulatedActions ? 'Connect sample' : 'Connect Spotify'}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div ref={rowsRef} className="shrink-0 pb-3">
          <SurfaceList className="overflow-hidden rounded-[18px] border border-hairline bg-surface">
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
                        <span className="rounded-full bg-hover px-2 py-0.5 text-[11px] font-semibold text-ink">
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
                  leading={<span className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-hover"><SpotifyMark size={16} /></span>}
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
