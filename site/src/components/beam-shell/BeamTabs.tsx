'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  EyeOff,
  FileText,
  Folder,
  FolderOpen,
  GripVertical,
  Info,
  Layers,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
  Undo2,
  Upload,
  Video,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  addShelfItems,
  buildMonthGrid,
  clearShelf,
  computeLeaveTime,
  extractJoinLink,
  formatCopyAllPayload,
  formatRelativeAge,
  groupDownloadsBySource,
  markMissingPaths,
  parseZoneIdentifier,
  pushClipboardItem,
  removeShelfItem,
  restoreRemovedItem,
  searchClipboardItems,
  shouldExcludeSourceApp,
  togglePinClipboardItem,
  type AlertKind,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type ShelfItem,
} from '@core/index.ts';
import { StarLogo } from '../brand';
import {
  DomainMark,
  GoogleCalendarMark,
  ProviderMark,
  SourceAppMark,
  SpotifyMark,
} from '../service-icons';
import type { ActiveTimerState, PillAnchor } from './BeamPill';
import {
  SEED_EVENT_TRAVEL_MIN,
  SEED_MUSIC_TRACKS,
  SEED_SPOTIFY_PLAYLISTS,
  type MusicTrack,
} from './seed-data';

export type BeamView = 'home' | 'calendar' | 'files' | 'clipboard' | 'music' | 'settings';

export interface BeamTabsProps {
  activeView: BeamView;
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  logoVariant: 'b' | 'c';
  soundEnabled: boolean;
  isOffline: boolean;
  queuedEventIds: string[];
  onNavigate: (view: BeamView) => void;
  onClearSearch: () => void;
  onToggleSound: () => void;
  onToggleOffline: () => void;
  onChangeLogoVariant: (variant: 'b' | 'c') => void;
  onFlashPill: (message: string) => void;
  onCollapse: () => void;
  // Calendar
  events: CalendarEvent[];
  onTriggerTestAlerts: (kind?: AlertKind) => void;
  // Timer
  timer: ActiveTimerState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  // Music
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (sec: number) => void;
  onStopMedia: () => void;
  // Shelf
  shelfItems: ShelfItem[];
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  // Clipboard
  clipboardItems: ClipboardItem[];
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  // Downloads
  downloads: DownloadItem[];
  // Settings
  settings: BeamSettings;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return 'Folder';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatShortTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function safeWriteClipboard(text: string): void {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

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

function extractUrlHostname(raw: string): string | null {
  if (!/^https?:\/\//i.test(raw.trim())) return null;
  try {
    return new URL(raw.trim()).hostname.replace(/^www\./i, '');
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Home: Combined Overview (460px)                                            */
/* -------------------------------------------------------------------------- */

/** Compact 2-column landing overview inside the 272px panel. */
function HomeView({
  events,
  queuedEventIds,
  filterQuery,
  nowMs,
  settings,
  timer,
  onToggleTimer,
  onResetTimer,
  tracks,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  shelfItems,
  clipboardItems,
  onNavigate,
  onFlashPill,
  onCollapse,
}: {
  events: CalendarEvent[];
  queuedEventIds: string[];
  filterQuery: string;
  nowMs: number;
  settings: BeamSettings;
  timer: ActiveTimerState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  shelfItems: ShelfItem[];
  clipboardItems: ClipboardItem[];
  onNavigate: (view: BeamView) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
}) {
  const nextEvent = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    const matching = q
      ? sorted.filter((e) => e.title.toLowerCase().includes(q))
      : sorted;
    return matching.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? matching[0] ?? null;
  }, [events, filterQuery, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const nextTravelMin = nextEvent ? SEED_EVENT_TRAVEL_MIN[nextEvent.id] ?? null : null;
  const nextLeave = nextEvent
    ? computeLeaveTime(nextEvent.startIso, nextTravelMin, settings.defaultLeadBufferMin)
    : null;
  const nextIsQueued = nextEvent ? queuedEventIds.includes(nextEvent.id) : false;

  const currentTrack = tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];
  const progressPct = hasActiveMedia
    ? Math.min(100, Math.round((seekSec / currentTrack.durationSec) * 100))
    : 0;
  const timerProgressPct =
    timer.totalSec > 0
      ? Math.min(100, Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100)))
      : 0;

  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const latestClip = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return clipboardItems[0] ?? null;
    return searchClipboardItems(clipboardItems, q)[0] ?? null;
  }, [clipboardItems, filterQuery]);

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-2">
      {/* Left column: Next Event / Join + 25m Timer */}
      <div className="col-span-6 flex min-h-0 flex-col gap-2">
        <div className="recessed-tray flex min-h-0 flex-1 flex-col justify-between rounded-lg p-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              Next up
            </span>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              <GoogleCalendarMark size={11} />
              Calendar
            </button>
          </div>

          {nextEvent ? (
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5">
                {nextJoin && <ProviderMark provider={nextJoin.provider} size={12} />}
                <div className="truncate text-[12px] font-semibold text-ink">
                  {nextEvent.title}
                </div>
                {nextIsQueued && (
                  <span className="shrink-0 rounded-md border border-hairline bg-surface px-1.5 py-0.5 text-[9.5px] font-semibold text-orange">
                    Queued
                  </span>
                )}
              </div>
              <div className="truncate text-[10.5px] tabular-nums text-muted">
                {formatShortTime(nextEvent.startIso)} – {formatShortTime(nextEvent.endIso)}
                {nextLeave?.mode === 'route' && (
                  <span className="ml-1 inline-flex items-center gap-1 font-semibold text-orange">
                    · <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                    Leave {formatShortTime(nextLeave.leaveAtIso)}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-hairline bg-surface/70 px-2 py-1.5">
              <span className="truncate text-[10.5px] text-muted">No upcoming events</span>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Calendar
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-1.5 pt-1">
            {nextJoin ? (
              <button
                type="button"
                onClick={() => {
                  onFlashPill(`Joined ${nextJoin.provider}`);
                  onCollapse();
                }}
                className="btn-accent inline-flex h-7 items-center gap-1 rounded-md bg-cobalt px-2.5 text-[11px] font-semibold text-white"
              >
                <Video className="h-3 w-3" strokeWidth={1.75} />
                Join
              </button>
            ) : nextLeave?.mode === 'route' ? (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-orange">
                <MapPin className="h-3 w-3" strokeWidth={1.75} />
                {nextTravelMin}m route
              </span>
            ) : (
              <span className="text-[10px] text-muted">Ready</span>
            )}

            {nextEvent && (
              <span className="truncate text-[10px] text-muted">
                {nextEvent.calendarName}
              </span>
            )}
          </div>
        </div>

        {/* Quick 25m Timer row */}
        <div className="relative flex shrink-0 items-center justify-between gap-2 overflow-hidden rounded-lg border border-hairline bg-surface px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                timer.running ? 'bg-orange' : 'bg-hairline'
              }`}
            />
            <span className="timer-digits text-[12px] font-semibold text-ink">
              {formatTimerClock(timer.remainingSec)}
            </span>
            <span className="truncate text-[10.5px] text-muted">{timer.label}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {timer.remainingSec !== timer.totalSec && (
              <button
                type="button"
                onClick={onResetTimer}
                aria-label="Reset timer"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTimer}
              className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold ${
                timer.running ? 'btn-chip text-ink' : 'btn-graphite text-white'
              }`}
            >
              {timer.running ? 'Pause' : 'Start'}
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-hairline/70"
          >
            <div
              className="h-full bg-orange transition-[width] duration-300"
              style={{ width: `${timerProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Right column: Now Playing / Spotify + Shelf & Latest Clipboard */}
      <div className="col-span-6 flex min-h-0 flex-col gap-2">
        <div className="recessed-tray shrink-0 rounded-lg p-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('music')}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left transition-colors hover:bg-surface/60"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface">
                <SourceAppMark app={currentTrack.sourceApp} size={14} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[11.5px] font-semibold text-ink">
                  {hasActiveMedia ? currentTrack.title : 'Nothing playing'}
                </div>
                <div className="truncate text-[10px] text-muted">
                  {hasActiveMedia ? currentTrack.artist : 'Open Spotify search'}
                </div>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipBack className="h-3 w-3" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="btn-accent inline-flex h-7 items-center justify-center rounded-md bg-emerald px-2.5 text-[11px] font-semibold text-white"
              >
                {isPlaying ? (
                  <Pause className="h-3 w-3" strokeWidth={1.75} />
                ) : (
                  <Play className="h-3 w-3" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Next track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipForward className="h-3 w-3" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="h-[2px] flex-1 overflow-hidden rounded-sm bg-hairline">
              <div
                className="h-full bg-emerald transition-[width]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[9.5px] tabular-nums text-muted">
              {hasActiveMedia ? formatDuration(seekSec) : '0:00'}
            </span>
          </div>
        </div>

        {/* Shelf (Copy all) & Latest Clipboard (Paste) */}
        <div className="recessed-tray flex min-h-0 flex-1 flex-col justify-between rounded-lg p-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('files')}
              className="flex min-w-0 items-center gap-1.5 rounded-md text-left text-[11px] font-medium text-ink hover:underline"
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  shelfPayload.count > 0 ? 'bg-gold' : 'bg-hairline'
                }`}
              />
              <Layers className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.75} />
              <span className="truncate">
                {shelfPayload.count} shelf {shelfPayload.count === 1 ? 'file' : 'files'}
              </span>
            </button>
            {shelfPayload.count > 0 ? (
              <button
                type="button"
                onClick={() => {
                  safeWriteClipboard(shelfPayload.paths);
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
                onClick={() => onNavigate('files')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Add files
              </button>
            )}
          </div>

          <div className="border-t border-hairline" />

          {latestClip ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('clipboard')}
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md text-left"
              >
                {latestClip.pinned && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-pink" />
                )}
                <SourceAppMark app={latestClip.sourceApp} size={11} />
                <span className="truncate text-[11px] font-medium text-ink hover:underline">
                  {latestClip.content}
                </span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  safeWriteClipboard(latestClip.content);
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
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-muted">
                {filterQuery.trim() ? 'No matching clips' : 'Clipboard empty'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('clipboard')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Open
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Calendar (480px)                                                           */
/* -------------------------------------------------------------------------- */

function CalendarView({
  events,
  queuedEventIds,
  filterQuery,
  selectedRowIndex,
  nowMs,
  settings,
  onClearSearch,
  onFlashPill,
  onCollapse,
}: {
  events: CalendarEvent[];
  queuedEventIds: string[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  onClearSearch: () => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
}) {
  const todayDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayIso = toLocalDateKey(todayDate);

  const [accountFilter, setAccountFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [viewMonth, setViewMonth] = useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  }));

  useEffect(() => {
    setSelectedDateIso((prev) => prev || todayIso);
  }, [todayIso]);

  const filteredEvents = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (accountFilter !== 'all' && evt.calendarName !== accountFilter) return false;
      if (q && !evt.title.toLowerCase().includes(q) && !evt.accountEmail.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [events, accountFilter, filterQuery]);

  const eventDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = toLocalDateKey(new Date(evt.startIso));
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [filteredEvents]);

  const dayEvents = useMemo(() => {
    if (filterQuery.trim()) return filteredEvents;
    return filteredEvents.filter(
      (evt) => toLocalDateKey(new Date(evt.startIso)) === selectedDateIso
    );
  }, [filteredEvents, selectedDateIso, filterQuery]);

  const grid = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.month, 0),
    [viewMonth]
  );

  const monthTitle = new Date(viewMonth.year, viewMonth.month, 1).toLocaleString([], {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
          <GoogleCalendarMark size={13} />
          <span>Google Calendar</span>
        </div>

        <div className="recessed-tray inline-flex rounded-lg p-0.5">
          {(['all', 'work', 'personal'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold capitalize transition-colors ${
                accountFilter === acct
                  ? 'btn-chip text-ink'
                  : 'btn-hairline border-transparent bg-transparent text-muted shadow-none hover:text-ink'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2">
        <div className="recessed-tray col-span-7 flex min-h-0 flex-col rounded-lg p-1.5">
          <div className="mb-1 flex shrink-0 items-center justify-between px-1 text-[10px] font-medium text-muted">
            <span>{selectedDateIso === todayIso ? 'Today' : selectedDateIso}</span>
            {selectedDateIso !== todayIso && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDateIso(todayIso);
                  setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
                }}
                className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-cobalt"
              >
                Today
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
            {dayEvents.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-hairline bg-surface p-2 text-center text-[11px] text-muted">
                <span>No events scheduled</span>
                {(filterQuery.trim() || accountFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountFilter('all');
                      onClearSearch();
                    }}
                    className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              dayEvents.map((evt, idx) => {
                const join = extractJoinLink(evt);
                const travelMin = SEED_EVENT_TRAVEL_MIN[evt.id] ?? null;
                const leave = computeLeaveTime(
                  evt.startIso,
                  travelMin,
                  settings.defaultLeadBufferMin
                );
                const isSelected = idx === selectedRowIndex;
                const isQueued = queuedEventIds.includes(evt.id);

                return (
                  <div
                    key={evt.id}
                    className={`group rounded-lg border bg-surface px-2 py-1.5 transition-colors ${
                      isSelected ? 'border-ink' : 'border-hairline hover:border-bevel'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                          {join ? (
                            <ProviderMark provider={join.provider} size={12} />
                          ) : leave.mode === 'route' ? (
                            <MapPin className="h-3 w-3 shrink-0 text-orange" strokeWidth={1.75} />
                          ) : (
                            <GoogleCalendarMark size={12} />
                          )}
                          <span className="truncate">{evt.title}</span>
                          {isQueued && (
                            <span className="shrink-0 rounded-md border border-hairline bg-paper px-1.5 py-0.5 text-[9px] font-semibold text-orange">
                              Queued
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-[10px] tabular-nums text-muted">
                          {formatShortTime(evt.startIso)} – {formatShortTime(evt.endIso)}
                          {leave.mode === 'route' && (
                            <span className="ml-1 inline-flex items-center gap-1 font-semibold text-orange">
                              · <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                              Leave {formatShortTime(leave.leaveAtIso)}
                            </span>
                          )}
                        </div>
                      </div>

                      {join && (
                        <button
                          type="button"
                          onClick={() => {
                            onFlashPill(`Joined ${join.provider}`);
                            onCollapse();
                          }}
                          className={`btn-accent h-7 shrink-0 items-center gap-1 rounded-md bg-cobalt px-2.5 text-[11px] font-semibold text-white ${
                            idx === 0 ? 'inline-flex' : 'hidden group-hover:inline-flex'
                          }`}
                        >
                          <Video className="h-3 w-3" strokeWidth={1.75} />
                          Join
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="recessed-tray col-span-5 flex min-h-0 flex-col justify-between rounded-lg p-1.5">
          <div className="min-h-0">
            <div className="mb-0.5 flex items-center justify-between">
              <span className="pl-0.5 text-[11px] font-semibold text-ink">{monthTitle}</span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 0
                        ? { year: prev.year - 1, month: 11 }
                        : { year: prev.year, month: prev.month - 1 }
                    )
                  }
                  className="btn-hairline inline-flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-ink"
                >
                  <ChevronLeft className="h-3 w-3" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 11
                        ? { year: prev.year + 1, month: 0 }
                        : { year: prev.year, month: prev.month + 1 }
                    )
                  }
                  className="btn-hairline inline-flex h-6 w-6 items-center justify-center rounded-md text-muted hover:text-ink"
                >
                  <ChevronRight className="h-3 w-3" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] font-medium text-muted">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="leading-[12px]">
                  {d}
                </span>
              ))}
              {grid.map((cell) => {
                const count = eventDays.get(cell.dateIso) ?? 0;
                const isToday = cell.dateIso === todayIso;
                const isSelected = cell.dateIso === selectedDateIso;

                return (
                  <button
                    key={cell.dateIso}
                    type="button"
                    onClick={() => setSelectedDateIso(cell.dateIso)}
                    className={`relative flex h-[14px] items-center justify-center rounded-md text-[9.5px] tabular-nums transition-colors ${
                      isSelected
                        ? isToday
                          ? 'bg-cobalt font-semibold text-white'
                          : 'bg-ink font-semibold text-white'
                        : isToday
                          ? 'bg-cobalt/12 font-semibold text-cobalt ring-1 ring-cobalt/45'
                          : cell.inMonth
                            ? 'text-ink hover:bg-surface'
                            : 'text-muted/45 hover:bg-surface/60'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 && (
                      <span
                        className={`absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-cobalt'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="truncate border-t border-hairline pt-1 text-[9.5px] text-muted">
            Origin: {settings.originAddress}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Files: Shelf + Source-Grouped Downloads side by side (480px)               */
/* -------------------------------------------------------------------------- */

const DOWNLOAD_DRAG_MIME = 'application/x-beam-download-id';

function FilesView({
  shelfItems,
  downloads,
  filterQuery,
  onUpdateShelf,
  onAddToShelf,
  onFlashPill,
}: {
  shelfItems: ShelfItem[];
  downloads: DownloadItem[];
  filterQuery: string;
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  onAddToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [inspectedDownloadId, setInspectedDownloadId] = useState<string | null>(null);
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
    const incoming: ShelfItem[] = Array.from(files).map((file, idx) => ({
      id: `drop-${Date.now()}-${idx}`,
      path: `C:\\Users\\karan\\Desktop\\${file.name}`,
      name: file.name,
      sizeBytes: file.size || 1024,
      isDir: false,
      missing: false,
      addedAtMs: Date.now(),
    }));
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

  const handleToggleMissing = (item: ShelfItem) => {
    onUpdateShelf((prev) => {
      const existing = new Set(prev.filter((i) => !i.missing).map((i) => i.path));
      if (item.missing) existing.add(item.path);
      else existing.delete(item.path);
      return markMissingPaths(prev, existing);
    });
  };

  const visibleShelf = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return shelfItems;
    return shelfItems.filter((item) => item.name.toLowerCase().includes(q));
  }, [shelfItems, filterQuery]);

  const payload = formatCopyAllPayload(shelfItems);

  const groups = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const filtered = q
      ? downloads.filter(
          (d) =>
            d.fileName.toLowerCase().includes(q) ||
            d.sourceDomain.toLowerCase().includes(q)
        )
      : downloads;
    return groupDownloadsBySource(filtered);
  }, [downloads, filterQuery]);

  const [expandedDomains, setExpandedDomains] = useState<string[]>(() =>
    groups[0] ? [groups[0].domain] : []
  );

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-2">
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

      {/* Left: Persistent Shelf */}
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
              onAddToShelf(match);
              return;
            }
          }
          addFilesFromList(e.dataTransfer.files);
        }}
        className={`recessed-tray col-span-6 flex min-h-0 flex-col gap-1.5 rounded-lg p-1.5 transition-colors ${
          dragOver ? 'border-dashed border-ink bg-hover/50' : ''
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-1 px-0.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold text-ink">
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
                className="btn-hairline inline-flex h-7 cursor-grab items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink active:cursor-grabbing"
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
          <div className="flex shrink-0 items-center justify-between rounded-lg border border-hairline bg-surface px-2 py-0.5 text-[10px]">
            <span className="truncate text-muted">Removed {undoSnapshot.item.name}</span>
            <button
              type="button"
              onClick={() => {
                onUpdateShelf((prev) =>
                  restoreRemovedItem(prev, undoSnapshot.item, undoSnapshot.index)
                );
                setUndoSnapshot(null);
              }}
              className="btn-chip inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[10.5px] font-semibold text-ink"
            >
              <Undo2 className="h-2.5 w-2.5" strokeWidth={1.75} />
              Undo
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {visibleShelf.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-hairline bg-surface/60 p-2 text-center text-[10.5px] text-muted">
              {dragOver ? 'Drop to stash' : 'Drop files or drag from Downloads'}
            </div>
          ) : (
            visibleShelf.map((item) => (
              <div
                key={item.id}
                draggable={!item.missing}
                title={item.path}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item.path);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className={`group flex items-center justify-between gap-1.5 rounded-lg border border-hairline bg-surface px-2 py-1 ${
                  item.missing ? 'opacity-65' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <GripVertical className="h-3 w-3 shrink-0 text-muted/45" strokeWidth={1.75} />
                  {item.isDir ? (
                    <Folder className="h-3 w-3 shrink-0 text-muted" strokeWidth={1.75} />
                  ) : (
                    <FileText className="h-3 w-3 shrink-0 text-muted" strokeWidth={1.75} />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-medium text-ink">{item.name}</div>
                    <div className="flex items-center gap-1 text-[9.5px] tabular-nums text-muted">
                      <span className="group-hover:hidden">{formatBytes(item.sizeBytes)}</span>
                      <span className="hidden truncate group-hover:inline">{item.path}</span>
                      {item.missing && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-orange">
                          · <AlertTriangle className="h-2.5 w-2.5" strokeWidth={1.75} /> Missing
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => handleToggleMissing(item)}
                    className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
                  >
                    {item.missing ? 'Fix' : 'Miss'}
                  </button>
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
            ))
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-1">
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
              safeWriteClipboard(payload.paths);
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

      {/* Right: Source-Grouped Downloads */}
      <div className="recessed-tray col-span-6 flex min-h-0 flex-col gap-1.5 rounded-lg p-1.5">
        <div className="flex shrink-0 items-center justify-between px-0.5">
          <span className="text-[11px] font-semibold text-ink">Downloads</span>
          <span className="text-[10px] tabular-nums text-muted">Drag to Shelf</span>
        </div>

        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {groups.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-hairline bg-surface/60 text-[10.5px] text-muted">
              No matching downloads
            </div>
          ) : (
            groups.map((group) => {
              const isOpen = expandedDomains.includes(group.domain) || Boolean(filterQuery.trim());
              return (
                <div
                  key={group.domain}
                  className="rounded-lg border border-hairline bg-surface"
                >
                  <button
                    type="button"
                    onClick={() => toggleDomain(group.domain)}
                    className="flex w-full items-center justify-between px-2 py-1 text-left"
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-ink">
                      <DomainMark domain={group.domain} size={12} />
                      <span className="truncate">{group.domain}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] tabular-nums text-muted">
                      <span>{group.items.length}</span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.75}
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="space-y-0.5 border-t border-hairline p-1">
                      {group.items.map((dl) => {
                        const zone = parseZoneIdentifier(dl.zoneIdentifierRaw ?? '');
                        const onShelf = shelfItems.some((s) => s.path === dl.path);
                        const isInspected = inspectedDownloadId === dl.id;
                        const zoneTooltip = [
                          zone.zoneId !== undefined ? `ZoneId=${zone.zoneId}` : null,
                          zone.hostUrl ? `HostUrl=${zone.hostUrl}` : null,
                          zone.referrerUrl ? `ReferrerUrl=${zone.referrerUrl}` : null,
                        ]
                          .filter(Boolean)
                          .join('\n');

                        return (
                          <div
                            key={dl.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(DOWNLOAD_DRAG_MIME, dl.id);
                              e.dataTransfer.setData('text/plain', dl.path);
                              e.dataTransfer.effectAllowed = 'copy';
                            }}
                            title={zoneTooltip || dl.path}
                            className="group cursor-grab rounded-lg px-1.5 py-1 transition-colors hover:bg-paper active:cursor-grabbing"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setInspectedDownloadId((cur) => (cur === dl.id ? null : dl.id))
                                }
                                className="min-w-0 flex-1 text-left"
                              >
                                <div className="truncate text-[10.5px] font-medium text-ink">
                                  {dl.fileName}
                                </div>
                                <div className="flex items-center gap-1 truncate text-[9.5px] tabular-nums text-muted">
                                  <span>{formatBytes(dl.sizeBytes)}</span>
                                  {(zone.hostUrl || zone.referrerUrl) && (
                                    <span className="inline-flex items-center gap-0.5 text-muted">
                                      · <Info className="h-2.5 w-2.5" strokeWidth={1.75} /> Zone
                                    </span>
                                  )}
                                </div>
                              </button>

                              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => onFlashPill(`Opened ${dl.fileName}`)}
                                  aria-label="Open file"
                                  className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                                >
                                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onFlashPill(`Revealed ${dl.fileName}`)}
                                  aria-label="Reveal in Explorer"
                                  className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
                                >
                                  <FolderOpen className="h-3 w-3" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onAddToShelf(dl)}
                                  disabled={onShelf}
                                  className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink disabled:opacity-50"
                                >
                                  {onShelf ? 'Added' : '+ Shelf'}
                                </button>
                              </div>
                            </div>

                            {isInspected && (zone.hostUrl || zone.referrerUrl) && (
                              <div className="mt-1 space-y-0.5 rounded-lg border border-hairline bg-surface px-2 py-1 text-[9.5px] text-muted">
                                {zone.hostUrl && (
                                  <div className="break-all">
                                    <span className="font-semibold text-ink">HostUrl: </span>
                                    {zone.hostUrl}
                                  </div>
                                )}
                                {zone.referrerUrl && (
                                  <div className="break-all">
                                    <span className="font-semibold text-ink">ReferrerUrl: </span>
                                    {zone.referrerUrl}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Clipboard (440px)                                                          */
/* -------------------------------------------------------------------------- */

function ClipboardView({
  items,
  filterQuery,
  selectedRowIndex,
  nowMs,
  settings,
  onClearSearch,
  onUpdateClipboard,
  onFlashPill,
  onCollapse,
}: {
  items: ClipboardItem[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  onClearSearch: () => void;
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
}) {
  const [kindFilter, setKindFilter] = useState<'all' | 'link' | 'text'>('all');
  const [showSimulator, setShowSimulator] = useState(false);
  const [snippetText, setSnippetText] = useState('https://github.com/kwakhare/Beam');
  const [sourceApp, setSourceApp] = useState('VS Code');
  const [excludedNotice, setExcludedNotice] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    const searched = searchClipboardItems(items, filterQuery);
    if (kindFilter === 'all') return searched;
    return searched.filter((item) => item.kind === kindFilter);
  }, [items, filterQuery, kindFilter]);

  const handleSimulateCopy = (e: React.FormEvent) => {
    e.preventDefault();
    const text = snippetText.trim();
    if (!text) return;

    if (shouldExcludeSourceApp(sourceApp, settings.blockedClipboardApps, false)) {
      setExcludedNotice(`Skipped (${sourceApp} is blocked for privacy)`);
      return;
    }

    setExcludedNotice(null);
    onUpdateClipboard((prev) =>
      pushClipboardItem(prev, {
        id: `clip-${Date.now()}`,
        content: text,
        sourceApp,
        sourceColor: '#1C1D22',
        pinned: false,
        createdAtMs: Date.now(),
      })
    );
    setShowSimulator(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      <div className="flex shrink-0 items-center justify-between gap-2 text-[10.5px] text-muted">
        <div className="inline-flex items-center gap-1">
          {(['all', 'link', 'text'] as const).map((kind) => {
            const label = kind === 'all' ? 'All' : kind === 'link' ? 'Links' : 'Text';
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                  kindFilter === kind
                    ? 'btn-chip text-ink'
                    : 'btn-hairline border-transparent bg-transparent text-muted shadow-none hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
          <span className="ml-1 tabular-nums text-muted">{visibleItems.length} saved</span>
        </div>
        <button
          type="button"
          onClick={() => setShowSimulator((s) => !s)}
          className="btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          <Plus className="h-3 w-3" strokeWidth={1.75} />
          Simulate copy
        </button>
      </div>

      {showSimulator && (
        <form
          onSubmit={handleSimulateCopy}
          className="recessed-tray shrink-0 space-y-1 rounded-lg p-1.5"
        >
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={snippetText}
              onChange={(e) => setSnippetText(e.target.value)}
              placeholder="Text or URL..."
              className="min-w-0 flex-1 rounded-md border border-hairline bg-surface px-2 py-1 text-[11px] text-ink focus:border-ink focus:outline-none"
            />
            <select
              value={sourceApp}
              onChange={(e) => setSourceApp(e.target.value)}
              aria-label="Source application"
              className="rounded-md border border-hairline bg-surface px-1.5 py-1 text-[11px] text-ink focus:outline-none"
            >
              {['Chrome', 'VS Code', 'Figma', 'Windows Terminal', '1Password', 'Bitwarden'].map(
                (app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                )
              )}
            </select>
            <button
              type="submit"
              className="btn-graphite inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-white"
            >
              Add
            </button>
          </div>
          {excludedNotice && (
            <div className="text-[10px] font-medium text-orange">{excludedNotice}</div>
          )}
        </form>
      )}

      <div className="recessed-tray min-h-0 flex-1 space-y-1 overflow-y-auto rounded-lg p-1.5">
        {visibleItems.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-hairline bg-surface p-3 text-center">
            <span className="text-[11px] text-muted">No matches</span>
            <button
              type="button"
              onClick={() => {
                setKindFilter('all');
                onClearSearch();
              }}
              className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              Clear search
            </button>
          </div>
        ) : (
          visibleItems.map((item, idx) => {
            const isSelected = idx === selectedRowIndex;
            const urlHost = extractUrlHostname(item.content);

            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                  isSelected
                    ? 'border-ink bg-surface'
                    : item.pinned
                      ? 'border-pink/35 bg-pink/[0.03] hover:border-pink/55'
                      : 'border-hairline bg-surface hover:border-bevel'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {urlHost && <DomainMark domain={urlHost} size={11} />}
                    <div className="truncate text-[11.5px] font-medium text-ink">
                      {item.content}
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] tabular-nums text-muted">
                    <span className="inline-flex items-center gap-1 text-ink">
                      <SourceAppMark app={item.sourceApp} size={11} />
                      {item.sourceApp}
                    </span>
                    <span>·</span>
                    <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 font-semibold text-pink">
                        · <span className="h-1.5 w-1.5 rounded-full bg-pink" />
                        Pinned
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className={`flex shrink-0 items-center gap-1 transition-opacity ${
                    item.pinned || isSelected
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {urlHost && (
                    <a
                      href={item.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onFlashPill(`Opened ${urlHost}`)}
                      className="btn-chip hidden h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-cobalt group-hover:inline-flex"
                    >
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateClipboard((prev) => togglePinClipboardItem(prev, item.id))
                    }
                    aria-label={item.pinned ? 'Unpin' : 'Pin'}
                    className={`btn-chip inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                      item.pinned
                        ? 'border-pink/40 bg-pink/10 text-pink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Pin className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      safeWriteClipboard(item.content);
                      if (e.shiftKey) {
                        onFlashPill('Copied');
                      } else {
                        onFlashPill('Pasted');
                        onCollapse();
                      }
                    }}
                    className="btn-accent inline-flex h-7 items-center rounded-md bg-pink px-2.5 text-[11px] font-semibold text-white"
                  >
                    Paste
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Music & Spotify (440px)                                                    */
/* -------------------------------------------------------------------------- */

function MusicView({
  tracks,
  filterQuery,
  selectedRowIndex,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onStopMedia,
}: {
  tracks: MusicTrack[];
  filterQuery: string;
  selectedRowIndex: number;
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (sec: number) => void;
  onStopMedia: () => void;
}) {
  const [localQuery, setLocalQuery] = useState('');
  const [wakingSpotify, setWakingSpotify] = useState(false);
  const wakeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wakeTimeoutRef.current !== null) {
        window.clearTimeout(wakeTimeoutRef.current);
      }
    };
  }, []);

  const handleTrackPick = (trackId: string) => {
    if (hasActiveMedia) {
      onSelectTrack(trackId);
      return;
    }
    if (wakeTimeoutRef.current !== null) {
      window.clearTimeout(wakeTimeoutRef.current);
    }
    setWakingSpotify(true);
    wakeTimeoutRef.current = window.setTimeout(() => {
      wakeTimeoutRef.current = null;
      setWakingSpotify(false);
      onSelectTrack(trackId);
    }, 400);
  };

  const q = (filterQuery || localQuery).trim().toLowerCase();
  const current = tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];

  const matchingTracks = useMemo(() => {
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.sourceApp.toLowerCase().includes(q)
    );
  }, [tracks, q]);

  const matchingPlaylists = useMemo(() => {
    if (!q) return SEED_SPOTIFY_PLAYLISTS;
    return SEED_SPOTIFY_PLAYLISTS.filter((p) => p.name.toLowerCase().includes(q));
  }, [q]);

  const progressPct = Math.min(100, Math.round((seekSec / current.durationSec) * 100));

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      {hasActiveMedia ? (
        <div className="recessed-tray shrink-0 rounded-lg p-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface">
                <SourceAppMark app={current.sourceApp} size={17} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-ink">
                  {current.title}
                </div>
                <div className="truncate text-[10px] text-muted">
                  {current.artist} · {current.sourceApp}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="btn-accent inline-flex h-7 items-center justify-center rounded-md bg-emerald px-2.5 text-[11px] font-semibold text-white"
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
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <span className="w-7 text-[10px] tabular-nums text-muted">
              {formatDuration(seekSec)}
            </span>
            <input
              type="range"
              min={0}
              max={current.durationSec}
              value={seekSec}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek track position"
              className="h-0.5 flex-1 cursor-pointer appearance-none rounded-sm bg-hairline accent-emerald"
              style={{
                background: `linear-gradient(to right, #10A760 ${progressPct}%, #E2E2DA ${progressPct}%)`,
              }}
            />
            <span className="w-7 text-right text-[10px] tabular-nums text-muted">
              {formatDuration(current.durationSec)}
            </span>
            <button
              type="button"
              onClick={onStopMedia}
              title="Simulate idle state"
              className="btn-hairline inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="recessed-tray flex shrink-0 items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Music2 className="h-3.5 w-3.5 text-emerald" strokeWidth={1.75} />
            {wakingSpotify ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
                Waking Spotify...
              </span>
            ) : (
              'Nothing playing — pick a track below'
            )}
          </span>
          <SpotifyMark size={13} />
        </div>
      )}

      <div className="flex shrink-0 items-center gap-2 rounded-lg border border-hairline bg-surface px-2 py-1">
        <SpotifyMark size={13} />
        <input
          type="text"
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="Search Spotify tracks & playlists..."
          aria-label="Search Spotify tracks and playlists"
          className="w-full bg-transparent text-[11px] text-ink placeholder:text-muted/70 focus:outline-none"
        />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {matchingTracks.map((track, idx) => {
          const active = hasActiveMedia && track.id === current.id;
          const isSelected = idx === selectedRowIndex;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => handleTrackPick(track.id)}
              className={`group flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-left transition-colors ${
                active || isSelected
                  ? 'border-ink bg-paper'
                  : 'border-hairline bg-surface hover:bg-paper/70'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-[11.5px] font-medium text-ink">
                  {track.title}
                </div>
                <div className="truncate text-[10px] text-muted">{track.artist}</div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-muted group-hover:text-ink">
                <Play className="h-2.5 w-2.5 text-emerald" strokeWidth={1.75} />
                {active && isPlaying ? 'Playing' : 'Play'}
              </span>
            </button>
          );
        })}

        {matchingPlaylists.map((pl) => (
          <button
            key={pl.id}
            type="button"
            onClick={() => handleTrackPick(pl.leadTrackId)}
            className="flex w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1 text-left transition-colors hover:bg-paper/70"
          >
            <span className="truncate text-[11px] font-medium text-ink">{pl.name}</span>
            <span className="shrink-0 text-[10px] tabular-nums text-muted">
              {pl.trackCount} tracks
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings (420px) — 1-line rows + Test Alert Queue                          */
/* -------------------------------------------------------------------------- */

const ANCHOR_OPTIONS: PillAnchor[] = ['bottom-center', 'bottom-right', 'top-center'];

function SettingsView({
  settings,
  logoVariant,
  soundEnabled,
  isOffline,
  queuedCount,
  onToggleSound,
  onToggleOffline,
  onUpdateSettings,
  onChangeLogoVariant,
  onTriggerTestAlerts,
}: {
  settings: BeamSettings;
  logoVariant: 'b' | 'c';
  soundEnabled: boolean;
  isOffline: boolean;
  queuedCount: number;
  onToggleSound: () => void;
  onToggleOffline: () => void;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onChangeLogoVariant: (v: 'b' | 'c') => void;
  onTriggerTestAlerts: (kind?: AlertKind) => void;
}) {
  const quietAutoFadeOn = settings.quietFadeSeconds > 0;
  const nextAnchor =
    ANCHOR_OPTIONS[(ANCHOR_OPTIONS.indexOf(settings.restAnchor) + 1) % ANCHOR_OPTIONS.length];

  return (
    <div className="recessed-tray h-full space-y-1 overflow-y-auto rounded-lg p-1.5 text-[11px]">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="shrink-0 font-medium text-ink">Origin</span>
        <input
          type="text"
          value={settings.originAddress}
          onChange={(e) =>
            onUpdateSettings((prev) => ({ ...prev, originAddress: e.target.value }))
          }
          aria-label="Home origin address"
          className="min-w-0 flex-1 rounded-md border border-hairline bg-paper px-2 py-0.5 text-[10.5px] text-ink focus:border-ink focus:outline-none"
        />
        <span className="shrink-0 text-[10px] tabular-nums text-muted">
          +{settings.defaultLeadBufferMin}m
        </span>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <EyeOff className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          Quiet Auto-Fade
        </span>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings((prev) => ({
              ...prev,
              quietFadeSeconds: prev.quietFadeSeconds > 0 ? 0 : 5,
            }))
          }
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {quietAutoFadeOn ? `On (${settings.quietFadeSeconds}s)` : 'Off'}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          {isOffline ? (
            <WifiOff className="h-3.5 w-3.5 text-orange" strokeWidth={1.75} />
          ) : (
            <Wifi className="h-3.5 w-3.5 text-emerald" strokeWidth={1.75} />
          )}
          Simulate Offline
          {queuedCount > 0 && (
            <span className="text-[10px] font-semibold text-orange">
              · {queuedCount} queued
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={onToggleOffline}
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {isOffline ? 'Offline' : 'Online'}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          )}
          Alert Chime
        </span>
        <button
          type="button"
          onClick={onToggleSound}
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {soundEnabled ? 'On' : 'Muted'}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="font-medium text-ink">Star Mark</span>
        <div className="flex items-center gap-1">
          {(['b', 'c'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChangeLogoVariant(v)}
              className={`btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold ${
                logoVariant === v ? 'border-ink bg-paper text-ink' : 'text-muted'
              }`}
            >
              <StarLogo size={11} variant={v} />
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="font-medium text-ink">Anchor</span>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings((prev) => ({
              ...prev,
              restAnchor: nextAnchor,
            }))
          }
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {settings.restAnchor}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-2.5 py-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <Bell className="h-3.5 w-3.5 text-orange" strokeWidth={1.75} />
          Alert queue preview
        </span>
        <button
          type="button"
          onClick={() => onTriggerTestAlerts('time_to_leave')}
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          Test alert queue
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Router                                                                     */
/* -------------------------------------------------------------------------- */

/** Renders the active Beam view cleanly inside the fixed-height 272px shell. */
export function BeamTabs(props: BeamTabsProps) {
  switch (props.activeView) {
    case 'home':
      return (
        <HomeView
          events={props.events}
          queuedEventIds={props.queuedEventIds}
          filterQuery={props.filterQuery}
          nowMs={props.nowMs}
          settings={props.settings}
          timer={props.timer}
          onToggleTimer={props.onToggleTimer}
          onResetTimer={props.onResetTimer}
          tracks={props.tracks}
          currentTrackIndex={props.currentTrackIndex}
          isPlaying={props.isPlaying}
          hasActiveMedia={props.hasActiveMedia}
          seekSec={props.seekSec}
          onTogglePlay={props.onTogglePlay}
          onPrevTrack={props.onPrevTrack}
          onNextTrack={props.onNextTrack}
          shelfItems={props.shelfItems}
          clipboardItems={props.clipboardItems}
          onNavigate={props.onNavigate}
          onFlashPill={props.onFlashPill}
          onCollapse={props.onCollapse}
        />
      );
    case 'calendar':
      return (
        <CalendarView
          events={props.events}
          queuedEventIds={props.queuedEventIds}
          filterQuery={props.filterQuery}
          selectedRowIndex={props.selectedRowIndex}
          nowMs={props.nowMs}
          settings={props.settings}
          onClearSearch={props.onClearSearch}
          onFlashPill={props.onFlashPill}
          onCollapse={props.onCollapse}
        />
      );
    case 'files':
      return (
        <FilesView
          shelfItems={props.shelfItems}
          downloads={props.downloads}
          filterQuery={props.filterQuery}
          onUpdateShelf={props.onUpdateShelf}
          onAddToShelf={(dl) => {
            props.onUpdateShelf((prev) => addShelfItems(prev, [buildShelfItemFromDownload(dl)]));
            props.onFlashPill(`Added ${dl.fileName}`);
          }}
          onFlashPill={props.onFlashPill}
        />
      );
    case 'clipboard':
      return (
        <ClipboardView
          items={props.clipboardItems}
          filterQuery={props.filterQuery}
          selectedRowIndex={props.selectedRowIndex}
          nowMs={props.nowMs}
          settings={props.settings}
          onClearSearch={props.onClearSearch}
          onUpdateClipboard={props.onUpdateClipboard}
          onFlashPill={props.onFlashPill}
          onCollapse={props.onCollapse}
        />
      );
    case 'music':
      return (
        <MusicView
          tracks={props.tracks}
          filterQuery={props.filterQuery}
          selectedRowIndex={props.selectedRowIndex}
          currentTrackIndex={props.currentTrackIndex}
          isPlaying={props.isPlaying}
          hasActiveMedia={props.hasActiveMedia}
          seekSec={props.seekSec}
          onSelectTrack={props.onSelectTrack}
          onTogglePlay={props.onTogglePlay}
          onPrevTrack={props.onPrevTrack}
          onNextTrack={props.onNextTrack}
          onSeek={props.onSeek}
          onStopMedia={props.onStopMedia}
        />
      );
    case 'settings':
      return (
        <SettingsView
          settings={props.settings}
          logoVariant={props.logoVariant}
          soundEnabled={props.soundEnabled}
          isOffline={props.isOffline}
          queuedCount={props.queuedEventIds.length}
          onToggleSound={props.onToggleSound}
          onToggleOffline={props.onToggleOffline}
          onUpdateSettings={props.onUpdateSettings}
          onChangeLogoVariant={props.onChangeLogoVariant}
          onTriggerTestAlerts={props.onTriggerTestAlerts}
        />
      );
  }
}
