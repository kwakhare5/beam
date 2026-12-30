import {
  addShelfItems,
  clearShelf,
  clipboardSnapshotMatches,
  dismissActiveAlert,
  enqueueAlert,
  formatCopyAllPayload,
  removeShelfItem,
  restoreRemovedItem,
  snoozeActiveAlert,
  togglePinClipboardItem,
  type ActiveTimerState,
  type AlertKind,
  type BeamSettings,
  type CalendarAccountInfo,
  type CalendarStateSnapshot,
  type ClipboardItem,
  type MediaStateSnapshot,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import type { BeamHostAdapter } from '@ui/components/beam-shell/host-adapter';
import type { ShellStateSnapshot } from '@ui/components/beam-shell/types';
import { createEmitter } from './demo-host/emitter';
import {
  buildDemoAlerts,
  buildDemoCalendarEvents,
  buildDemoClipboardItems,
  buildDemoDownloads,
  DEMO_CALENDAR_ACCOUNTS,
  DEMO_DEFAULT_SETTINGS,
  DEMO_MUSIC_TRACKS,
  DEMO_SHELF_ITEMS,
  DEMO_SPOTIFY_PLAYLISTS,
  filesToDemoShelfItems,
} from './demo-seed';

export type DemoPresetId =
  | 'idle'
  | 'now_playing'
  | 'timer'
  | 'alert_meeting'
  | 'quiet';

interface WebDemoControls {
  previewPillPreset: (preset: DemoPresetId) => void;
}

const createBus = <T,>(read: () => T) => {
  const bus = createEmitter<T>();
  return { onChange: bus.subscribe, emit: () => bus.emit(read()) };
};

export function createWebDemoHostAdapter(options: {
  initialOpen?: boolean;
  bindGlobalHotkeys?: boolean;
  collapseOnOutsideClick?: boolean;
} = {}): { host: BeamHostAdapter; demo: WebDemoControls } {
  const now = Date.now();
  let settings: BeamSettings = { ...DEMO_DEFAULT_SETTINGS };
  let shellState: ShellStateSnapshot = {
    open: Boolean(options.initialOpen),
    tab: 'today',
    focusSearch: false,
    restAnchor: settings.restAnchor,
  };
  let timer: ActiveTimerState = {
    label: 'Focus',
    remainingSec: 25 * 60,
    totalSec: 25 * 60,
    running: false,
  };
  let alerts: QueuedAlert[] = [];
  let calendarAccounts: CalendarAccountInfo[] = [...DEMO_CALENDAR_ACCOUNTS];
  const calendarEvents = buildDemoCalendarEvents(new Date(now));
  let shelfItems: ShelfItem[] = [...DEMO_SHELF_ITEMS];
  let clipboardItems: ClipboardItem[] = buildDemoClipboardItems(now);
  const downloads = buildDemoDownloads(now);

  let currentTrackIndex = 0;
  let hasActiveMedia = true;
  let isPlaying = false;
  let seekSec = 84;
  let spotifyConnected = true;

  const buildCalendarSnapshot = (): CalendarStateSnapshot => ({
    accounts: calendarAccounts,
    events: calendarEvents,
  });

  const buildMediaSnapshot = (): MediaStateSnapshot => ({
    hasActiveMedia,
    isPlaying,
    seekSec,
    currentTrack: DEMO_MUSIC_TRACKS[currentTrackIndex % DEMO_MUSIC_TRACKS.length] ?? null,
    tracks: DEMO_MUSIC_TRACKS,
    playlists: DEMO_SPOTIFY_PLAYLISTS,
    sessions: [
      { id: 'demo-spotify', appId: 'Spotify.exe', appName: 'Spotify', isCurrent: true },
    ],
    activeSessionId: 'demo-spotify',
    spotifyConnected,
  });

  const shellBus = createEmitter<ShellStateSnapshot>();
  const settingsBus = createBus(() => ({ ...settings }));
  const timerBus = createBus(() => ({ ...timer }));
  const alertBus = createBus(() => [...alerts]);
  const calendarBus = createBus(buildCalendarSnapshot);
  const mediaBus = createBus(buildMediaSnapshot);
  const shelfBus = createBus(() => [...shelfItems]);
  const clipBus = createBus(() => [...clipboardItems]);

  const emitShell = (dismissSearch = false) => shellBus.emit({ ...shellState, dismissSearch });

  const setAlerts = (next: QueuedAlert[]) => {
    alerts = next;
    alertBus.emit();
    return [...alerts];
  };
  const setShelf = (next: ShelfItem[]) => {
    shelfItems = next;
    shelfBus.emit();
    return [...shelfItems];
  };
  const setClip = (next: ClipboardItem[]) => {
    clipboardItems = next;
    clipBus.emit();
    return [...clipboardItems];
  };

  const applyStartTimer = (minutes: number, label = 'Focus'): ActiveTimerState => {
    const secs = Math.max(1, Math.round(minutes * 60));
    timer = {
      label: label.trim() || 'Focus',
      remainingSec: secs,
      totalSec: secs,
      running: true,
      deadlineMs: Date.now() + secs * 1000,
    };
    timerBus.emit();
    return { ...timer };
  };

  const playTrackAt = (index: number) => {
    currentTrackIndex = (index + DEMO_MUSIC_TRACKS.length) % DEMO_MUSIC_TRACKS.length;
    seekSec = 0;
    hasActiveMedia = true;
    isPlaying = true;
    mediaBus.emit();
  };

  const appendShelfItems = (incoming: ShelfItem[]) => {
    const prevLen = shelfItems.length;
    const items = setShelf(addShelfItems(shelfItems, incoming));
    return { items, addedCount: Math.max(0, items.length - prevLen) };
  };

  const host: BeamHostAdapter = {
    capabilities: {
      simulatedActions: true,
      frameless: false,
      bindGlobalHotkeys: options.bindGlobalHotkeys ?? true,
      collapseOnOutsideClick: options.collapseOnOutsideClick ?? true,
      hasNativeDrag: false,
      hasNativeContextMenu: false,
      supportsFilePicker: false,
      supportsHotkeyRebind: false,
      supportsStartupToggle: false,
      supportsUpdates: false,
      supportsResetPosition: false,
      supportsOAuthClientConfig: false,
    },
    shell: {
      getState: async () => ({ ...shellState }),
      open: (tab, focusSearch = false) => {
        shellState = { ...shellState, open: true, tab: tab ?? shellState.tab, focusSearch };
        emitShell(Boolean(tab && !focusSearch));
      },
      collapse: () => {
        shellState = { ...shellState, open: false, focusSearch: false };
        emitShell();
      },
      syncBounds: () => {},
      onStateChange: shellBus.subscribe,
    },
    settings: {
      get: async () => ({ ...settings }),
      update: async (patch) => {
        settings = { ...settings, ...patch };
        settingsBus.emit();
        return { ...settings };
      },
      onChange: settingsBus.onChange,
    },
    timer: {
      get: async () => ({ ...timer }),
      start: async (minutes, label = 'Focus') => applyStartTimer(minutes, label),
      toggle: async () => {
        const nextRunning = !timer.running;
        const base =
          timer.running && timer.deadlineMs
            ? Math.max(0, Math.ceil((timer.deadlineMs - Date.now()) / 1000))
            : timer.remainingSec <= 0
              ? timer.totalSec
              : timer.remainingSec;
        timer = {
          ...timer,
          remainingSec: base,
          running: nextRunning,
          deadlineMs: nextRunning ? Date.now() + base * 1000 : undefined,
        };
        timerBus.emit();
        return { ...timer };
      },
      reset: async () => {
        timer = { ...timer, remainingSec: timer.totalSec, running: false, deadlineMs: undefined };
        timerBus.emit();
        return { ...timer };
      },
      onChange: timerBus.onChange,
    },
    alerts: {
      list: async () => [...alerts],
      join: async (alert) => {
        if (!alerts.some((item) => item.id === alert.id && item.status !== 'dismissed')) {
          return { joined: false, alerts: [...alerts] };
        }
        const next = setAlerts(
          alerts.map((item) =>
            item.id === alert.id ? { ...item, status: 'dismissed' as const } : item,
          ),
        );
        return { joined: true, alerts: next };
      },
      snooze: async (minutes = 5) => setAlerts(snoozeActiveAlert(alerts, minutes, Date.now())),
      dismiss: async () => setAlerts(dismissActiveAlert(alerts, Date.now())),
      triggerTest: async (kind?: AlertKind) => {
        const t = Date.now();
        let next = buildDemoAlerts(t);
        if (kind === 'timer_done') {
          next = enqueueAlert(next, {
            id: `test-timer-${t}`,
            kind: 'timer_done',
            title: '25m timer is up',
            subtitle: 'Timer finished',
            triggerAtMs: t - 500,
          });
        }
        return setAlerts(next);
      },
      onChange: alertBus.onChange,
    },
    calendar: {
      getState: async () => buildCalendarSnapshot(),
      connectAccount: async (tag) => {
        calendarAccounts = [
          ...calendarAccounts,
          {
            id: `demo-${tag}-${Date.now()}`,
            email: tag === 'work' ? 'alex@studio.co' : 'alex.personal@gmail.com',
            displayName: tag === 'work' ? 'Work' : 'Personal',
            tag,
            enabled: true,
          },
        ];
        calendarBus.emit();
        return { ok: true };
      },
      disconnectAccount: async (accountId) => {
        calendarAccounts = calendarAccounts.filter((a) => a.id !== accountId);
        calendarBus.emit();
      },
      setAccountTag: async (accountId, tag) => {
        calendarAccounts = calendarAccounts.map((a) => (a.id === accountId ? { ...a, tag } : a));
        calendarBus.emit();
      },
      onChange: calendarBus.onChange,
    },
    media: {
      getState: async () => buildMediaSnapshot(),
      togglePlay: async () => {
        hasActiveMedia = true;
        isPlaying = !isPlaying;
        mediaBus.emit();
      },
      nextTrack: async () => playTrackAt(currentTrackIndex + 1),
      prevTrack: async () => playTrackAt(currentTrackIndex - 1),
      seek: async (sec) => {
        seekSec = sec;
        mediaBus.emit();
      },
      selectTrack: async (trackId) => {
        const idx = DEMO_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
        if (idx !== -1) playTrackAt(idx);
      },
      connectSpotify: async () => {
        spotifyConnected = true;
        mediaBus.emit();
        return { ok: true };
      },
      disconnectSpotify: async () => {
        spotifyConnected = false;
        mediaBus.emit();
      },
      onChange: mediaBus.onChange,
    },
    files: {
      listShelf: async () => [...shelfItems],
      addDroppedFiles: async (files) => appendShelfItems(filesToDemoShelfItems(files)),
      pickShelfFiles: async () => ({ items: [...shelfItems], addedCount: 0 }),
      removeShelfItem: async (id) => {
        const res = removeShelfItem(shelfItems, id);
        setShelf(res.items);
        return res;
      },
      restoreShelfItem: async (item, index) => setShelf(restoreRemovedItem(shelfItems, item, index)),
      clearShelf: async () => setShelf(clearShelf()),
      copyAllShelf: async () => {
        const payload = formatCopyAllPayload(shelfItems);
        return { ok: payload.count > 0, count: payload.count };
      },
      startShelfDrag: () => {},
      listDownloads: async () => [...downloads],
      addDownloadToShelf: async (dlId) => {
        const match = downloads.find((d) => d.id === dlId);
        if (!match) return { items: [...shelfItems], addedCount: 0 };
        const res = appendShelfItems([
          {
            id: `dl-shelf-${match.id}`,
            path: match.path,
            name: match.fileName,
            sizeBytes: match.sizeBytes,
            isDir: false,
            missing: false,
            addedAtMs: Date.now(),
          },
        ]);
        return { ...res, fileName: match.fileName };
      },
      openPath: async () => true,
      revealPath: async () => true,
      copyPath: async () => true,
      onShelfChange: shelfBus.onChange,
    },
    clipboard: {
      list: async () => [...clipboardItems],
      togglePin: async (id) => setClip(togglePinClipboardItem(clipboardItems, id)),
      clear: async () => setClip(clipboardItems.filter((item) => item.pinned)),
      clearAll: async (expected) => {
        if (!clipboardSnapshotMatches(clipboardItems, expected)) {
          return { cleared: false, items: [...clipboardItems] };
        }
        return { cleared: true, items: setClip([]) };
      },
      copyItem: async () => true,
      pasteItem: async () => true,
      onChange: clipBus.onChange,
    },
    app: {
      openExternal: async () => true,
      copyText: async () => true,
    },
  };

  const demo: WebDemoControls = {
    previewPillPreset: (preset) => {
      shellState = { ...shellState, open: false };
      emitShell();
      setAlerts([]);
      settings = { ...settings, quietMode: preset === 'quiet' };
      settingsBus.emit();
      timer = { ...timer, running: false, deadlineMs: undefined };
      isPlaying = preset === 'now_playing';
      if (preset === 'now_playing') hasActiveMedia = true;
      mediaBus.emit();

      if (preset === 'timer') applyStartTimer(25);
      else timerBus.emit();
      if (preset === 'alert_meeting') setAlerts(buildDemoAlerts(Date.now()));
    },
  };

  return { host, demo };
}
