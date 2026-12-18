'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pin } from 'lucide-react';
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

/** Searchable Clipboard History view with source-app marks and hover actions. */
export function ClipboardView({
  items,
  filterQuery,
  selectedRowIndex,
  nowMs,
  onClearSearch,
  onUpdateClipboard,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: {
  items: ClipboardItem[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  onClearSearch: () => void;
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [kindFilter, setKindFilter] = useState<'all' | 'link' | 'text'>('all');

  const visibleItems = useMemo(() => {
    const searched = searchClipboardItems(items, filterQuery);
    if (kindFilter === 'all') return searched;
    return searched.filter((item) => item.kind === kindFilter);
  }, [items, filterQuery, kindFilter]);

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
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2 text-[11.5px] text-muted">
        <div className="recessed-tray inline-flex items-center gap-0.5 rounded-lg p-0.5">
          {(['all', 'link', 'text'] as const).map((kind) => {
            const label = kind === 'all' ? 'All' : kind === 'link' ? 'Links' : 'Text';
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                  kindFilter === kind
                    ? 'btn-chip text-pink'
                    : 'btn-hairline border-transparent bg-transparent text-muted shadow-none hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <span className="tabular-nums text-muted">{visibleItems.length} saved</span>
      </div>

      <div className="beam-scroll recessed-tray min-h-0 flex-1 space-y-1.5 overflow-y-auto rounded-lg p-2">
        {visibleItems.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-hairline bg-surface p-3 text-center">
            <span className="text-[12px] text-muted">No matches</span>
            <button
              type="button"
              onClick={() => {
                setKindFilter('all');
                onClearSearch();
              }}
              className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              Clear search
            </button>
          </div>
        ) : (
          visibleItems.map((item, idx) => {
            const isSelected = idx === selectedRowIndex;
            const urlHost = extractUrlHostname(item.content);

            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                  isSelected
                    ? 'border-ink bg-surface'
                    : item.pinned
                      ? 'border-pink/35 bg-surface hover:border-pink/55'
                      : 'border-hairline bg-surface hover:border-bevel'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {urlHost && <DomainMark domain={urlHost} size={16} />}
                    <div className="truncate text-[12px] font-medium text-ink">
                      {item.content}
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] tabular-nums text-muted">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <SourceAppMark app={item.sourceApp} size={16} />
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

                <div
                  className={`shrink-0 items-center gap-1 ${
                    isSelected ? 'flex' : 'hidden group-hover:flex group-focus-within:flex'
                  }`}
                >
                  {urlHost && (
                    <a
                      href={item.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onFlashPill(`Opened ${urlHost}`)}
                      className="btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-cobalt"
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
                    className={`btn-chip inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                      item.pinned
                        ? 'border-pink/40 bg-pink/10 text-pink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Pin className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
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
