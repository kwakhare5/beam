'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pin, Search, X } from 'lucide-react';
import {
  extractUrlHostname,
  formatRelativeAge,
  searchClipboardItems,
  togglePinClipboardItem,
  type ClipboardItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { DomainMark, SourceAppMark } from '../../icons';
import type { ViewKeyboardAdapter } from '../types';

/** Borderless soft-fill Clipboard History with inline filter inside 620px × 360px. */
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
  const [kindFilter, setKindFilter] = useState<'all' | 'link' | 'text'>('all');
  const [query, setQuery] = useState('');

  const visibleItems = useMemo(() => {
    const searched = searchClipboardItems(items, query);
    if (kindFilter === 'all') return searched;
    return searched.filter((item) => item.kind === kindFilter);
  }, [items, query, kindFilter]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: visibleItems.length,
      onExecute: (idx, { shiftKey }) => {
        const item = visibleItems[idx];
        if (!item) return;
        copyToClipboard(item.content);
        if (shiftKey) {
          onFlashPill('Copied');
        } else {
          onFlashPill('Pasted');
          onCollapse();
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [visibleItems, onRegisterKeyboard, onFlashPill, onCollapse]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-paper p-0.5">
          {(['all', 'link', 'text'] as const).map((kind) => {
            const label = kind === 'all' ? 'All' : kind === 'link' ? 'Links' : 'Text';
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                  kindFilter === kind ? 'bg-surface text-pink shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex h-7 w-44 items-center gap-1.5 rounded-md border border-hairline bg-paper px-2 focus-within:border-cobalt/50 focus-within:ring-2 focus-within:ring-cobalt/15">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.75} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter clips…"
            aria-label="Filter clipboard history"
            className="min-w-0 flex-1 bg-transparent text-[11.5px] text-ink placeholder:text-muted/65 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="text-muted hover:text-ink"
            >
              <X className="h-3 w-3" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        {visibleItems.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-hairline bg-paper p-3 text-center">
            <span className="text-[12px] text-muted">No matching clips</span>
            {(query || kindFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setKindFilter('all');
                  setQuery('');
                }}
                className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Reset filter
              </button>
            )}
          </div>
        ) : (
          visibleItems.map((item, idx) => {
            const isSelected = idx === selectedRowIndex;
            const urlHost = extractUrlHostname(item.content);

            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between gap-2.5 rounded-lg border px-2.5 py-2 transition-colors ${
                  isSelected
                    ? 'border-cobalt/45 bg-hover ring-1 ring-cobalt/20'
                    : item.pinned
                      ? 'border-pink/30 bg-pink/5 hover:border-pink/45 hover:bg-pink/10'
                      : 'border-hairline bg-paper hover:border-bevel hover:bg-hover/75'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {urlHost && <DomainMark domain={urlHost} size={15} />}
                    <div className="truncate text-[12px] font-medium text-ink">
                      {item.content}
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] tabular-nums text-muted">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <SourceAppMark app={item.sourceApp} size={14} />
                      {item.sourceApp}
                    </span>
                    <span>·</span>
                    <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 font-semibold text-pink">
                        · <span className="h-1.5 w-1.5 rounded-full bg-pink" />
                        Pinned
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {urlHost && (
                    <a
                      href={item.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onFlashPill(`Opened ${urlHost}`)}
                      className={`inline-flex h-7 items-center gap-1 rounded-md border border-hairline bg-surface px-2 text-[11px] font-semibold text-cobalt transition-opacity duration-150 ${
                        isSelected
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                      }`}
                    >
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateClipboard((prev) => togglePinClipboardItem(prev, item.id))
                    }
                    aria-label={item.pinned ? 'Unpin' : 'Pin'}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                      item.pinned
                        ? 'border-pink/35 bg-pink/15 text-pink'
                        : 'border-hairline bg-surface text-muted hover:text-ink'
                    }`}
                  >
                    <Pin className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    title="Click to paste & collapse · Shift+Click to copy only"
                    onClick={(e) => {
                      copyToClipboard(item.content);
                      if (e.shiftKey) {
                        onFlashPill('Copied');
                      } else {
                        onFlashPill('Pasted');
                        onCollapse();
                      }
                    }}
                    className="btn-accent inline-flex h-7 items-center rounded-md bg-pink px-2.5 text-[11px] font-semibold text-white"
                  >
                    Paste
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
