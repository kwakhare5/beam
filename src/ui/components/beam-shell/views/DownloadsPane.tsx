'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, Download, FolderOpen, Plus } from 'lucide-react';
import {
  formatBytes,
  groupDownloadsBySource,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { DomainMark, FileTypeMark } from '@ui/components/icons';
import { Button, EmptyState, RowItem, SurfaceList } from '@ui/components/ui';
import { DOWNLOAD_DRAG_MIME } from '../BeamRail';

/** Right-column source-grouped Downloads tray with one-click + stash to Shelf. */
export function DownloadsPane({
  shelfItems,
  downloads,
  onAddToShelf,
  onOpenPath,
  onRevealPath,
  onCopyPath,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  onAddToShelf: (dl: DownloadItem) => void;
  onOpenPath: (path: string, name: string) => void;
  onRevealPath: (path: string, name: string) => void;
  onCopyPath: (path: string, name: string) => void;
}) {
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const [collapsedDomains, setCollapsedDomains] = useState<string[]>([]);

  const toggleDomain = (domain: string) => {
    setCollapsedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain],
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-hairline bg-surface">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-paper px-2.5 py-2">
        <span className="text-[12px] font-semibold tabular-nums text-ink">
          Downloads ({downloads.length})
        </span>
      </div>

      <p className="shrink-0 border-b border-hairline bg-paper/60 px-2.5 py-1 text-[10px] text-muted">
        Recent downloads - Add to Shelf with +
      </p>

      <div className="beam-scroll min-h-0 flex-1 divide-y divide-hairline overflow-y-auto">
        {groups.length === 0 ? (
          <EmptyState
            icon={<Download className="h-4 w-4" strokeWidth={1.75} />}
            title="No recent downloads"
            description="New downloads appear here by site"
            className="h-full border-0 bg-transparent p-3"
          />
        ) : (
          groups.map((group) => {
            const isOpen = !collapsedDomains.includes(group.domain);
            return (
              <div key={group.domain}>
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  aria-expanded={isOpen}
                  className={`flex w-full items-center justify-between bg-paper/60 px-2.5 py-1.5 text-left transition-colors hover:bg-[rgba(29,29,31,0.06)] ${
                    isOpen ? 'border-b border-hairline' : ''
                  }`}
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
                  <SurfaceList className="rounded-none border-0">
                    {group.items.map((dl) => {
                      const normalizedPath = dl.path.trim().toLowerCase();
                      const onShelf = shelfItems.some(
                        (s) => s.path.trim().toLowerCase() === normalizedPath,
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
                            onClick={() => onOpenPath(dl.path, dl.fileName)}
                            leading={<FileTypeMark fileName={dl.fileName} size={17} />}
                            primary={dl.fileName}
                            secondary={formatBytes(dl.sizeBytes)}
                            className="cursor-grab active:cursor-grabbing"
                            actions={
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onRevealPath(dl.path, dl.fileName)}
                                  aria-label={`Show ${dl.fileName} in Explorer`}
                                  title="Show in Explorer"
                                >
                                  <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onCopyPath(dl.path, dl.fileName)}
                                  aria-label={`Copy path for ${dl.fileName}`}
                                  title="Copy path"
                                >
                                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </Button>
                                <Button
                                  variant="secondary"
                                  tone="ink"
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
                                      ? '!border-bevel !bg-surface !text-ink disabled:!opacity-100'
                                      : undefined
                                  }
                                >
                                  {onShelf ? (
                                    <Check className="h-3.5 w-3.5 text-ink" strokeWidth={2} />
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
                  </SurfaceList>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
