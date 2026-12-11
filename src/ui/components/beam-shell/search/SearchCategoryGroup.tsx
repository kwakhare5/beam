'use client';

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
import { Button, RowItem, SurfaceList } from '@ui/components/ui';

export const CATEGORY_META: Record<
  GlobalSearchCategory,
  { groupLabel: string }
> = {
  calendar: { groupLabel: 'Calendar' },
  clipboard: { groupLabel: 'Clipboard' },
  shelf: { groupLabel: 'Shelf' },
  download: { groupLabel: 'Downloads' },
  music: { groupLabel: 'Music' },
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
    <section className="shrink-0 space-y-1">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          {meta.groupLabel}
        </h3>
        <span className="text-[11px] tabular-nums text-muted">{items.length}</span>
      </div>

      <SurfaceList className="shrink-0">
        {items.map(({ hit, flatIndex }) => {
          const isSelected = flatIndex === selectedRowIndex;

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
                primary={hit.title}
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
                primary={Array.from(hit.title.replace(/\s+/g, ' ').trim()).slice(0, 40).join('') || 'Clipboard item'}
                secondary={hit.subtitle}
                actions={
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Copy"
                      title="Copy (Shift+Enter)"
                      onClick={() => onExecuteHit(hit, true)}
                    >
                      <Copy className="h-3 w-3" strokeWidth={1.75} />
                      Copy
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
                primary={hit.title}
                secondary={hit.subtitle}
                actions={
                  missing ? (
                    <span className="rounded-md bg-feature-today-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-today">
                      Missing
                    </span>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Copy path"
                        title="Copy path (Shift+Enter)"
                        onClick={() => onExecuteHit(hit, true)}
                      >
                        <Copy className="h-3 w-3" strokeWidth={1.75} />
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onExecuteHit(hit, false)}
                      >
                        Open
                      </Button>
                    </>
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
                primary={hit.title}
                secondary={hit.subtitle}
                actions={
                  onShelf ? (
                    <span className="px-1.5 text-[11px] font-semibold text-muted">
                      Already on shelf
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExecuteHit(hit, false)}
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.75} />
                      Add to shelf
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
              primary={hit.title}
              secondary={hit.subtitle}
              actions={
                <Button
                  variant={isCurrent && isPlaying ? 'secondary' : 'primary'}
                  tone="ink"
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
      </SurfaceList>
    </section>
  );
}
