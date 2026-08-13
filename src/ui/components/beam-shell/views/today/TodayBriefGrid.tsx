'use client';

import React from 'react';
import { Pause, SkipBack, SkipForward } from 'lucide-react';
import { formatTrackDuration, type MediaTrack } from '@core/index.ts';
import { SourceAppMark } from '@ui/components/icons';
import { Button, SurfaceTray } from '@ui/components/ui';
import type { BeamView } from '../../types';

export interface MiniTileItem {
  id: 'meeting' | 'music' | 'shelf' | 'clipboard';
  icon: React.ReactNode;
  label: string;
  status: string;
  title?: string;
  onExecute: (shiftKey: boolean) => void;
}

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
      <div className="space-y-3">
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
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-surface">
            {track.artworkDataUrl ? (
              <img src={track.artworkDataUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <SourceAppMark app={track.sourceApp} size={24} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-semibold text-ink">{track.title}</div>
            <div className="truncate text-[12px] text-muted">
              {track.artist} · {track.sourceApp}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full bg-ink transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10.5px] font-medium tabular-nums text-muted">
            <span>{formatTrackDuration(seekSec)}</span>
            <span>{formatTrackDuration(track.durationSec)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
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
  return (
    <SurfaceTray className="grid shrink-0 grid-cols-2 gap-1.5 p-1.5 sm:grid-cols-4">
      {tiles.map((tile, idx) => {
        const isSelected = idx === selectedRowIndex;
        return (
          <button
            key={tile.id}
            type="button"
            title={tile.title}
            onClick={(e) => tile.onExecute(e.shiftKey)}
            className={`flex min-w-0 flex-col gap-0.5 rounded-lg border p-2 text-left transition-colors ${
              isSelected
                ? 'border-bevel bg-surface shadow-[inset_2px_0_0_var(--color-ink)]'
                : 'border-hairline bg-surface shadow-[0_1px_1px_rgba(29,29,31,0.03)] hover:border-bevel hover:bg-[rgba(29,29,31,0.03)]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0">{tile.icon}</span>
              <span className="truncate text-[11px] font-semibold text-ink">{tile.label}</span>
            </div>
            <span className="truncate text-[10.5px] tabular-nums text-muted">{tile.status}</span>
          </button>
        );
      })}
    </SurfaceTray>
  );
}
