'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, Copy, ExternalLink, FolderOpen, Info } from 'lucide-react';
import {
  formatBytes,
  groupDownloadsBySource,
  parseZoneIdentifier,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { DomainMark, FileTypeMark } from '../../icons';
import { DOWNLOAD_DRAG_MIME } from './ShelfPane';

/** Right pane of FilesView: downloads grouped by NTFS Zone.Identifier origin domain. */
export function DownloadsPane({
  shelfItems,
  downloads,
  filterQuery,
  onAddToShelf,
  onFlashPill,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  filterQuery: string;
  onAddToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
  const [inspectedDownloadId, setInspectedDownloadId] = useState<string | null>(null);

  const groups = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const filtered = q
      ? downloads.filter(
          (d) =>
            d.fileName.toLowerCase().includes(q) ||
            d.sourceDomain.toLowerCase().includes(q)
        )
      : downloads;
    return groupDownloadsBySource(filtered);
  }, [downloads, filterQuery]);

  const [expandedDomains, setExpandedDomains] = useState<string[]>(() =>
    groups[0] ? [groups[0].domain] : []
  );

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  return (
    <div className="recessed-tray col-span-6 flex min-h-0 flex-col gap-2 rounded-lg p-2">
      <div className="flex h-7 shrink-0 items-center justify-between px-0.5">
        <span className="text-[12px] font-semibold text-ink">Downloads</span>
        <span className="text-[11px] tabular-nums text-muted">Drag to Shelf</span>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {groups.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-hairline bg-surface text-[11.5px] text-muted">
            No matching downloads
          </div>
        ) : (
          groups.map((group) => {
            const isOpen = expandedDomains.includes(group.domain) || Boolean(filterQuery.trim());
            return (
              <div key={group.domain} className="rounded-lg border border-hairline bg-surface">
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  className="flex h-7 w-full items-center justify-between px-2 text-left"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-semibold text-ink">
                    <DomainMark domain={group.domain} size={16} />
                    <span className="truncate">{group.domain}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-muted">
                    <span>{group.items.length}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-1 border-t border-hairline p-1.5">
                    {group.items.map((dl) => {
                      const zone = parseZoneIdentifier(dl.zoneIdentifierRaw ?? '');
                      const onShelf = shelfItems.some((s) => s.path === dl.path);
                      const isInspected = inspectedDownloadId === dl.id;
                      const zoneTooltip = [
                        zone.zoneId !== undefined ? `ZoneId=${zone.zoneId}` : null,
                        zone.hostUrl ? `HostUrl=${zone.hostUrl}` : null,
                        zone.referrerUrl ? `ReferrerUrl=${zone.referrerUrl}` : null,
                      ]
                        .filter(Boolean)
                        .join('\n');

                      return (
                        <div
                          key={dl.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(DOWNLOAD_DRAG_MIME, dl.id);
                            e.dataTransfer.setData('text/plain', dl.path);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          title={zoneTooltip || dl.path}
                          className="group cursor-grab rounded-lg px-1.5 py-1 transition-colors hover:bg-paper active:cursor-grabbing"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setInspectedDownloadId((cur) => (cur === dl.id ? null : dl.id))
                              }
                              className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            >
                              <FileTypeMark fileName={dl.fileName} size={16} />
                              <div className="min-w-0">
                                <div className="truncate text-[11.5px] font-medium text-ink">
                                  {dl.fileName}
                                </div>
                                <div className="flex items-center gap-1 truncate text-[11px] tabular-nums text-muted">
                                  <span>{formatBytes(dl.sizeBytes)}</span>
                                  {(zone.hostUrl || zone.referrerUrl) && (
                                    <span className="inline-flex items-center gap-0.5 text-muted">
                                      · <Info className="h-2.5 w-2.5" strokeWidth={1.75} /> Zone
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>

                            <div className="hidden shrink-0 items-center gap-1 group-hover:flex group-focus-within:flex">
                              <button
                                type="button"
                                onClick={() => onFlashPill(`Opened ${dl.fileName}`)}
                                aria-label="Open file"
                                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                              >
                                <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                              </button>
                              <button
                                type="button"
                                onClick={() => onFlashPill(`Revealed ${dl.fileName}`)}
                                aria-label="Reveal in Explorer"
                                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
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
                                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                              >
                                <Copy className="h-3 w-3" strokeWidth={1.75} />
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddToShelf(dl)}
                                disabled={onShelf}
                                className="btn-chip inline-flex h-7 items-center rounded-md px-2 text-[11px] font-semibold text-ink disabled:opacity-50"
                              >
                                {onShelf ? 'Added' : '+ Shelf'}
                              </button>
                            </div>
                          </div>

                          {isInspected && (zone.zoneId !== undefined || zone.hostUrl || zone.referrerUrl) && (
                            <div className="mt-1 space-y-0.5 rounded-lg border border-hairline bg-surface px-2 py-1 text-[11px] text-muted">
                              {zone.zoneId !== undefined && (
                                <div>
                                  <span className="font-semibold text-ink">ZoneId: </span>
                                  {zone.zoneId} (Internet)
                                </div>
                              )}
                              {zone.hostUrl && (
                                <div className="break-all">
                                  <span className="font-semibold text-ink">HostUrl: </span>
                                  {zone.hostUrl}
                                </div>
                              )}
                              {zone.referrerUrl && (
                                <div className="break-all">
                                  <span className="font-semibold text-ink">ReferrerUrl: </span>
                                  {zone.referrerUrl}
                                </div>
                              )}
                            </div>
                          )}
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
