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

  useEffect(() => {
    if (selectedRowIndex < 0) return;
    const pane = narrow && activeTab === 'downloads' ? 'downloads' : 'shelf';
    containerRef.current?.querySelector<HTMLElement>(`[data-files-pane="${pane}"] [role="button"].bg-hover[title]`)?.focus();
  }, [selectedRowIndex, narrow, activeTab, visibleDownloads, shelfItems]);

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
    <div ref={containerRef} onFocusCapture={(event) => {
      const target = event.target as HTMLElement;
      if (selectedRowIndex >= 0 && !target.matches('[role="button"].bg-hover[title]')) onClearKeyboardNav();
    }} onKeyDownCapture={(event) => {
      if (event.key !== 'Enter' || !event.shiftKey || selectedRowIndex < 0 || (narrow && activeTab === 'downloads')) return;
      if (!(event.target as HTMLElement).matches('[data-files-pane="shelf"] [role="button"].bg-hover[title]')) return;
      const item = shelfItems[Math.min(selectedRowIndex, shelfItems.length - 1)];
      if (!item || item.missing) return;
      event.preventDefault();
      event.stopPropagation();
      onCopyPath(item.path, item.name);
    }} onKeyDown={(event) => {
      if (narrow && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && (event.target as HTMLElement).matches('[role="button"][title]')) {
        event.preventDefault();
        const next = activeTab === 'shelf' ? 'downloads' : 'shelf';
        switchTab(next);
        containerRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
      }
      if (event.defaultPrevented && event.key === 'Enter') event.stopPropagation();
    }} className="flex h-full min-h-0 flex-col gap-2 overflow-hidden pt-0.5">
      {narrow && (
        <div role="tablist" aria-label="Files" className="inline-flex shrink-0 items-center gap-0.5 rounded-[10px] bg-black/[0.05] p-0.5">
          {(['shelf', 'downloads'] as const).map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab}
              onClick={() => switchTab(tab)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                switchTab(tab === 'shelf' ? 'downloads' : 'shelf');
                (event.currentTarget.parentElement?.querySelector(`[data-tab="${tab === 'shelf' ? 'downloads' : 'shelf'}"]`) as HTMLButtonElement | null)?.focus();
              }}
              data-tab={tab} tabIndex={activeTab === tab ? 0 : -1}
              className={`flex-1 rounded-lg border border-transparent px-3 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-feature-files ${
                activeTab === tab ? 'tab-tactile-active font-semibold text-feature-files' : 'text-muted hover:text-ink'
              }`}>
              {tab === 'shelf' ? 'Shelf' : 'Downloads'}
            </button>
          ))}
        </div>
      )}
      <div className={`grid min-h-0 flex-1 gap-2.5 ${narrow ? 'grid-cols-1' : 'grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]'}`}>
      <div data-files-pane="shelf" className={narrow && activeTab !== 'shelf' ? 'hidden' : 'min-h-0 min-w-0'}><ShelfPane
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
      <div data-files-pane="downloads" className={narrow && activeTab !== 'downloads' ? 'hidden' : 'min-h-0 min-w-0'}><DownloadsPane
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
