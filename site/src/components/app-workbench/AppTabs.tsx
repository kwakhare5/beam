'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  Plus,
  Search,
  ShieldAlert,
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
  SEED_EVENT_TRAVEL_MIN,
  SEED_MUSIC_TRACKS,
  SEED_SPOTIFY_PLAYLISTS,
  type MusicTrack,
} from './seed-data';

export interface AppTabsProps {
  activeTab: PanelTab;
  nowMs: number;
  logoVariant: 'b' | 'c';
  onChangeLogoVariant: (variant: 'b' | 'c') => void;
  onNotify: (message: string) => void;
  // Calendar
  events: CalendarEvent[];
  onQueueAlertKind: (kind: AlertKind) => void;
  // Music
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  seekSec: number;
  volume: number;
  muted: boolean;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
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
/* Calendar Tab (540px)                                                       */
/* -------------------------------------------------------------------------- */

function CalendarTab({
  events,
  nowMs,
  settings,
  onQueueAlertKind,
  onNotify,
}: {
  events: CalendarEvent[];
  nowMs: number;
  settings: BeamSettings;
  onQueueAlertKind: (kind: AlertKind) => void;
  onNotify: (msg: string) => void;
}) {
  const todayDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayIso = toLocalDateKey(todayDate);

  const [accountFilter, setAccountFilter] = useState<'all' | 'personal' | 'work'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [viewMonth, setViewMonth] = useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  }));

  useEffect(() => {
    setSelectedDateIso((prev) => prev || todayIso);
  }, [todayIso]);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) =>
      accountFilter === 'all' ? true : evt.calendarName === accountFilter
    );
  }, [events, accountFilter]);

  const eventDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = toLocalDateKey(new Date(evt.startIso));
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [filteredEvents]);

  const dayEvents = useMemo(() => {
    return filteredEvents
      .filter((evt) => toLocalDateKey(new Date(evt.startIso)) === selectedDateIso)
      .sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());
  }, [filteredEvents, selectedDateIso]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.month, 0),
    [viewMonth]
  );

  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const d = new Date(viewMonth.year, viewMonth.month + delta, 1);
    setViewMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <div className="space-y-3">
      {/* Top filter & queue triggers */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-app-border bg-app-bg p-0.5 text-[11px]">
          {(['all', 'personal', 'work'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
                accountFilter === acct
                  ? 'bg-cobalt text-white'
                  : 'text-[#F5F5F3]/65 hover:text-white'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
          <span className="mr-0.5 text-[#F5F5F3]/45">Queue:</span>
          {(
            [
              { kind: 'meeting_now', label: 'Meet', color: '#286EF9' },
              { kind: 'time_to_leave', label: 'Leave', color: '#FB7C01' },
              { kind: 'timer_done', label: 'Timer', color: '#E5A915' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.kind}
              type="button"
              onClick={() => onQueueAlertKind(btn.kind)}
              className="inline-flex items-center gap-1 rounded-md border border-app-border bg-app-card px-2 py-0.5 font-medium text-[#F5F5F3]/85 hover:border-[#F5F5F3]/30"
            >
              <Bell className="h-2.5 w-2.5" style={{ color: btn.color }} />
              +{btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main split: Agenda + Month Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="space-y-2 sm:col-span-7">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#F5F5F3]/55">
            <span>
              {selectedDateIso === todayIso ? 'Today Agenda' : selectedDateIso}
            </span>
            {selectedDateIso !== todayIso && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDateIso(todayIso);
                  setViewMonth({
                    year: todayDate.getFullYear(),
                    month: todayDate.getMonth(),
                  });
                }}
                className="text-[10.5px] font-semibold normal-case text-cobalt hover:underline"
              >
                Jump to Today
              </button>
            )}
          </div>

          {dayEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-app-border bg-app-bg p-4 text-center text-[11.5px] text-[#F5F5F3]/55">
              No events for {accountFilter === 'all' ? 'this day' : `${accountFilter} account`}.
            </div>
          ) : (
            <div className="space-y-2">
              {dayEvents.map((evt) => {
                const join = extractJoinLink(evt);
                const travelMin = SEED_EVENT_TRAVEL_MIN[evt.id] ?? null;
                const leave = computeLeaveTime(
                  evt.startIso,
                  travelMin,
                  settings.defaultLeadBufferMin
                );

                return (
                  <div
                    key={evt.id}
                    className="rounded-xl border border-app-border bg-app-card p-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#F5F5F3]">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: evt.colorHex }}
                          />
                          <span className="truncate">{evt.title}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#F5F5F3]/65">
                          {formatShortTime(evt.startIso)} – {formatShortTime(evt.endIso)} ·{' '}
                          {evt.accountEmail}
                        </div>
                      </div>

                      {join && (
                        <button
                          type="button"
                          onClick={() => onNotify(`Joining ${join.provider}: ${evt.title}`)}
                          className="btn-tactile-accent inline-flex shrink-0 items-center gap-1 rounded-lg bg-cobalt px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          <Video className="h-3 w-3" />
                          Join
                        </button>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                      {evt.location && !join ? (
                        <span className="inline-flex items-center gap-1 truncate text-[#F5F5F3]/65">
                          <MapPin className="h-3 w-3 shrink-0 text-orange" />
                          <span className="truncate">{evt.location}</span>
                        </span>
                      ) : (
                        <span className="text-[#F5F5F3]/50">
                          {join ? join.provider : 'Calendar event'}
                        </span>
                      )}

                      <span
                        className="rounded-md px-2 py-0.5 font-semibold"
                        style={{
                          backgroundColor:
                            leave.mode === 'route' ? '#FB7C0126' : '#286EF926',
                          color: leave.mode === 'route' ? '#FB7C01' : '#286EF9',
                        }}
                      >
                        {leave.mode === 'route'
                          ? `Leave ${formatShortTime(leave.leaveAtIso)} (${travelMin}m + ${settings.defaultLeadBufferMin}m)`
                          : `${leave.totalLeadMinutes}m buffer`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Interactive Month Mini-Grid */}
        <div className="rounded-xl border border-app-border bg-app-bg p-2.5 sm:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[#F5F5F3]/90">
              {monthLabel}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="rounded p-1 text-[#F5F5F3]/60 hover:bg-app-card hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="rounded p-1 text-[#F5F5F3]/60 hover:bg-app-card hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-[family-name:var(--font-mono)] text-[10px]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i} className="py-0.5 text-[#F5F5F3]/40">
                {d}
              </span>
            ))}
            {monthCells.map((cell) => {
              const isSelected = cell.dateIso === selectedDateIso;
              const isToday = cell.dateIso === todayIso;
              const count = eventDays.get(cell.dateIso) ?? 0;

              return (
                <button
                  key={cell.dateIso}
                  type="button"
                  onClick={() => setSelectedDateIso(cell.dateIso)}
                  className={`relative flex flex-col items-center rounded-md py-1 transition-colors ${
                    isSelected
                      ? 'bg-cobalt font-bold text-white'
                      : isToday
                        ? 'border border-cobalt/60 text-cobalt'
                        : cell.inMonth
                          ? 'text-[#F5F5F3]/85 hover:bg-app-card'
                          : 'text-[#F5F5F3]/30 hover:bg-app-card/60'
                  }`}
                >
                  <span>{cell.day}</span>
                  {count > 0 && (
                    <span
                      className={`mt-0.5 h-1 w-1 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-orange'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-2 truncate border-t border-app-border pt-2 text-[10px] text-[#F5F5F3]/45">
            Origin: {settings.originAddress}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Music Tab (440px)                                                          */
/* -------------------------------------------------------------------------- */

function MusicTab({
  tracks,
  currentTrackIndex,
  isPlaying,
  seekSec,
  volume,
  muted,
  onSelectTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onVolumeChange,
  onToggleMute,
}: {
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  seekSec: number;
  volume: number;
  muted: boolean;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
}) {
  const [query, setQuery] = useState('');
  const current = tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];

  const matchingTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.sourceApp.toLowerCase().includes(q)
    );
  }, [tracks, query]);

  const matchingPlaylists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_SPOTIFY_PLAYLISTS;
    return SEED_SPOTIFY_PLAYLISTS.filter((p) => p.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-3">
      {/* Universal SMTC Now Playing Card */}
      <div className="rounded-xl border border-app-border bg-app-card p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: current.accentColor }}
            >
              <Music2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13px] font-semibold text-[#F5F5F3]">
                  {current.title}
                </span>
                <span
                  className="shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold"
                  style={{
                    backgroundColor: `${current.accentColor}26`,
                    color: current.accentColor,
                  }}
                >
                  {current.sourceApp} SMTC
                </span>
              </div>
              <div className="truncate text-[11px] text-[#F5F5F3]/65">
                {current.artist} · {current.album}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onPrevTrack}
              aria-label="Previous track"
              className="rounded-lg p-1.5 text-[#F5F5F3]/80 hover:bg-app-panel hover:text-white"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="btn-tactile-accent rounded-lg bg-emerald p-1.5 text-white"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Next track"
              className="rounded-lg p-1.5 text-[#F5F5F3]/80 hover:bg-app-panel hover:text-white"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Seek slider */}
        <div className="mt-3 flex items-center gap-2">
          <span className="w-8 font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/55">
            {formatDuration(seekSec)}
          </span>
          <input
            type="range"
            min={0}
            max={current.durationSec}
            value={Math.min(seekSec, current.durationSec)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Seek track position"
            className="h-1.5 flex-1 cursor-pointer accent-emerald"
          />
          <span className="w-8 text-right font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/55">
            {formatDuration(current.durationSec)}
          </span>
        </div>

        {/* Volume */}
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-app-border/70 pt-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="inline-flex items-center gap-1.5 text-[11px] text-[#F5F5F3]/70 hover:text-white"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5 text-orange" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-emerald" />
            )}
            <span className="font-[family-name:var(--font-mono)] text-[10px]">
              {muted ? 'Muted' : `${volume}%`}
            </span>
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="h-1 w-28 cursor-pointer accent-emerald"
          />
        </div>
      </div>

      {/* Spotify Connect search */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded-lg border border-app-border bg-app-bg px-2.5 py-1.5">
          <Search className="h-3.5 w-3.5 text-emerald" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spotify Connect tracks or playlists..."
            aria-label="Search Spotify Connect"
            className="w-full bg-transparent text-[11.5px] text-[#F5F5F3] placeholder-[#F5F5F3]/40 focus:outline-none"
          />
        </div>

        {/* Playlists row */}
        {matchingPlaylists.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {matchingPlaylists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => onSelectTrack(pl.leadTrackId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-app-border bg-app-card px-2.5 py-1 text-[11px] font-medium text-[#F5F5F3]/90 hover:border-emerald"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: pl.accentColor }}
                />
                <span>{pl.name}</span>
                <span className="text-[10px] text-[#F5F5F3]/45">{pl.trackCount}</span>
              </button>
            ))}
          </div>
        )}

        {/* Tracks list */}
        <div className="max-h-40 space-y-1 overflow-y-auto pr-0.5">
          {matchingTracks.map((trk) => {
            const active = trk.id === current.id;
            return (
              <div
                key={trk.id}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                  active
                    ? 'border-emerald/50 bg-emerald/15'
                    : 'border-app-border bg-app-bg hover:bg-app-card'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-medium text-[#F5F5F3]">
                    {trk.title}
                  </div>
                  <div className="truncate text-[10px] text-[#F5F5F3]/55">
                    {trk.artist} · {trk.sourceApp}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTrack(trk.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-border bg-app-panel px-2 py-0.5 text-[10.5px] font-semibold text-emerald hover:border-emerald"
                >
                  <Play className="h-2.5 w-2.5" />
                  {active && isPlaying ? 'Playing' : 'Play'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shelf Tab (380px)                                                          */
/* -------------------------------------------------------------------------- */

const SAMPLE_FILES_POOL = [
  { name: 'architecture-v2.png', sizeBytes: 1_420_000, isDir: false },
  { name: 'sprint-budget.xlsx', sizeBytes: 640_000, isDir: false },
  { name: 'design-assets', sizeBytes: 0, isDir: true },
  { name: 'installer-x64.msi', sizeBytes: 42_800_000, isDir: false },
];

function ShelfTab({
  shelfItems,
  onUpdateShelf,
  onNotify,
}: {
  shelfItems: ShelfItem[];
  onUpdateShelf: React.Dispatch<React.SetStateAction<ShelfItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  const [undoState, setUndoState] = useState<{ item: ShelfItem; index: number } | null>(null);
  const [clearArmed, setClearArmed] = useState(false);
  const sampleCounter = useRef(0);

  useEffect(() => {
    if (!undoState) return;
    const t = window.setTimeout(() => setUndoState(null), 5000);
    return () => window.clearTimeout(t);
  }, [undoState]);

  useEffect(() => {
    if (!clearArmed) return;
    const t = window.setTimeout(() => setClearArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [clearArmed]);

  const handleDropFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const now = Date.now();
    const incoming: ShelfItem[] = Array.from(files).map((file, idx) => ({
      id: `drop-${now}-${idx}`,
      path: `C:\\Users\\karan\\Dropped\\${file.name}`,
      name: file.name,
      sizeBytes: file.size || 1024,
      isDir: false,
      missing: false,
      addedAtMs: now + idx,
    }));
    onUpdateShelf((prev) => addShelfItems(prev, incoming));
    onNotify(`Added ${incoming.length} file${incoming.length > 1 ? 's' : ''} to Shelf`);
  };

  const handleAddSample = () => {
    const sample = SAMPLE_FILES_POOL[sampleCounter.current % SAMPLE_FILES_POOL.length];
    sampleCounter.current += 1;
    const now = Date.now();
    const incoming: ShelfItem = {
      id: `sample-${now}`,
      path: `C:\\Users\\karan\\Documents\\${sample.name}`,
      name: sample.name,
      sizeBytes: sample.sizeBytes,
      isDir: sample.isDir,
      missing: false,
      addedAtMs: now,
    };
    onUpdateShelf((prev) => addShelfItems(prev, [incoming]));
  };

  const handleRemove = (id: string) => {
    onUpdateShelf((prev) => {
      const res = removeShelfItem(prev, id);
      if (res.removed) {
        setUndoState({ item: res.removed, index: res.index });
      }
      return res.items;
    });
  };

  const handleUndo = () => {
    if (!undoState) return;
    const { item, index } = undoState;
    onUpdateShelf((prev) => restoreRemovedItem(prev, item, index));
    setUndoState(null);
  };

  const handleToggleMissing = (targetPath: string) => {
    onUpdateShelf((prev) => {
      const existingPaths = new Set(
        prev
          .filter((item) =>
            item.path === targetPath ? item.missing : !item.missing
          )
          .map((item) => item.path)
      );
      return markMissingPaths(prev, existingPaths);
    });
  };

  const handleCopyAll = () => {
    const payload = formatCopyAllPayload(shelfItems);
    if (payload.count === 0) {
      onNotify('No valid files to copy');
      return;
    }
    safeWriteClipboard(payload.paths);
    onNotify(`Copied ${payload.count} path${payload.count > 1 ? 's' : ''} (CF_HDROP)`);
  };

  const handleClearAll = () => {
    if (!clearArmed) {
      setClearArmed(true);
      return;
    }
    onUpdateShelf(clearShelf());
    setClearArmed(false);
    setUndoState(null);
    onNotify('Shelf cleared');
  };

  return (
    <div className="space-y-2.5">
      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleDropFiles(e.dataTransfer.files);
        }}
        className={`flex items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2.5 transition-colors ${
          dragActive
            ? 'border-gold bg-gold/15'
            : 'border-app-border bg-app-bg'
        }`}
      >
        <div className="flex items-center gap-2 text-[11px] text-[#F5F5F3]/70">
          <Upload className="h-3.5 w-3.5 text-gold" />
          <span>Drop files here (zero-copy links)</span>
        </div>
        <button
          type="button"
          onClick={handleAddSample}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-border bg-app-card px-2 py-1 text-[10.5px] font-semibold text-[#F5F5F3] hover:border-gold"
        >
          <Plus className="h-3 w-3 text-gold" />
          Add sample file
        </button>
      </div>

      {/* 5s Undo Banner */}
      {undoState && (
        <div className="flex items-center justify-between rounded-lg border border-gold/40 bg-gold/15 px-2.5 py-1.5 text-[11px] text-[#F5F5F3]">
          <span className="truncate">Removed {undoState.item.name}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold hover:underline"
          >
            <Undo2 className="h-3 w-3" />
            Undo (5s)
          </button>
        </div>
      )}

      {/* Shelf Items */}
      <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
        {shelfItems.length === 0 ? (
          <div className="rounded-xl border border-app-border bg-app-bg p-4 text-center text-[11.5px] text-[#F5F5F3]/50">
            Shelf is empty. Drop files or click &quot;Add sample file&quot;.
          </div>
        ) : (
          shelfItems.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                item.missing
                  ? 'border-gold/40 bg-gold/15'
                  : 'border-app-border bg-app-card'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                {item.isDir ? (
                  <Folder className="h-3.5 w-3.5 shrink-0 text-gold" />
                ) : (
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[#F5F5F3]/60" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-[#F5F5F3]">
                    {item.name}
                  </div>
                  <div className="truncate font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/50">
                    {item.missing ? 'Missing on disk' : formatBytes(item.sizeBytes)}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleToggleMissing(item.path)}
                  title={item.missing ? 'Restore file path' : 'Simulate missing on disk'}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    item.missing
                      ? 'bg-gold text-[#111318]'
                      : 'border border-app-border bg-app-panel text-[#F5F5F3]/65 hover:text-white'
                  }`}
                >
                  {item.missing ? (
                    <span className="inline-flex items-center gap-0.5">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      Missing
                    </span>
                  ) : (
                    'Check'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded p-1 text-[#F5F5F3]/50 hover:bg-app-panel hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleClearAll}
          disabled={shelfItems.length === 0}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-40 ${
            clearArmed
              ? 'bg-orange text-white'
              : 'border border-app-border bg-app-bg text-[#F5F5F3]/70 hover:text-white'
          }`}
        >
          <Trash2 className="h-3 w-3" />
          {clearArmed ? 'Confirm clear?' : 'Clear all?'}
        </button>

        <button
          type="button"
          onClick={handleCopyAll}
          disabled={shelfItems.filter((i) => !i.missing).length === 0}
          className="btn-tactile-accent inline-flex items-center gap-1 rounded-lg bg-gold px-3 py-1 text-[11.5px] font-semibold text-[#111318] disabled:opacity-40"
        >
          <Copy className="h-3 w-3" />
          Copy all ({formatCopyAllPayload(shelfItems).count})
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Clipboard Tab (440px)                                                      */
/* -------------------------------------------------------------------------- */

const SOURCE_APP_COLORS: Record<string, string> = {
  Chrome: '#286EF9',
  'VS Code': '#894EF0',
  Figma: '#F12B93',
  'Windows Terminal': '#10A760',
  '1Password': '#286EF9',
  Bitwarden: '#286EF9',
};

function ClipboardTab({
  items,
  nowMs,
  settings,
  onUpdateClipboard,
  onNotify,
}: {
  items: ClipboardItem[];
  nowMs: number;
  settings: BeamSettings;
  onUpdateClipboard: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [snippetText, setSnippetText] = useState('https://github.com/beam-app/beam');
  const [sourceApp, setSourceApp] = useState('VS Code');
  const [excludedNotice, setExcludedNotice] = useState<string | null>(null);
  const [pastedId, setPastedId] = useState<string | null>(null);

  const appOptions = useMemo(() => {
    const base = ['Chrome', 'VS Code', 'Figma', 'Windows Terminal', '1Password', 'Bitwarden'];
    for (const custom of settings.blockedClipboardApps) {
      if (!base.some((b) => b.toLowerCase() === custom.toLowerCase())) {
        base.push(custom);
      }
    }
    return base;
  }, [settings.blockedClipboardApps]);

  const visibleItems = useMemo(
    () => searchClipboardItems(items, query),
    [items, query]
  );

  const handleSimulateCopy = (e: React.FormEvent) => {
    e.preventDefault();
    const text = snippetText.trim();
    if (!text) return;

    if (shouldExcludeSourceApp(sourceApp, settings.blockedClipboardApps)) {
      setExcludedNotice(`Blocked capture from ${sourceApp} (privacy exclusion)`);
      return;
    }

    setExcludedNotice(null);
    onUpdateClipboard((prev) =>
      pushClipboardItem(prev, {
        id: `clip-${Date.now()}`,
        content: text,
        sourceApp,
        sourceColor: SOURCE_APP_COLORS[sourceApp] ?? '#286EF9',
        pinned: false,
        createdAtMs: Date.now(),
      })
    );
    onNotify(`Captured from ${sourceApp}`);
  };

  const handlePasteBack = (item: ClipboardItem) => {
    safeWriteClipboard(item.content);
    setPastedId(item.id);
    onNotify(`Pasted back (${item.sourceApp})`);
    window.setTimeout(() => setPastedId((cur) => (cur === item.id ? null : cur)), 1800);
  };

  return (
    <div className="space-y-2.5">
      {/* Live search */}
      <div className="flex items-center gap-2 rounded-lg border border-app-border bg-app-bg px-2.5 py-1.5">
        <Search className="h-3.5 w-3.5 text-pink" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clipboard text or source app..."
          aria-label="Search clipboard items"
          className="w-full bg-transparent text-[11.5px] text-[#F5F5F3] placeholder-[#F5F5F3]/40 focus:outline-none"
        />
      </div>

      {/* Copy snippet simulator */}
      <form
        onSubmit={handleSimulateCopy}
        className="space-y-1.5 rounded-xl border border-app-border bg-app-bg p-2.5"
      >
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={snippetText}
            onChange={(e) => setSnippetText(e.target.value)}
            aria-label="Snippet content to copy"
            placeholder="Snippet or URL..."
            className="min-w-0 flex-1 rounded-md border border-app-border bg-app-card px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#F5F5F3] focus:border-pink focus:outline-none"
          />
          <select
            value={sourceApp}
            onChange={(e) => setSourceApp(e.target.value)}
            aria-label="Simulated source app"
            className="rounded-md border border-app-border bg-app-card px-2 py-1 text-[11px] text-[#F5F5F3] focus:outline-none"
          >
            {appOptions.map((app) => (
              <option key={app} value={app}>
                {app}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="btn-tactile-accent shrink-0 rounded-md bg-pink px-2.5 py-1 text-[11px] font-semibold text-white"
          >
            Copy snippet
          </button>
        </div>

        {excludedNotice ? (
          <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-orange">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>{excludedNotice}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[10px] text-[#F5F5F3]/45">
            <ShieldCheck className="h-3 w-3 text-emerald" />
            <span>
              Auto-excluded: {BUILTIN_EXCLUDED_CLIPBOARD_APPS.slice(0, 3).join(', ')} +{' '}
              {settings.blockedClipboardApps.length} custom
            </span>
          </div>
        )}
      </form>

      {/* Clipboard items */}
      <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
        {visibleItems.map((item) => {
          const isPasted = pastedId === item.id;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-app-border bg-app-card px-2.5 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate font-[family-name:var(--font-mono)] text-[11.5px] text-[#F5F5F3]">
                  {item.content}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-[#F5F5F3]/55">
                  <span
                    className="rounded px-1.5 py-0.5 font-medium text-[#F5F5F3]"
                    style={{ backgroundColor: `${item.sourceColor}26` }}
                  >
                    {item.sourceApp}
                  </span>
                  <span>{formatRelativeAge(item.createdAtMs, nowMs)}</span>
                  <span className="uppercase text-[9.5px] text-[#F5F5F3]/40">{item.kind}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateClipboard((prev) => togglePinClipboardItem(prev, item.id))
                  }
                  aria-label={item.pinned ? 'Unpin entry' : 'Pin entry'}
                  className={`rounded-lg p-1.5 transition-colors ${
                    item.pinned
                      ? 'bg-pink/15 text-pink'
                      : 'text-[#F5F5F3]/45 hover:text-white'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePasteBack(item)}
                  className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                    isPasted
                      ? 'btn-tactile-accent bg-pink text-white'
                      : 'border border-app-border bg-app-panel text-[#F5F5F3] hover:border-pink'
                  }`}
                >
                  {isPasted ? 'Pasted!' : 'Paste back'}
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
/* Downloads Tab (540px)                                                      */
/* -------------------------------------------------------------------------- */

const DOMAIN_COLORS: Record<string, string> = {
  'github.com': '#286EF9',
  'drive.google.com': '#10A760',
  'discord.com': '#894EF0',
  'figma.com': '#F12B93',
  'slack.com': '#E5A915',
};

function DownloadsTab({
  downloads,
  nowMs,
  shelfItems,
  onAddToShelf,
  onNotify,
}: {
  downloads: DownloadItem[];
  nowMs: number;
  shelfItems: ShelfItem[];
  onAddToShelf: (item: DownloadItem) => void;
  onNotify: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'recent'>('all');

  const filteredDownloads = useMemo(() => {
    if (filter === 'all') return downloads;
    const recentCutoffMs = nowMs - 3 * 3_600_000;
    return downloads.filter((d) => d.downloadedAtMs >= recentCutoffMs);
  }, [downloads, filter, nowMs]);

  const groups = useMemo(
    () => groupDownloadsBySource(filteredDownloads),
    [filteredDownloads]
  );

  const shelfPaths = useMemo(
    () => new Set(shelfItems.map((s) => s.path.toLowerCase())),
    [shelfItems]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[#F5F5F3]/60">
          Grouped via NTFS Zone.Identifier ADS
        </span>
        <div className="inline-flex rounded-lg border border-app-border bg-app-bg p-0.5 text-[11px]">
          {(['all', 'recent'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`rounded-md px-2.5 py-0.5 font-medium capitalize transition-colors ${
                filter === mode
                  ? 'bg-orange text-white'
                  : 'text-[#F5F5F3]/65 hover:text-white'
              }`}
            >
              {mode === 'recent' ? 'Recent (3h)' : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-60 space-y-2.5 overflow-y-auto pr-0.5">
        {groups.map((group) => {
          const accent = DOMAIN_COLORS[group.domain] ?? '#FB7C01';
          return (
            <div key={group.domain} className="space-y-1.5">
              <div className="flex items-center justify-between text-[10.5px]">
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: accent }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  {group.domain}
                </span>
                <span className="text-[#F5F5F3]/45">
                  {group.items.length} {group.items.length === 1 ? 'file' : 'files'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.items.map((dl) => {
                  const zoneInfo = dl.zoneIdentifierRaw
                    ? parseZoneIdentifier(dl.zoneIdentifierRaw)
                    : null;
                  const onShelf = shelfPaths.has(dl.path.toLowerCase());

                  return (
                    <div
                      key={dl.id}
                      className="rounded-xl border border-app-border bg-app-card p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[#F5F5F3]/50">
                        <span>
                          {dl.category} · {formatBytes(dl.sizeBytes)}
                        </span>
                        <span className="font-[family-name:var(--font-mono)]">
                          {zoneInfo?.zoneId !== undefined ? `Zone ${zoneInfo.zoneId}` : ''} ·{' '}
                          {formatRelativeAge(dl.downloadedAtMs, nowMs)}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-[12px] font-medium text-[#F5F5F3]">
                        {dl.fileName}
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-[10.5px] text-[#F5F5F3]/65">
                        <button
                          type="button"
                          onClick={() => onNotify(`Opened ${dl.fileName}`)}
                          className="inline-flex items-center gap-1 hover:text-white"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onNotify(`Revealed ${dl.fileName} in Explorer`)}
                          className="inline-flex items-center gap-1 hover:text-white"
                        >
                          <FolderOpen className="h-3 w-3" />
                          Reveal
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddToShelf(dl)}
                          disabled={onShelf}
                          className={`ml-auto rounded-md border px-2 py-0.5 font-semibold ${
                            onShelf
                              ? 'border-gold/40 bg-gold/15 text-gold'
                              : 'border-app-border bg-app-panel text-gold hover:border-gold'
                          }`}
                        >
                          {onShelf ? 'On Shelf ✓' : '+ Shelf'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings Tab (380px)                                                       */
/* -------------------------------------------------------------------------- */

function SettingsTab({
  settings,
  logoVariant,
  onUpdateSettings,
  onChangeLogoVariant,
}: {
  settings: BeamSettings;
  logoVariant: 'b' | 'c';
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onChangeLogoVariant: (variant: 'b' | 'c') => void;
}) {
  const [newBlockedApp, setNewBlockedApp] = useState('');

  const addBlockedApp = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newBlockedApp.trim();
    if (!token) return;
    if (!settings.blockedClipboardApps.includes(token)) {
      onUpdateSettings((prev) => ({
        ...prev,
        blockedClipboardApps: [...prev.blockedClipboardApps, token],
      }));
    }
    setNewBlockedApp('');
  };

  return (
    <div className="space-y-3 text-[11.5px]">
      <div>
        <label className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
          Origin address (route leave-time)
        </label>
        <input
          type="text"
          value={settings.originAddress}
          onChange={(e) =>
            onUpdateSettings((prev) => ({ ...prev, originAddress: e.target.value }))
          }
          className="w-full rounded-lg border border-app-border bg-app-bg px-2.5 py-1.5 text-[11.5px] text-[#F5F5F3] focus:border-violet focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
            Lead buffer (min)
          </label>
          <input
            type="number"
            min={0}
            max={60}
            value={settings.defaultLeadBufferMin}
            onChange={(e) =>
              onUpdateSettings((prev) => ({
                ...prev,
                defaultLeadBufferMin: Math.max(0, Number(e.target.value) || 0),
              }))
            }
            className="w-full rounded-lg border border-app-border bg-app-bg px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[11.5px] text-[#F5F5F3] focus:border-violet focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
            Global hotkey
          </label>
          <select
            value={settings.hotkey}
            onChange={(e) =>
              onUpdateSettings((prev) => ({ ...prev, hotkey: e.target.value }))
            }
            className="w-full rounded-lg border border-app-border bg-app-bg px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11.5px] text-[#F5F5F3] focus:border-violet focus:outline-none"
          >
            <option value="Alt+Space">Alt+Space</option>
            <option value="Ctrl+Space">Ctrl+Space</option>
            <option value="Win+Shift+B">Win+Shift+B</option>
          </select>
        </div>
      </div>

      {/* Rest anchor */}
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
          Rest anchor
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['bottom-center', 'top-center', 'bottom-right'] as const).map((anchor) => (
            <button
              key={anchor}
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({ ...prev, restAnchor: anchor }))
              }
              className={`rounded-lg border px-2 py-1.5 text-[10.5px] font-medium transition-colors ${
                settings.restAnchor === anchor
                  ? 'border-violet bg-violet/15 text-white'
                  : 'border-app-border bg-app-bg text-[#F5F5F3]/65 hover:text-white'
              }`}
            >
              {anchor}
            </button>
          ))}
        </div>
      </div>

      {/* Logo mark switcher */}
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
          Pill mark SVG
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(['b', 'c'] as const).map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => onChangeLogoVariant(variant)}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
                logoVariant === variant
                  ? 'border-violet bg-violet/15 text-white'
                  : 'border-app-border bg-app-bg text-[#F5F5F3]/65 hover:text-white'
              }`}
            >
              <StarLogo size={16} variant={variant} />
              <span>beam-mark-{variant}.svg</span>
            </button>
          ))}
        </div>
      </div>

      {/* Blocked clipboard apps */}
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-[#F5F5F3]/65">
          Blocked clipboard apps
        </span>
        <form onSubmit={addBlockedApp} className="mb-1.5 flex gap-1.5">
          <input
            type="text"
            value={newBlockedApp}
            onChange={(e) => setNewBlockedApp(e.target.value)}
            placeholder="Add app (e.g. signal)"
            className="min-w-0 flex-1 rounded-lg border border-app-border bg-app-bg px-2.5 py-1 text-[11px] text-[#F5F5F3] focus:border-violet focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg border border-app-border bg-app-card px-2.5 py-1 text-[10.5px] font-semibold text-violet hover:border-violet"
          >
            Add
          </button>
        </form>
        <div className="flex flex-wrap gap-1">
          {settings.blockedClipboardApps.map((app) => (
            <span
              key={app}
              className="inline-flex items-center gap-1 rounded-md border border-app-border bg-app-card px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/80"
            >
              {app}
              <button
                type="button"
                aria-label={`Remove ${app}`}
                onClick={() =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    blockedClipboardApps: prev.blockedClipboardApps.filter(
                      (item) => item !== app
                    ),
                  }))
                }
                className="text-[#F5F5F3]/45 hover:text-white"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab Router                                                                 */
/* -------------------------------------------------------------------------- */

export function AppTabs(props: AppTabsProps) {
  const { activeTab } = props;

  if (activeTab === 'calendar') {
    return (
      <CalendarTab
        events={props.events}
        nowMs={props.nowMs}
        settings={props.settings}
        onQueueAlertKind={props.onQueueAlertKind}
        onNotify={props.onNotify}
      />
    );
  }

  if (activeTab === 'music') {
    return (
      <MusicTab
        tracks={props.tracks}
        currentTrackIndex={props.currentTrackIndex}
        isPlaying={props.isPlaying}
        seekSec={props.seekSec}
        volume={props.volume}
        muted={props.muted}
        onSelectTrack={props.onSelectTrack}
        onTogglePlay={props.onTogglePlay}
        onPrevTrack={props.onPrevTrack}
        onNextTrack={props.onNextTrack}
        onSeek={props.onSeek}
        onVolumeChange={props.onVolumeChange}
        onToggleMute={props.onToggleMute}
      />
    );
  }

  if (activeTab === 'shelf') {
    return (
      <ShelfTab
        shelfItems={props.shelfItems}
        onUpdateShelf={props.onUpdateShelf}
        onNotify={props.onNotify}
      />
    );
  }

  if (activeTab === 'clipboard') {
    return (
      <ClipboardTab
        items={props.clipboardItems}
        nowMs={props.nowMs}
        settings={props.settings}
        onUpdateClipboard={props.onUpdateClipboard}
        onNotify={props.onNotify}
      />
    );
  }

  if (activeTab === 'downloads') {
    return (
      <DownloadsTab
        downloads={props.downloads}
        nowMs={props.nowMs}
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
          props.onNotify(`Added ${dl.fileName} to Shelf`);
        }}
        onNotify={props.onNotify}
      />
    );
  }

  return (
    <SettingsTab
      settings={props.settings}
      logoVariant={props.logoVariant}
      onUpdateSettings={props.onUpdateSettings}
      onChangeLogoVariant={props.onChangeLogoVariant}
    />
  );
}
