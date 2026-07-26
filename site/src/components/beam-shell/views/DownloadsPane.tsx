'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, Copy, FolderOpen } from 'lucide-react';
import {
  formatBytes,
  groupDownloadsBySource,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { DomainMark, FileTypeMark } from '../../icons';
import { DOWNLOAD_DRAG_MIME } from './ShelfPane';

/** Borderless soft-fill domain groups for Downloads inside 620px × 360px. */
export function DownloadsPane({
  subTab,
  onChangeTab,
  shelfItems,
  downloads,
  onAddToShelf,
  onFlashPill,
}: {
  subTab: 'shelf' | 'downloads';
  onChangeTab: (tab: 'shelf' | 'downloads') => void;
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  onAddToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const [expandedDomains, setExpandedDomains] = useState<string[]>(() =>
    groups.map((g) => g.domain)
  );

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-paper p-0.5">
          <button
            type="button"
            onClick={() => onChangeTab('shelf')}
            className={`inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
              subTab === 'shelf' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${shelfItems.length > 0 ? 'bg-gold' : 'bg-hairline'}`} />
            Shelf ({shelfItems.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('downloads')}
            className={`inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
              subTab === 'downloads' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
            }`}
          >
            Downloads ({downloads.length})
          </button>
        </div>

        <span className="text-[11px] text-muted">Drag row onto Shelf tab or Pill</span>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        {groups.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-hairline bg-paper text-[12px] text-muted">
            No recent downloads
          </div>
        ) : (
          groups.map((group) => {
            const isOpen = expandedDomains.includes(group.domain);
            return (
              <div key={group.domain} className="rounded-lg border border-hairline bg-paper p-2">
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  className="flex h-7 w-full items-center justify-between px-1.5 text-left"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-[12px] font-semibold text-ink">
                    <DomainMark domain={group.domain} size={15} />
                    <span className="truncate">{group.domain}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-muted">
                    <span>{group.items.length}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-1.5 space-y-1">
                    {group.items.map((dl) => {
                      const onShelf = shelfItems.some((s) => s.path === dl.path);
                      return (
                        <div
                          key={dl.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(DOWNLOAD_DRAG_MIME, dl.id);
                            e.dataTransfer.setData('text/plain', dl.path);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          className="group flex cursor-grab items-center justify-between gap-2 rounded-md border border-hairline bg-surface px-2.5 py-1.5 transition-colors hover:bg-hover/45 active:cursor-grabbing"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <FileTypeMark fileName={dl.fileName} size={16} />
                            <div className="min-w-0">
                              <div className="truncate text-[12px] font-medium text-ink">
                                {dl.fileName}
                              </div>
                              <div className="truncate text-[11px] tabular-nums text-muted">
                                {formatBytes(dl.sizeBytes)} · {dl.category}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onFlashPill(`Revealed ${dl.fileName}`)}
                              aria-label="Reveal in Explorer"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-paper text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:text-ink"
                            >
                              <FolderOpen className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                copyToClipboard(dl.path);
                                onFlashPill(`Copied ${dl.fileName}`);
                              }}
                              aria-label="Copy file"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-paper text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:text-ink"
                            >
                              <Copy className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddToShelf(dl)}
                              disabled={onShelf}
                              className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink disabled:opacity-50"
                            >
                              {onShelf ? 'Added' : '+ Shelf'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
