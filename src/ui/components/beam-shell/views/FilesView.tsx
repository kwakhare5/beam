'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { groupDownloadsBySource, type DownloadItem, type ShelfItem } from '@core/index.ts';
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
  onClearKeyboardNav,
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
  onClearKeyboardNav: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [activeTab, setActiveTab] = useState<'shelf' | 'downloads'>('shelf');
  const [collapsedDomains, setCollapsedDomains] = useState<string[]>([]);
  const switchTab = (tab: 'shelf' | 'downloads') => {
    if (tab === activeTab) return;
    onClearKeyboardNav();
    setActiveTab(tab);
  };
  const visibleDownloads = useMemo(() => groupDownloadsBySource(downloads)
    .filter((group) => !collapsedDomains.includes(group.domain))
    .flatMap((group) => group.items), [downloads, collapsedDomains]);
  const executeRow = (index: number, shiftKey: boolean) => {
    if (narrow && activeTab === 'downloads') {
      const download = visibleDownloads[Math.min(index, visibleDownloads.length - 1)];
      if (download) onOpenPath(download.path, download.fileName);
    } else {
      const item = shelfItems[Math.min(index, shelfItems.length - 1)];
      if (!item || item.missing) return;
      if (shiftKey) onCopyPath(item.path, item.name);
      else onOpenPath(item.path, item.name);
    }
  };

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 560));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: narrow && activeTab === 'downloads' ? visibleDownloads.length : shelfItems.length,
      onExecute: (idx, { shiftKey }) => {
        if (narrow && activeTab === 'downloads') {
          const download = visibleDownloads[idx];
          if (download) onOpenPath(download.path, download.fileName);
          return;
        }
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
  }, [shelfItems, onRegisterKeyboard, onCopyPath, onOpenPath, narrow, activeTab, visibleDownloads]);

  return (
    <div ref={containerRef} onKeyDownCapture={(event) => {
      const target = event.target as HTMLElement;
      if (event.key !== 'Enter' || selectedRowIndex < 0 || !target.matches('[role="button"]')) return;
      event.preventDefault();
      event.stopPropagation();
      executeRow(selectedRowIndex, event.shiftKey);
    }} className="flex h-full min-h-0 flex-col overflow-hidden rounded-[18px] border border-hairline bg-white">
      {narrow && (
        <div role="tablist" aria-label="Files" className="flex shrink-0 border-b border-hairline">
          {(['shelf', 'downloads'] as const).map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab}
              onClick={() => switchTab(tab)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && tab === activeTab && selectedRowIndex >= 0) {
                  event.preventDefault();
                  executeRow(selectedRowIndex, event.shiftKey);
                  return;
                }
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                switchTab(tab === 'shelf' ? 'downloads' : 'shelf');
                (event.currentTarget.parentElement?.querySelector(`[data-tab="${tab === 'shelf' ? 'downloads' : 'shelf'}"]`) as HTMLButtonElement | null)?.focus();
              }}
              data-tab={tab} tabIndex={activeTab === tab ? 0 : -1}
              className="flex-1 px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-cobalt aria-selected:border-b-2 aria-selected:border-cobalt">
              {tab === 'shelf' ? 'Shelf' : 'Downloads'}
            </button>
          ))}
        </div>
      )}
      <div className={`grid min-h-0 flex-1 ${narrow ? 'grid-cols-1' : 'grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'}`}>
      <div className={narrow && activeTab !== 'shelf' ? 'hidden' : 'min-h-0 min-w-0'}><ShelfPane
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
        onRevealPath={onRevealPath}
        onAddDownloadToShelf={(dl) => onAddDownloadToShelf(dl.id)}
      />
      </div>
      <div className={narrow && activeTab !== 'downloads' ? 'hidden' : 'min-h-0 min-w-0'}><DownloadsPane
        shelfItems={shelfItems}
        downloads={downloads}
        selectedRowIndex={narrow && activeTab === 'downloads' ? selectedRowIndex : -1}
        collapsedDomains={collapsedDomains}
        onCollapsedDomainsChange={setCollapsedDomains}
        onAddToShelf={(dl) => onAddDownloadToShelf(dl.id)}
        onOpenPath={onOpenPath}
        onRevealPath={onRevealPath}
        onCopyPath={onCopyPath}
      /></div>
      </div>
    </div>
  );
}
