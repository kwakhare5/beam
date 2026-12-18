'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addShelfItems,
  clearShelf,
  dismissActiveAlert,
  enqueueAlert,
  formatCopyAllPayload,
  getActiveAlert,
  parseQuickCommand,
  removeShelfItem as removeShelfItemPure,
  restoreRemovedItem,
  snoozeActiveAlert,
  togglePinClipboardItem,
  type AlertKind,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type PillMode,
  type QueuedAlert,
  type QuickCommandAction,
  type ShelfItem,
} from '@core/index.ts';
import { getBeamApi } from '../../lib/beam-api';
import { playBeamChime } from '../../lib/chime';
import { copyToClipboard } from '../../lib/clipboard-browser';
import {
  buildSeedAlerts,
  buildSeedCalendarEvents,
  buildSeedClipboardItems,
  buildSeedDownloads,
  DEFAULT_BEAM_SETTINGS,
  DEFAULT_CONNECTED_ACCOUNTS,
  filesToShelfItems,
  SEED_ANCHOR_MS,
  SEED_MUSIC_TRACKS,
  SEED_SHELF_ITEMS,
  WORKBENCH_SHELF_STORAGE_KEY,
} from './seed-data';
import type {
  ActiveTimerState,
  BeamView,
  ConnectedAccountsState,
  PillAnchor,
  ViewKeyboardAdapter,
} from './types';

const VALID_VIEW_IDS = new Set<string>([
  'today',
  'calendar',
  'files',
  'clipboard',
  'music',
  'settings',
]);

const VIEW_ORDER: BeamView[] = [
  'today',
  'calendar',
  'files',
  'clipboard',
  'music',
];

import type { ShellView } from '../../../shared/ipc.ts';

function isShellView(tab?: string): tab is ShellView {
  return (
    tab === 'today' ||
    tab === 'calendar' ||
    tab === 'files' ||
    tab === 'clipboard' ||
    tab === 'music' ||
    tab === 'settings'
  );
}

export interface UseBeamControllerOptions {
  layout: 'hero' | 'sandbox';
  shellRef: React.RefObject<HTMLDivElement | null>;
  initialOpen?: boolean;
  externalView?: BeamView | null;
  externalTrigger?: number;
  bindGlobalHotkeys?: boolean;
}

/**
 * Deep state controller for `<BeamShell />`: owns clock heartbeat, timer,
 * media playback, alert queue, shelf persistence, global search/commands,
 * connected accounts, and keyboard shortcuts.
 */
export function useBeamController({
  layout,
  shellRef,
  initialOpen = false,
  externalView = null,
  externalTrigger = 0,
  bindGlobalHotkeys = true,
}: UseBeamControllerOptions) {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(SEED_ANCHOR_MS);
  const [panelOpen, setPanelOpen] = useState(initialOpen);
  const [activeView, setActiveView] = useState<BeamView>('today');
  const [commandOpen, setCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(0);
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [keyboardNavActive, setKeyboardNavActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [quietMode, setQuietMode] = useState(false);
  const [autoFaded, setAutoFaded] = useState(false);
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);
  const [accounts, setAccounts] = useState<ConnectedAccountsState>(
    DEFAULT_CONNECTED_ACCOUNTS
  );
  const [dragPreviewAnchor, setDragPreviewAnchor] = useState<PillAnchor | null>(null);
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [shelfBadgeActive, setShelfBadgeActive] = useState(false);

  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    buildSeedCalendarEvents(new Date(SEED_ANCHOR_MS))
  );
  const [alerts, setAlerts] = useState<QueuedAlert[]>(() =>
    buildSeedAlerts(SEED_ANCHOR_MS)
  );
  const [alertsTriggered, setAlertsTriggered] = useState(false);
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(() =>
    getBeamApi() ? [] : SEED_SHELF_ITEMS
  );
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    getBeamApi() ? [] : buildSeedClipboardItems(SEED_ANCHOR_MS)
  );
  const [downloads, setDownloads] = useState<DownloadItem[]>(() =>
    getBeamApi() ? [] : buildSeedDownloads(SEED_ANCHOR_MS)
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

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const keyboardNavActiveRef = useRef(keyboardNavActive);
  const lastChimedAlertIdRef = useRef<string | null>(null);
  const completedTimerDeadlineRef = useRef<number | null>(null);
  const keyboardAdapterRef = useRef<ViewKeyboardAdapter | null>(null);
  soundEnabledRef.current = soundEnabled;
  keyboardNavActiveRef.current = keyboardNavActive;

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

  const updateSettings = useCallback<React.Dispatch<React.SetStateAction<BeamSettings>>>(
    (updater) => {
      setSettings((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        void getBeamApi()?.updateSettings(next);
        return next;
      });
    },
    []
  );

  const setPanelOpenSynced = useCallback<React.Dispatch<React.SetStateAction<boolean>>>(
    (updater) => {
      setPanelOpen((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next !== prev) {
          const api = getBeamApi();
          if (api) {
            if (next) {
              api.openShell(activeView, false);
            } else {
              api.collapseShell();
            }
          }
        }
        return next;
      });
    },
    [activeView]
  );

  useEffect(() => {
    const api = getBeamApi();
    if (!api) return;

    let mounted = true;
    void api.getSettings().then((loaded) => {
      if (mounted) setSettings(loaded);
    });
    void api.listShelf().then((loaded) => {
      if (mounted) setShelfItems(loaded);
    });
    void api.listClipboard().then((loaded) => {
      if (mounted) setClipboardItems(loaded);
    });
    void api.listDownloads().then((loaded) => {
      if (mounted) setDownloads(loaded);
    });
    void api.getShellState().then((state) => {
      if (!mounted) return;
      setPanelOpen(state.open);
      if (isShellView(state.tab)) setActiveView(state.tab);
      if (state.focusSearch) {
        setCommandOpen(true);
        setFocusSearchTrigger((n) => n + 1);
      }
    });

    const offShell = api.onShellState((state) => {
      setAutoFaded(false);
      setKeyboardNavActive(false);
      setPanelOpen(state.open);
      if (isShellView(state.tab)) setActiveView(state.tab);
      if (!state.open) {
        setCommandOpen(false);
        setSearchQuery('');
      } else if (state.focusSearch) {
        setCommandOpen(true);
        setSearchQuery('');
        setFocusSearchTrigger((n) => n + 1);
      }
    });

    const offSettings = api.onSettingsChanged((nextSettings) => {
      setSettings(nextSettings);
    });

    const offShelf = api.onShelfChanged((nextShelf) => {
      setShelfItems(nextShelf);
    });

    const offClipboard = api.onClipboardChanged((nextClips) => {
      setClipboardItems(nextClips);
    });

    const offDownloads = api.onDownloadsChanged((nextDownloads) => {
      setDownloads(nextDownloads);
    });

    return () => {
      mounted = false;
      offShell();
      offSettings();
      offShelf();
      offClipboard();
      offDownloads();
    };
  }, []);

  useEffect(() => {
    const realNow = Date.now();
    setNowMs(realNow);
    setEvents(buildSeedCalendarEvents(new Date(realNow)));
    setAlerts(buildSeedAlerts(realNow));
    if (!getBeamApi()) {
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
    }

    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam === 'home') {
      setActiveView('today');
      setPanelOpen(true);
    } else if (viewParam && VALID_VIEW_IDS.has(viewParam)) {
      setActiveView(viewParam as BeamView);
      setPanelOpen(true);
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!externalView) return;
    setAutoFaded(false);
    setSearchQuery('');
    setActiveView(externalView);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
    setPanelOpen(true);
  }, [externalView, externalTrigger]);

  useEffect(() => {
    if (!hydrated || getBeamApi()) return;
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

  const startTimer = useCallback(
    (minutes: number = 25, label?: string) => {
      const secs = Math.max(1, Math.round(minutes * 60));
      const deadlineMs = Date.now() + secs * 1000;
      completedTimerDeadlineRef.current = null;
      const resolvedLabel = label?.trim() || 'Focus';
      setTimer({
        label: resolvedLabel,
        remainingSec: secs,
        totalSec: secs,
        running: true,
        deadlineMs,
      });
      setPanelOpen(false);
      flashPill(
        minutes < 1 ? `${secs}s timer` : `${Math.round(minutes * 10) / 10}m timer`
      );
    },
    [flashPill]
  );

  const openCommandBar = useCallback(() => {
    setCommandOpen(true);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
    setFocusSearchTrigger((n) => n + 1);
  }, []);

  const closeCommandBar = useCallback(() => {
    setCommandOpen(false);
    setSearchQuery('');
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
  }, []);

  const navigateView = useCallback((view: BeamView) => {
    setCommandOpen(false);
    setSearchQuery('');
    setActiveView(view);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
  }, []);

  const updateSearchQuery = useCallback((next: string) => {
    setSearchQuery(next);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
  }, []);

  const executeSelectedRow = useCallback(
    (shiftKey: boolean) => {
      const adapter = keyboardAdapterRef.current;
      if (!adapter || adapter.rowCount <= 0) return;
      const clampedIndex = Math.max(
        0,
        Math.min(selectedRowIndex, adapter.rowCount - 1)
      );
      adapter.onExecute(clampedIndex, { shiftKey });
    },
    [selectedRowIndex]
  );

  const executeCommandAction = useCallback(
    (action: QuickCommandAction) => {
      switch (action.kind) {
        case 'timer':
          closeCommandBar();
          startTimer(action.seconds / 60, action.label);
          return;
        case 'toggle_quiet':
          closeCommandBar();
          handleToggleQuietMode();
          setPanelOpenSynced(false);
          return;
        case 'clear_shelf':
          closeCommandBar();
          if (getBeamApi()) {
            void getBeamApi()!.clearShelf().then(setShelfItems);
          } else {
            setShelfItems(clearShelf());
          }
          setShelfBadgeActive(false);
          flashPill('Shelf cleared');
          return;
        case 'open_settings':
          navigateView('settings');
          return;
        case 'test_alert':
          closeCommandBar();
          triggerTestAlerts('time_to_leave');
          return;
      }
    },
    [closeCommandBar, startTimer, handleToggleQuietMode, flashPill, navigateView, triggerTestAlerts, setPanelOpenSynced]
  );

  const clearClipboardHistory = useCallback(() => {
    const api = getBeamApi();
    if (api) {
      void api.clearClipboard().then(setClipboardItems);
    } else {
      setClipboardItems([]);
    }
    flashPill('Clipboard cleared');
  }, [flashPill]);

  const toggleClipboardPin = useCallback((id: string) => {
    const api = getBeamApi();
    if (api) {
      void api.toggleClipboardPin(id).then(setClipboardItems);
      return;
    }
    setClipboardItems((prev) => togglePinClipboardItem(prev, id));
  }, []);

  const copyClipboardItem = useCallback(
    (item: ClipboardItem) => {
      const api = getBeamApi();
      if (api) {
        void api.copyClipboardItem(item.id);
      } else {
        copyToClipboard(item.content);
      }
      flashPill('Copied');
    },
    [flashPill]
  );

  const pasteClipboardItem = useCallback(
    (item: ClipboardItem) => {
      const api = getBeamApi();
      if (api) {
        void api.pasteClipboardItem(item.id);
        flashPill('Pasted');
        return;
      }
      copyToClipboard(item.content);
      flashPill('Pasted');
      setPanelOpenSynced(false);
    },
    [flashPill, setPanelOpenSynced]
  );

  const openExternalUrl = useCallback(
    (url: string, label?: string) => {
      const api = getBeamApi();
      if (api) {
        void api.openExternal(url);
      } else if (typeof window !== 'undefined') {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      if (label) flashPill(label);
    },
    [flashPill]
  );

  const connectCalendar = useCallback(() => {
    setAccounts((prev) => ({ ...prev, calendarConnected: true }));
    flashPill('Google Calendar connected');
  }, [flashPill]);

  const connectSpotify = useCallback(() => {
    setAccounts((prev) => ({ ...prev, spotifyConnected: true }));
    flashPill('Spotify connected');
  }, [flashPill]);

  useEffect(() => {
    if (!bindGlobalHotkeys) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        if (getBeamApi()) return;
        e.preventDefault();
        setAutoFaded(false);
        setKeyboardNavActive(false);
        if (panelOpen) {
          setPanelOpenSynced(false);
          closeCommandBar();
        } else {
          setPanelOpenSynced(true);
          openCommandBar();
        }
        return;
      }
      if (!panelOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (commandOpen) {
          if (searchQuery.length > 0) {
            setSearchQuery('');
            setSelectedRowIndex(0);
            setKeyboardNavActive(false);
          } else {
            closeCommandBar();
          }
          return;
        }
        setKeyboardNavActive(false);
        setPanelOpenSynced(false);
        return;
      }

      if (e.ctrlKey && !e.altKey && !e.metaKey && e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const nextView = VIEW_ORDER[Number(e.key) - 1];
        if (nextView) navigateView(nextView);
        return;
      }

      if (e.ctrlKey && !e.altKey && !e.metaKey && e.key === ',') {
        e.preventDefault();
        navigateView('settings');
        return;
      }

      const target = e.target as HTMLElement | null;
      const isSearchInput = Boolean(
        searchInputRef.current && target === searchInputRef.current
      );
      const isOtherFormField =
        !isSearchInput && Boolean(target?.closest('input, textarea, select'));

      if (e.key === '/' && !e.ctrlKey && !e.altKey && !e.metaKey && !isSearchInput && !isOtherFormField) {
        e.preventDefault();
        openCommandBar();
        return;
      }

      if (e.key === 'ArrowDown') {
        if (isOtherFormField) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        if (!keyboardNavActiveRef.current) {
          setKeyboardNavActive(true);
          setSelectedRowIndex(0);
        } else {
          setSelectedRowIndex((i) => Math.min(i + 1, rowCount - 1));
        }
      } else if (e.key === 'ArrowUp') {
        if (isOtherFormField) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        if (!keyboardNavActiveRef.current) {
          setKeyboardNavActive(true);
          setSelectedRowIndex(0);
        } else {
          setSelectedRowIndex((i) => Math.max(0, i - 1));
        }
      } else if (e.key === 'Enter') {
        if (isSearchInput) {
          const trimmed = searchQuery.trim();
          const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
          if (trimmed.startsWith('>')) {
            if (rowCount > 0) {
              e.preventDefault();
              executeSelectedRow(e.shiftKey);
              return;
            }
            const parsed = parseQuickCommand(trimmed);
            if (parsed) {
              e.preventDefault();
              executeCommandAction(parsed);
            }
            return;
          }
          if (trimmed.length > 0 || keyboardNavActiveRef.current) {
            if (rowCount > 0) {
              e.preventDefault();
              executeSelectedRow(e.shiftKey);
            }
          }
          return;
        }

        if (target?.closest('button, a, input, textarea, select')) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        executeSelectedRow(e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bindGlobalHotkeys,
    panelOpen,
    commandOpen,
    searchQuery,
    openCommandBar,
    closeCommandBar,
    navigateView,
    executeSelectedRow,
    executeCommandAction,
    setPanelOpenSynced,
  ]);

  useEffect(() => {
    if (!panelOpen) return;
    const onDocPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-demo-strip="true"]')) return;
      if (shellRef.current && !shellRef.current.contains(target)) {
        setPanelOpenSynced(false);
        closeCommandBar();
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    return () => document.removeEventListener('mousedown', onDocPointerDown);
  }, [panelOpen, shellRef, setPanelOpenSynced, closeCommandBar]);

  const handleTogglePill = useCallback(() => {
    setAutoFaded(false);
    if (panelOpen) {
      setPanelOpenSynced(false);
      return;
    }
    const contextualView: BeamView =
      pillMode === 'alert'
        ? 'calendar'
        : pillMode === 'now_playing'
          ? 'music'
          : pillMode === 'shelf_badge'
            ? 'files'
            : 'today';
    navigateView(contextualView);
    setPanelOpen(true);
    getBeamApi()?.openShell(contextualView, false);
  }, [navigateView, panelOpen, pillMode, setPanelOpenSynced]);

  const addFilesToShelf = useCallback(
    async (files: FileList, showBadge = false) => {
      const api = getBeamApi();
      if (api) {
        const paths = api.getPathForFiles(files);
        if (paths.length === 0) return;
        const res = await api.addShelfPaths(paths);
        setShelfItems(res.items);
        if (res.addedCount > 0) {
          if (showBadge) setShelfBadgeActive(true);
          flashPill(`${res.addedCount} ${res.addedCount === 1 ? 'file' : 'files'}`);
        }
        return;
      }
      const incoming = filesToShelfItems(files, showBadge ? 'drop-pill' : 'drop');
      if (incoming.length === 0) return;
      setShelfItems((prev) => addShelfItems(prev, incoming));
      if (showBadge) setShelfBadgeActive(true);
      flashPill(`${incoming.length} ${incoming.length === 1 ? 'file' : 'files'}`);
    },
    [flashPill]
  );

  const pickFilesForShelf = useCallback(async () => {
    const api = getBeamApi();
    if (!api) return;
    const res = await api.pickShelfFiles();
    setShelfItems(res.items);
    if (res.addedCount > 0) {
      flashPill(`${res.addedCount} added`);
    }
  }, [flashPill]);

  const removeShelfById = useCallback(
    async (id: string): Promise<{ removed: ShelfItem | null; index: number }> => {
      const api = getBeamApi();
      if (api) {
        const res = await api.removeShelfItem(id);
        setShelfItems(res.items);
        return { removed: res.removed, index: res.index };
      }
      let result: { removed: ShelfItem | null; index: number } = { removed: null, index: -1 };
      setShelfItems((prev) => {
        const res = removeShelfItemPure(prev, id);
        result = { removed: res.removed, index: res.index };
        return res.items;
      });
      return result;
    },
    []
  );

  const restoreShelfSnapshot = useCallback(async (item: ShelfItem, index?: number) => {
    const api = getBeamApi();
    if (api) {
      const items = await api.restoreShelfItem(item, index);
      setShelfItems(items);
      return;
    }
    setShelfItems((prev) => restoreRemovedItem(prev, item, index));
  }, []);

  const clearAllShelf = useCallback(async () => {
    const api = getBeamApi();
    if (api) {
      const items = await api.clearShelf();
      setShelfItems(items);
      setShelfBadgeActive(false);
      return;
    }
    setShelfItems(clearShelf());
    setShelfBadgeActive(false);
  }, []);

  const copyAllShelf = useCallback(async (): Promise<boolean> => {
    const api = getBeamApi();
    if (api) {
      const res = await api.copyAllShelf();
      if (res.ok && res.count > 0) {
        flashPill(`Copied ${res.count} ${res.count === 1 ? 'file' : 'files'}`);
        return true;
      }
      return false;
    }
    const payload = formatCopyAllPayload(shelfItems);
    if (payload.count === 0) return false;
    copyToClipboard(payload.paths);
    flashPill(`Copied ${payload.count} ${payload.count === 1 ? 'file' : 'files'}`);
    return true;
  }, [flashPill, shelfItems]);

  const startShelfDrag = useCallback((paths: string[]) => {
    getBeamApi()?.startShelfDrag(paths);
  }, []);

  const openFilePath = useCallback(
    async (filePath: string, name: string) => {
      const api = getBeamApi();
      if (api) {
        const ok = await api.openFilePath(filePath);
        flashPill(ok ? `Opened ${name}` : `Missing ${name}`);
        if (!ok) {
          void api.validateShelf().then(setShelfItems);
        }
        return;
      }
      flashPill(`Opened ${name}`);
    },
    [flashPill]
  );

  const revealFilePath = useCallback(
    async (filePath: string, name: string) => {
      const api = getBeamApi();
      if (api) {
        const ok = await api.revealFilePath(filePath);
        flashPill(ok ? `Revealed ${name}` : `Missing ${name}`);
        return;
      }
      flashPill(`Revealed ${name}`);
    },
    [flashPill]
  );

  const copyFilePath = useCallback(
    async (filePath: string, name: string) => {
      const api = getBeamApi();
      if (api) {
        await api.copyFilePath(filePath);
      } else {
        copyToClipboard(filePath);
      }
      flashPill(`Copied ${name}`);
    },
    [flashPill]
  );

  const handleDropFilesOnPill = useCallback(
    (files: FileList) => {
      void addFilesToShelf(files, true);
    },
    [addFilesToShelf]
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
    setPanelOpen: setPanelOpenSynced,
    activeView,
    navigateView,
    commandOpen,
    setCommandOpen,
    openCommandBar,
    closeCommandBar,
    searchQuery,
    setSearchQuery: updateSearchQuery,
    searchInputRef,
    focusSearchTrigger,
    triggerSearchFocus: () => setFocusSearchTrigger((n) => n + 1),
    selectedRowIndex:
      searchQuery.trim().length > 0 || keyboardNavActive ? selectedRowIndex : -1,
    clearKeyboardNav: () => setKeyboardNavActive(false),
    registerViewKeyboard,
    executeSelectedRow,
    executeCommandAction,
    soundEnabled,
    setSoundEnabled,
    quietMode,
    autoFaded,
    setAutoFaded,
    settings,
    setSettings: updateSettings,
    accounts,
    setAccounts,
    connectCalendar,
    connectSpotify,
    clearClipboardHistory,
    dragPreviewAnchor,
    setDragPreviewAnchor,
    flashMessage,
    flashPill,
    events,
    alerts,
    activeAlert,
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
    startTimer,
    shelfItems,
    setShelfItems,
    addFilesToShelf,
    pickFilesForShelf,
    removeShelfById,
    restoreShelfSnapshot,
    clearAllShelf,
    copyAllShelf,
    startShelfDrag,
    openFilePath,
    revealFilePath,
    copyFilePath,
    clipboardItems,
    setClipboardItems,
    toggleClipboardPin,
    copyClipboardItem,
    pasteClipboardItem,
    openExternalUrl,
    downloads,
    handleTogglePill,
    handleDropFilesOnPill,
    handleToggleQuietMode,
    triggerTestAlerts,
    joinAlert: (alert: QueuedAlert) => {
      if (alert.joinUrl) {
        void getBeamApi()?.openExternal(alert.joinUrl);
      }
      flashPill(`Joined: ${alert.title}`);
      setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
      setPanelOpenSynced(false);
    },
    snoozeAlert: () => {
      setAlerts((prev) => snoozeActiveAlert(prev, 5, Date.now()));
      flashPill('Snoozed 5m');
    },
    dismissAlert: () => {
      setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
    },
    addSampleFileToShelf: () => {
      const now = Date.now();
      const sample: ShelfItem = {
        id: `sample-${now}`,
        path: 'C:\\Users\\karan\\Desktop\\beam-spec-v2.pdf',
        name: 'beam-spec-v2.pdf',
        sizeBytes: 1_420_800,
        isDir: false,
        missing: false,
        addedAtMs: now,
      };
      setShelfItems((prev) => addShelfItems(prev, [sample]));
      setShelfBadgeActive(true);
      flashPill('Added beam-spec-v2.pdf');
    },
    addDownloadToShelfById: (dlId: string) => {
      const match = downloads.find((d) => d.id === dlId);
      if (!match) return;
      const api = getBeamApi();
      if (api) {
        void api.addShelfPaths([match.path]).then((res) => {
          setShelfItems(res.items);
          if (res.addedCount > 0) {
            setShelfBadgeActive(true);
            flashPill(`Added ${match.fileName}`);
          }
        });
        return;
      }
      const item: ShelfItem = {
        id: `dl-shelf-${match.id}`,
        path: match.path,
        name: match.fileName,
        sizeBytes: match.sizeBytes,
        isDir: false,
        missing: false,
        addedAtMs: Date.now(),
      };
      setShelfItems((prev) => addShelfItems(prev, [item]));
      setShelfBadgeActive(true);
      flashPill(`Added ${match.fileName}`);
    },
    previewPillPreset: (
      preset: 'idle' | 'now_playing' | 'timer' | 'alert_meeting' | 'alert_leave' | 'shelf_badge' | 'quiet'
    ) => {
      setAutoFaded(false);
      setPanelOpen(false);
      setAlertsTriggered(false);
      setShelfBadgeActive(false);
      setQuietMode(false);
      setTimer((prev) => ({ ...prev, running: false, deadlineMs: undefined }));
      setIsPlaying(false);

      if (preset === 'now_playing') {
        setHasActiveMedia(true);
        setIsPlaying(true);
      } else if (preset === 'timer') {
        const secs = 25 * 60;
        completedTimerDeadlineRef.current = null;
        setTimer({
          label: 'Focus',
          remainingSec: secs,
          totalSec: secs,
          running: true,
          deadlineMs: Date.now() + secs * 1000,
        });
      } else if (preset === 'alert_meeting' || preset === 'alert_leave') {
        const now = Date.now();
        lastChimedAlertIdRef.current = null;
        const seeded = buildSeedAlerts(now).map((a) => {
          if (preset === 'alert_leave' && a.id === 'alert-meet-sync') {
            return { ...a, snoozedUntilMs: now + 10 * 60_000, status: 'queued' as const };
          }
          return a;
        });
        setAlerts(seeded);
        setAlertsTriggered(true);
      } else if (preset === 'shelf_badge') {
        setShelfBadgeActive(true);
      } else if (preset === 'quiet') {
        setQuietMode(true);
      }
    },
  };
}
