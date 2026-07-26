'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  addShelfItems,
  clearShelf,
  formatBytes,
  formatCopyAllPayload,
  removeShelfItem,
  restoreRemovedItem,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { FileTypeMark } from '../../icons';
import { filesToShelfItems } from '../seed-data';

export const DOWNLOAD_DRAG_MIME = 'application/x-beam-download-id';

/** Borderless soft-fill File Shelf inside 620px × 360px. */
export function ShelfPane({
  subTab,
  onChangeTab,
  shelfItems,
  downloads,
  selectedRowIndex,
  onUpdateShelf,
  onAddDownloadToShelf,
  onFlashPill,
}: {
  subTab: 'shelf' | 'downloads';
  onChangeTab: (tab: 'shelf' | 'downloads') => void;
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  selectedRowIndex: number;
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  onAddDownloadToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<{ item: ShelfItem; index: number } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!undoSnapshot) return;
    const t = window.setTimeout(() => setUndoSnapshot(null), 5000);
    return () => window.clearTimeout(t);
  }, [undoSnapshot]);

  useEffect(() => {
    if (!clearArmed) return;
    const t = window.setTimeout(() => setClearArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [clearArmed]);

  useEffect(() => {
    if (!copiedAll) return;
    const t = window.setTimeout(() => setCopiedAll(false), 1500);
    return () => window.clearTimeout(t);
  }, [copiedAll]);

  const addFilesFromList = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const incoming = filesToShelfItems(files, 'drop');
    onUpdateShelf((prev) => addShelfItems(prev, incoming));
    onFlashPill(`${incoming.length} added`);
  };

  const handleRemove = (id: string) => {
    onUpdateShelf((prev) => {
      const res = removeShelfItem(prev, id);
      if (res.removed) setUndoSnapshot({ item: res.removed, index: res.index });
      return res.items;
    });
  };

  const payload = formatCopyAllPayload(shelfItems);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const dlId = e.dataTransfer.getData(DOWNLOAD_DRAG_MIME);
        if (dlId) {
          const match = downloads.find((d) => d.id === dlId);
          if (match) {
            onAddDownloadToShelf(match);
            return;
          }
        }
        addFilesFromList(e.dataTransfer.files);
      }}
      className={`flex h-full min-h-0 flex-col gap-2.5 rounded-lg transition-colors ${
        dragOver ? 'bg-paper/80 ring-2 ring-dashed ring-gold/60' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          addFilesFromList(e.target.files);
          e.target.value = '';
        }}
      />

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

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-hairline inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            <Upload className="h-3 w-3" strokeWidth={1.75} />
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              if (!clearArmed) {
                setClearArmed(true);
                return;
              }
              onUpdateShelf(clearShelf());
              setClearArmed(false);
            }}
            disabled={shelfItems.length === 0}
            className="btn-hairline inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-muted hover:text-ink disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" strokeWidth={1.75} />
            {clearArmed ? 'Confirm?' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (payload.count === 0) return;
              copyToClipboard(payload.paths);
              setCopiedAll(true);
              onFlashPill(`Copied ${payload.count} files`);
            }}
            disabled={payload.count === 0}
            className="btn-accent inline-flex h-7 items-center gap-1 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-ink disabled:opacity-40"
          >
            {copiedAll ? (
              <>
                <Check className="h-3 w-3 text-ink" strokeWidth={2.25} />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                Copy all ({payload.count})
              </>
            )}
          </button>
        </div>
      </div>

      {undoSnapshot && (
        <div className="flex shrink-0 items-center justify-between gap-2 rounded-lg border border-hairline bg-paper px-2.5 py-1.5 text-[11px]">
          <span className="truncate text-muted">Removed {undoSnapshot.item.name}</span>
          <button
            type="button"
            onClick={() => {
              onUpdateShelf((prev) =>
                restoreRemovedItem(prev, undoSnapshot.item, undoSnapshot.index)
              );
              setUndoSnapshot(null);
            }}
            className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-hairline bg-surface px-2 text-[11px] font-semibold text-ink"
          >
            <Undo2 className="h-3 w-3" strokeWidth={1.75} />
            Undo
          </button>
        </div>
      )}

      <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        {shelfItems.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-hairline bg-paper p-3 text-center text-[12px] text-muted">
            {dragOver ? 'Drop to stash on Shelf' : 'Drop files anywhere here or onto the pill'}
          </div>
        ) : (
          shelfItems.map((item, idx) => {
            const isSelected = idx === selectedRowIndex;
            return (
              <div
                key={item.id}
                draggable={!item.missing}
                title={item.path}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item.path);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className={`group flex items-center justify-between gap-3 rounded-lg border px-2.5 py-2 transition-colors ${
                  isSelected
                    ? 'border-cobalt/45 bg-hover ring-1 ring-cobalt/20'
                    : 'border-hairline bg-paper hover:border-bevel hover:bg-hover/75'
                } ${item.missing ? 'opacity-65' : ''}`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <FileTypeMark fileName={item.name} isDir={item.isDir} size={18} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[12.5px] font-medium text-ink">
                        {item.name}
                      </span>
                      {item.missing && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-orange">
                          <AlertTriangle className="h-3 w-3" strokeWidth={1.75} /> Missing
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[11px] tabular-nums text-muted">
                      {formatBytes(item.sizeBytes)} · {item.path}
                    </div>
                  </div>
                </div>

                <div
                  className={`flex shrink-0 items-center gap-1 transition-opacity duration-150 ${
                    isSelected
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                  }`}
                >
                  {!item.missing && (
                    <button
                      type="button"
                      onClick={() => onFlashPill(`Opened ${item.name}`)}
                      aria-label={`Open ${item.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-surface text-muted hover:text-ink"
                    >
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-surface text-muted hover:text-ink"
                  >
                    <X className="h-3 w-3" strokeWidth={1.75} />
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
