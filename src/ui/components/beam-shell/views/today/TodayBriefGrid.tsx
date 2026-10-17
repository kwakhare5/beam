'use client';

import React from 'react';
import { Pause, SkipBack, SkipForward } from 'lucide-react';
import { formatTrackDuration, type MediaTrack } from '@core/index.ts';
import { SourceAppMark } from '@ui/components/icons';
import { Button } from '@ui/components/ui';
import type { BeamView } from '../../types';

export interface MiniTileItem {
  id: 'meeting' | 'music' | 'shelf' | 'clipboard';
  icon: React.ReactNode;
  label: string;
  status: string;
  title?: string;
  onExecute: () => void;
}

const TILE_ACCENTS: Record<MiniTileItem['id'], string> = {
  meeting: 'bg-paper text-ink',
  music: 'bg-paper text-ink',
  shelf: 'bg-paper text-ink',
  clipboard: 'bg-paper text-ink',
};

export function TodayMusicHero({
  track,
  seekSec,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onNavigate,
}: {
  track: MediaTrack;
  seekSec: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onNavigate: (view: BeamView) => void;
}) {
  const progressPct =
    track.durationSec > 0
      ? Math.min(100, Math.max(0, Math.round((seekSec / track.durationSec) * 100)))
      : 0;

  return (
    <>
      <div className="shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Now Playing
          </span>
          <button
            type="button"
            onClick={() => onNavigate('music')}
            className="text-[11px] font-medium text-ink transition-colors hover:text-cobalt hover:underline"
          >
            Open Music
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-surface">
            {track.artworkDataUrl ? (
              <img src={track.artworkDataUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <SourceAppMark app={track.sourceApp} size={24} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] font-bold tracking-tight text-ink">{track.title}</div>
            <div className="truncate text-[12px] text-muted">
              {track.artist} · {track.sourceApp}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full bg-cobalt transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10.5px] font-medium tabular-nums text-muted">
            <span>{formatTrackDuration(seekSec)}</span>
            <span>{formatTrackDuration(track.durationSec)}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button variant="secondary" size="icon" aria-label="Previous track" onClick={onPrevTrack}>
          <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Button>
        <Button variant="primary" tone="ink" size="md" onClick={onTogglePlay}>
          <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
          Pause
        </Button>
        <Button variant="secondary" size="icon" aria-label="Next track" onClick={onNextTrack}>
          <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Button>
      </div>
    </>
  );
}

export function TodayBriefGrid({
  tiles,
  selectedRowIndex,
}: {
  tiles: MiniTileItem[];
  selectedRowIndex: number;
}) {
  const selectedRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (selectedRowIndex >= 0) selectedRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedRowIndex]);

  return (
    <div className="grid shrink-0 grid-cols-2 gap-1.5" aria-label="Quick actions">
      <div className="col-span-2 px-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Quick actions</div>
      {tiles.map((tile, idx) => {
        const isSelected = idx === selectedRowIndex;
        return (
          <button
            ref={isSelected ? selectedRef : undefined}
            key={tile.id}
            type="button"
            title={tile.title}
            onClick={(event) => { if (!event.shiftKey) tile.onExecute(); }}
            className={`flex min-w-0 flex-col items-start gap-1 rounded-xl border px-2 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/50 ${
              isSelected
                ? 'border-ink/30 bg-hover'
                : 'border-hairline bg-surface hover:border-bevel'
            }`}
          >
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${TILE_ACCENTS[tile.id]}`}>{tile.icon}</span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[11px] font-semibold text-ink">{tile.label}</span>
              <span className="truncate text-[10.5px] tabular-nums text-muted">{tile.status}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
