'use client';

import React from 'react';
import { Copy, Play, Plus, Video } from 'lucide-react';
import {
  extractJoinLink,
  formatShortTime,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type GlobalSearchCategory,
  type GlobalSearchHit,
  type MediaTrack,
  type ShelfItem,
} from '@core/index.ts';
import {
  DomainMark,
  FileTypeMark,
  GoogleCalendarMark,
  ProviderMark,
  SourceAppMark,
} from '@ui/components/icons';
import { Button, RowItem, SurfaceTray } from '@ui/components/ui';

export const CATEGORY_META: Record<
  GlobalSearchCategory,
  { groupLabel: string; badge: string; badgeClass: string }
> = {
  calendar: {
    groupLabel: 'Calendar',
    badge: 'Calendar',
    badgeClass: 'border-cobalt/20 bg-cobalt/10 text-cobalt',
  },
  clipboard: {
    groupLabel: 'Clipboard',
    badge: 'Clip',
    badgeClass: 'border-hairline bg-paper text-ink',
  },
  shelf: {
    groupLabel: 'Shelf',
    badge: 'Shelf',
    badgeClass: 'border-gold/30 bg-gold/15 text-ink',
  },
  download: {
    groupLabel: 'Downloads',
    badge: 'Download',
    badgeClass: 'border-cobalt/20 bg-cobalt/10 text-cobalt',
  },
  music: {
    groupLabel: 'Music',
    badge: 'Music',
    badgeClass: 'border-emerald/20 bg-emerald/10 text-emerald',
  },
};

export function SearchCategoryGroup({
  category,
  items,
  selectedRowIndex,
  eventMap,
  clipMap,
  shelfMap,
  shelfPathSet,
  downloadMap,
  trackMap,
  currentTrackId,
  isPlaying,
  onExecuteHit,
}: {
  category: GlobalSearchCategory;
  items: Array<{ hit: GlobalSearchHit; flatIndex: number }>;
  selectedRowIndex: number;
  eventMap: Map<string, CalendarEvent>;
  clipMap: Map<string, ClipboardItem>;
  shelfMap: Map<string, ShelfItem>;
  shelfPathSet: Set<string>;
  downloadMap: Map<string, DownloadItem>;
  trackMap: Map<string, MediaTrack>;
  currentTrackId?: string;
  isPlaying: boolean;
  onExecuteHit: (hit: GlobalSearchHit, shiftKey: boolean) => void;
}) {
  const meta = CATEGORY_META[category];

  return (
    <section className="space-y-1">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          {meta.groupLabel}
        </h3>
        <span className="text-[10.5px] tabular-nums text-muted">{items.length}</span>
      </div>

      <SurfaceTray className="space-y-1">
        {items.map(({ hit, flatIndex }) => {
          const isSelected = flatIndex === selectedRowIndex;
          const badge = (
            <span
              className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[hit.category].badgeClass}`}
            >
              {CATEGORY_META[hit.category].badge}
            </span>
          );

          if (hit.category === 'calendar') {
            const evt = eventMap.get(hit.payloadId);
            const join = evt ? extractJoinLink(evt) : null;
            const timeLabel = evt ? formatShortTime(evt.startIso) : '';
            return (
              <RowItem
                key={hit.id}
                selected={isSelected}
                onClick={(e) => onExecuteHit(hit, e.shiftKey)}
                leading={
                  join ? (
                    <ProviderMark provider={join.provider} size={16} />
                  ) : (
                    <GoogleCalendarMark size={16} />
                  )
                }
                primary={
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{hit.title}</span>
                    {badge}
                  </span>
                }
                secondary={timeLabel ? `${timeLabel} · ${hit.subtitle}` : hit.subtitle}
                actions={
                  join ? (
                    <Button
                      variant="primary"
                      tone="cobalt"
                      size="sm"
                      onClick={() => onExecuteHit(hit, false)}
                    >
                      <Video className="h-3 w-3" strokeWidth={1.75} />
                      Join
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExecuteHit(hit, true)}
                    >
                      Open
                    </Button>
                  )
                }
              />
            );
          }

          if (hit.category === 'clipboard') {
            const clip = clipMap.get(hit.payloadId);
            return (
              <RowItem
                key={hit.id}
                selected={isSelected}
                onClick={(e) => onExecuteHit(hit, e.shiftKey)}
                leading={<SourceAppMark app={clip?.sourceApp ?? 'Windows'} size={16} />}
                primary={
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{hit.title}</span>
                    {badge}
                  </span>
                }
                secondary={hit.subtitle}
                actions={
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Copy only"
                      title="Copy only (Shift+Enter)"
                      onClick={() => onExecuteHit(hit, true)}
                    >
                      <Copy className="h-3 w-3" strokeWidth={1.75} />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExecuteHit(hit, false)}
                    >
                      Paste
                    </Button>
                  </>
                }
              />
            );
          }

          if (hit.category === 'shelf') {
            const item = shelfMap.get(hit.payloadId);
            const missing = Boolean(item?.missing);
            return (
              <RowItem
                key={hit.id}
                selected={isSelected}
                muted={missing}
                onClick={(e) => onExecuteHit(hit, e.shiftKey)}
                leading={
                  <FileTypeMark fileName={item?.name ?? hit.title} isDir={item?.isDir} size={16} />
                }
                primary={
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{hit.title}</span>
                    {badge}
                  </span>
                }
                secondary={hit.subtitle}
                actions={
                  missing ? (
                    <span className="px-1.5 text-[10.5px] font-semibold text-gold">Missing</span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExecuteHit(hit, false)}
                    >
                      Open
                    </Button>
                  )
                }
              />
            );
          }

          if (hit.category === 'download') {
            const dl = downloadMap.get(hit.payloadId);
            const onShelf = dl ? shelfPathSet.has(dl.path.trim().toLowerCase()) : false;
            return (
              <RowItem
                key={hit.id}
                selected={isSelected}
                onClick={() => onExecuteHit(hit, false)}
                leading={<DomainMark domain={dl?.sourceDomain ?? ''} size={16} />}
                primary={
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{hit.title}</span>
                    {badge}
                  </span>
                }
                secondary={hit.subtitle}
                actions={
                  onShelf ? (
                    <span className="px-1.5 text-[10.5px] font-semibold text-muted">On Shelf</span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExecuteHit(hit, false)}
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.75} />
                      Shelf
                    </Button>
                  )
                }
              />
            );
          }

          const track = trackMap.get(hit.payloadId);
          const isCurrent = Boolean(track && track.id === currentTrackId);
          return (
            <RowItem
              key={hit.id}
              selected={isSelected}
              onClick={() => onExecuteHit(hit, false)}
              leading={<SourceAppMark app={track?.sourceApp ?? 'Spotify'} size={16} />}
              primary={
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span className="truncate">{hit.title}</span>
                  {badge}
                </span>
              }
              secondary={hit.subtitle}
              actions={
                <Button
                  variant={isCurrent && isPlaying ? 'secondary' : 'primary'}
                  tone="emerald"
                  size="sm"
                  onClick={() => onExecuteHit(hit, false)}
                >
                  <Play className="h-3 w-3" strokeWidth={1.75} />
                  {isCurrent && isPlaying ? 'Playing' : 'Play'}
                </Button>
              }
            />
          );
        })}
      </SurfaceTray>
    </section>
  );
}
