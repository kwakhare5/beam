'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  GripVertical,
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

/** Left pane of FilesView: restart-proof file drop shelf with copy-all and drag-out. */
export function ShelfPane({
  shelfItems,
  downloads,
  filterQuery,
  selectedRowIndex,
  onUpdateShelf,
  onAddDownloadToShelf,
  onFlashPill,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  filterQuery: string;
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

  const visibleShelf = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return shelfItems;
    return shelfItems.filter((item) => item.name.toLowerCase().includes(q));
  }, [shelfItems, filterQuery]);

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
      className={`recessed-tray col-span-6 flex min-h-0 flex-col gap-2 rounded-lg p-2 transition-colors ${
        dragOver ? 'border-dashed border-ink bg-hover/50' : ''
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

      <div className="flex h-7 shrink-0 items-center justify-between gap-1.5 px-0.5">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[12px] font-semibold text-ink">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              shelfItems.length > 0 ? 'bg-gold' : 'bg-hairline'
            }`}
          />
          <span className="truncate">Shelf ({shelfItems.length})</span>
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {payload.count > 0 && (
            <div
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', payload.paths);
                e.dataTransfer.effectAllowed = 'copy';
                onFlashPill('Dragging all');
              }}
              title="Drag all shelf paths"
              className="btn-hairline inline-flex h-7 cursor-grab items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-ink active:cursor-grabbing"
            >
              <GripVertical className="h-3 w-3 text-muted" strokeWidth={1.75} />
              Drag all
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            <Upload className="h-3 w-3" strokeWidth={1.75} />
            Add
          </button>
        </div>
      </div>

      {undoSnapshot && (
        <div className="flex shrink-0 items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1 text-[11px]">
          <span className="truncate text-muted">Removed {undoSnapshot.item.name}</span>
          <button
            type="button"
            onClick={() => {
              onUpdateShelf((prev) =>
                restoreRemovedItem(prev, undoSnapshot.item, undoSnapshot.index)
              );
              setUndoSnapshot(null);
            }}
            className="btn-chip inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            <Undo2 className="h-3 w-3" strokeWidth={1.75} />
            Undo
          </button>
        </div>
      )}

      <div className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {visibleShelf.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-hairline bg-surface p-2 text-center text-[11.5px] text-muted">
            {dragOver
              ? 'Drop to stash'
              : filterQuery.trim()
                ? 'No matching shelf files'
                : 'Drop files or drag from Downloads'}
          </div>
        ) : (
          visibleShelf.map((item, idx) => {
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
                className={`group flex items-center justify-between gap-2 rounded-lg border bg-surface px-2 py-1.5 transition-colors ${
                  isSelected ? 'border-ink' : 'border-hairline hover:border-bevel'
                } ${item.missing ? 'opacity-65' : ''}`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileTypeMark fileName={item.name} isDir={item.isDir} size={16} />
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-medium text-ink">{item.name}</div>
                    <div className="flex items-center gap-1 text-[11px] tabular-nums text-muted">
                      <span>{formatBytes(item.sizeBytes)}</span>
                      {item.missing && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-orange">
                          · <AlertTriangle className="h-2.5 w-2.5" strokeWidth={1.75} /> Missing
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className={`shrink-0 items-center gap-1 ${
                    isSelected ? 'flex' : 'hidden group-hover:flex group-focus-within:flex'
                  }`}
                >
                  {!item.missing && (
                    <button
                      type="button"
                      onClick={() => onFlashPill(`Opened ${item.name}`)}
                      aria-label={`Open ${item.name}`}
                      className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                    >
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                  >
                    <X className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-1.5">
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
          className="btn-hairline inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink disabled:opacity-40"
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
  );
}
