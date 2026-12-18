'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Clipboard, Copy, ExternalLink, Pin } from 'lucide-react';
import {
  extractUrlHostname,
  formatRelativeAge,
  searchClipboardItems,
  togglePinClipboardItem,
  type ClipboardItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { DomainMark, SourceAppMark } from '../../icons';
import {
  Button,
  EmptyState,
  RowItem,
  SearchInput,
  SegmentedTabs,
  SurfaceTray,
  type SegmentedTabItem,
} from '../../ui';
import type { ViewKeyboardAdapter } from '../types';

type ClipboardFilter = 'all' | 'links' | 'pinned';

const FILTER_TABS: ReadonlyArray<SegmentedTabItem<ClipboardFilter>> = [
  { id: 'all', label: 'All' },
  { id: 'links', label: 'Links' },
  { id: 'pinned', label: 'Pinned' },
];

/** Monochrome Hardware Paper Clipboard History inside the Beam panel. */
export function ClipboardView({
  items,
  selectedRowIndex,
  nowMs,
  onUpdateClipboard,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: {
  items: ClipboardItem[];
  selectedRowIndex: number;
  nowMs: number;
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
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
      copyToClipboard(item.content);
      if (shiftKey) {
        onFlashPill('Copied');
      } else {
        onFlashPill('Pasted');
        onCollapse();
      }
    },
    [onFlashPill, onCollapse]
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
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <SegmentedTabs
          items={FILTER_TABS}
          value={filter}
          onChange={setFilter}
          tone="ink"
          ariaLabel="Filter clipboard items"
        />

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Filter clips…"
          ariaLabel="Filter clipboard history"
          className="w-44"
        />
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<Clipboard className="h-4 w-4" strokeWidth={1.75} />}
          title={items.length === 0 ? 'Clipboard history empty' : 'No matching clips'}
          description={
            items.length === 0
              ? 'Copied links and snippets will appear here.'
              : 'Try a different keyword or reset the active filter.'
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
                Reset filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <SurfaceTray className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto">
          {visibleItems.map((item, idx) => {
            const urlHost = extractUrlHostname(item.content);
            return (
              <RowItem
                key={item.id}
                selected={idx === selectedRowIndex}
                title="Click to paste & collapse · Shift+Click to copy only"
                onClick={(e) => activateClip(item, e.shiftKey)}
                leading={
                  urlHost ? (
                    <DomainMark domain={urlHost} size={16} />
                  ) : (
                    <SourceAppMark app={item.sourceApp} size={16} />
                  )
                }
                primary={item.content}
                secondary={
                  <>
                    <span className="inline-flex items-center gap-1.5 text-ink/80">
                      <SourceAppMark app={item.sourceApp} size={12} />
                      {item.sourceApp}
                    </span>
                    <span>·</span>
                    <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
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
                        onClick={() => {
                          if (typeof window !== 'undefined') {
                            window.open(item.content, '_blank', 'noopener,noreferrer');
                          }
                          onFlashPill(`Opened ${urlHost}`);
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Copy without closing"
                      title="Copy without closing"
                      onClick={() => {
                        copyToClipboard(item.content);
                        onFlashPill('Copied');
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={item.pinned ? 'Unpin clip' : 'Pin clip'}
                      aria-pressed={item.pinned}
                      title={item.pinned ? 'Unpin' : 'Pin'}
                      onClick={() =>
                        onUpdateClipboard((prev) => togglePinClipboardItem(prev, item.id))
                      }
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
