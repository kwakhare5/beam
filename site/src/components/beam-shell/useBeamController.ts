'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addShelfItems,
  clearShelf,
  dismissActiveAlert,
  enqueueAlert,
  getActiveAlert,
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
import {
  buildSeedAlerts,
  buildSeedCalendarEvents,
  buildSeedClipboardItems,
  buildSeedDownloads,
  DEFAULT_BEAM_SETTINGS,
  filesToShelfItems,
  SEED_ANCHOR_MS,
  SEED_MUSIC_TRACKS,
  SEED_SHELF_ITEMS,
  WORKBENCH_SHELF_STORAGE_KEY,
} from './seed-data';
import type {
  ActiveTimerState,
  BeamView,
  PillAnchor,
  QuickCommand,
  ViewKeyboardAdapter,
} from './types';

const VALID_VIEW_IDS = new Set<string>([
  'home',
  'calendar',
  'files',
  'clipboard',
  'music',
  'settings',
]);

const VIEW_ORDER: BeamView[] = [
  'home',
  'calendar',
  'files',
  'clipboard',
  'music',
  'settings',
];

const QUICK_COMMANDS: QuickCommand[] = [
  { id: 'timer', syntax: '> timer 25m', label: 'Start 25m Timer', minutes: 25 },
  { id: 'test_alert', syntax: '> test alert', label: 'Test Alert Queue' },
  { id: 'quiet', syntax: '> quiet', label: 'Toggle Quiet Mode' },
  { id: 'settings', syntax: '> settings', label: 'Open Settings' },
  { id: 'clear_shelf', syntax: '> clear shelf', label: 'Clear Shelf' },
];

function matchQuickCommand(raw: string): QuickCommand | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed.startsWith('>')) return null;
  const query = trimmed.slice(1).trim();
  if (!query) return null;

  const timerMatch = query.match(/^timer(?:\s+(\d+)\s*m?)?$/i);
  if (timerMatch) {
    const mins = timerMatch[1] ? Math.min(180, Math.max(1, Number(timerMatch[1]))) : 25;
    return {
      id: 'timer',
      syntax: `> timer ${mins}m`,
      label: `Start ${mins}m Timer`,
      minutes: mins,
    };
  }

  return (
    QUICK_COMMANDS.find((c) => c.syntax.slice(2) === query) ??
    QUICK_COMMANDS.find((c) => c.syntax.slice(2).startsWith(query)) ??
    QUICK_COMMANDS.find((c) => c.syntax.slice(2).includes(query)) ??
    null
  );
}

/**
 * Deep state controller for `<BeamShell />`: owns clock heartbeat, timer,
 * media playback, alert queue, shelf persistence, keyboard shortcuts, and `>` commands.
 */
export function useBeamController({
  layout,
  shellRef,
  inputRef,
}: {
  layout: 'hero' | 'sandbox';
  shellRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(SEED_ANCHOR_MS);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeView, setActiveView] = useState<BeamView>('home');
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [quietMode, setQuietMode] = useState(false);
  const [autoFaded, setAutoFaded] = useState(false);
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);
  const [dragPreviewAnchor, setDragPreviewAnchor] = useState<PillAnchor | null>(null);
  const [barInput, setBarInput] = useState('');
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [shelfBadgeActive, setShelfBadgeActive] = useState(false);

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

  const soundEnabledRef = useRef(soundEnabled);
  const lastChimedAlertIdRef = useRef<string | null>(null);
  const completedTimerDeadlineRef = useRef<number | null>(null);
  const keyboardAdapterRef = useRef<ViewKeyboardAdapter | null>(null);
  soundEnabledRef.current = soundEnabled;

  const registerViewKeyboard = useCallback((adapter: ViewKeyboardAdapter | null) => {
    keyboardAdapterRef.current = adapter;
  }, []);

  const flashPill = useCallback((message: string) => {
    setFlashMessage(message);
    setAutoFaded(false);
  }, []);

  useEffect(() => {
    if (!flashMessage) return;
    const t = window.setTimeout(() => setFlashMessage(null), 1300);
    return () => window.clearTimeout(t);
  }, [flashMessage]);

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
      // Ignore invalid localStorage payload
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
      // Ignore storage quota errors
    }
  }, [hydrated, shelfItems]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      setTimer((prev) => {
        if (!prev.running) return prev;
        const nextSec = prev.deadlineMs
          ? Math.max(0, Math.ceil((prev.deadlineMs - currentNow) / 1000))
          : Math.max(0, prev.remainingSec - 1);

        if (nextSec <= 0) {
          return { ...prev, remainingSec: 0, running: false };
        }
        return nextSec === prev.remainingSec ? prev : { ...prev, remainingSec: nextSec };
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

  useEffect(() => {
    if (timer.running || timer.remainingSec !== 0 || !timer.deadlineMs) return;
    if (completedTimerDeadlineRef.current === timer.deadlineMs) return;
    completedTimerDeadlineRef.current = timer.deadlineMs;
    const finishedAt = Date.now();
    setAlerts((q) =>
      enqueueAlert(
        q,
        {
          id: `timer-done-${finishedAt}`,
          kind: 'timer_done',
          title: `${timer.label} complete`,
          subtitle: 'Timer done',
          triggerAtMs: finishedAt,
        },
        finishedAt
      )
    );
    setAlertsTriggered(true);
  }, [timer.running, timer.remainingSec, timer.deadlineMs, timer.label]);

  const activeAlert = alertsTriggered ? getActiveAlert(alerts, nowMs) : null;
  const validShelfCount = shelfItems.filter((item) => !item.missing).length;
  const pillMode: PillMode = activeAlert
    ? 'alert'
    : timer.running
      ? 'timer'
      : hasActiveMedia && isPlaying
        ? 'now_playing'
        : shelfBadgeActive && validShelfCount > 0
          ? 'shelf_badge'
          : quietMode || autoFaded
            ? 'quiet'
            : 'idle';

  useEffect(() => {
    if (!shelfBadgeActive) return;
    const t = window.setTimeout(() => setShelfBadgeActive(false), 4500);
    return () => window.clearTimeout(t);
  }, [shelfBadgeActive]);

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
  ]);

  const currentTrack =
    SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length];

  useEffect(() => {
    if (layout !== 'sandbox') return;
    if (timer.running) {
      const m = String(Math.floor(timer.remainingSec / 60)).padStart(2, '0');
      const s = String(timer.remainingSec % 60).padStart(2, '0');
      document.title = `${m}:${s} · beam`;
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

  const isCommandInput = barInput.trim().startsWith('>');
  const matchedCommand = useMemo(
    () => (isCommandInput ? matchQuickCommand(barInput) : null),
    [isCommandInput, barInput]
  );
  const filterQuery = isCommandInput ? '' : barInput;

  const triggerTestAlerts = useCallback((kind?: AlertKind) => {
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
  }, []);

  const handleToggleQuietMode = useCallback(() => {
    setQuietMode((prev) => {
      const next = !prev;
      flashPill(next ? 'Quiet Mode On' : 'Quiet Mode Off');
      return next;
    });
  }, [flashPill]);

  const handleStartTimer = useCallback(
    (minutes: number = 25) => {
      const secs = Math.max(1, Math.round(minutes * 60));
      const deadlineMs = Date.now() + secs * 1000;
      completedTimerDeadlineRef.current = null;
      setTimer({
        label: 'Focus',
        remainingSec: secs,
        totalSec: secs,
        running: true,
        deadlineMs,
      });
      setPanelOpen(false);
      flashPill(`${minutes}m timer`);
    },
    [flashPill]
  );

  const executeQuickCommand = useCallback(
    (cmd: QuickCommand) => {
      setBarInput('');
      switch (cmd.id) {
        case 'timer':
          handleStartTimer(cmd.minutes ?? 25);
          break;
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
      }
    },
    [handleStartTimer, handleToggleQuietMode, triggerTestAlerts, flashPill]
  );

  const navigateView = useCallback((view: BeamView) => {
    setActiveView(view);
    setSelectedRowIndex(0);
  }, []);

  useEffect(() => {
    setSelectedRowIndex(0);
  }, [filterQuery]);

  const executeSelectedRow = useCallback(
    (shiftKey: boolean) => {
      const adapter = keyboardAdapterRef.current;
      if (!adapter || adapter.rowCount <= 0) return;
      const clampedIndex = Math.min(selectedRowIndex, adapter.rowCount - 1);
      adapter.onExecute(clampedIndex, { shiftKey });
    },
    [selectedRowIndex]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setAutoFaded(false);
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
        const nextView = VIEW_ORDER[Number(e.key) - 1];
        if (nextView) navigateView(nextView);
        return;
      }
      if (e.key === 'ArrowDown') {
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        setSelectedRowIndex((i) => Math.min(i + 1, rowCount - 1));
      } else if (e.key === 'ArrowUp') {
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        setSelectedRowIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && !isCommandInput) {
        const target = e.target as HTMLElement | null;
        if (target === inputRef.current) return;
        if (target?.closest('button, a, input, textarea, select')) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        executeSelectedRow(e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelOpen, inputRef, navigateView, isCommandInput, executeSelectedRow]);

  useEffect(() => {
    if (!panelOpen) return;
    const onDocPointerDown = (e: MouseEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    return () => document.removeEventListener('mousedown', onDocPointerDown);
  }, [panelOpen, shellRef]);

  const handleTogglePill = useCallback(() => {
    setAutoFaded(false);
    if (panelOpen) {
      setPanelOpen(false);
      return;
    }
    const contextualView: BeamView =
      pillMode === 'alert'
        ? 'calendar'
        : pillMode === 'now_playing'
          ? 'music'
          : pillMode === 'shelf_badge'
            ? 'files'
            : 'home';
    navigateView(contextualView);
    setPanelOpen(true);
  }, [navigateView, panelOpen, pillMode]);

  const handleDropFilesOnPill = useCallback(
    (files: FileList) => {
      const incoming = filesToShelfItems(files, 'drop-pill');
      if (incoming.length === 0) return;
      setShelfItems((prev) => addShelfItems(prev, incoming));
      setShelfBadgeActive(true);
      flashPill(`${incoming.length} ${incoming.length === 1 ? 'file' : 'files'}`);
    },
    [flashPill]
  );

  const selectTrack = useCallback(
    (trackId: string) => {
      const idx = SEED_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
      if (idx === -1) return;
      setCurrentTrackIndex(idx);
      setSeekSec(0);
      setHasActiveMedia(true);
      setIsPlaying(true);
      flashPill(SEED_MUSIC_TRACKS[idx].title);
    },
    [flashPill]
  );

  const togglePlay = useCallback(() => {
    setHasActiveMedia(true);
    setIsPlaying((p) => !p);
  }, []);

  const prevTrack = useCallback(() => {
    setCurrentTrackIndex(
      (i) => (i - 1 + SEED_MUSIC_TRACKS.length) % SEED_MUSIC_TRACKS.length
    );
    setSeekSec(0);
    setHasActiveMedia(true);
    setIsPlaying(true);
  }, []);

  const nextTrack = useCallback(() => {
    setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
    setSeekSec(0);
    setHasActiveMedia(true);
    setIsPlaying(true);
  }, []);

  const stopMedia = useCallback(() => {
    setIsPlaying(false);
    setHasActiveMedia(false);
    setSeekSec(0);
  }, []);

  return {
    nowMs,
    panelOpen,
    setPanelOpen,
    activeView,
    navigateView,
    selectedRowIndex,
    registerViewKeyboard,
    executeSelectedRow,
    soundEnabled,
    setSoundEnabled,
    quietMode,
    autoFaded,
    setAutoFaded,
    settings,
    setSettings,
    dragPreviewAnchor,
    setDragPreviewAnchor,
    barInput,
    setBarInput,
    isCommandInput,
    matchedCommand,
    filterQuery,
    executeQuickCommand,
    flashMessage,
    flashPill,
    events,
    alerts,
    pillMode,
    nextEventSummary,
    currentTrack,
    tracks: SEED_MUSIC_TRACKS,
    currentTrackIndex,
    hasActiveMedia,
    isPlaying,
    seekSec,
    setSeekSec,
    selectTrack,
    togglePlay,
    prevTrack,
    nextTrack,
    stopMedia,
    timer,
    toggleTimer: () => {
      completedTimerDeadlineRef.current = null;
      setTimer((prev) => {
        const nextRunning = !prev.running;
        const baseRemaining = prev.remainingSec <= 0 ? prev.totalSec : prev.remainingSec;
        return {
          ...prev,
          remainingSec: baseRemaining,
          running: nextRunning,
          deadlineMs: nextRunning ? Date.now() + baseRemaining * 1000 : undefined,
        };
      });
    },
    resetTimer: () => {
      completedTimerDeadlineRef.current = null;
      setTimer((prev) => ({
        ...prev,
        remainingSec: prev.totalSec,
        running: false,
        deadlineMs: undefined,
      }));
    },
    startTimer: handleStartTimer,
    shelfItems,
    setShelfItems,
    clipboardItems,
    setClipboardItems,
    downloads,
    handleTogglePill,
    handleDropFilesOnPill,
    handleToggleQuietMode,
    triggerTestAlerts,
    joinAlert: (alert: QueuedAlert) => {
      flashPill(`Joined: ${alert.title}`);
      setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
      setPanelOpen(false);
    },
    snoozeAlert: () => {
      setAlerts((prev) => snoozeActiveAlert(prev, 5, Date.now()));
      flashPill('Snoozed 5m');
    },
    dismissAlert: () => {
      setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
    },
  };
}
