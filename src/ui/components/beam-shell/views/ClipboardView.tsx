'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Clipboard, Copy, ExternalLink, Files, Image as ImageIcon, Pin } from 'lucide-react';
import {
  extractUrlHostname,
  formatRelativeAge,
  searchClipboardItems,
  type ClipboardItem,
} from '@core/index.ts';
import { DomainMark, SourceAppMark } from '@ui/components/icons';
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
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-hairline bg-paper text-gold">
        <Files className="h-3.5 w-3.5" strokeWidth={1.75} />
      </div>
    );
  }
  const urlHost = extractUrlHostname(item.content);
  return urlHost ? <DomainMark domain={urlHost} size={16} /> : <ClipAppIcon item={item} size={16} />;
}

/** Monochrome Hardware Paper Clipboard History inside the Beam panel. */
export function ClipboardView({
  items,
  selectedRowIndex,
  nowMs,
  onTogglePin,
  onCopyClip,
  onPasteClip,
  onOpenLink,
  onRegisterKeyboard,
}: {
  items: ClipboardItem[];
  selectedRowIndex: number;
  nowMs: number;
  onTogglePin: (id: string) => void;
  onCopyClip: (item: ClipboardItem) => void;
  onPasteClip: (item: ClipboardItem) => void;
  onOpenLink: (url: string, label?: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [filter, setFilter] = useState<ClipboardFilter>('all');
  const [query, setQuery] = useState('');

  const visibleItems = useMemo(() => {
    const searched = searchClipboardItems(items, query);
    if (filter === 'links') return searched.filter((item) => item.kind === 'link');
    if (filter === 'pinned') return searched.filter((item) => item.pinned);
    return searched;
  }, [items, query, filter]);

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

  const hasActiveFilter = query.trim().length > 0 || filter !== 'all';

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <SegmentedTabs
          items={FILTER_TABS}
          value={filter}
          onChange={setFilter}
          tone="ink"
          ariaLabel="Filter copied items"
        />

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search copied..."
          ariaLabel="Search copied items"
          className="w-40"
        />
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<Clipboard className="h-4 w-4" strokeWidth={1.75} />}
          title={items.length === 0 ? 'Nothing copied yet' : 'No matches'}
          description={
            items.length === 0
              ? 'Copied text, links, images, and files appear here.'
              : 'Try another word or clear the filter.'
          }
          action={
            hasActiveFilter ? (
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
          {visibleItems.map((item, idx) => {
            const urlHost = extractUrlHostname(item.content);
            return (
              <RowItem
                key={item.id}
                selected={idx === selectedRowIndex}
                title="Click to paste & collapse · Shift+Click to copy only"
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
                      variant="ghost"
                      size="icon"
                      aria-label="Copy without closing"
                      title="Copy without closing"
                      onClick={() => onCopyClip(item)}
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={item.pinned ? 'Unpin clip' : 'Pin clip'}
                      aria-pressed={item.pinned}
                      title={item.pinned ? 'Unpin' : 'Pin'}
                      onClick={() => onTogglePin(item.id)}
                      className={
                        item.pinned
                          ? 'border !border-cobalt/25 !bg-cobalt/10 !text-cobalt hover:!bg-cobalt/15'
                          : ''
                      }
                    >
                      <Pin
                        className={`h-3.5 w-3.5 ${item.pinned ? 'fill-cobalt/20 text-cobalt' : ''}`}
                        strokeWidth={1.75}
                      />
                    </Button>
                  </>
                }
              />
            );
          })}
        </SurfaceTray>
      )}
    </div>
  );
}
