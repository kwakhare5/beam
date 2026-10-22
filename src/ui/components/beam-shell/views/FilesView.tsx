'use client';

import { useEffect } from 'react';
import type { DownloadItem, ShelfItem } from '@core/index.ts';
import type { ViewKeyboardAdapter } from '../types';
import { DownloadsPane } from './DownloadsPane';
import { ShelfPane } from './ShelfPane';

export function FilesView({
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
  onAddDownloadToShelf,
  onOpenPath,
  onRevealPath,
  onCopyPath,
  onRegisterKeyboard,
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
  onAddDownloadToShelf: (dlId: string) => void;
  onOpenPath: (path: string, name: string) => void;
  onRevealPath: (path: string, name: string) => void;
  onCopyPath: (path: string, name: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  useEffect(() => {
    onRegisterKeyboard({
      rowCount: shelfItems.length,
      onExecute: (idx, { shiftKey }) => {
        const item = shelfItems[idx];
        if (!item || item.missing) return;
        if (shiftKey) {
          onCopyPath(item.path, item.name);
        } else {
          onOpenPath(item.path, item.name);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [shelfItems, onRegisterKeyboard, onCopyPath, onOpenPath]);

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] overflow-hidden rounded-[18px] border border-hairline bg-white">
      <ShelfPane
        shelfItems={shelfItems}
        downloads={downloads}
        selectedRowIndex={selectedRowIndex}
        supportsFilePicker={supportsFilePicker}
        simulatedActions={simulatedActions}
        hasNativeDrag={hasNativeDrag}
        onAddFiles={onAddFiles}
        onPickFiles={onPickFiles}
        onRemoveItem={onRemoveItem}
        onRestoreItem={onRestoreItem}
        onClearShelf={onClearShelf}
        onCopyAll={onCopyAll}
        onStartDrag={onStartDrag}
        onOpenPath={onOpenPath}
        onAddDownloadToShelf={(dl) => onAddDownloadToShelf(dl.id)}
      />
      <DownloadsPane
        shelfItems={shelfItems}
        downloads={downloads}
        onAddToShelf={(dl) => onAddDownloadToShelf(dl.id)}
        onOpenPath={onOpenPath}
        onRevealPath={onRevealPath}
        onCopyPath={onCopyPath}
      />
    </div>
  );
}
