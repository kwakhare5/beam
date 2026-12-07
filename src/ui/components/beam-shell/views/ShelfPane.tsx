'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  Layers,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatBytes,
  formatCopyAllPayload,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { FileTypeMark } from '@ui/components/icons';
import { Button, EmptyState, RowItem, SurfaceList } from '@ui/components/ui';
import { DOWNLOAD_DRAG_MIME } from '../types';

export function ShelfPane({
  shelfItems,
  downloads,
  selectedRowIndex,
  supportsFilePicker,
  simulatedActions,
  hasNativeDrag,
  onAddFiles,
  onPickFiles,
  onRemoveItem,
  onRestoreItem,
  onClearShelf,
  onCopyAll,
  onStartDrag,
  onOpenPath,
  onRevealPath,
  onAddDownloadToShelf,
  hideHeader = false,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  selectedRowIndex: number;
  supportsFilePicker: boolean;
  simulatedActions: boolean;
  hasNativeDrag: boolean;
  onAddFiles: (files: FileList) => void;
  onPickFiles: () => void;
  onRemoveItem: (id: string) => Promise<{ removed: ShelfItem | null; index: number }>;
  onRestoreItem: (item: ShelfItem, index?: number) => void;
  onClearShelf: () => void;
  onCopyAll: () => Promise<boolean>;
  onStartDrag: (paths: string[]) => void;
  onOpenPath: (path: string, name: string) => void;
  onRevealPath: (path: string, name: string) => void;
  onAddDownloadToShelf: (dl: DownloadItem) => void;
  hideHeader?: boolean;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<{ item: ShelfItem; index: number } | null>(
    null,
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
    onAddFiles(files);
  };

  const handleOpenPicker = () => {
    if (supportsFilePicker) {
      onPickFiles();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleRemove = async (id: string) => {
    const res = await onRemoveItem(id);
    if (res.removed) {
      setUndoSnapshot({ item: res.removed, index: res.index });
    }
  };

  const payload = formatCopyAllPayload(shelfItems);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragOver(false);
        }
      }}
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
      className={`card-elevated flex h-full min-h-0 min-w-0 flex-col overflow-hidden transition-colors motion-reduce:transition-none ${
        dragOver ? 'bg-feature-files-bg ring-2 ring-feature-files/45' : ''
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

      {shelfItems.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-hairline px-3 py-2">
          {!hideHeader ? (
            <span className="inline-flex min-w-0 items-center gap-2 text-[13px] font-semibold tracking-tight text-ink">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-feature-files-bg text-feature-files">
                <Layers className="h-3.5 w-3.5" strokeWidth={1.85} />
              </span>
              <span className="truncate" title={`${shelfItems.length} shelf items`}>Shelf</span>
              <span className="rounded-full bg-paper px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted">{shelfItems.length}</span>
            </span>
          ) : (
            <span className="text-[11px] font-medium text-muted">Drag out or copy paths</span>
          )}

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="secondary"
              size="xs"
              onClick={handleOpenPicker}
              aria-label="Add files to shelf"
              title="Add files to shelf"
              data-add-files
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
              Add files
            </Button>
            <Button
              variant="secondary"
              size={clearArmed ? 'xs' : 'xs-icon'}
              onClick={() => {
                if (!clearArmed) {
                  setClearArmed(true);
                  return;
                }
                onClearShelf();
                setClearArmed(false);
              }}
              aria-label={clearArmed ? 'Confirm clear shelf' : 'Clear shelf'}
              title="Clear shelf entries; original files stay in place"
            >
              {clearArmed ? 'Clear shelf?' : <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
            </Button>
            <Button
              variant="primary"
              tone="rose"
              size="xs"
              title="Copy all file paths"
              onClick={() => {
                if (payload.count === 0) return;
                void onCopyAll().then((ok) => {
                  if (ok) setCopiedAll(true);
                });
              }}
              disabled={payload.count === 0}
            >
              {copiedAll ? (
                <>
                  <Check className="h-3 w-3" strokeWidth={2.25} />
                  {simulatedActions ? 'Demo: Copied' : 'Copied'}
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" strokeWidth={1.75} />
                  Copy paths
                </>
              )}
            </Button>
          </div>
        </div>
      )}


      {undoSnapshot && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-paper/60 px-2.5 py-1 text-[11px]">
          <span className="truncate text-muted">Removed {undoSnapshot.item.name}</span>
          <Button
            variant="secondary"
            size="sm"
            data-files-undo
            onClick={() => {
              onRestoreItem(undoSnapshot.item, undoSnapshot.index);
              setUndoSnapshot(null);
            }}
          >
            <Undo2 className="h-3 w-3" strokeWidth={1.75} />
            Undo
          </Button>
        </div>
      )}

      <div className="beam-scroll flex-1 min-h-0 overflow-y-auto">
        {shelfItems.length === 0 ? (
          <EmptyState
            icon={<Upload className="h-4 w-4" strokeWidth={1.75} />}
            title={dragOver ? 'Drop to add' : 'Drop files here or on the pill'}
            description="Keep files handy here, or add a download with +"
            action={
              <Button variant="primary" tone="rose" size="sm" onClick={handleOpenPicker} data-add-files>
                <Upload className="h-3 w-3" strokeWidth={1.75} />
                Add files
              </Button>
            }
            className="h-full border-0 bg-transparent p-3"
          />
        ) : (
          <SurfaceList className="rounded-none border-0">
            {shelfItems.map((item, idx) => {
              const isSelected = idx === selectedRowIndex;
              return (
                <div
                  key={item.id}
                  draggable={!item.missing}
                  onDragStart={(e) => {
                    if (item.missing) return;
                    if (hasNativeDrag) {
                      e.preventDefault();
                      onStartDrag([item.path]);
                      return;
                    }
                    e.dataTransfer.setData('text/plain', item.path);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                >
                  <RowItem
                    selected={isSelected}
                    muted={item.missing}
                    title={item.path}
                    onClick={item.missing ? undefined : () => onOpenPath(item.path, item.name)}
                    leading={<FileTypeMark fileName={item.name} isDir={item.isDir} size={17} />}
                    primary={item.name}
                    secondary={
                      <>
                        <span>{formatBytes(item.sizeBytes)}</span>
                        {item.missing && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-feature-today-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-today">
                            <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                            Missing: file may have moved; remove this shortcut or restore the file
                          </span>
                        )}
                      </>
                    }
                    actions={
                      <>
                        {!item.missing && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenPath(item.path, item.name)}
                            aria-label={`Open ${item.name}`}
                            title={`Open ${item.name}`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        )}
                        {!item.missing && (
                          <Button variant="ghost" size="icon" onClick={() => onRevealPath(item.path, item.name)}
                            aria-label={`Show ${item.name} in Explorer`} title="Show in Explorer">
                            <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => void handleRemove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          title={`Remove ${item.name}`}
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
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
    </div>
  );
}
