'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Clipboard,
  Layers,
  LayoutGrid,
  Music2,
  Search,
  Settings,
  Terminal,
  Timer,
  WifiOff,
} from 'lucide-react';
import {
  addShelfItems,
  clearShelf,
  dismissActiveAlert,
  enqueueAlert,
  getActiveAlert,
  parsePlainEnglishCapture,
  snoozeActiveAlert,
  type AlertKind,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type PillMode,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { playBeamChime } from '../../lib/chime';
import { StarLogo } from '../brand';
import { BeamPill, type ActiveTimerState, type PillAnchor } from './BeamPill';
import { BeamTabs, type BeamView } from './BeamTabs';
import {
  buildSeedAlerts,
  buildSeedCalendarEvents,
  buildSeedClipboardItems,
  buildSeedDownloads,
  DEFAULT_BEAM_SETTINGS,
  SEED_ANCHOR_MS,
  SEED_MUSIC_TRACKS,
  SEED_SHELF_ITEMS,
  WORKBENCH_SHELF_STORAGE_KEY,
} from './seed-data';

interface ViewMeta {
  id: BeamView;
  label: string;
  widthPx: 420 | 440 | 460 | 480;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  activeColorClass: string;
}

const RAIL_PRIMARY_VIEWS: ViewMeta[] = [
  { id: 'home', label: 'Overview', widthPx: 460, icon: LayoutGrid, activeColorClass: 'text-ink' },
  { id: 'calendar', label: 'Calendar', widthPx: 480, icon: Calendar, activeColorClass: 'text-cobalt' },
  { id: 'files', label: 'Shelf & Downloads', widthPx: 480, icon: Layers, activeColorClass: 'text-gold' },
  { id: 'clipboard', label: 'Clipboard', widthPx: 440, icon: Clipboard, activeColorClass: 'text-pink' },
  { id: 'music', label: 'Music', widthPx: 440, icon: Music2, activeColorClass: 'text-emerald' },
];

const RAIL_SETTINGS_VIEW: ViewMeta = {
  id: 'settings',
  label: 'Settings',
  widthPx: 420,
  icon: Settings,
  activeColorClass: 'text-ink',
};

const ALL_VIEWS: ViewMeta[] = [...RAIL_PRIMARY_VIEWS, RAIL_SETTINGS_VIEW];
const VALID_VIEW_IDS = new Set<string>(ALL_VIEWS.map((v) => v.id));

interface QuickCommand {
  id: 'quiet' | 'test_alert' | 'settings' | 'clear_shelf' | 'offline';
  syntax: string;
  label: string;
}

const QUICK_COMMANDS: QuickCommand[] = [
  { id: 'quiet', syntax: '> quiet', label: 'Toggle Quiet Mode' },
  { id: 'test_alert', syntax: '> test alert', label: 'Test Alert Queue' },
  { id: 'settings', syntax: '> settings', label: 'Open Settings' },
  { id: 'clear_shelf', syntax: '> clear shelf', label: 'Clear Shelf' },
  { id: 'offline', syntax: '> offline', label: 'Toggle Offline Mode' },
];

function matchQuickCommand(raw: string): QuickCommand | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed.startsWith('>')) return null;
  const query = trimmed.slice(1).trim();
  if (!query) return null;
  return (
    QUICK_COMMANDS.find((c) => c.syntax.slice(2) === query) ??
    QUICK_COMMANDS.find((c) => c.syntax.slice(2).startsWith(query)) ??
    QUICK_COMMANDS.find((c) => c.syntax.slice(2).includes(query)) ??
    null
  );
}

function isExplicitCaptureIntent(raw: string): boolean {
  const s = raw.trim().toLowerCase();
  if (!s || s.startsWith('>')) return false;
  if (/^(?:timer\s+)?\d+\s*(?:m|min|mins|h|hr|hrs|s|sec)$/i.test(s)) return true;
  if (
    /\b(today|tomorrow|tonight|mon|monday|tue|tuesday|wed|wednesday|thu|thursday|fri|friday|sat|saturday|sun|sunday|remind|reminder|at\s+\d|am|pm)\b/.test(
      s
    )
  ) {
    return true;
  }
  return false;
}

function formatPreviewTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatCountdownTitle(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface BeamShellProps {
  /** Compact inline stage for the Home hero vs full-height viewport sandbox for /app */
  layout?: 'hero' | 'sandbox';
}

/**
 * Single deep self-contained Beam UI module shared identically between the Hero and /app.
 * Starts collapsed as the resting pill; expands into a fixed-height (272px), tight-width
 * (420px–480px) Hardware Paper panel with a 42px left icon rail, > quick commands,
 * offline capture queue, smart top/bottom panel flip, and magnetic pill drag-snap.
 */
export function BeamShell({ layout = 'hero' }: BeamShellProps) {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(SEED_ANCHOR_MS);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeView, setActiveView] = useState<BeamView>('home');
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [logoVariant, setLogoVariant] = useState<'b' | 'c'>('b');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [quietMode, setQuietMode] = useState(false);
  const [autoFaded, setAutoFaded] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [queuedEventIds, setQueuedEventIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);
  const [dragPreviewAnchor, setDragPreviewAnchor] = useState<PillAnchor | null>(null);

  const [barInput, setBarInput] = useState('');
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    buildSeedCalendarEvents(new Date(SEED_ANCHOR_MS))
  );
  const [alerts, setAlerts] = useState<QueuedAlert[]>(() =>
    buildSeedAlerts(SEED_ANCHOR_MS)
  );
  const [alertsTriggered, setAlertsTriggered] = useState(false);
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(SEED_SHELF_ITEMS);
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    buildSeedClipboardItems(SEED_ANCHOR_MS)
  );
  const [downloads, setDownloads] = useState<DownloadItem[]>(() =>
    buildSeedDownloads(SEED_ANCHOR_MS)
  );

  // Media & Timer state
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [hasActiveMedia, setHasActiveMedia] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [seekSec, setSeekSec] = useState(84);
  const [timer, setTimer] = useState<ActiveTimerState>({
    label: 'Focus',
    remainingSec: 25 * 60,
    totalSec: 25 * 60,
    running: false,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const lastChimedAlertIdRef = useRef<string | null>(null);

  soundEnabledRef.current = soundEnabled;

  const flashPill = useCallback((message: string) => {
    setFlashMessage(message);
    setAutoFaded(false);
  }, []);

  useEffect(() => {
    if (!flashMessage) return;
    const t = window.setTimeout(() => setFlashMessage(null), 1300);
    return () => window.clearTimeout(t);
  }, [flashMessage]);

  // Hydrate real clock, persisted shelf, and optional ?view= query safely without useSearchParams
  useEffect(() => {
    const realNow = Date.now();
    setNowMs(realNow);
    setEvents(buildSeedCalendarEvents(new Date(realNow)));
    setAlerts(buildSeedAlerts(realNow));
    setClipboardItems(buildSeedClipboardItems(realNow));
    setDownloads(buildSeedDownloads(realNow));

    try {
      const saved = window.localStorage.getItem(WORKBENCH_SHELF_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ShelfItem[];
        if (Array.isArray(parsed)) setShelfItems(parsed);
      }
    } catch {
      // Ignore invalid local storage
    }

    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam && VALID_VIEW_IDS.has(viewParam)) {
      setActiveView(viewParam as BeamView);
      setPanelOpen(true);
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WORKBENCH_SHELF_STORAGE_KEY, JSON.stringify(shelfItems));
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, shelfItems]);

  // Live 1s timer & track scrubber heartbeat
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      setTimer((prev) => {
        if (!prev.running || prev.remainingSec <= 0) return prev;
        const nextSec = prev.remainingSec - 1;
        if (nextSec === 0) {
          setAlerts((q) =>
            enqueueAlert(q, {
              id: `timer-done-${currentNow}`,
              kind: 'timer_done',
              title: `${prev.label} complete`,
              subtitle: 'Timer done',
              triggerAtMs: currentNow,
            })
          );
          setAlertsTriggered(true);
          return { ...prev, remainingSec: 0, running: false };
        }
        return { ...prev, remainingSec: nextSec };
      });

      setSeekSec((prev) => {
        if (!hasActiveMedia || !isPlaying) return prev;
        const dur =
          SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length]?.durationSec ?? 240;
        return prev + 1 >= dur ? 0 : prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [hasActiveMedia, isPlaying, currentTrackIndex]);

  // Derive natural pill mode from live state (never noisy by default)
  const activeAlert = alertsTriggered ? getActiveAlert(alerts, nowMs) : null;
  const pillMode: PillMode = activeAlert
    ? 'alert'
    : timer.running
      ? 'timer'
      : hasActiveMedia && isPlaying
        ? 'now_playing'
        : quietMode || autoFaded
          ? 'quiet'
          : 'idle';

  // Play chime when timer ends or alert triggers
  useEffect(() => {
    if (!alertsTriggered) {
      lastChimedAlertIdRef.current = null;
      return;
    }
    if (activeAlert && activeAlert.id !== lastChimedAlertIdRef.current) {
      lastChimedAlertIdRef.current = activeAlert.id;
      if (soundEnabledRef.current) {
        playBeamChime();
      }
    }
  }, [alertsTriggered, activeAlert]);

  // Quiet Auto-Fade when resting idle with panel closed
  useEffect(() => {
    if (
      settings.quietFadeSeconds <= 0 ||
      panelOpen ||
      activeAlert ||
      timer.running ||
      (hasActiveMedia && isPlaying)
    ) {
      setAutoFaded(false);
      return;
    }
    const timeout = window.setTimeout(
      () => setAutoFaded(true),
      settings.quietFadeSeconds * 1000
    );
    return () => window.clearTimeout(timeout);
  }, [
    settings.quietFadeSeconds,
    panelOpen,
    activeAlert,
    timer.running,
    hasActiveMedia,
    isPlaying,
    nowMs,
  ]);

  const currentTrack =
    SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length];

  // Sync document.title in /app sandbox mode
  useEffect(() => {
    if (layout !== 'sandbox') return;
    if (timer.running) {
      document.title = `${formatCountdownTitle(timer.remainingSec)} · beam`;
    } else if (hasActiveMedia && isPlaying) {
      document.title = `${currentTrack.title} · beam`;
    } else {
      document.title = 'beam';
    }
  }, [layout, timer.running, timer.remainingSec, hasActiveMedia, isPlaying, currentTrack.title]);

  const nextEventSummary = useMemo(() => {
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    const upcoming = sorted.find((e) => new Date(e.endIso).getTime() >= nowMs);
    if (!upcoming) return null;
    const d = new Date(upcoming.startIso);
    const hh = d.getHours() % 12 || 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm} ${upcoming.title}`;
  }, [events, nowMs]);

  const currentViewMeta = ALL_VIEWS.find((v) => v.id === activeView) ?? RAIL_PRIMARY_VIEWS[0];
  const isCommandInput = barInput.trim().startsWith('>');
  const matchedCommand = useMemo(
    () => (isCommandInput ? matchQuickCommand(barInput) : null),
    [isCommandInput, barInput]
  );
  const captureIntent = isExplicitCaptureIntent(barInput);
  const parsedCapture = useMemo(() => {
    if (!captureIntent) return null;
    return parsePlainEnglishCapture(barInput, new Date(nowMs));
  }, [captureIntent, barInput, nowMs]);

  const filterQuery = captureIntent || isCommandInput ? '' : barInput;

  const triggerTestAlerts = useCallback(
    (kind?: AlertKind) => {
      const now = Date.now();
      lastChimedAlertIdRef.current = null;
      setAlerts(buildSeedAlerts(now));
      if (kind === 'timer_done') {
        setAlerts((prev) =>
          enqueueAlert(prev, {
            id: `test-timer-${now}`,
            kind: 'timer_done',
            title: '25m Focus Complete',
            subtitle: 'Timer done',
            triggerAtMs: now - 500,
          })
        );
      }
      setAlertsTriggered(true);
      setPanelOpen(false);
    },
    []
  );

  const handleToggleOffline = useCallback(() => {
    if (isOffline) {
      const count = queuedEventIds.length;
      setIsOffline(false);
      setQueuedEventIds([]);
      flashPill(count > 0 ? `Synced ${count} queued` : 'Online');
    } else {
      setIsOffline(true);
      flashPill('Offline mode');
    }
  }, [isOffline, queuedEventIds.length, flashPill]);

  const handleToggleQuietMode = useCallback(() => {
    setQuietMode((prev) => {
      const next = !prev;
      flashPill(next ? 'Quiet Mode On' : 'Quiet Mode Off');
      return next;
    });
  }, [flashPill]);

  const handleStart25mTimer = useCallback(() => {
    setTimer({
      label: 'Focus',
      remainingSec: 25 * 60,
      totalSec: 25 * 60,
      running: true,
    });
    setPanelOpen(false);
    flashPill('25m timer');
  }, [flashPill]);

  const executeQuickCommand = useCallback(
    (cmd: QuickCommand) => {
      setBarInput('');
      switch (cmd.id) {
        case 'quiet':
          handleToggleQuietMode();
          break;
        case 'test_alert':
          triggerTestAlerts('time_to_leave');
          break;
        case 'settings':
          setActiveView('settings');
          setSelectedRowIndex(0);
          setPanelOpen(true);
          break;
        case 'clear_shelf':
          setShelfItems(clearShelf());
          flashPill('Shelf cleared');
          break;
        case 'offline':
          handleToggleOffline();
          break;
      }
    },
    [handleToggleQuietMode, triggerTestAlerts, handleToggleOffline, flashPill]
  );

  const commitCapture = useCallback(() => {
    if (!parsedCapture) return;
    if (parsedCapture.kind === 'timer') {
      const secs = parsedCapture.timerSeconds ?? 25 * 60;
      setTimer({
        label: parsedCapture.title,
        remainingSec: secs,
        totalSec: secs,
        running: true,
      });
      setBarInput('');
      setPanelOpen(false);
      flashPill(`${Math.round(secs / 60)}m timer`);
      return;
    }

    const newEvent: CalendarEvent = {
      id: `cap-${Date.now()}`,
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: parsedCapture.title,
      startIso: parsedCapture.startIso,
      endIso: parsedCapture.endIso,
      colorHex: '#286EF9',
    };
    setEvents((prev) => [newEvent, ...prev]);
    if (isOffline) {
      setQueuedEventIds((prev) => [...prev, newEvent.id]);
    }
    setBarInput('');
    setActiveView('calendar');
    flashPill(isOffline ? `Queued: ${parsedCapture.title}` : `Saved: ${parsedCapture.title}`);
  }, [parsedCapture, isOffline, flashPill]);

  // Keyboard shortcuts: Alt+Space, Esc, Ctrl+1..6, Up/Down
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setPanelOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 30);
        return;
      }
      if (!panelOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        setPanelOpen(false);
        return;
      }
      if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (ALL_VIEWS[idx]) {
          setActiveView(ALL_VIEWS[idx].id);
          setSelectedRowIndex(0);
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedRowIndex((i) => Math.min(i + 1, 5));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedRowIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelOpen]);

  // Outside click closes panel back into resting pill
  useEffect(() => {
    if (!panelOpen) return;
    const onDocPointerDown = (e: MouseEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    return () => document.removeEventListener('mousedown', onDocPointerDown);
  }, [panelOpen]);

  const handleTogglePill = useCallback(() => {
    setAutoFaded(false);
    setPanelOpen((prev) => {
      if (prev) return false;
      setActiveView('home');
      setSelectedRowIndex(0);
      return true;
    });
  }, []);

  const handleDropFilesOnPill = useCallback(
    (files: FileList) => {
      const incoming: ShelfItem[] = Array.from(files).map((file, idx) => ({
        id: `drop-pill-${Date.now()}-${idx}`,
        path: `C:\\Users\\karan\\Desktop\\${file.name}`,
        name: file.name,
        sizeBytes: file.size || 1024,
        isDir: false,
        missing: false,
        addedAtMs: Date.now(),
      }));
      if (incoming.length === 0) return;
      setShelfItems((prev) => addShelfItems(prev, incoming));
      flashPill(`${incoming.length} ${incoming.length === 1 ? 'file' : 'files'}`);
    },
    [flashPill]
  );

  const isSandbox = layout === 'sandbox';
  const anchor = isSandbox ? settings.restAnchor : 'bottom-center';
  const isTopAnchor = anchor === 'top-center';
  const isRightAnchor = anchor === 'bottom-right';

  const stageAlignmentClass = isTopAnchor
    ? 'justify-start items-center'
    : isRightAnchor
      ? 'justify-end items-end'
      : 'justify-end items-center';

  const panelElement = panelOpen ? (
    <div
      style={{ maxWidth: `${currentViewMeta.widthPx}px` }}
      className="panel-paper-shell flex h-[272px] w-full overflow-hidden rounded-[14px] text-ink transition-[max-width] duration-150 ease-out"
    >
      {/* 42px Left Brand & Icon Rail */}
      <aside
        aria-label="Beam navigation"
        className="flex h-full w-[42px] shrink-0 flex-col items-center justify-between border-r border-hairline bg-paper/75 py-2"
      >
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (activeView !== 'home') {
                setActiveView('home');
                setSelectedRowIndex(0);
              } else {
                setPanelOpen(false);
              }
            }}
            title={activeView === 'home' ? 'Collapse Beam' : 'Return to Home'}
            aria-label={activeView === 'home' ? 'Collapse Beam' : 'Return to Home'}
            className="btn-hairline flex h-7 w-7 items-center justify-center rounded-md"
          >
            <StarLogo size={18} variant={logoVariant} />
          </button>

          <div className="h-px w-5 bg-hairline" />

          <nav
            role="tablist"
            aria-orientation="vertical"
            aria-label="Beam views"
            className="flex flex-col items-center gap-1"
          >
            {RAIL_PRIMARY_VIEWS.map((view) => {
              const Icon = view.icon;
              const isActive = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={view.label}
                  title={view.label}
                  onClick={() => {
                    setActiveView(view.id);
                    setSelectedRowIndex(0);
                  }}
                  className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    isActive
                      ? `btn-hairline ${view.activeColorClass}`
                      : 'border border-transparent text-muted hover:bg-hover/70 hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'settings'}
          aria-label="Settings"
          title="Settings"
          onClick={() => {
            setActiveView('settings');
            setSelectedRowIndex(0);
          }}
          className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
            activeView === 'settings'
              ? `btn-hairline ${RAIL_SETTINGS_VIEW.activeColorClass}`
              : 'border border-transparent text-muted hover:bg-hover/70 hover:text-ink'
          }`}
        >
          <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </aside>

      {/* Right Main Column: Unified Auto-Intent Bar + Content Well */}
      <div className="flex min-w-0 flex-1 flex-col">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (matchedCommand) {
              executeQuickCommand(matchedCommand);
              return;
            }
            if (parsedCapture) commitCapture();
          }}
          className="shrink-0 border-b border-hairline px-2.5 py-1.5"
        >
          <div className="recessed-tray flex min-h-8 items-center gap-1.5 rounded-lg px-2 py-0.5">
            {isCommandInput ? (
              <Terminal className="h-3.5 w-3.5 shrink-0 text-ink" strokeWidth={1.75} />
            ) : (
              <Search
                className={`h-3.5 w-3.5 shrink-0 ${parsedCapture ? 'text-violet' : 'text-muted'}`}
                strokeWidth={1.75}
              />
            )}
            <input
              ref={inputRef}
              type="text"
              value={barInput}
              onChange={(e) => setBarInput(e.target.value)}
              placeholder='Capture "call mom tomorrow 5pm", > command, or filter...'
              aria-label="Capture, command, or filter"
              className="min-w-0 flex-1 bg-transparent text-[11.5px] text-ink placeholder:text-muted/65 focus:outline-none"
            />
            {isOffline && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-hairline bg-surface px-1.5 py-0.5 text-[9.5px] font-semibold text-orange">
                <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                <WifiOff className="h-2.5 w-2.5" strokeWidth={1.75} />
                Offline
              </span>
            )}
            {barInput ? (
              <button
                type="button"
                onClick={() => setBarInput('')}
                className="btn-hairline inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
              >
                Clear
              </button>
            ) : (
              <kbd className="kbd-cap shrink-0 text-[9.5px]">Alt + Space</kbd>
            )}
          </div>

          {isCommandInput && (
            <div className="mt-1.5 flex min-h-8 items-center justify-between gap-2 rounded-lg border border-hairline bg-paper px-2 py-0.5 text-[11px]">
              {matchedCommand ? (
                <>
                  <div className="min-w-0 truncate">
                    <span className="font-semibold text-ink">{matchedCommand.label}</span>
                    <span className="ml-1.5 text-muted">· {matchedCommand.syntax}</span>
                  </div>
                  <button
                    type="submit"
                    className="btn-graphite inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-white"
                  >
                    Run
                  </button>
                </>
              ) : (
                <div className="min-w-0 truncate text-[10.5px] text-muted">
                  Commands: &gt; quiet · &gt; test alert · &gt; settings · &gt; clear shelf · &gt; offline
                </div>
              )}
            </div>
          )}

          {parsedCapture && (
            <div className="mt-1.5 flex min-h-8 items-center justify-between gap-2 rounded-lg border border-violet/30 bg-violet/[0.05] px-2 py-0.5 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-violet/25 bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-violet">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet" />
                  {parsedCapture.kind === 'timer' ? 'Timer' : 'Capture'}
                </span>
                <span className="truncate font-semibold text-ink">{parsedCapture.title}</span>
                <span className="shrink-0 text-muted">
                  ·{' '}
                  {parsedCapture.kind === 'timer'
                    ? `${Math.round((parsedCapture.timerSeconds ?? 0) / 60)}m`
                    : `${formatPreviewTime(parsedCapture.startIso)} · ${parsedCapture.durationMin}m`}
                  {isOffline && parsedCapture.kind !== 'timer' ? ' · Queued' : ''}
                </span>
              </div>
              <button
                type="submit"
                className="btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-violet px-2.5 text-[11px] font-semibold text-white"
              >
                {parsedCapture.kind === 'timer' ? (
                  <>
                    <Timer className="h-3 w-3" strokeWidth={1.75} />
                    Start
                  </>
                ) : (
                  <>
                    <CalendarPlus className="h-3 w-3" strokeWidth={1.75} />
                    {isOffline ? 'Queue' : 'Add'}
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        <div className="min-h-0 flex-1 overflow-hidden p-2.5">
          <BeamTabs
            activeView={activeView}
            filterQuery={filterQuery}
            selectedRowIndex={selectedRowIndex}
            nowMs={nowMs}
            logoVariant={logoVariant}
            soundEnabled={soundEnabled}
            isOffline={isOffline}
            queuedEventIds={queuedEventIds}
            onNavigate={(view) => {
              setActiveView(view);
              setSelectedRowIndex(0);
            }}
            onClearSearch={() => setBarInput('')}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onToggleOffline={handleToggleOffline}
            onChangeLogoVariant={setLogoVariant}
            onFlashPill={flashPill}
            onCollapse={() => setPanelOpen(false)}
            events={events}
            onTriggerTestAlerts={triggerTestAlerts}
            timer={timer}
            onToggleTimer={() =>
              setTimer((prev) => ({
                ...prev,
                remainingSec: prev.remainingSec <= 0 ? prev.totalSec : prev.remainingSec,
                running: !prev.running,
              }))
            }
            onResetTimer={() =>
              setTimer((prev) => ({
                ...prev,
                remainingSec: prev.totalSec,
                running: false,
              }))
            }
            tracks={SEED_MUSIC_TRACKS}
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            hasActiveMedia={hasActiveMedia}
            seekSec={seekSec}
            onSelectTrack={(trackId) => {
              const idx = SEED_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
              if (idx !== -1) {
                setCurrentTrackIndex(idx);
                setSeekSec(0);
                setHasActiveMedia(true);
                setIsPlaying(true);
                flashPill(SEED_MUSIC_TRACKS[idx].title);
              }
            }}
            onTogglePlay={() => {
              setHasActiveMedia(true);
              setIsPlaying((p) => !p);
            }}
            onPrevTrack={() => {
              setCurrentTrackIndex(
                (i) => (i - 1 + SEED_MUSIC_TRACKS.length) % SEED_MUSIC_TRACKS.length
              );
              setSeekSec(0);
              setHasActiveMedia(true);
              setIsPlaying(true);
            }}
            onNextTrack={() => {
              setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
              setSeekSec(0);
              setHasActiveMedia(true);
              setIsPlaying(true);
            }}
            onSeek={(sec) => setSeekSec(sec)}
            onStopMedia={() => {
              setIsPlaying(false);
              setHasActiveMedia(false);
            }}
            shelfItems={shelfItems}
            onUpdateShelf={setShelfItems}
            clipboardItems={clipboardItems}
            onUpdateClipboard={setClipboardItems}
            downloads={downloads}
            settings={settings}
            onUpdateSettings={setSettings}
          />
        </div>
      </div>
    </div>
  ) : (
    <p className="pb-1 text-center text-[12px] text-muted">
      Click the pill or press <kbd className="kbd-cap text-[10.5px]">Alt + Space</kbd>
    </p>
  );

  const pillElement = (
    <BeamPill
      mode={pillMode}
      logoVariant={logoVariant}
      panelOpen={panelOpen}
      flashMessage={flashMessage}
      onTogglePanel={handleTogglePill}
      alerts={alerts}
      nowMs={nowMs}
      onJoinAlert={(alert) => {
        flashPill(`Joined: ${alert.title}`);
        setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
        setPanelOpen(false);
      }}
      onSnoozeAlert={() => {
        setAlerts((prev) => snoozeActiveAlert(prev, 5, Date.now()));
        flashPill('Snoozed 5m');
      }}
      onDismissAlert={() => {
        setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
      }}
      track={currentTrack}
      isPlaying={isPlaying}
      seekSec={seekSec}
      onTogglePlay={() => {
        setHasActiveMedia(true);
        setIsPlaying((p) => !p);
      }}
      onNextTrack={() => {
        setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
        setSeekSec(0);
        setHasActiveMedia(true);
        setIsPlaying(true);
      }}
      timer={timer}
      shelfItems={shelfItems}
      onDropFilesOnPill={handleDropFilesOnPill}
      nextEventSummary={nextEventSummary}
      quietMode={quietMode || autoFaded}
      anchor={anchor}
      onOpenBeam={() => {
        setPanelOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 30);
      }}
      onStart25mTimer={handleStart25mTimer}
      onTestAlertQueue={() => triggerTestAlerts('time_to_leave')}
      onToggleQuietMode={handleToggleQuietMode}
      onDragSnap={
        isSandbox
          ? (nextAnchor) => {
              setSettings((prev) => ({ ...prev, restAnchor: nextAnchor }));
              flashPill(`Docked ${nextAnchor}`);
            }
          : undefined
      }
      onDragPreviewAnchor={isSandbox ? setDragPreviewAnchor : undefined}
      dragBoundsRef={isSandbox ? stageRef : undefined}
    />
  );

  return (
    <div
      ref={stageRef}
      onMouseMove={() => {
        if (autoFaded) setAutoFaded(false);
      }}
      className={`dot-grid-bg relative flex w-full flex-col transition-all duration-200 ${stageAlignmentClass} ${
        isSandbox
          ? 'min-h-[calc(100vh-7.5rem)] rounded-2xl border border-hairline/70 px-4 pb-8 pt-6 sm:px-6'
          : panelOpen
            ? 'mx-auto min-h-[396px] max-w-3xl rounded-3xl border border-hairline px-4 pb-7 pt-8 sm:px-8'
            : 'mx-auto min-h-[150px] max-w-2xl rounded-3xl border border-hairline px-4 pb-7 pt-8 sm:px-8'
      }`}
    >
      {/* Magnetic drag-snap zone indicators while dragging pill in /app */}
      {isSandbox && dragPreviewAnchor && (
        <>
          <div
            className={`pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[10.5px] font-medium transition-colors ${
              dragPreviewAnchor === 'top-center'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            top-center
          </div>
          <div
            className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[10.5px] font-medium transition-colors ${
              dragPreviewAnchor === 'bottom-center'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            bottom-center
          </div>
          <div
            className={`pointer-events-none absolute bottom-4 right-4 rounded-lg border border-dashed px-3 py-1 text-[10.5px] font-medium transition-colors ${
              dragPreviewAnchor === 'bottom-right'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            bottom-right
          </div>
        </>
      )}

      <div
        ref={shellRef}
        className={`flex w-full flex-col gap-3 ${
          isRightAnchor ? 'items-end' : 'items-center'
        }`}
      >
        {isTopAnchor ? (
          <>
            {pillElement}
            {panelElement}
          </>
        ) : (
          <>
            {panelElement}
            {pillElement}
          </>
        )}
      </div>
    </div>
  );
}
