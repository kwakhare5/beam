'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pin } from 'lucide-react';
import {
  extractUrlHostname,
  formatRelativeAge,
  togglePinClipboardItem,
  type ClipboardItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { SEED_ANCHOR_MS, buildSeedClipboardItems } from '../../beam-shell/seed-data';
import { DomainMark, SourceAppMark } from '../../icons';

/** Interactive Clipboard History card in the Bento grid. */
export function ClipboardCard() {
  const [filter, setFilter] = useState<'all' | 'link' | 'text'>('all');
  const [items, setItems] = useState<ClipboardItem[]>(() =>
    buildSeedClipboardItems(SEED_ANCHOR_MS).slice(0, 3)
  );
  const [pastedId, setPastedId] = useState<string | null>(null);

  useEffect(() => {
    if (!pastedId) return;
    const t = window.setTimeout(() => setPastedId(null), 1400);
    return () => window.clearTimeout(t);
  }, [pastedId]);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.kind === filter);
  }, [items, filter]);

  return (
    <div className="recessed-tray space-y-2 rounded-lg p-3 text-ink">
      <div className="flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter clipboard type"
          className="inline-flex rounded-lg border border-hairline bg-surface p-0.5"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'link', label: 'Links' },
              { id: 'text', label: 'Text' },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                filter === chip.id
                  ? 'bg-paper text-pink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] tabular-nums text-muted">
          {visibleItems.length} saved
        </span>
      </div>

      <div className="space-y-1.5">
        {visibleItems.map((item) => {
          const isPasted = pastedId === item.id;
          const urlHost = extractUrlHostname(item.content);
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {urlHost && <DomainMark domain={urlHost} size={16} />}
                  <div className="truncate text-[12px] font-medium text-ink">{item.content}</div>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] tabular-nums text-muted">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <SourceAppMark app={item.sourceApp} size={16} />
                    {item.sourceApp}
                  </span>
                  <span>·</span>
                  <span>{formatRelativeAge(item.createdAtMs, SEED_ANCHOR_MS)}</span>
                  {item.pinned && (
                    <>
                      <span>·</span>
                      <span className="font-semibold text-pink">Pinned</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setItems((prev) => togglePinClipboardItem(prev, item.id))}
                  aria-label={item.pinned ? 'Unpin item' : 'Pin item'}
                  aria-pressed={item.pinned}
                  className={`btn-chip inline-flex h-7 w-7 items-center justify-center rounded-md ${
                    item.pinned
                      ? 'border-pink/45 bg-pink/12 text-pink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Pin className="h-3 w-3" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    copyToClipboard(item.content);
                    setPastedId(item.id);
                  }}
                  className={`h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                    item.pinned || isPasted
                      ? 'btn-accent bg-pink text-white'
                      : 'btn-chip text-pink'
                  }`}
                >
                  {isPasted ? 'Pasted' : 'Paste'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
