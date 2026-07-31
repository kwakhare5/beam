'use client';

import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Bell,
  Copy,
  EyeOff,
  Play,
  Plus,
  Search,
  Settings,
  Terminal,
  Timer,
  Trash2,
  Video,
} from 'lucide-react';
import {
  extractJoinLink,
  formatShortTime,
  listQuickCommands,
  parseQuickCommand,
  searchAllBeamItems,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type GlobalSearchCategory,
  type GlobalSearchHit,
  type QuickCommandAction,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../lib/clipboard-browser';
import {
  DomainMark,
  FileTypeMark,
  GoogleCalendarMark,
  ProviderMark,
  SourceAppMark,
} from '../icons';
import { Button, EmptyState, RowItem, SurfaceTray } from '../ui';
import type { MusicTrack } from './seed-data';
import type { BeamView, ViewKeyboardAdapter } from './types';

export interface GlobalSearchResultsProps {
  searchQuery: string;
  selectedRowIndex: number;
  events: CalendarEvent[];
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  clipboardItems: ClipboardItem[];
  tracks: MusicTrack[];
  currentTrackId?: string;
  isPlaying: boolean;
  onExecuteCommand: (action: QuickCommandAction) => void;
  onNavigate: (view: BeamView) => void;
  onAddDownloadToShelf: (dlId: string) => void;
  onOpenFilePath?: (path: string, name: string) => void;
  onCopyFilePath?: (path: string, name: string) => void;
  onPasteClipboard?: (item: ClipboardItem) => void;
  onCopyClipboard?: (item: ClipboardItem) => void;
  onSelectTrack: (trackId: string) => void;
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

const CATEGORY_META: Record<
  GlobalSearchCategory,
  { groupLabel: string; badge: string; badgeClass: string }
> = {
  calendar: {
    groupLabel: 'Calendar',
    badge: 'Calendar',
    badgeClass: 'border-cobalt/20 bg-cobalt/10 text-cobalt',
  },
  clipboard: {
    groupLabel: 'Clipboard',
    badge: 'Clip',
    badgeClass: 'border-hairline bg-paper text-ink',
  },
  shelf: {
    groupLabel: 'Shelf',
    badge: 'Shelf',
    badgeClass: 'border-gold/30 bg-gold/15 text-ink',
  },
  download: {
    groupLabel: 'Downloads',
    badge: 'Download',
    badgeClass: 'border-cobalt/20 bg-cobalt/10 text-cobalt',
  },
  music: {
    groupLabel: 'Music',
    badge: 'Music',
    badgeClass: 'border-emerald/20 bg-emerald/10 text-emerald',
  },
};

function renderCommandIcon(kind: QuickCommandAction['kind']) {
  const cls = 'h-3.5 w-3.5 text-muted';
  switch (kind) {
    case 'timer':
      return <Timer className={cls} strokeWidth={1.75} />;
    case 'toggle_quiet':
      return <EyeOff className={cls} strokeWidth={1.75} />;
    case 'clear_shelf':
      return <Trash2 className={cls} strokeWidth={1.75} />;
    case 'test_alert':
      return <Bell className={cls} strokeWidth={1.75} />;
    case 'open_settings':
      return <Settings className={cls} strokeWidth={1.75} />;
  }
}

/**
 * Unified Search & `>` Quick-Command results overlay rendered inside the 600px panel
 * whenever `searchQuery.trim().length > 0`.
 */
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
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: GlobalSearchResultsProps) {
  const trimmed = searchQuery.trim();
  const isCommandMode = trimmed.length === 0 || trimmed.startsWith('>');

  const commands = useMemo(
    () => (isCommandMode ? listQuickCommands(trimmed.length === 0 ? '>' : searchQuery) : []),
    [isCommandMode, trimmed.length, searchQuery]
  );

  const eventMap = useMemo(
    () => new Map(events.map((e) => [e.id, e])),
    [events]
  );
  const clipMap = useMemo(
    () => new Map(clipboardItems.map((c) => [c.id, c])),
    [clipboardItems]
  );
  const shelfMap = useMemo(
    () => new Map(shelfItems.map((s) => [s.id, s])),
    [shelfItems]
  );
  const shelfPathSet = useMemo(
    () => new Set(shelfItems.map((s) => s.path.toLowerCase())),
    [shelfItems]
  );
  const downloadMap = useMemo(
    () => new Map(downloads.map((d) => [d.id, d])),
    [downloads]
  );
  const trackMap = useMemo(
    () => new Map(tracks.map((t) => [t.id, t])),
    [tracks]
  );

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
      if (list) {
        list.push(hit);
      } else {
        grouped.set(hit.category, [hit]);
      }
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
  }, [
    isCommandMode,
    searchQuery,
    events,
    shelfItems,
    downloads,
    clipboardItems,
    tracks,
  ]);

  const executeHit = useCallback(
    (hit: GlobalSearchHit, shiftKey: boolean) => {
      switch (hit.category) {
        case 'calendar': {
          const evt = eventMap.get(hit.payloadId);
          const join = evt ? extractJoinLink(evt) : null;
          if (join && !shiftKey) {
            onFlashPill(`Joined: ${evt?.title ?? hit.title}`);
            onCollapse();
          } else {
            onNavigate('calendar');
          }
          return;
        }
        case 'clipboard': {
          const clip = clipMap.get(hit.payloadId);
          if (!clip) return;
          if (shiftKey && onCopyClipboard) {
            onCopyClipboard(clip);
          } else if (!shiftKey && onPasteClipboard) {
            onPasteClipboard(clip);
          } else {
            copyToClipboard(clip.content);
            if (shiftKey) {
              onFlashPill('Copied');
            } else {
              onFlashPill('Pasted');
              onCollapse();
            }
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
            if (onCopyFilePath) {
              onCopyFilePath(item.path, item.name);
            } else {
              copyToClipboard(item.path);
              onFlashPill(`Copied ${item.name}`);
            }
          } else if (onOpenFilePath) {
            onOpenFilePath(item.path, item.name);
          } else {
            onFlashPill(`Opened ${item.name}`);
          }
          return;
        }
        case 'download': {
          const dl = downloadMap.get(hit.payloadId);
          if (dl && shelfPathSet.has(dl.path.toLowerCase())) {
            onNavigate('files');
            onFlashPill(`${dl.fileName} already on Shelf`);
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
      onFlashPill,
      onCollapse,
      onNavigate,
      onAddDownloadToShelf,
      onOpenFilePath,
      onCopyFilePath,
      onPasteClipboard,
      onCopyClipboard,
      onSelectTrack,
    ]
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

  if (isCommandMode) {
    if (commands.length === 0) {
      return (
        <div className="flex min-h-0 flex-auto flex-col justify-center">
          <EmptyState
            icon={<Terminal className="h-4 w-4" strokeWidth={1.75} />}
            title="No matching action"
            description="Try > timer 25m, > 15m, > quiet, > clear shelf, > test alert, or > settings"
          />
        </div>
      );
    }

    return (
      <div className="beam-scroll flex min-h-0 flex-auto flex-col gap-1.5 overflow-y-auto pr-0.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Actions
          </span>
          <span className="text-[10.5px] text-muted">
            {trimmed.length === 0 ? 'Pick an action or type to search' : 'Press Enter to run'}
          </span>
        </div>

        <SurfaceTray className="space-y-1">
          {commands.map((cmd, idx) => {
            const isSelected = idx === selectedRowIndex;
            return (
              <RowItem
                key={cmd.id}
                selected={isSelected}
                onClick={() => onExecuteCommand(cmd.action)}
                leading={
                  <div className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-paper">
                    {renderCommandIcon(cmd.action.kind)}
                  </div>
                }
                primary={
                  <span className="inline-flex items-center gap-2">
                    <span className="truncate">{cmd.title}</span>
                    <span className="rounded-md border border-orange/20 bg-orange/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-orange">
                      {cmd.command}
                    </span>
                  </span>
                }
                secondary={cmd.subtitle}
                actions={
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    tone={isSelected ? 'orange' : 'ink'}
                    size="sm"
                    onClick={() => onExecuteCommand(cmd.action)}
                  >
                    Run
                  </Button>
                }
              />
            );
          })}
        </SurfaceTray>
      </div>
    );
  }

  if (orderedHits.length === 0) {
    return (
      <div className="flex min-h-0 flex-auto flex-col justify-center">
        <EmptyState
          icon={<Search className="h-4 w-4" strokeWidth={1.75} />}
          title={`No matches for "${trimmed}"`}
          description="Search meetings, files, copied items, or songs — or type >"
        />
      </div>
    );
  }

  return (
    <div className="beam-scroll flex min-h-0 flex-auto flex-col gap-2 overflow-y-auto pr-0.5">
      {sections.map(({ category, items }) => (
        <section key={category} className="space-y-1">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
              {CATEGORY_META[category].groupLabel}
            </h3>
            <span className="text-[10.5px] tabular-nums text-muted">
              {items.length}
            </span>
          </div>

          <SurfaceTray className="space-y-1">
            {items.map(({ hit, flatIndex }) => {
              const isSelected = flatIndex === selectedRowIndex;
              const badge = (
                <span
                  className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[hit.category].badgeClass}`}
                >
                  {CATEGORY_META[hit.category].badge}
                </span>
              );

              if (hit.category === 'calendar') {
                const evt = eventMap.get(hit.payloadId);
                const join = evt ? extractJoinLink(evt) : null;
                const timeLabel = evt ? formatShortTime(evt.startIso) : '';
                return (
                  <RowItem
                    key={hit.id}
                    selected={isSelected}
                    onClick={(e) => executeHit(hit, e.shiftKey)}
                    leading={
                      join ? (
                        <ProviderMark provider={join.provider} size={16} />
                      ) : (
                        <GoogleCalendarMark size={16} />
                      )
                    }
                    primary={
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="truncate">{hit.title}</span>
                        {badge}
                      </span>
                    }
                    secondary={
                      timeLabel ? `${timeLabel} · ${hit.subtitle}` : hit.subtitle
                    }
                    actions={
                      join ? (
                        <Button
                          variant="primary"
                          tone="cobalt"
                          size="sm"
                          onClick={() => executeHit(hit, false)}
                        >
                          <Video className="h-3 w-3" strokeWidth={1.75} />
                          Join
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => executeHit(hit, true)}
                        >
                          Open
                        </Button>
                      )
                    }
                  />
                );
              }

              if (hit.category === 'clipboard') {
                const clip = clipMap.get(hit.payloadId);
                return (
                  <RowItem
                    key={hit.id}
                    selected={isSelected}
                    onClick={(e) => executeHit(hit, e.shiftKey)}
                    leading={
                      <SourceAppMark
                        app={clip?.sourceApp ?? 'Terminal'}
                        size={16}
                      />
                    }
                    primary={
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="truncate">{hit.title}</span>
                        {badge}
                      </span>
                    }
                    secondary={hit.subtitle}
                    actions={
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Copy only"
                          title="Copy only (Shift+Enter)"
                          onClick={() => executeHit(hit, true)}
                        >
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => executeHit(hit, false)}
                        >
                          Paste
                        </Button>
                      </>
                    }
                  />
                );
              }

              if (hit.category === 'shelf') {
                const item = shelfMap.get(hit.payloadId);
                const missing = Boolean(item?.missing);
                return (
                  <RowItem
                    key={hit.id}
                    selected={isSelected}
                    muted={missing}
                    onClick={(e) => executeHit(hit, e.shiftKey)}
                    leading={
                      <FileTypeMark
                        fileName={item?.name ?? hit.title}
                        isDir={item?.isDir}
                        size={16}
                      />
                    }
                    primary={
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="truncate">{hit.title}</span>
                        {badge}
                      </span>
                    }
                    secondary={hit.subtitle}
                    actions={
                      missing ? (
                        <span className="px-1.5 text-[10.5px] font-semibold text-gold">
                          Missing
                        </span>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => executeHit(hit, false)}
                        >
                          Open
                        </Button>
                      )
                    }
                  />
                );
              }

              if (hit.category === 'download') {
                const dl = downloadMap.get(hit.payloadId);
                const onShelf = dl
                  ? shelfPathSet.has(dl.path.toLowerCase())
                  : false;
                return (
                  <RowItem
                    key={hit.id}
                    selected={isSelected}
                    onClick={() => executeHit(hit, false)}
                    leading={
                      <DomainMark
                        domain={dl?.sourceDomain ?? ''}
                        size={16}
                      />
                    }
                    primary={
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="truncate">{hit.title}</span>
                        {badge}
                      </span>
                    }
                    secondary={hit.subtitle}
                    actions={
                      onShelf ? (
                        <span className="px-1.5 text-[10.5px] font-semibold text-muted">
                          On Shelf
                        </span>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => executeHit(hit, false)}
                        >
                          <Plus className="h-3 w-3" strokeWidth={1.75} />
                          Shelf
                        </Button>
                      )
                    }
                  />
                );
              }

              // Music
              const track = trackMap.get(hit.payloadId);
              const isCurrent = Boolean(track && track.id === currentTrackId);
              return (
                <RowItem
                  key={hit.id}
                  selected={isSelected}
                  onClick={() => executeHit(hit, false)}
                  leading={
                    <SourceAppMark
                      app={track?.sourceApp ?? 'Spotify'}
                      size={16}
                    />
                  }
                  primary={
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <span className="truncate">{hit.title}</span>
                      {badge}
                    </span>
                  }
                  secondary={hit.subtitle}
                  actions={
                    <Button
                      variant={isCurrent && isPlaying ? 'secondary' : 'primary'}
                      tone="emerald"
                      size="sm"
                      onClick={() => executeHit(hit, false)}
                    >
                      <Play className="h-3 w-3" strokeWidth={1.75} />
                      {isCurrent && isPlaying ? 'Playing' : 'Play'}
                    </Button>
                  }
                />
              );
            })}
          </SurfaceTray>
        </section>
      ))}
    </div>
  );
}
