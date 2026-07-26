'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Columns2,
  Copy,
  GripVertical,
  Layers,
  MapPin,
  Music2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Timer,
  Video,
  X,
} from 'lucide-react';
import {
  computeLeaveTime,
  extractJoinLink,
  formatClock,
  formatCopyAllPayload,
  formatRelativeAge,
  formatShortTime,
  formatTrackDuration,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { GoogleCalendarMark, ProviderMark, SourceAppMark } from '../../icons';
import { SEED_EVENT_TRAVEL_MIN, SEED_MUSIC_TRACKS, type MusicTrack } from '../seed-data';
import type {
  ActiveTimerState,
  BeamView,
  OverviewWidgetConfig,
  OverviewWidgetId,
  OverviewWidgetMode,
  ViewKeyboardAdapter,
} from '../types';

const OVERVIEW_LAYOUT_KEY = 'beam_overview_layout_v1';

const DEFAULT_OVERVIEW_LAYOUT: OverviewWidgetConfig[] = [
  { id: 'calendar', mode: 'active', span: 1 },
  { id: 'timer', mode: 'active', span: 1 },
  { id: 'music', mode: 'active', span: 1 },
  { id: 'shelf', mode: 'active', span: 1 },
  { id: 'clipboard', mode: 'active', span: 2 },
];

const WIDGET_LABELS: Record<OverviewWidgetId, string> = {
  calendar: 'Calendar',
  timer: 'Timer',
  music: 'Music',
  shelf: 'File Shelf',
  clipboard: 'Clipboard',
};

const MODE_ORDER: OverviewWidgetMode[] = ['active', 'pinned', 'hidden'];

function reorderWidgets(
  list: OverviewWidgetConfig[],
  fromId: OverviewWidgetId,
  toId: OverviewWidgetId
): OverviewWidgetConfig[] {
  if (fromId === toId) return list;
  const fromIdx = list.findIndex((w) => w.id === fromId);
  const toIdx = list.findIndex((w) => w.id === toId);
  if (fromIdx === -1 || toIdx === -1) return list;
  const next = [...list];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

/** Dynamic, active-only, drag-and-drop customizable Overview inside 620px × 360px. */
export function HomeView({
  events,
  selectedRowIndex,
  nowMs,
  settings,
  activeAlert,
  onJoinAlert,
  onSnoozeAlert,
  onDismissAlert,
  timer,
  onToggleTimer,
  onResetTimer,
  onStart25mTimer,
  tracks,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onStopMedia,
  shelfItems,
  clipboardItems,
  onAddSampleFile,
  onNavigate,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: {
  events: CalendarEvent[];
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  activeAlert: QueuedAlert | null;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  timer: ActiveTimerState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onStart25mTimer: () => void;
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onStopMedia: () => void;
  shelfItems: ShelfItem[];
  clipboardItems: ClipboardItem[];
  onAddSampleFile: () => void;
  onNavigate: (view: BeamView) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [layout, setLayout] = useState<OverviewWidgetConfig[]>(DEFAULT_OVERVIEW_LAYOUT);
  const [hydrated, setHydrated] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draggedId, setDraggedId] = useState<OverviewWidgetId | null>(null);
  const [dragOverId, setDragOverId] = useState<OverviewWidgetId | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(OVERVIEW_LAYOUT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OverviewWidgetConfig[];
        if (Array.isArray(parsed) && parsed.length === DEFAULT_OVERVIEW_LAYOUT.length) {
          setLayout(parsed);
        }
      }
    } catch {
      // Ignore invalid stored layout
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(OVERVIEW_LAYOUT_KEY, JSON.stringify(layout));
    } catch {
      // Ignore storage quota issues
    }
  }, [layout, hydrated]);

  const nextEvent = useMemo(() => {
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    return sorted.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? sorted[0] ?? null;
  }, [events, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const nextTravelMin = nextEvent ? SEED_EVENT_TRAVEL_MIN[nextEvent.id] ?? null : null;
  const nextLeave = nextEvent
    ? computeLeaveTime(nextEvent.startIso, nextTravelMin, settings.defaultLeadBufferMin)
    : null;

  const currentTrack = tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];
  const progressPct = hasActiveMedia
    ? Math.min(100, Math.round((seekSec / currentTrack.durationSec) * 100))
    : 0;
  const timerProgressPct =
    timer.totalSec > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
        )
      : 0;

  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const firstValidShelf = shelfItems.find((s) => !s.missing) ?? null;
  const latestClip = clipboardItems[0] ?? null;

  const activeMap: Record<OverviewWidgetId, boolean> = useMemo(
    () => ({
      calendar: Boolean(nextEvent),
      timer: timer.running || timer.remainingSec < timer.totalSec,
      music: hasActiveMedia,
      shelf: shelfItems.length > 0,
      clipboard: clipboardItems.length > 0,
    }),
    [nextEvent, timer.running, timer.remainingSec, timer.totalSec, hasActiveMedia, shelfItems.length, clipboardItems.length]
  );

  const visibleWidgets = useMemo(() => {
    if (customizing) return layout;
    return layout.filter(
      (cfg) => cfg.mode === 'pinned' || (cfg.mode === 'active' && activeMap[cfg.id])
    );
  }, [customizing, layout, activeMap]);

  const idleQuickStarts = useMemo(() => {
    if (customizing) return [];
    return layout.filter((cfg) => cfg.mode === 'active' && !activeMap[cfg.id]);
  }, [customizing, layout, activeMap]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: customizing ? 0 : visibleWidgets.length,
      onExecute: (idx, { shiftKey }) => {
        const w = visibleWidgets[idx];
        if (!w) return;
        switch (w.id) {
          case 'calendar':
            if (nextJoin) {
              onFlashPill(`Joined ${nextJoin.provider}`);
              onCollapse();
            } else {
              onNavigate('calendar');
            }
            break;
          case 'timer':
            onToggleTimer();
            break;
          case 'music':
            onTogglePlay();
            break;
          case 'shelf':
            if (shelfPayload.count > 0) {
              copyToClipboard(shelfPayload.paths);
              onFlashPill(`Copied ${shelfPayload.count} files`);
            } else {
              onNavigate('files');
            }
            break;
          case 'clipboard':
            if (latestClip) {
              copyToClipboard(latestClip.content);
              if (shiftKey) {
                onFlashPill('Copied');
              } else {
                onFlashPill('Pasted');
                onCollapse();
              }
            } else {
              onNavigate('clipboard');
            }
            break;
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [
    customizing,
    visibleWidgets,
    onRegisterKeyboard,
    nextJoin,
    onFlashPill,
    onCollapse,
    onNavigate,
    onToggleTimer,
    onTogglePlay,
    shelfPayload,
    latestClip,
  ]);

  const cycleWidgetMode = (id: OverviewWidgetId) => {
    setLayout((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, mode: MODE_ORDER[(MODE_ORDER.indexOf(w.mode) + 1) % MODE_ORDER.length] }
          : w
      )
    );
  };

  const toggleWidgetSpan = (id: OverviewWidgetId) => {
    setLayout((prev) =>
      prev.map((w) => (w.id === id ? { ...w, span: w.span === 2 ? 1 : 2 } : w))
    );
  };

  const renderWidgetBody = (id: OverviewWidgetId) => {
    switch (id) {
      case 'calendar':
        return (
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                Next up
              </span>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-semibold text-muted transition-colors hover:bg-surface hover:text-ink"
              >
                <GoogleCalendarMark size={13} />
                Calendar
              </button>
            </div>

            {nextEvent ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {nextJoin ? (
                      <ProviderMark provider={nextJoin.provider} size={15} />
                    ) : (
                      <GoogleCalendarMark size={15} />
                    )}
                    <span className="truncate text-[12.5px] font-semibold text-ink">
                      {nextEvent.title}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] tabular-nums text-muted">
                    {formatShortTime(nextEvent.startIso)} – {formatShortTime(nextEvent.endIso)}
                    {nextLeave?.mode === 'route' && (
                      <span className="ml-1.5 font-semibold text-orange">
                        · Leave {formatShortTime(nextLeave.leaveAtIso)}
                      </span>
                    )}
                  </div>
                </div>

                {nextJoin ? (
                  <button
                    type="button"
                    onClick={() => {
                      onFlashPill(`Joined ${nextJoin.provider}`);
                      onCollapse();
                    }}
                    className="btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-cobalt px-2.5 text-[11px] font-semibold text-white"
                  >
                    <Video className="h-3 w-3" strokeWidth={1.75} />
                    Join
                  </button>
                ) : nextLeave?.mode === 'route' ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-orange">
                    <MapPin className="h-3 w-3" strokeWidth={1.75} />
                    {nextTravelMin}m
                  </span>
                ) : null}
              </div>
            ) : (
              <div className="text-[11.5px] text-muted">No upcoming events today</div>
            )}
          </div>
        );

      case 'timer':
        return (
          <div className="relative flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    timer.running ? 'bg-orange' : 'bg-muted/35'
                  }`}
                />
                {timer.label} Timer
              </span>
              {timer.remainingSec !== timer.totalSec && (
                <button
                  type="button"
                  onClick={onResetTimer}
                  aria-label="Reset timer"
                  title="Reset timer"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="timer-digits text-[18px] font-bold leading-none text-ink">
                {formatClock(timer.remainingSec)}
              </span>
              <button
                type="button"
                onClick={onToggleTimer}
                className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold ${
                  timer.running ? 'btn-chip text-ink' : 'btn-accent bg-orange text-white'
                }`}
              >
                {timer.running ? 'Pause' : 'Start'}
              </button>
            </div>

            {timerProgressPct > 0 && (
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-hairline">
                <div
                  className="h-full bg-orange transition-[width] duration-300"
                  style={{ width: `${timerProgressPct}%` }}
                />
              </div>
            )}
          </div>
        );

      case 'music':
        return (
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                Now playing
              </span>
              <div className="flex items-center gap-1">
                <span className="text-[11px] tabular-nums text-muted">
                  {hasActiveMedia ? formatTrackDuration(seekSec) : 'Idle'}
                </span>
                {hasActiveMedia && (
                  <button
                    type="button"
                    onClick={onStopMedia}
                    aria-label="Stop media"
                    title="Stop media (hides from Overview)"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-ink"
                  >
                    <Square className="h-2.5 w-2.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('music')}
                className="flex min-w-0 flex-1 items-center gap-2 text-left transition-opacity hover:opacity-80"
              >
                <SourceAppMark app={currentTrack.sourceApp} size={22} />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold text-ink">
                    {hasActiveMedia ? currentTrack.title : 'Nothing playing'}
                  </div>
                  <div className="truncate text-[11px] text-muted">
                    {hasActiveMedia ? currentTrack.artist : 'Open Music'}
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous track"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-ink"
                >
                  <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="btn-accent inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald text-white"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Next track"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-ink"
                >
                  <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="h-[2px] w-full overflow-hidden rounded-full bg-hairline">
              <div
                className="h-full bg-emerald transition-[width]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        );

      case 'shelf':
        return (
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                File Shelf
              </span>
              <span className="text-[11px] tabular-nums text-muted">
                {shelfPayload.count} ready
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('files')}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <Layers className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold text-ink">
                    {firstValidShelf ? firstValidShelf.name : 'Shelf empty'}
                  </div>
                  <div className="truncate text-[11px] text-muted">
                    {shelfPayload.count > 1
                      ? `+${shelfPayload.count - 1} more stashed`
                      : firstValidShelf
                        ? 'Ready to copy'
                        : 'Drop files to stash'}
                  </div>
                </div>
              </button>

              {shelfPayload.count > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    copyToClipboard(shelfPayload.paths);
                    onFlashPill(`Copied ${shelfPayload.count} files`);
                  }}
                  className="btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-ink"
                >
                  <Copy className="h-3 w-3" strokeWidth={1.75} />
                  Copy all
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAddSampleFile}
                  className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
                >
                  Add
                </button>
              )}
            </div>
          </div>
        );

      case 'clipboard':
        return (
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                Latest Clipboard
              </span>
              <button
                type="button"
                onClick={() => onNavigate('clipboard')}
                className="text-[11px] font-semibold text-muted transition-colors hover:text-ink"
              >
                View all ({clipboardItems.length})
              </button>
            </div>

            {latestClip ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('clipboard')}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <SourceAppMark app={latestClip.sourceApp} size={16} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-ink">
                      {latestClip.content}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] tabular-nums text-muted">
                      <span>{latestClip.sourceApp}</span>
                      <span>·</span>
                      <span>{formatRelativeAge(latestClip.createdAtMs, nowMs)}</span>
                      {latestClip.pinned && (
                        <span className="font-semibold text-pink">· Pinned</span>
                      )}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  title="Click to paste & collapse · Shift+Click to copy only"
                  onClick={(e) => {
                    copyToClipboard(latestClip.content);
                    if (e.shiftKey) {
                      onFlashPill('Copied');
                    } else {
                      onFlashPill('Pasted');
                      onCollapse();
                    }
                  }}
                  className="btn-accent inline-flex h-7 shrink-0 items-center rounded-md bg-pink px-2.5 text-[11px] font-semibold text-white"
                >
                  Paste
                </button>
              </div>
            ) : (
              <div className="text-[11.5px] text-muted">Clipboard history empty</div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] font-semibold text-ink">Overview</span>
          <span className="text-[11px] text-muted">
            {customizing
              ? 'Drag cards to reorder · Toggle mode & width'
              : `${visibleWidgets.length} active`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {customizing && (
            <button
              type="button"
              onClick={() => setLayout(DEFAULT_OVERVIEW_LAYOUT)}
              className="btn-hairline inline-flex h-7 items-center rounded-md px-2 text-[11px] font-semibold text-muted hover:text-ink"
            >
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setCustomizing((c) => !c)}
            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
              customizing
                ? 'btn-graphite text-white'
                : 'btn-hairline text-muted hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" strokeWidth={1.75} />
            {customizing ? 'Done' : 'Customize'}
          </button>
        </div>
      </div>

      {/* Inline Active Alert Banner inside Overview */}
      {!customizing && activeAlert && (
        <div
          className={`flex shrink-0 items-center justify-between gap-2 rounded-lg border px-2.5 py-2 ${
            activeAlert.kind === 'meeting_now'
              ? 'border-cobalt/25 bg-cobalt/10'
              : 'border-orange/25 bg-orange/10'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Bell
              className={`h-3.5 w-3.5 shrink-0 ${
                activeAlert.kind === 'meeting_now' ? 'text-cobalt' : 'text-orange'
              }`}
              strokeWidth={2}
            />
            <div className="min-w-0 truncate text-[12px] font-semibold text-ink">
              {activeAlert.title}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {activeAlert.joinUrl && (
              <button
                type="button"
                onClick={() => onJoinAlert(activeAlert)}
                className="btn-accent inline-flex h-6 items-center gap-1 rounded-md bg-cobalt px-2 text-[11px] font-semibold text-white"
              >
                <Video className="h-3 w-3" strokeWidth={1.75} />
                Join
              </button>
            )}
            <button
              type="button"
              onClick={onSnoozeAlert}
              className="btn-chip inline-flex h-6 items-center rounded-md px-2 text-[11px] font-semibold text-orange"
            >
              Snooze
            </button>
            <button
              type="button"
              onClick={onDismissAlert}
              aria-label="Dismiss alert"
              className="btn-hairline inline-flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <X className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      {/* Unified 2-Column Drag-and-Drop Grid */}
      <div className="beam-scroll min-h-0 flex-1 overflow-y-auto pr-0.5">
        {visibleWidgets.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-hairline bg-paper p-3 text-center">
            <span className="text-[12px] font-medium text-ink">All quiet right now</span>
            <span className="text-[11px] text-muted">
              Only active tools show here—launch one below or pin favorites in Customize.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {visibleWidgets.map((cfg, idx) => {
              const isSelected = !customizing && idx === selectedRowIndex;
              const isDragTarget = dragOverId === cfg.id && draggedId !== cfg.id;
              const modeBadgeColor =
                cfg.mode === 'pinned'
                  ? 'border-cobalt/25 bg-cobalt/10 text-cobalt'
                  : cfg.mode === 'hidden'
                    ? 'border-hairline bg-hover text-muted'
                    : 'border-emerald/25 bg-emerald/10 text-emerald';

              return (
                <div
                  key={cfg.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggedId(cfg.id);
                    e.dataTransfer.setData('text/plain', cfg.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverId !== cfg.id) setDragOverId(cfg.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === cfg.id) setDragOverId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverId(null);
                    if (draggedId && draggedId !== cfg.id) {
                      setLayout((prev) => reorderWidgets(prev, draggedId, cfg.id));
                      onFlashPill('Updated Overview layout');
                    }
                    setDraggedId(null);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`group relative rounded-lg border p-2.5 transition-colors ${
                    cfg.span === 2 ? 'col-span-2' : 'col-span-1'
                  } ${
                    isDragTarget
                      ? 'border-cobalt/50 bg-cobalt/10 ring-1 ring-cobalt/25'
                      : isSelected
                        ? 'border-cobalt/45 bg-hover ring-1 ring-cobalt/20'
                        : 'border-hairline bg-paper hover:border-bevel hover:bg-hover/75'
                  } ${draggedId === cfg.id ? 'opacity-55' : ''}`}
                >
                  {customizing ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex cursor-grab items-center gap-1.5 text-[12px] font-semibold text-ink active:cursor-grabbing">
                          <GripVertical className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
                          {WIDGET_LABELS[cfg.id]}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleWidgetSpan(cfg.id)}
                            title="Toggle half / full width"
                            className="inline-flex h-6 items-center gap-1 rounded-md border border-hairline bg-surface px-2 text-[10.5px] font-semibold text-muted hover:text-ink"
                          >
                            <Columns2 className="h-3 w-3" strokeWidth={1.75} />
                            {cfg.span === 2 ? 'Full' : 'Half'}
                          </button>
                          <button
                            type="button"
                            onClick={() => cycleWidgetMode(cfg.id)}
                            title="Cycle Active only / Pinned / Hidden"
                            className={`inline-flex h-6 items-center rounded-md border px-2 text-[10.5px] font-semibold capitalize ${modeBadgeColor}`}
                          >
                            {cfg.mode}
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] text-muted">
                        {cfg.mode === 'active'
                          ? activeMap[cfg.id]
                            ? 'Currently active'
                            : 'Hidden until active'
                          : cfg.mode === 'pinned'
                            ? 'Always pinned to Overview'
                            : 'Hidden from Overview'}
                      </div>
                    </div>
                  ) : (
                    <>
                      <span
                        title="Drag to reorder"
                        className="pointer-events-none absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-60"
                      >
                        <GripVertical className="h-3 w-3 text-muted" strokeWidth={1.75} />
                      </span>
                      {renderWidgetBody(cfg.id)}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Start Chips for Currently Idle Modules */}
      {idleQuickStarts.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Idle
          </span>
          {idleQuickStarts.map((cfg) => {
            if (cfg.id === 'timer') {
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={onStart25mTimer}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-bevel hover:bg-hover"
                >
                  <Timer className="h-3 w-3 text-orange" strokeWidth={1.75} />
                  Start 25m Timer
                </button>
              );
            }
            if (cfg.id === 'music') {
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-bevel hover:bg-hover"
                >
                  <Music2 className="h-3 w-3 text-emerald" strokeWidth={1.75} />
                  Play Music
                </button>
              );
            }
            if (cfg.id === 'shelf') {
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={onAddSampleFile}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-bevel hover:bg-hover"
                >
                  <Plus className="h-3 w-3 text-gold" strokeWidth={1.75} />
                  Add Shelf File
                </button>
              );
            }
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => onNavigate(cfg.id === 'calendar' ? 'calendar' : 'clipboard')}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-semibold text-muted transition-colors hover:border-bevel hover:bg-hover hover:text-ink"
              >
                <Plus className="h-3 w-3" strokeWidth={1.75} />
                {WIDGET_LABELS[cfg.id]}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
