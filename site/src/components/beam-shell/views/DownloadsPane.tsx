'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, Download, FolderOpen, Plus } from 'lucide-react';
import {
  formatBytes,
  groupDownloadsBySource,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { DomainMark, FileTypeMark } from '../../icons';
import { Button, EmptyState, RowItem, SurfaceTray } from '../../ui';
import { DOWNLOAD_DRAG_MIME } from './ShelfPane';

/** Right-column source-grouped Downloads tray with one-click + stash to Shelf. */
export function DownloadsPane({
  shelfItems,
  downloads,
  onAddToShelf,
  onFlashPill,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  onAddToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const [collapsedDomains, setCollapsedDomains] = useState<string[]>([]);

  const toggleDomain = (domain: string) => {
    setCollapsedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  return (
    <SurfaceTray className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        <span className="text-[12px] font-semibold tabular-nums text-ink">
          Downloads ({downloads.length})
        </span>
        <span className="text-[11px] text-muted">Click + to stash</span>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        {groups.length === 0 ? (
          <EmptyState
            icon={<Download className="h-4 w-4" strokeWidth={1.75} />}
            title="No recent downloads"
            description="Downloads appear here grouped by source site"
            className="h-full border-0 bg-transparent p-3"
          />
        ) : (
          groups.map((group) => {
            const isOpen = !collapsedDomains.includes(group.domain);
            return (
              <div key={group.domain} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  className="flex h-6 w-full items-center justify-between rounded-md px-1 text-left transition-colors hover:bg-hover/70"
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                    <DomainMark domain={group.domain} size={14} />
                    <span className="truncate">{group.domain}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-muted">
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
                  <div className="space-y-1.5">
                    {group.items.map((dl) => {
                      const normalizedPath = dl.path.trim().toLowerCase();
                      const onShelf = shelfItems.some(
                        (s) => s.path.trim().toLowerCase() === normalizedPath
                      );
                      return (
                        <div
                          key={dl.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(DOWNLOAD_DRAG_MIME, dl.id);
                            e.dataTransfer.setData('text/plain', dl.path);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          className="cursor-grab active:cursor-grabbing"
                        >
                          <RowItem
                            title={dl.path}
                            onClick={() => onFlashPill(`Opened ${dl.fileName}`)}
                            leading={<FileTypeMark fileName={dl.fileName} size={17} />}
                            primary={dl.fileName}
                            secondary={formatBytes(dl.sizeBytes)}
                            className="cursor-grab active:cursor-grabbing"
                            actions={
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onFlashPill(`Revealed ${dl.fileName}`)}
                                  aria-label={`Reveal ${dl.fileName}`}
                                  title="Reveal in Explorer"
                                >
                                  <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    copyToClipboard(dl.path);
                                    onFlashPill(`Copied ${dl.fileName}`);
                                  }}
                                  aria-label={`Copy path for ${dl.fileName}`}
                                  title="Copy path"
                                >
                                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </Button>
                                <Button
                                  variant="secondary"
                                  tone="gold"
                                  size="icon"
                                  onClick={() => onAddToShelf(dl)}
                                  disabled={onShelf}
                                  aria-label={
                                    onShelf
                                      ? `${dl.fileName} already on shelf`
                                      : `Add ${dl.fileName} to shelf`
                                  }
                                  title={onShelf ? 'Already on shelf' : 'Add to shelf'}
                                  className={
                                    onShelf
                                      ? '!border-gold/30 !bg-gold/10 !text-gold disabled:!opacity-100'
                                      : undefined
                                  }
                                >
                                  {onShelf ? (
                                    <Check className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                                  ) : (
                                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                                  )}
                                </Button>
                              </>
                            }
                          />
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
    </SurfaceTray>
  );
}
