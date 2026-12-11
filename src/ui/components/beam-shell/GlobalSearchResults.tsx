'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Search } from 'lucide-react';
import {
  extractJoinLink,
  listQuickCommands,
  parseQuickCommand,
  searchAllBeamItems,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type GlobalSearchCategory,
  type GlobalSearchHit,
  type MediaTrack,
  type QuickCommandAction,
  type ShelfItem,
} from '@core/index.ts';
import { EmptyState } from '@ui/components/ui';
import type { BeamView, ViewKeyboardAdapter } from './types';
import { CommandSuggestionsList } from './search/CommandSuggestionsList';
import { SearchCategoryGroup } from './search/SearchCategoryGroup';

export interface GlobalSearchResultsProps {
  searchQuery: string;
  selectedRowIndex: number;
  events: CalendarEvent[];
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  clipboardItems: ClipboardItem[];
  tracks: MediaTrack[];
  currentTrackId?: string;
  isPlaying: boolean;
  onExecuteCommand: (action: QuickCommandAction) => void;
  onNavigate: (view: BeamView) => void;
  onAddDownloadToShelf: (dlId: string) => void;
  onOpenFilePath: (path: string, name: string) => void;
  onCopyFilePath: (path: string, name: string) => void;
  onPasteClipboard: (item: ClipboardItem) => void;
  onCopyClipboard: (item: ClipboardItem) => void;
  onSelectTrack: (trackId: string) => void;
  onOpenExternal: (url: string, label?: string) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

const CATEGORY_ORDER: ReadonlyArray<GlobalSearchCategory> = [
  'calendar',
  'clipboard',
  'shelf',
  'download',
  'music',
];

export function GlobalSearchResults({
  searchQuery,
  selectedRowIndex,
  events,
  shelfItems,
  downloads,
  clipboardItems,
  tracks,
  currentTrackId,
  isPlaying,
  onExecuteCommand,
  onNavigate,
  onAddDownloadToShelf,
  onOpenFilePath,
  onCopyFilePath,
  onPasteClipboard,
  onCopyClipboard,
  onSelectTrack,
  onOpenExternal,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: GlobalSearchResultsProps) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const trimmed = searchQuery.trim();
  const isCommandMode = trimmed.length === 0 || trimmed.startsWith('>');

  const commands = useMemo(
    () => (isCommandMode ? listQuickCommands(trimmed.length === 0 ? '>' : searchQuery) : []),
    [isCommandMode, trimmed.length, searchQuery],
  );

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const clipMap = useMemo(() => new Map(clipboardItems.map((c) => [c.id, c])), [clipboardItems]);
  const shelfMap = useMemo(() => new Map(shelfItems.map((s) => [s.id, s])), [shelfItems]);
  const shelfPathSet = useMemo(
    () => new Set(shelfItems.map((s) => s.path.trim().toLowerCase())),
    [shelfItems],
  );
  const downloadMap = useMemo(() => new Map(downloads.map((d) => [d.id, d])), [downloads]);
  const trackMap = useMemo(() => new Map(tracks.map((t) => [t.id, t])), [tracks]);

  const { sections, orderedHits } = useMemo(() => {
    if (isCommandMode) {
      return {
        sections: [] as Array<{
          category: GlobalSearchCategory;
          items: Array<{ hit: GlobalSearchHit; flatIndex: number }>;
        }>,
        orderedHits: [] as GlobalSearchHit[],
      };
    }

    const rawHits = searchAllBeamItems(searchQuery, {
      events,
      shelfItems,
      downloads,
      clipboardItems,
      tracks,
    });

    const grouped = new Map<GlobalSearchCategory, GlobalSearchHit[]>();
    for (const hit of rawHits) {
      const list = grouped.get(hit.category);
      if (list) list.push(hit);
      else grouped.set(hit.category, [hit]);
    }

    const nextSections: Array<{
      category: GlobalSearchCategory;
      items: Array<{ hit: GlobalSearchHit; flatIndex: number }>;
    }> = [];
    const nextOrdered: GlobalSearchHit[] = [];

    for (const category of CATEGORY_ORDER) {
      const groupHits = grouped.get(category);
      if (!groupHits || groupHits.length === 0) continue;
      const items = groupHits.map((hit) => {
        const flatIndex = nextOrdered.length;
        nextOrdered.push(hit);
        return { hit, flatIndex };
      });
      nextSections.push({ category, items });
    }

    return { sections: nextSections, orderedHits: nextOrdered };
  }, [isCommandMode, searchQuery, events, shelfItems, downloads, clipboardItems, tracks]);

  const executeHit = useCallback(
    (hit: GlobalSearchHit, shiftKey: boolean) => {
      switch (hit.category) {
        case 'calendar': {
          const evt = eventMap.get(hit.payloadId);
          const join = evt ? extractJoinLink(evt) : null;
          if (join && !shiftKey) {
            onOpenExternal(join.url, `Joined ${join.provider}`);
            onCollapse();
          } else {
            onNavigate('calendar');
          }
          return;
        }
        case 'clipboard': {
          const clip = clipMap.get(hit.payloadId);
          if (!clip) return;
          if (shiftKey) {
            onCopyClipboard(clip);
          } else {
            onPasteClipboard(clip);
          }
          return;
        }
        case 'shelf': {
          const item = shelfMap.get(hit.payloadId);
          if (!item) return;
          if (item.missing) {
            onNavigate('files');
            return;
          }
          if (shiftKey) {
            onCopyFilePath(item.path, item.name);
          } else {
            onOpenFilePath(item.path, item.name);
          }
          return;
        }
        case 'download': {
          const dl = downloadMap.get(hit.payloadId);
          if (dl && shelfPathSet.has(dl.path.trim().toLowerCase())) {
            onNavigate('files');
            onFlashPill('Already on shelf');
            return;
          }
          onAddDownloadToShelf(hit.payloadId);
          return;
        }
        case 'music': {
          onSelectTrack(hit.payloadId);
          return;
        }
      }
    },
    [
      eventMap,
      clipMap,
      shelfMap,
      downloadMap,
      shelfPathSet,
      onOpenExternal,
      onCollapse,
      onNavigate,
      onCopyClipboard,
      onPasteClipboard,
      onCopyFilePath,
      onOpenFilePath,
      onFlashPill,
      onAddDownloadToShelf,
      onSelectTrack,
    ],
  );

  useEffect(() => {
    if (isCommandMode) {
      onRegisterKeyboard({
        rowCount: commands.length,
        onExecute: (idx) => {
          const match = commands[idx];
          if (match) {
            onExecuteCommand(match.action);
            return;
          }
          const parsed = parseQuickCommand(searchQuery);
          if (parsed) {
            onExecuteCommand(parsed);
          }
        },
      });
      return () => onRegisterKeyboard(null);
    }

    onRegisterKeyboard({
      rowCount: orderedHits.length,
      onExecute: (idx, { shiftKey }) => {
        const hit = orderedHits[idx];
        if (!hit) return;
        executeHit(hit, shiftKey);
      },
    });
    return () => onRegisterKeyboard(null);
  }, [
    isCommandMode,
    commands,
    orderedHits,
    searchQuery,
    onExecuteCommand,
    executeHit,
    onRegisterKeyboard,
  ]);

  useEffect(() => {
    if (isCommandMode || selectedRowIndex < 0) return;
    resultsRef.current
      ?.querySelectorAll<HTMLElement>('[role="button"]')[selectedRowIndex]
      ?.scrollIntoView({ block: 'nearest' });
  }, [isCommandMode, selectedRowIndex, orderedHits.length]);

  if (isCommandMode) {
    return (
      <CommandSuggestionsList
        commands={commands}
        selectedRowIndex={selectedRowIndex}
        hasQuery={trimmed.length > 0}
        onExecuteCommand={onExecuteCommand}
      />
    );
  }

  if (orderedHits.length === 0) {
    return (
      <div className="flex min-h-0 flex-auto flex-col justify-center">
        <EmptyState
          icon={<Search className="h-4 w-4" strokeWidth={1.75} />}
          title={`No matches for "${trimmed}"`}
          description="Search calendar, files, clipboard, or music"
        />
      </div>
    );
  }

  return (
    <div ref={resultsRef} className="beam-scroll flex min-h-0 flex-auto flex-col gap-2 overflow-y-auto pb-2 pr-0.5">
      {sections.map(({ category, items }) => (
        <SearchCategoryGroup
          key={category}
          category={category}
          items={items}
          selectedRowIndex={selectedRowIndex}
          eventMap={eventMap}
          clipMap={clipMap}
          shelfMap={shelfMap}
          shelfPathSet={shelfPathSet}
          downloadMap={downloadMap}
          trackMap={trackMap}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          onExecuteHit={executeHit}
        />
      ))}
    </div>
  );
}
