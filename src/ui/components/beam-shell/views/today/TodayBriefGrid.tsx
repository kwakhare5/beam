'use client';

import React from 'react';

export interface MiniTileItem {
  id: 'meeting' | 'music' | 'shelf' | 'clipboard';
  icon: React.ReactNode;
  label: string;
  status: string;
  title?: string;
  onExecute: () => void;
}

const TILE_ACCENTS: Record<MiniTileItem['id'], string> = {
  meeting: 'bg-feature-calendar-bg text-feature-calendar',
  music: 'bg-feature-music-bg text-feature-music',
  shelf: 'bg-feature-files-bg text-feature-files',
  clipboard: 'bg-feature-clipboard-bg text-feature-clipboard',
};

function scrollSelectedTileIntoView(element: HTMLButtonElement | null) {
  element?.scrollIntoView({ block: 'nearest' });
}

export function TodayBriefGrid({
  tiles,
  selectedRowIndex,
}: {
  tiles: MiniTileItem[];
  selectedRowIndex: number;
}) {
  return (
    <div className="grid shrink-0 grid-cols-2 gap-1.5" aria-label="Quick actions">
      <div className="col-span-2 px-0.5 pt-0.5 text-[11px] font-semibold text-muted">Quick actions</div>
      {tiles.map((tile, idx) => {
        const isSelected = idx === selectedRowIndex;
        return (
          <button
            ref={isSelected ? scrollSelectedTileIntoView : undefined}
            key={tile.id}
            type="button"
            title={tile.title}
            onClick={(event) => { if (!event.shiftKey) tile.onExecute(); }}
            className={`flex min-w-0 flex-col items-start gap-1.5 rounded-2xl px-2.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 ${
              isSelected
                ? 'bg-hover ring-1 ring-ink/20'
                : 'bg-surface ring-1 ring-black/[0.05] shadow-[0_1px_2px_rgb(6_10_18_/_3%)] hover:bg-hover/65'
            }`}
          >
            <span className={`flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg ${TILE_ACCENTS[tile.id]}`}>{tile.icon}</span>
            <div className="flex w-full min-w-0 flex-1 flex-col">
              <span className="truncate text-[11px] font-semibold text-ink">{tile.label}</span>
              <span className="truncate text-[11px] tabular-nums text-muted">{tile.status}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
