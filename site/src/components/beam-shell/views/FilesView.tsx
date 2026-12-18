'use client';

import React, { useEffect, useState } from 'react';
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

/** Full-width segmented Files view (Shelf | Downloads) inside 620px × 360px. */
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
  const [subTab, setSubTab] = useState<'shelf' | 'downloads'>('shelf');

  useEffect(() => {
    if (subTab !== 'shelf') {
      onRegisterKeyboard({ rowCount: 0, onExecute: () => {} });
      return () => onRegisterKeyboard(null);
    }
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
  }, [subTab, shelfItems, onRegisterKeyboard, onFlashPill]);

  const handleAddDownloadToShelf = (dl: DownloadItem) => {
    onUpdateShelf((prev) => addShelfItems(prev, [buildShelfItemFromDownload(dl)]));
    onFlashPill(`Added ${dl.fileName}`);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {subTab === 'shelf' ? (
        <ShelfPane
          subTab={subTab}
          onChangeTab={setSubTab}
          shelfItems={shelfItems}
          downloads={downloads}
          selectedRowIndex={selectedRowIndex}
          onUpdateShelf={onUpdateShelf}
          onAddDownloadToShelf={handleAddDownloadToShelf}
          onFlashPill={onFlashPill}
        />
      ) : (
        <DownloadsPane
          subTab={subTab}
          onChangeTab={setSubTab}
          shelfItems={shelfItems}
          downloads={downloads}
          onAddToShelf={handleAddDownloadToShelf}
          onFlashPill={onFlashPill}
        />
      )}
    </div>
  );
}
