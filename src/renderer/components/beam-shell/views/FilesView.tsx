'use client';

import React, { useEffect } from 'react';
import { addShelfItems, type DownloadItem, type ShelfItem } from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import type { ViewKeyboardAdapter } from '../types';
import { DownloadsPane } from './DownloadsPane';
import { ShelfPane } from './ShelfPane';

function buildShelfItemFromDownload(dl: DownloadItem): ShelfItem {
  return {
    id: `dl-shelf-${dl.id}`,
    path: dl.path,
    name: dl.fileName,
    sizeBytes: dl.sizeBytes,
    isDir: false,
    missing: false,
    addedAtMs: Date.now(),
  };
}

/** Side-by-side File Shelf (left) and source-grouped Downloads (right). */
export function FilesView({
  shelfItems,
  downloads,
  selectedRowIndex,
  onUpdateShelf,
  onFlashPill,
  onRegisterKeyboard,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  selectedRowIndex: number;
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  onFlashPill: (msg: string) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  useEffect(() => {
    onRegisterKeyboard({
      rowCount: shelfItems.length,
      onExecute: (idx, { shiftKey }) => {
        const item = shelfItems[idx];
        if (!item || item.missing) return;
        if (shiftKey) {
          copyToClipboard(item.path);
          onFlashPill(`Copied ${item.name}`);
        } else {
          onFlashPill(`Opened ${item.name}`);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [shelfItems, onRegisterKeyboard, onFlashPill]);

  const handleAddDownloadToShelf = (dl: DownloadItem) => {
    onUpdateShelf((prev) => addShelfItems(prev, [buildShelfItemFromDownload(dl)]));
    onFlashPill(`Added ${dl.fileName}`);
  };

  return (
    <div className="grid h-full min-h-0 grid-cols-2 gap-2.5">
      <ShelfPane
        shelfItems={shelfItems}
        downloads={downloads}
        selectedRowIndex={selectedRowIndex}
        onUpdateShelf={onUpdateShelf}
        onAddDownloadToShelf={handleAddDownloadToShelf}
        onFlashPill={onFlashPill}
      />
      <DownloadsPane
        shelfItems={shelfItems}
        downloads={downloads}
        onAddToShelf={handleAddDownloadToShelf}
        onFlashPill={onFlashPill}
      />
    </div>
  );
}
