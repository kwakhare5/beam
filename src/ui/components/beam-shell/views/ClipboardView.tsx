'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clipboard, Copy, ExternalLink, Files, Image as ImageIcon, Pin } from 'lucide-react';
import {
  extractUrlHostname,
  formatRelativeAge,
  type ClipboardItem,
} from '@core/index.ts';
import { DomainMark, SourceAppMark } from '@ui/components/icons';
import {
  Button,
  EmptyState,
  RowItem,
  SegmentedTabs,
  SurfaceList,
  type SegmentedTabItem,
} from '@ui/components/ui';
import type { ViewKeyboardAdapter } from '../types';

type ClipboardFilter = 'all' | 'links' | 'pinned';

const FILTER_TABS: ReadonlyArray<SegmentedTabItem<ClipboardFilter>> = [
  { id: 'all', label: 'All' },
  { id: 'links', label: 'Links' },
  { id: 'pinned', label: 'Pinned' },
];

function ClipAppIcon({ item, size }: { item: ClipboardItem; size: number }) {
  if (item.sourceIconB64) {
    return (
      <img
        src={item.sourceIconB64}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-[2px] object-contain"
      />
    );
  }
  return <SourceAppMark app={item.sourceApp} size={size} />;
}

function ClipLeadingMark({ item }: { item: ClipboardItem }) {
  if (item.kind === 'image') {
    if (item.imageDataUrl) {
      return (
        <img
          src={item.imageDataUrl}
          alt=""
          className="h-7 w-7 shrink-0 rounded border border-hairline object-cover"
        />
      );
    }
    return (
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-hairline bg-paper text-muted">
        <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
      </div>
    );
  }
  if (item.kind === 'file') {
    return (
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-hairline bg-hover text-feature-clipboard">
        <Files className="h-3.5 w-3.5" strokeWidth={1.75} />
      </div>
    );
  }
  const urlHost = extractUrlHostname(item.content);
  return urlHost ? <DomainMark domain={urlHost} size={16} /> : <ClipAppIcon item={item} size={16} />;
}

export function ClipboardView({
  items,
  pendingCleanupCount,
  selectedRowIndex,
  nowMs,
  onTogglePin,
  onCopyClip,
  onPasteClip,
  onOpenLink,
  onRegisterKeyboard,
}: {
  items: ClipboardItem[];
  pendingCleanupCount: number;
  selectedRowIndex: number;
  nowMs: number;
  onTogglePin: (id: string) => void;
  onCopyClip: (item: ClipboardItem) => void;
  onPasteClip: (item: ClipboardItem) => void;
  onOpenLink: (url: string, label?: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [filter, setFilter] = useState<ClipboardFilter>('all');

  const visibleItems = useMemo(() => {
    if (filter === 'links') return items.filter((item) => item.kind === 'link');
    if (filter === 'pinned') return items.filter((item) => item.pinned);
    return items;
  }, [items, filter]);

  const activateClip = useCallback(
    (item: ClipboardItem, shiftKey: boolean) => {
      if (shiftKey) {
        onCopyClip(item);
      } else {
        onPasteClip(item);
      }
    },
    [onCopyClip, onPasteClip],
  );

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: visibleItems.length,
      onExecute: (idx, { shiftKey }) => {
        const item = visibleItems[idx];
        if (!item) return;
        activateClip(item, shiftKey);
      },
    });
    return () => onRegisterKeyboard(null);
  }, [visibleItems, activateClip, onRegisterKeyboard]);

  const hasActiveFilter = filter !== 'all';

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {pendingCleanupCount > 0 && <div role="status" className="rounded-xl bg-hover p-2 text-xs text-muted">{pendingCleanupCount} {pendingCleanupCount === 1 ? 'image needs' : 'images need'} cleanup. Try clearing clipboard again in Settings.</div>}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl bg-hover p-2">
        <SegmentedTabs
          items={FILTER_TABS}
          value={filter}
          onChange={setFilter}
          tone="ink"
          ariaLabel="Filter clipboard"
        />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1 text-[11px] text-muted">
        <span className="font-semibold text-feature-clipboard">History <span className="ml-1 tabular-nums">{visibleItems.length}</span></span>
        <span>Enter to paste · Shift+Enter to copy</span>
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<Clipboard className="h-4 w-4" strokeWidth={1.75} />}
          title={items.length === 0 ? 'Nothing copied yet' : 'No matches'}
          description={
            items.length === 0
              ? 'Copy text, links, images, or files to see them here. Select an item to paste it.'
              : 'No items match this filter.'
          }
          action={
            hasActiveFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFilter('all')}
              >
                Clear filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="beam-scroll min-h-0 flex-1 overflow-y-auto">
          <SurfaceList>
            {visibleItems.map((item, idx) => {
              const urlHost = extractUrlHostname(item.content);
              return (
                <RowItem
                  key={item.id}
                  selected={idx === selectedRowIndex}
                  className="py-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cobalt"
                  title="Click to paste · Shift+Click to copy"
                  onClick={(e) => activateClip(item, e.shiftKey)}
                  leading={<ClipLeadingMark item={item} />}
                  primary={item.content}
                  secondary={
                    <>
                      <span className="inline-flex items-center gap-1.5 text-ink/80">
                        <ClipAppIcon item={item} size={12} />
                        {item.sourceApp}
                      </span>
                      <span>·</span>
                      <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
                      {item.kind === 'file' && item.filePaths && item.filePaths.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="rounded border border-hairline bg-paper px-1 py-0.5 text-[10px] font-medium text-ink">
                            {item.filePaths.length} {item.filePaths.length === 1 ? 'file' : 'files'}
                          </span>
                        </>
                      )}
                      {item.pinned && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-cobalt/20 bg-cobalt/10 px-1.5 py-0.5 text-[10px] font-semibold text-cobalt">
                            <Pin className="h-2.5 w-2.5 fill-cobalt/20" strokeWidth={1.75} />
                            Pinned
                          </span>
                        </>
                      )}
                    </>
                  }
                  actions={
                    <>
                      {urlHost && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Open ${urlHost}`}
                          title={`Open ${urlHost}`}
                          onClick={() => onOpenLink(item.content, `Opened ${urlHost}`)}
                        >
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Button>
                      )}
                      <Button
                        variant="primary"
                        tone="ink"
                        size="xs"
                        aria-label="Paste"
                        title="Paste"
                        onClick={() => onPasteClip(item)}
                      >
                        Paste
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        aria-label="Copy"
                        title="Copy"
                        onClick={() => onCopyClip(item)}
                      >
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Copy
                      </Button>
                      <Button
                        variant={item.pinned ? 'secondary' : 'ghost'}
                        size="icon"
                        aria-label={item.pinned ? 'Unpin' : 'Pin'}
                        aria-pressed={item.pinned}
                        title={item.pinned ? 'Unpin' : 'Pin'}
                        onClick={() => onTogglePin(item.id)}
                        className={item.pinned ? 'text-cobalt' : ''}
                      >
                        <Pin
                          className={`h-3.5 w-3.5 ${item.pinned ? 'fill-cobalt/15 text-cobalt' : ''}`}
                          strokeWidth={1.75}
                        />
                      </Button>
                    </>
                  }
                />
              );
            })}
          </SurfaceList>
        </div>
      )}
    </div>
  );
}
