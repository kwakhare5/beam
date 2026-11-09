'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_BEAM_SETTINGS,
  type BeamSettings,
  type ClipboardItem,
  type DownloadItem,
  type PillMode,
  type QuickCommandAction,
  type ShelfItem,
  type UpdateSnapshot,
} from '@core/index.ts';
import type { BeamHostAdapter } from './host-adapter';
import { useAlertQueue } from './hooks/useAlertQueue';
import { useCalendarState } from './hooks/useCalendarState';
import { useMediaState } from './hooks/useMediaState';
import { usePanelKeyboard } from './hooks/usePanelKeyboard';
import { useTimerState } from './hooks/useTimerState';
import type { BeamView, ViewKeyboardAdapter } from './types';

function formatAddedShelfFlash(addedCount: number): string {
  return addedCount === 1 ? 'Added to shelf' : `Added ${addedCount} files`;
}

export interface UseBeamShellControllerOptions {
  host: BeamHostAdapter;
  shellRef: React.RefObject<HTMLDivElement | null>;
  initialOpen?: boolean;
  initialView?: BeamView;
  externalView?: BeamView | null;
  externalTrigger?: number;
  bindGlobalHotkeys?: boolean;
  collapseOnOutsideClick?: boolean;
}

export function useBeamShellController({
  host,
  shellRef,
  initialOpen = false,
  initialView = 'today',
  externalView = null,
  externalTrigger = 0,
  bindGlobalHotkeys,
  collapseOnOutsideClick,
}: UseBeamShellControllerOptions) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [panelOpen, setPanelOpen] = useState(initialOpen);
  const [shellLayout, setShellLayout] = useState<{ pillOffsetX?: number; expandDown?: boolean }>({});
  const [activeView, setActiveView] = useState<BeamView>(initialView);
  const [commandOpen, setCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(0);
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [keyboardNavActive, setKeyboardNavActive] = useState(false);
  const [autoFaded, setAutoFaded] = useState(false);
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);
  const [launchAtStartup, setLaunchAtStartup] = useState(false);
  const [updateState, setUpdateState] = useState<UpdateSnapshot | null>(null);
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [pasteRecovery, setPasteRecovery] = useState<string | null>(null);
  const [shelfBadgeActive, setShelfBadgeActive] = useState(false);

  const [shelfItems, setShelfItems] = useState<ShelfItem[]>([]);
  const [clipboardState, setClipboardItems] = useState<ClipboardItem[]>([]);
  const clipboardItems = useMemo(() => clipboardState.filter(item => !item.pendingCleanup), [clipboardState]);
  const pendingClipboardCount = clipboardState.filter(item => item.pendingCleanup).length;
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const panelOpenRef = useRef(panelOpen);
  panelOpenRef.current = panelOpen;
  const activeViewRef = useRef(activeView);
  activeViewRef.current = activeView;
  const rememberedViewRef = useRef<BeamView>(initialView);
  const confirmedViewRef = useRef<BeamView>(initialView);
  const settingsLoadedRef = useRef(false);
  const viewSaveSequenceRef = useRef(0);
  const confirmedViewSequenceRef = useRef(0);
  const failedViewSequenceRef = useRef(0);
  const keyboardNavActiveRef = useRef(keyboardNavActive);
  const keyboardAdapterRef = useRef<ViewKeyboardAdapter | null>(null);
  keyboardNavActiveRef.current = keyboardNavActive;

  const registerViewKeyboard = useCallback((adapter: ViewKeyboardAdapter | null) => {
    keyboardAdapterRef.current = adapter;
  }, []);

  const flashPill = useCallback((message: string) => {
    setFlashMessage(host.capabilities.simulatedActions ? `Demo: ${message}` : message);
    setAutoFaded(false);
  }, [host]);

  useEffect(() => {
    if (!flashMessage) return;
    const t = window.setTimeout(() => setFlashMessage(null), 1300);
    return () => window.clearTimeout(t);
  }, [flashMessage]);

  useEffect(() => {
    if (!shelfBadgeActive) return;
    const t = window.setTimeout(() => setShelfBadgeActive(false), 4500);
    return () => window.clearTimeout(t);
  }, [shelfBadgeActive]);

  const setPanelOpenSynced = useCallback(
    (nextOrUpdater: React.SetStateAction<boolean>, tabOverride?: BeamView) => {
      const prev = panelOpenRef.current;
      const next = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
      panelOpenRef.current = next;
      setPanelOpen(next);
      if (next !== prev) {
        if (next) {
          host.shell.open(tabOverride ?? activeViewRef.current, false);
        } else {
          host.shell.collapse();
        }
      }
    },
    [host],
  );

  const collapsePanel = useCallback(() => {
    setPanelOpenSynced(false);
  }, [setPanelOpenSynced]);

  const updateSettings = useCallback<React.Dispatch<React.SetStateAction<BeamSettings>>>(
    (updater) => {
      const prev = settingsRef.current;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      settingsRef.current = next;
      setSettings(next);
      void host.settings.update(next).then(setSettings).catch(() => {
        settingsRef.current = prev;
        setSettings(prev);
        flashPill('Could not save setting');
      });
    },
    [host, flashPill],
  );

  useEffect(() => {
    let mounted = true;
    void host.settings.get().then((loaded) => {
      if (mounted) {
        settingsLoadedRef.current = true;
        if (confirmedViewSequenceRef.current === 0) {
          confirmedViewRef.current = loaded.lastView;
        }
        if (viewSaveSequenceRef.current === 0 || failedViewSequenceRef.current === viewSaveSequenceRef.current) {
          rememberedViewRef.current = confirmedViewRef.current;
        }
        setSettings(loaded);
      }
    });
    void host.files.listShelf().then((loaded) => {
      if (mounted) setShelfItems(loaded);
    });
    void host.clipboard.list().then((loaded) => {
      if (mounted) setClipboardItems(loaded);
    });
    void host.files.listDownloads().then((loaded) => {
      if (mounted) setDownloads(loaded);
    });
    void host.settings.getStartup?.().then((enabled) => {
      if (mounted) setLaunchAtStartup(enabled);
    });
    void host.settings.getUpdateState?.().then((snapshot) => {
      if (mounted) setUpdateState(snapshot);
    });
    void host.shell.getState().then((state) => {
      if (!mounted) return;
      setPanelOpen(state.open);
      setShellLayout({ pillOffsetX: state.pillOffsetX, expandDown: state.expandDown });
      if (state.tab) setActiveView(state.tab);
      if (state.focusSearch) {
        setCommandOpen(true);
        setFocusSearchTrigger((n) => n + 1);
      }
    });

    const offShell = host.shell.onStateChange?.((state) => {
      setAutoFaded(false);
      setKeyboardNavActive(false);
      setPanelOpen(state.open);
      setShellLayout({ pillOffsetX: state.pillOffsetX, expandDown: state.expandDown });
      if (state.tab) setActiveView(state.tab);
      if (!state.open || state.dismissSearch) {
        setCommandOpen(false);
        setSearchQuery('');
      } else if (state.focusSearch) {
        setCommandOpen(true);
        setSearchQuery('');
        setFocusSearchTrigger((n) => n + 1);
      }
    });
    const offSettings = host.settings.onChange?.(setSettings);
    const offShelf = host.files.onShelfChange?.(setShelfItems);
    const offClip = host.clipboard.onChange?.(setClipboardItems);
    const offDownloads = host.files.onDownloadsChange?.(setDownloads);
    const offUpdater = host.settings.onUpdateState?.(setUpdateState);

    return () => {
      mounted = false;
      offShell?.();
      offSettings?.();
      offShelf?.();
      offClip?.();
      offDownloads?.();
      offUpdater?.();
    };
  }, [host]);

  useEffect(() => {
    if (!externalView) return;
    setAutoFaded(false);
    setCommandOpen(false);
    setSearchQuery('');
    activeViewRef.current = externalView;
    setActiveView(externalView);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
    setPanelOpenSynced(true, externalView);
  }, [externalView, externalTrigger, setPanelOpenSynced]);

  const handleTimerStarted = useCallback(
    (msg: string) => {
      setPanelOpenSynced(false);
      flashPill(msg);
    },
    [setPanelOpenSynced, flashPill],
  );

  const { timer, startTimer, toggleTimer, resetTimer } = useTimerState(
    host,
    nowMs,
    handleTimerStarted,
  );
  const refreshAlertClock = useCallback(() => setNowMs(Date.now()), []);
  const { alerts, activeAlert, joinAlert, snoozeAlert, dismissAlert, triggerTestAlert } =
    useAlertQueue(host, nowMs, settings.soundEnabled, flashPill, collapsePanel, refreshAlertClock);
  const {
    media,
    togglePlay,
    nextTrack,
    prevTrack,
    stopMedia,
    seek,
    selectTrack,
    switchSession,
    connectSpotify,
    disconnectSpotify,
  } = useMediaState(host, flashPill);
  const {
    calendar,
    calendarConnected,
    nextEventSummary,
    connectAccount: connectCalendarAccount,
    disconnectAccount: disconnectCalendarAccount,
    setAccountTag: setCalendarAccountTag,
    syncNow: syncCalendarNow,
  } = useCalendarState(host, nowMs, flashPill);

  const hasActiveAlert = Boolean(activeAlert);
  const hasPendingAlerts = alerts.some((alert) => alert.status !== 'dismissed');
  useEffect(() => {
    if (panelOpen) {
      setNowMs(Date.now());
    }
    const intervalMs = timer.running || hasActiveAlert || hasPendingAlerts ? 1000 : panelOpen ? 30_000 : 0;
    if (intervalMs === 0) return;
    const id = window.setInterval(() => setNowMs(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [panelOpen, timer.running, hasActiveAlert, hasPendingAlerts]);

  const validShelfCount = shelfItems.filter((item) => !item.missing).length;
  const pillMode: PillMode = activeAlert
    ? 'alert'
    : timer.running
      ? 'timer'
      : media.hasActiveMedia && media.isPlaying
        ? 'now_playing'
        : shelfBadgeActive && validShelfCount > 0
          ? 'shelf_badge'
          : settings.quietMode || autoFaded
            ? 'quiet'
            : 'idle';

  useEffect(() => {
    if (
      settings.quietFadeSeconds <= 0 ||
      panelOpen ||
      activeAlert ||
      timer.running ||
      (media.hasActiveMedia && media.isPlaying)
    ) {
      setAutoFaded(false);
      return;
    }
    const timeout = window.setTimeout(() => setAutoFaded(true), settings.quietFadeSeconds * 1000);
    return () => window.clearTimeout(timeout);
  }, [settings.quietFadeSeconds, panelOpen, activeAlert, timer.running, media.hasActiveMedia, media.isPlaying]);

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

  const navigateView = useCallback((view: BeamView, remember = true) => {
    setCommandOpen(false);
    setSearchQuery('');
    setActiveView(view);
    if (remember) {
      rememberedViewRef.current = view;
      const sequence = ++viewSaveSequenceRef.current;
      if (host.shell.rememberView) {
        void host.shell.rememberView(view).then(() => {
          if (sequence > confirmedViewSequenceRef.current) {
            confirmedViewSequenceRef.current = sequence;
            confirmedViewRef.current = view;
            if (failedViewSequenceRef.current === viewSaveSequenceRef.current) {
              rememberedViewRef.current = view;
            }
          }
        }).catch(() => {
          if (viewSaveSequenceRef.current === sequence) {
            failedViewSequenceRef.current = sequence;
            rememberedViewRef.current = confirmedViewRef.current;
          }
          flashPill('Could not save view');
        });
      }
    }
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
  }, [flashPill, host]);

  const openRememberedView = useCallback(() => {
    const view = rememberedViewRef.current;
    navigateView(view, false);
    setPanelOpenSynced(true, view);
  }, [navigateView, setPanelOpenSynced]);

  const updateSearchQuery = useCallback((next: string) => {
    setSearchQuery(next);
    setSelectedRowIndex(0);
    setKeyboardNavActive(false);
  }, []);

  const executeSelectedRow = useCallback(
    (shiftKey: boolean) => {
      const adapter = keyboardAdapterRef.current;
      if (!adapter || adapter.rowCount <= 0) return;
      const clampedIndex = Math.max(0, Math.min(selectedRowIndex, adapter.rowCount - 1));
      adapter.onExecute(clampedIndex, { shiftKey });
    },
    [selectedRowIndex],
  );

  const handleToggleQuietMode = useCallback(() => {
    const nextQuiet = !settingsRef.current.quietMode;
    updateSettings({ ...settingsRef.current, quietMode: nextQuiet });
    flashPill(nextQuiet ? 'Dim pill on' : 'Dim pill off');
  }, [updateSettings, flashPill]);

  const executeCommandAction = useCallback(
    (action: QuickCommandAction) => {
      switch (action.kind) {
        case 'timer':
          closeCommandBar();
          void startTimer(action.seconds / 60, action.label);
          return;
        case 'toggle_quiet':
          closeCommandBar();
          handleToggleQuietMode();
          collapsePanel();
          return;
        case 'clear_shelf':
          navigateView('files');
          flashPill('Confirm clear in Shelf');
          return;
        case 'open_settings':
          navigateView('settings');
          return;
        case 'test_alert':
          closeCommandBar();
          void triggerTestAlert('time_to_leave');
          return;
      }
    },
    [
      host,
      closeCommandBar,
      startTimer,
      handleToggleQuietMode,
      collapsePanel,
      flashPill,
      navigateView,
      triggerTestAlert,
    ],
  );

  usePanelKeyboard({
    bindGlobalHotkeys: bindGlobalHotkeys ?? host.capabilities.bindGlobalHotkeys,
    collapseOnOutsideClick: collapseOnOutsideClick ?? host.capabilities.collapseOnOutsideClick,
    hasNativeShell: host.capabilities.frameless,
    shellRef,
    panelOpen,
    commandOpen,
    searchQuery,
    searchInputRef,
    keyboardNavActiveRef,
    keyboardAdapterRef,
    setAutoFaded,
    setKeyboardNavActive,
    setSelectedRowIndex,
    setSearchQuery: updateSearchQuery,
    setPanelOpen: setPanelOpenSynced,
    openRememberedView,
    openCommandBar,
    closeCommandBar,
    navigateView,
    executeSelectedRow,
    executeCommandAction,
  });

  const handleTogglePill = useCallback(() => {
    setAutoFaded(false);
    if (panelOpen) {
      setPanelOpenSynced(false);
      return;
    }
    if (host.capabilities.frameless && !settingsLoadedRef.current && (pillMode === 'idle' || pillMode === 'quiet')) {
      host.shell.open(undefined, false);
      return;
    }
    const contextualView: BeamView =
      pillMode === 'alert'
        ? activeAlert?.kind === 'timer_done' ? 'today' : 'calendar'
        : pillMode === 'timer'
          ? 'today'
        : pillMode === 'now_playing'
          ? 'music'
          : pillMode === 'shelf_badge'
            ? 'files'
            : rememberedViewRef.current;
    navigateView(contextualView, false);
    if (host.capabilities.frameless) {
      host.shell.open(contextualView, false);
    } else {
      setPanelOpenSynced(true, contextualView);
    }
  }, [activeAlert, host, navigateView, panelOpen, pillMode, setPanelOpenSynced]);

  const addFilesToShelf = useCallback(
    async (files: FileList, showBadge = false) => {
      const res = await host.files.addDroppedFiles(files);
      setShelfItems(res.items);
      if (res.addedCount > 0) {
        if (showBadge) setShelfBadgeActive(true);
        flashPill(formatAddedShelfFlash(res.addedCount));
      }
    },
    [host, flashPill],
  );

  const pickFilesForShelf = useCallback(async () => {
    const res = await host.files.pickShelfFiles();
    setShelfItems(res.items);
    if (res.addedCount > 0) {
      flashPill(formatAddedShelfFlash(res.addedCount));
    }
  }, [host, flashPill]);

  const removeShelfById = useCallback(
    async (id: string) => {
      const res = await host.files.removeShelfItem(id);
      setShelfItems(res.items);
      return { removed: res.removed, index: res.index };
    },
    [host],
  );

  const restoreShelfSnapshot = useCallback(
    async (item: ShelfItem, index?: number) => {
      const items = await host.files.restoreShelfItem(item, index);
      setShelfItems(items);
    },
    [host],
  );

  const clearAllShelf = useCallback(async () => {
    const items = await host.files.clearShelf();
    setShelfItems(items);
    setShelfBadgeActive(false);
  }, [host]);

  const copyAllShelf = useCallback(async (): Promise<boolean> => {
    const res = await host.files.copyAllShelf();
    if (res.ok && res.count > 0) {
      flashPill(`Copied ${res.count} ${res.count === 1 ? 'file' : 'files'}`);
      return true;
    }
    return false;
  }, [host, flashPill]);

  const addDownloadToShelfById = useCallback(
    async (dlId: string) => {
      const res = await host.files.addDownloadToShelf(dlId);
      setShelfItems(res.items);
      if (res.addedCount > 0) {
        setShelfBadgeActive(true);
        flashPill('Added to shelf');
      }
    },
    [host, flashPill],
  );

  const openFilePath = useCallback(
    async (filePath: string, name: string) => {
      const ok = await host.files.openPath(filePath);
      flashPill(ok ? `Opened ${name}` : `Missing ${name}`);
    },
    [host, flashPill],
  );

  const revealFilePath = useCallback(
    async (filePath: string, name: string) => {
      const ok = await host.files.revealPath(filePath);
      flashPill(ok ? 'Opened folder' : `Missing ${name}`);
    },
    [host, flashPill],
  );

  const copyFilePath = useCallback(
    async (filePath: string, name: string) => {
      await host.files.copyPath(filePath);
      flashPill(`Copied ${name} path`);
    },
    [host, flashPill],
  );

  const clearClipboardHistory = useCallback(async () => {
    try {
      const items = await host.clipboard.clear();
      setClipboardItems(items);
      flashPill('Clipboard cleared');
    } catch {
      flashPill('Clipboard cleanup incomplete; try again in Settings');
    }
  }, [host, flashPill]);

  const clearAllClipboard = useCallback(async (expected: string[]) => {
    try {
      const result = await host.clipboard.clearAll(expected);
      setClipboardItems(result.items);
      flashPill(result.cleared ? 'Clipboard cleared' : 'Clipboard changed; confirm again');
    } catch {
      flashPill('Clipboard cleanup incomplete; try again in Settings');
    }
  }, [host, flashPill]);

  const toggleClipboardPin = useCallback(
    async (id: string) => {
      const items = await host.clipboard.togglePin(id);
      setClipboardItems(items);
    },
    [host],
  );

  const copyClipboardItem = useCallback(
    async (item: ClipboardItem) => {
      try {
        const copied = await host.clipboard.copyItem(item);
        flashPill(copied ? 'Copied' : 'Could not copy');
      } catch {
        flashPill('Could not copy');
      }
    },
    [host, flashPill],
  );

  const pasteClipboardItem = useCallback(
    async (item: ClipboardItem) => {
      setPasteRecovery(null);
      try {
        const pasted = await host.clipboard.pasteItem(item);
        if (pasted) {
          flashPill('Pasted');
          collapsePanel();
          return;
        }
      } catch {
        // Attempt manual recovery below.
      }
      try {
        const copied = await host.clipboard.copyItem(item);
        setPasteRecovery(copied ? 'Could not paste. Copied for manual paste; paste it in your app.' : 'Could not paste or copy. Try copying the item again.');
        flashPill(copied ? 'Could not paste. Copied for manual paste' : 'Could not paste. Could not copy');
      } catch {
        setPasteRecovery('Could not paste or copy. Try copying the item again.');
        flashPill('Could not paste. Could not copy');
      }
    },
    [host, flashPill, collapsePanel],
  );

  const openExternalUrl = useCallback(
    async (url: string, label?: string) => {
      await host.app.openExternal(url);
      if (label) flashPill(label);
    },
    [host, flashPill],
  );

  const copyText = useCallback(
    async (text: string, label?: string) => {
      await host.app.copyText(text);
      if (label) flashPill(label);
    },
    [host, flashPill],
  );

  const toggleStartup = useCallback(async () => {
    if (!host.settings.setStartup) return;
    const res = await host.settings.setStartup(!launchAtStartup);
    setLaunchAtStartup(res.enabled);
    if (!res.ok && res.error) {
      flashPill(res.error);
    }
  }, [host, launchAtStartup, flashPill]);

  const rebindHotkey = useCallback(
    async (chord: string) => {
      if (!host.settings.rebindHotkey) {
        return { ok: false, shortcut: settings.hotkey, error: 'Not available here' };
      }
      const res = await host.settings.rebindHotkey(chord);
      if (res.ok) {
        setSettings((prev) => ({ ...prev, hotkey: res.shortcut }));
        flashPill(`Shortcut: ${res.shortcut}`);
      } else {
        flashPill(res.error || 'Shortcut unavailable');
      }
      return res;
    },
    [host, settings.hotkey, flashPill],
  );

  const resetPosition = useCallback(async () => {
    if (!host.shell.resetPosition) return;
    const anchor = await host.shell.resetPosition();
    setSettings((prev) => ({ ...prev, restAnchor: anchor }));
    flashPill('Position reset');
  }, [host, flashPill]);

  const checkForUpdates = useCallback(async () => {
    if (!host.settings.checkForUpdates) return;
    const snapshot = await host.settings.checkForUpdates();
    setUpdateState(snapshot);
  }, [host]);

  const installUpdate = useCallback(async () => {
    await host.settings.installUpdate?.();
  }, [host]);

  return {
    nowMs,
    panelOpen,
    shellLayout,
    setPanelOpen: setPanelOpenSynced,
    activeView,
    navigateView,
    openRememberedView,
    commandOpen,
    openCommandBar,
    closeCommandBar,
    searchQuery,
    setSearchQuery: updateSearchQuery,
    searchInputRef,
    focusSearchTrigger,
    selectedRowIndex:
      searchQuery.trim().length > 0 || keyboardNavActive ? selectedRowIndex : -1,
    clearKeyboardNav: () => setKeyboardNavActive(false),
    registerViewKeyboard,
    executeSelectedRow,
    executeCommandAction,
    settings,
    setSettings: updateSettings,
    launchAtStartup,
    toggleStartup,
    rebindHotkey,
    resetPosition,
    updateState,
    checkForUpdates,
    installUpdate,
    flashMessage,
    flashPill,
    autoFaded,
    setAutoFaded,
    calendar,
    calendarConnected,
    nextEventSummary,
    connectCalendarAccount,
    disconnectCalendarAccount,
    setCalendarAccountTag,
    syncCalendarNow,
    alerts,
    activeAlert,
    joinAlert,
    snoozeAlert,
    dismissAlert,
    triggerTestAlert,
    pillMode,
    media,
    togglePlay,
    nextTrack,
    prevTrack,
    stopMedia,
    seek,
    selectTrack,
    switchSession,
    connectSpotify,
    disconnectSpotify,
    timer,
    startTimer,
    toggleTimer,
    resetTimer,
    shelfItems,
    addFilesToShelf,
    pickFilesForShelf,
    removeShelfById,
    restoreShelfSnapshot,
    clearAllShelf,
    copyAllShelf,
    startShelfDrag: (paths: string[]) => host.files.startShelfDrag(paths),
    openFilePath,
    revealFilePath,
    copyFilePath,
    addDownloadToShelfById,
    downloads,
    clipboardItems,
    pendingClipboardCount,
    toggleClipboardPin,
    copyClipboardItem,
    pasteClipboardItem,
    pasteRecovery,
    dismissPasteRecovery: () => setPasteRecovery(null),
    clearClipboardHistory,
    clearAllClipboard,
    openExternalUrl,
    copyText,
    handleTogglePill,
    handleDropFilesOnPill: (files: FileList) => void addFilesToShelf(files, true),
    handleToggleQuietMode,
  };
}
