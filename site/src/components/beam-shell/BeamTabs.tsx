'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  GripVertical,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  Plus,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Trash2,
  Undo2,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  addShelfItems,
  buildMonthGrid,
  BUILTIN_EXCLUDED_CLIPBOARD_APPS,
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
  type PanelTab,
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
import {
  SEED_EVENT_TRAVEL_MIN,
  SEED_MUSIC_TRACKS,
  SEED_SPOTIFY_PLAYLISTS,
  type MusicTrack,
} from './seed-data';

export interface BeamTabsProps {
  activeTab: PanelTab;
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  logoVariant: 'b' | 'c';
  soundEnabled: boolean;
  onToggleSound: () => void;
  onChangeLogoVariant: (variant: 'b' | 'c') => void;
  onFlashPill: (message: string) => void;
  onCollapse: () => void;
  // Calendar
  events: CalendarEvent[];
  onTriggerTestAlerts: (kind?: AlertKind) => void;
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

/* -------------------------------------------------------------------------- */
/* Calendar (540px)                                                           */
/* -------------------------------------------------------------------------- */

function CalendarTab({
  events,
  filterQuery,
  selectedRowIndex,
  nowMs,
  settings,
  onFlashPill,
  onCollapse,
}: {
  events: CalendarEvent[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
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
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      {/* Account filter header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-ink">
          <GoogleCalendarMark size={15} />
          <span>Google Calendar</span>
        </div>

        <div className="recessed-tray inline-flex rounded-full p-0.5 text-[11px]">
          {(['all', 'work', 'personal'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`rounded-full px-2.5 py-0.5 font-medium capitalize transition-all ${
                accountFilter === acct
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>
      </div>

      {/* Agenda + Month Grid */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="recessed-tray flex min-h-0 flex-col rounded-[12px] p-2 sm:col-span-7">
          <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-medium text-muted">
            <span>{selectedDateIso === todayIso ? 'Today' : selectedDateIso}</span>
            {selectedDateIso !== todayIso && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDateIso(todayIso);
                  setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
                }}
                className="font-medium text-cobalt hover:underline"
              >
                Today
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {dayEvents.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-[10px] border border-dashed border-hairline bg-surface p-4 text-center text-[11.5px] text-muted">
                No events scheduled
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

                return (
                  <div
                    key={evt.id}
                    className={`group rounded-[10px] border bg-surface p-2.5 transition-colors ${
                      isSelected ? 'border-ink' : 'border-hairline hover:border-bevel'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                          {join ? (
                            <ProviderMark provider={join.provider} size={13} />
                          ) : leave.mode === 'route' ? (
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-orange" strokeWidth={1.75} />
                          ) : (
                            <GoogleCalendarMark size={13} />
                          )}
                          <span className="truncate">{evt.title}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] tabular-nums text-muted">
                          {formatShortTime(evt.startIso)} – {formatShortTime(evt.endIso)}
                          {leave.mode === 'route' && (
                            <span className="ml-1.5 text-orange">
                              · Leave {formatShortTime(leave.leaveAtIso)}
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
                          className={`btn-chip shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-cobalt ${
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

        {/* Mini Month Grid */}
        <div className="recessed-tray flex flex-col justify-between rounded-[12px] p-2.5 sm:col-span-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-ink">{monthTitle}</span>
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
                  className="rounded-md p-1 text-muted hover:bg-hover hover:text-ink"
                >
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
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
                  className="rounded-md p-1 text-muted hover:bg-hover hover:text-ink"
                >
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="py-1">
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
                    className={`relative flex h-6 flex-col items-center justify-center rounded-md text-[10.5px] tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-ink font-semibold text-white'
                        : isToday
                          ? 'bg-surface font-semibold text-cobalt ring-1 ring-cobalt/40'
                          : cell.inMonth
                            ? 'text-ink hover:bg-surface'
                            : 'text-muted/45 hover:bg-surface/60'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 && (
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-cobalt'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="truncate border-t border-hairline pt-2 text-[10.5px] text-muted">
            Origin: {settings.originAddress}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Music & Spotify (440px)                                                    */
/* -------------------------------------------------------------------------- */

function MusicTab({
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
    <div className="flex h-full flex-col gap-2.5">
      {/* Compact Now Playing card (collapses to 1-line when nothing playing) */}
      {hasActiveMedia ? (
        <div className="recessed-tray rounded-[12px] p-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-hairline bg-surface">
                <SourceAppMark app={current.sourceApp} size={22} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink">
                  {current.title}
                </div>
                <div className="truncate text-[11px] text-muted">
                  {current.artist} · {current.sourceApp}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink"
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="btn-graphite rounded-full p-2 text-white"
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
                className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* 2px hairline scrubber */}
          <div className="mt-2.5 flex items-center gap-2">
            <span className="w-8 text-[10.5px] tabular-nums text-muted">
              {formatDuration(seekSec)}
            </span>
            <div className="relative flex flex-1 items-center">
              <input
                type="range"
                min={0}
                max={current.durationSec}
                value={seekSec}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek track position"
                className="h-0.5 w-full cursor-pointer appearance-none rounded-full bg-hairline accent-emerald"
                style={{
                  background: `linear-gradient(to right, #10A760 ${progressPct}%, #E2E2DA ${progressPct}%)`,
                }}
              />
            </div>
            <span className="w-8 text-right text-[10.5px] tabular-nums text-muted">
              {formatDuration(current.durationSec)}
            </span>
            <button
              type="button"
              onClick={onStopMedia}
              title="Simulate idle state"
              className="text-[10px] text-muted hover:text-ink"
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="recessed-tray flex items-center justify-between rounded-[12px] px-3 py-2 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-2">
            <Music2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Nothing playing — pick a track below
          </span>
          <SpotifyMark size={14} />
        </div>
      )}

      {/* Spotify Search */}
      <div className="flex items-center gap-2 rounded-[10px] border border-hairline bg-surface px-2.5 py-1.5">
        <SpotifyMark size={14} />
        <input
          type="text"
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="Search Spotify tracks & playlists..."
          aria-label="Search Spotify tracks and playlists"
          className="w-full bg-transparent text-[11.5px] text-ink placeholder:text-muted/70 focus:outline-none"
        />
      </div>

      {/* Scrollable 1-line results */}
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {matchingTracks.map((track, idx) => {
          const active = hasActiveMedia && track.id === current.id;
          const isSelected = idx === selectedRowIndex;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => onSelectTrack(track.id)}
              className={`group flex w-full items-center justify-between gap-2 rounded-[10px] border px-2.5 py-1.5 text-left transition-colors ${
                active || isSelected
                  ? 'border-ink bg-paper'
                  : 'border-hairline bg-surface hover:bg-paper/70'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium text-ink">
                  {track.title}
                </div>
                <div className="truncate text-[10.5px] text-muted">{track.artist}</div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-muted group-hover:text-ink">
                <Play className="h-3 w-3 text-emerald" strokeWidth={1.75} />
                {active && isPlaying ? 'Playing' : 'Play'}
              </span>
            </button>
          );
        })}

        {matchingPlaylists.map((pl) => (
          <button
            key={pl.id}
            type="button"
            onClick={() => onSelectTrack(pl.leadTrackId)}
            className="flex w-full items-center justify-between gap-2 rounded-[10px] border border-hairline bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-paper/70"
          >
            <span className="truncate text-[11.5px] font-medium text-ink">
              {pl.name}
            </span>
            <span className="shrink-0 text-[10.5px] tabular-nums text-muted">
              {pl.trackCount} tracks
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shelf (380px)                                                              */
/* -------------------------------------------------------------------------- */

function ShelfTab({
  shelfItems,
  onUpdateShelf,
  onFlashPill,
}: {
  shelfItems: ShelfItem[];
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  onFlashPill: (msg: string) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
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

  const payload = formatCopyAllPayload(shelfItems);

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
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

      {/* Slim dashed drop strip */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFilesFromList(e.dataTransfer.files);
        }}
        className={`flex items-center justify-center gap-2 rounded-[10px] border border-dashed px-3 py-2 text-[11.5px] font-medium transition-colors ${
          dragOver
            ? 'border-ink bg-paper text-ink'
            : 'border-bevel bg-paper/60 text-muted hover:border-ink/40 hover:text-ink'
        }`}
      >
        <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span>Drop files here or click to add</span>
      </button>

      {undoSnapshot && (
        <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-paper px-2.5 py-1 text-[11px]">
          <span className="truncate text-muted">Removed {undoSnapshot.item.name}</span>
          <button
            type="button"
            onClick={() => {
              onUpdateShelf((prev) =>
                restoreRemovedItem(prev, undoSnapshot.item, undoSnapshot.index)
              );
              setUndoSnapshot(null);
            }}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink hover:underline"
          >
            <Undo2 className="h-3 w-3" strokeWidth={1.75} />
            Undo
          </button>
        </div>
      )}

      {/* Path list */}
      <div className="recessed-tray min-h-0 flex-1 space-y-1.5 overflow-y-auto rounded-[12px] p-1.5">
        {shelfItems.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[11.5px] text-muted">
            Shelf empty
          </div>
        ) : (
          shelfItems.map((item) => (
            <div
              key={item.id}
              draggable={!item.missing}
              className={`group flex items-center justify-between gap-2 rounded-[10px] border border-hairline bg-surface px-2.5 py-1.5 ${
                item.missing ? 'opacity-65' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted/45" strokeWidth={1.75} />
                {item.isDir ? (
                  <Folder className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.75} />
                ) : (
                  <FileText className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.75} />
                )}
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-ink">
                    {item.name}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] tabular-nums text-muted">
                    <span>{formatBytes(item.sizeBytes)}</span>
                    {item.missing && (
                      <span className="inline-flex items-center gap-0.5 font-medium text-orange">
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
                  className="btn-chip rounded-full px-2 py-0.5 text-[10px] text-muted hover:text-ink"
                >
                  {item.missing ? 'Restore' : 'Test missing'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-full p-1 text-muted hover:bg-hover hover:text-ink"
                >
                  <X className="h-3 w-3" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2">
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
          className="btn-hairline inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium text-muted hover:text-ink disabled:opacity-40"
        >
          <Trash2 className="h-3 w-3" strokeWidth={1.75} />
          {clearArmed ? 'Confirm clear?' : 'Clear all?'}
        </button>

        <button
          type="button"
          onClick={() => {
            if (payload.count === 0) return;
            safeWriteClipboard(payload.paths);
            onFlashPill(`Copied ${payload.count} files`);
          }}
          disabled={payload.count === 0}
          className="btn-graphite inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold text-white disabled:opacity-40"
        >
          <Copy className="h-3 w-3" strokeWidth={1.75} />
          Copy all ({payload.count})
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Clipboard (440px)                                                          */
/* -------------------------------------------------------------------------- */

function ClipboardTab({
  items,
  filterQuery,
  selectedRowIndex,
  nowMs,
  settings,
  onUpdateClipboard,
  onFlashPill,
  onCollapse,
}: {
  items: ClipboardItem[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
}) {
  const [showSimulator, setShowSimulator] = useState(false);
  const [snippetText, setSnippetText] = useState('https://github.com/kwakhare/Beam');
  const [sourceApp, setSourceApp] = useState('VS Code');
  const [excludedNotice, setExcludedNotice] = useState<string | null>(null);

  const visibleItems = useMemo(
    () => searchClipboardItems(items, filterQuery),
    [items, filterQuery]
  );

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
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>{visibleItems.length} saved · Shift+click copies without pasting</span>
        <button
          type="button"
          onClick={() => setShowSimulator((s) => !s)}
          className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
        >
          <Plus className="h-3 w-3" strokeWidth={1.75} />
          Simulate copy
        </button>
      </div>

      {showSimulator && (
        <form
          onSubmit={handleSimulateCopy}
          className="recessed-tray space-y-1.5 rounded-[10px] p-2"
        >
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={snippetText}
              onChange={(e) => setSnippetText(e.target.value)}
              placeholder="Text or URL..."
              className="min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-2 py-1 text-[11px] text-ink focus:border-ink focus:outline-none"
            />
            <select
              value={sourceApp}
              onChange={(e) => setSourceApp(e.target.value)}
              aria-label="Source application"
              className="rounded-lg border border-hairline bg-surface px-2 py-1 text-[11px] text-ink focus:outline-none"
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
              className="btn-graphite shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              Add
            </button>
          </div>
          {excludedNotice && (
            <div className="text-[10.5px] font-medium text-orange">{excludedNotice}</div>
          )}
        </form>
      )}

      <div className="recessed-tray min-h-0 flex-1 space-y-1.5 overflow-y-auto rounded-[12px] p-1.5">
        {visibleItems.map((item, idx) => {
          const isSelected = idx === selectedRowIndex;
          return (
            <div
              key={item.id}
              className={`group flex items-center justify-between gap-2 rounded-[10px] border bg-surface px-2.5 py-2 transition-colors ${
                isSelected ? 'border-ink' : 'border-hairline hover:border-bevel'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-medium text-ink">
                  {item.content}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10.5px] tabular-nums text-muted">
                  <span className="inline-flex items-center gap-1 text-ink">
                    <SourceAppMark app={item.sourceApp} size={12} />
                    {item.sourceApp}
                  </span>
                  <span>·</span>
                  <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
                  {item.pinned && <span className="font-medium text-ink">· Pinned</span>}
                </div>
              </div>

              <div
                className={`flex shrink-0 items-center gap-1 transition-opacity ${
                  item.pinned || isSelected
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdateClipboard((prev) => togglePinClipboardItem(prev, item.id))
                  }
                  aria-label={item.pinned ? 'Unpin' : 'Pin'}
                  className={`rounded-full p-1 transition-colors ${
                    item.pinned
                      ? 'bg-paper text-ink'
                      : 'text-muted hover:bg-hover hover:text-ink'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" strokeWidth={1.75} />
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
                  className="btn-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-ink"
                >
                  Paste
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Downloads (540px) — Newest group expanded, older folded                    */
/* -------------------------------------------------------------------------- */

function DownloadsTab({
  downloads,
  filterQuery,
  shelfItems,
  onAddToShelf,
  onFlashPill,
}: {
  downloads: DownloadItem[];
  filterQuery: string;
  shelfItems: ShelfItem[];
  onAddToShelf: (dl: DownloadItem) => void;
  onFlashPill: (msg: string) => void;
}) {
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
    <div className="recessed-tray h-full space-y-1.5 overflow-y-auto rounded-[12px] p-2">
      {groups.length === 0 ? (
        <div className="flex h-full items-center justify-center text-[11.5px] text-muted">
          No matching downloads
        </div>
      ) : (
        groups.map((group) => {
          const isOpen = expandedDomains.includes(group.domain) || Boolean(filterQuery.trim());
          return (
            <div
              key={group.domain}
              className="rounded-[10px] border border-hairline bg-surface"
            >
              <button
                type="button"
                onClick={() => toggleDomain(group.domain)}
                className="flex w-full items-center justify-between px-2.5 py-2 text-left"
              >
                <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink">
                  <DomainMark domain={group.domain} size={14} />
                  <span>{group.domain}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] tabular-nums text-muted">
                  <span>{group.items.length}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="space-y-1 border-t border-hairline p-1.5">
                  {group.items.map((dl) => {
                    const zone = parseZoneIdentifier(dl.zoneIdentifierRaw ?? '');
                    const onShelf = shelfItems.some((s) => s.path === dl.path);
                    return (
                      <div
                        key={dl.id}
                        className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-paper"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] font-medium text-ink">
                            {dl.fileName}
                          </div>
                          <div className="truncate text-[10.5px] tabular-nums text-muted">
                            {formatBytes(dl.sizeBytes)}
                            {zone.hostUrl ? ` · ${zone.hostUrl}` : ''}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onFlashPill(`Opened ${dl.fileName}`)}
                            aria-label="Open file"
                            className="btn-chip rounded-full p-1 text-muted hover:text-ink"
                          >
                            <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onFlashPill(`Revealed ${dl.fileName}`)}
                            aria-label="Reveal in Explorer"
                            className="btn-chip rounded-full p-1 text-muted hover:text-ink"
                          >
                            <FolderOpen className="h-3 w-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToShelf(dl)}
                            disabled={onShelf}
                            className="btn-chip rounded-full px-2 py-0.5 text-[10.5px] font-medium text-ink disabled:opacity-50"
                          >
                            {onShelf ? 'On shelf' : '+ Shelf'}
                          </button>
                        </div>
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
  );
}

/* -------------------------------------------------------------------------- */
/* Settings (380px) — Minimal 1-line rows inside single panel                 */
/* -------------------------------------------------------------------------- */

function SettingsTab({
  settings,
  logoVariant,
  soundEnabled,
  onToggleSound,
  onUpdateSettings,
  onChangeLogoVariant,
  onTriggerTestAlerts,
}: {
  settings: BeamSettings;
  logoVariant: 'b' | 'c';
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onChangeLogoVariant: (v: 'b' | 'c') => void;
  onTriggerTestAlerts: (kind?: AlertKind) => void;
}) {
  return (
    <div className="recessed-tray h-full space-y-2 overflow-y-auto rounded-[12px] p-2.5 text-[11.5px]">
      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <GoogleCalendarMark size={14} />
          Google Calendar
        </span>
        <span className="text-[11px] font-medium text-emerald">2 connected</span>
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <SpotifyMark size={14} />
          Spotify Connect
        </span>
        <span className="text-[11px] font-medium text-emerald">Desktop active</span>
      </div>

      <div className="space-y-1.5 rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <div className="flex items-center justify-between">
          <span className="font-medium text-ink">Home origin</span>
          <span className="text-[10.5px] text-muted">
            {settings.defaultLeadBufferMin}m buffer
          </span>
        </div>
        <input
          type="text"
          value={settings.originAddress}
          onChange={(e) =>
            onUpdateSettings((prev) => ({ ...prev, originAddress: e.target.value }))
          }
          aria-label="Home origin address"
          className="w-full rounded-lg border border-hairline bg-paper px-2 py-1 text-[11px] text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="font-medium text-ink">Star mark</span>
        <div className="flex items-center gap-1">
          {(['b', 'c'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChangeLogoVariant(v)}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                logoVariant === v
                  ? 'border-ink bg-paper text-ink'
                  : 'border-hairline text-muted'
              }`}
            >
              <StarLogo size={12} variant={v} />
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          )}
          Alert chime
        </span>
        <button
          type="button"
          onClick={onToggleSound}
          className="btn-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-ink"
        >
          {soundEnabled ? 'On' : 'Muted'}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald" strokeWidth={1.75} />
          Blocked clipboard apps
        </span>
        <span className="text-[10.5px] text-muted">
          {BUILTIN_EXCLUDED_CLIPBOARD_APPS.length + settings.blockedClipboardApps.length}
        </span>
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <Bell className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          Alert queue preview
        </span>
        <button
          type="button"
          onClick={() => onTriggerTestAlerts('time_to_leave')}
          className="btn-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-ink"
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

export function BeamTabs(props: BeamTabsProps) {
  switch (props.activeTab) {
    case 'calendar':
      return (
        <CalendarTab
          events={props.events}
          filterQuery={props.filterQuery}
          selectedRowIndex={props.selectedRowIndex}
          nowMs={props.nowMs}
          settings={props.settings}
          onFlashPill={props.onFlashPill}
          onCollapse={props.onCollapse}
        />
      );
    case 'music':
      return (
        <MusicTab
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
    case 'shelf':
      return (
        <ShelfTab
          shelfItems={props.shelfItems}
          onUpdateShelf={props.onUpdateShelf}
          onFlashPill={props.onFlashPill}
        />
      );
    case 'clipboard':
      return (
        <ClipboardTab
          items={props.clipboardItems}
          filterQuery={props.filterQuery}
          selectedRowIndex={props.selectedRowIndex}
          nowMs={props.nowMs}
          settings={props.settings}
          onUpdateClipboard={props.onUpdateClipboard}
          onFlashPill={props.onFlashPill}
          onCollapse={props.onCollapse}
        />
      );
    case 'downloads':
      return (
        <DownloadsTab
          downloads={props.downloads}
          filterQuery={props.filterQuery}
          shelfItems={props.shelfItems}
          onAddToShelf={(dl) => {
            const shelfEntry: ShelfItem = {
              id: `dl-shelf-${dl.id}`,
              path: dl.path,
              name: dl.fileName,
              sizeBytes: dl.sizeBytes,
              isDir: false,
              missing: false,
              addedAtMs: Date.now(),
            };
            props.onUpdateShelf((prev) => addShelfItems(prev, [shelfEntry]));
            props.onFlashPill(`Added ${dl.fileName}`);
          }}
          onFlashPill={props.onFlashPill}
        />
      );
    case 'settings':
      return (
        <SettingsTab
          settings={props.settings}
          logoVariant={props.logoVariant}
          soundEnabled={props.soundEnabled}
          onToggleSound={props.onToggleSound}
          onUpdateSettings={props.onUpdateSettings}
          onChangeLogoVariant={props.onChangeLogoVariant}
          onTriggerTestAlerts={props.onTriggerTestAlerts}
        />
      );
  }
}
