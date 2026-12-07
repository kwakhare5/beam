'use client';

import { useMemo } from 'react';
import { Check, ChevronDown, Copy, Download, FolderOpen, Plus } from 'lucide-react';
import {
  formatBytes,
  groupDownloadsBySource,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { DomainMark, FileTypeMark } from '@ui/components/icons';
import { Button, EmptyState, RowItem, SurfaceList } from '@ui/components/ui';
import { DOWNLOAD_DRAG_MIME } from '../types';

export function DownloadsPane({
  shelfItems,
  downloads,
  selectedRowIndex,
  collapsedDomains,
  onCollapsedDomainsChange,
  onAddToShelf,
  onOpenPath,
  onRevealPath,
  onCopyPath,
  hideHeader = false,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  selectedRowIndex: number;
  collapsedDomains: string[];
  onCollapsedDomainsChange: React.Dispatch<React.SetStateAction<string[]>>;
  onAddToShelf: (dl: DownloadItem) => void;
  onOpenPath: (path: string, name: string) => void;
  onRevealPath: (path: string, name: string) => void;
  onCopyPath: (path: string, name: string) => void;
  hideHeader?: boolean;
}) {
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const visibleDownloads = groups.filter((group) => !collapsedDomains.includes(group.domain)).flatMap((group) => group.items);

  const toggleDomain = (domain: string) => {
    onCollapsedDomainsChange((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain],
    );
  };

  return (
    <div className="card-elevated flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      {!hideHeader && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline px-3 py-2.5">
          <span className="inline-flex min-w-0 items-center gap-2 text-[13px] font-semibold tracking-tight text-ink">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-feature-files-bg text-feature-files">
              <Download className="h-3.5 w-3.5" strokeWidth={1.85} />
            </span>
            <span className="truncate">Downloads</span>
            <span className="rounded-full bg-paper px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted">{downloads.length}</span>
          </span>
        </div>
      )}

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
                  className={`flex w-full items-center justify-between bg-paper/40 px-3 py-2 text-left transition-colors hover:bg-[rgba(29,29,31,0.06)] focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cobalt motion-reduce:transition-none ${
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
                      className={`h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none ${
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
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && event.defaultPrevented) event.stopPropagation();
                          }}
                          className="cursor-grab active:cursor-grabbing"
                        >
                          <RowItem
                            selected={visibleDownloads[Math.min(selectedRowIndex, visibleDownloads.length - 1)]?.id === dl.id}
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
