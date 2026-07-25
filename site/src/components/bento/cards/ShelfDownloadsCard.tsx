'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, Copy } from 'lucide-react';
import {
  addShelfItems,
  formatBytes,
  formatCopyAllPayload,
  groupDownloadsBySource,
  markMissingPaths,
  parseZoneIdentifier,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { SEED_ANCHOR_MS, SEED_SHELF_ITEMS, buildSeedDownloads } from '../../beam-shell/seed-data';
import { DomainMark, FileTypeMark } from '../../icons';

/** Interactive Paired Shelf + Source-Grouped Downloads card in the Bento grid. */
export function ShelfDownloadsCard() {
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(SEED_SHELF_ITEMS);
  const [copiedAll, setCopiedAll] = useState(false);
  const [expandedDomains, setExpandedDomains] = useState<string[]>(['github.com']);

  const downloads = useMemo(
    () => buildSeedDownloads(SEED_ANCHOR_MS).filter((d) => d.sourceDomain !== 'discord.com'),
    []
  );
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const copyPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);

  useEffect(() => {
    if (!copiedAll) return;
    const t = window.setTimeout(() => setCopiedAll(false), 1600);
    return () => window.clearTimeout(t);
  }, [copiedAll]);

  const handleToggleMissingCheck = () => {
    setShelfItems((prev) => {
      const hasMissing = prev.some((item) => item.missing);
      const presentPaths = new Set(prev.map((item) => item.path));
      if (!hasMissing) {
        presentPaths.delete('C:\\Users\\karan\\Downloads\\old-export.zip');
      }
      return markMissingPaths(prev, presentPaths);
    });
  };

  const handleAddDownloadToShelf = (dl: DownloadItem) => {
    const item: ShelfItem = {
      id: `bento-dl-${dl.id}`,
      path: dl.path,
      name: dl.fileName,
      sizeBytes: dl.sizeBytes,
      isDir: false,
      missing: false,
      addedAtMs: SEED_ANCHOR_MS,
    };
    setShelfItems((prev) => addShelfItems(prev, [item]));
  };

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  const hasMissing = shelfItems.some((item) => item.missing);

  return (
    <div className="grid grid-cols-1 gap-2.5 text-ink sm:grid-cols-2">
      {/* Left: Persistent Shelf */}
      <div className="recessed-tray flex flex-col justify-between rounded-lg p-2.5">
        <div>
          <div className="mb-2 flex h-7 items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-ink">
              Shelf ({shelfItems.length})
            </span>
            <button
              type="button"
              onClick={handleToggleMissingCheck}
              className={`btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                hasMissing ? 'border-orange/45 text-orange' : 'text-ink'
              }`}
            >
              Missing
            </button>
          </div>

          <div className="space-y-1.5">
            {shelfItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1.5 ${
                  item.missing ? 'opacity-75' : ''
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileTypeMark fileName={item.name} isDir={item.isDir} size={16} />
                  <span className="truncate text-[11.5px] font-medium text-ink">{item.name}</span>
                </span>
                {item.missing ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-orange">
                    <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                    Missing
                  </span>
                ) : (
                  <span className="shrink-0 text-[11px] tabular-nums text-muted">
                    {formatBytes(item.sizeBytes)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-hairline pt-2">
          <span className="text-[11px] text-muted">0 MB duplicated</span>
          <button
            type="button"
            onClick={() => {
              if (copyPayload.count === 0) return;
              copyToClipboard(copyPayload.paths);
              setCopiedAll(true);
            }}
            disabled={copyPayload.count === 0}
            className="btn-accent inline-flex h-7 items-center gap-1 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-ink disabled:opacity-40"
          >
            {copiedAll ? (
              <>
                <Check className="h-3 w-3 text-ink" strokeWidth={2} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                <span>Copy all ({copyPayload.count})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right: Source-Grouped Downloads */}
      <div className="recessed-tray flex flex-col rounded-lg p-2.5">
        <div className="mb-2 flex h-7 items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-ink">Downloads</span>
          <span className="text-[11px] text-muted">Zone.Identifier</span>
        </div>

        <div className="space-y-1.5">
          {groups.map((group) => {
            const isOpen = expandedDomains.includes(group.domain);
            return (
              <div key={group.domain} className="rounded-lg border border-hairline bg-surface">
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  className="flex h-7 w-full items-center justify-between px-2.5 text-left"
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
                      return (
                        <div
                          key={dl.id}
                          className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-paper"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <FileTypeMark fileName={dl.fileName} size={16} />
                            <div className="min-w-0">
                              <div className="truncate text-[11.5px] font-medium text-ink">
                                {dl.fileName}
                              </div>
                              <div className="truncate text-[11px] tabular-nums text-muted">
                                {formatBytes(dl.sizeBytes)}
                                {zone.zoneId !== undefined ? ` · ZoneId=${zone.zoneId}` : ''}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddDownloadToShelf(dl)}
                            disabled={onShelf}
                            className="btn-chip h-7 shrink-0 rounded-md px-2.5 text-[11px] font-semibold text-ink disabled:opacity-50"
                          >
                            {onShelf ? 'Added' : '+ Shelf'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
