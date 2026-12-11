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

  const shellBus = createEmitter<ShellStateSnapshot>();
  const settingsBus = createEmitter<BeamSettings>();
  const timerBus = createEmitter<ActiveTimerState>();
  const alertBus = createEmitter<QueuedAlert[]>();
  const calendarBus = createEmitter<CalendarStateSnapshot>();
  const mediaBus = createEmitter<MediaStateSnapshot>();
  const shelfBus = createEmitter<ShelfItem[]>();
  const clipBus = createEmitter<ClipboardItem[]>();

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

  const emitShell = (dismissSearch = false) => shellBus.emit({ ...shellState, dismissSearch });
  const emitSettings = () => settingsBus.emit({ ...settings });
  const emitTimer = () => timerBus.emit({ ...timer });
  const emitAlerts = () => alertBus.emit([...alerts]);
  const emitCalendar = () => calendarBus.emit(buildCalendarSnapshot());
  const emitMedia = () => mediaBus.emit(buildMediaSnapshot());
  const emitShelf = () => shelfBus.emit([...shelfItems]);
  const emitClip = () => clipBus.emit([...clipboardItems]);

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
        emitSettings();
        return { ...settings };
      },
      onChange: settingsBus.subscribe,
    },
    timer: {
      get: async () => ({ ...timer }),
      start: async (minutes, label = 'Focus') => {
        const secs = Math.max(1, Math.round(minutes * 60));
        timer = {
          label: label.trim() || 'Focus',
          remainingSec: secs,
          totalSec: secs,
          running: true,
          deadlineMs: Date.now() + secs * 1000,
        };
        emitTimer();
        return { ...timer };
      },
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
        emitTimer();
        return { ...timer };
      },
      reset: async () => {
        timer = { ...timer, remainingSec: timer.totalSec, running: false, deadlineMs: undefined };
        emitTimer();
        return { ...timer };
      },
      onChange: timerBus.subscribe,
    },
    alerts: {
      list: async () => [...alerts],
      join: async (alert) => {
        if (!alerts.some((item) => item.id === alert.id && item.status !== 'dismissed')) {
          return { joined: false, alerts: [...alerts] };
        }
        alerts = alerts.map((item) =>
          item.id === alert.id ? { ...item, status: 'dismissed' as const } : item,
        );
        emitAlerts();
        return { joined: true, alerts: [...alerts] };
      },
      snooze: async (minutes = 5) => {
        alerts = snoozeActiveAlert(alerts, minutes, Date.now());
        emitAlerts();
        return [...alerts];
      },
      dismiss: async () => {
        alerts = dismissActiveAlert(alerts, Date.now());
        emitAlerts();
        return [...alerts];
      },
      triggerTest: async (kind?: AlertKind) => {
        const t = Date.now();
        alerts = buildDemoAlerts(t);
        if (kind === 'timer_done') {
          alerts = enqueueAlert(alerts, {
            id: `test-timer-${t}`,
            kind: 'timer_done',
            title: '25m timer is up',
            subtitle: 'Timer finished',
            triggerAtMs: t - 500,
          });
        }
        emitAlerts();
        return [...alerts];
      },
      onChange: alertBus.subscribe,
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
        emitCalendar();
        return { ok: true };
      },
      disconnectAccount: async (accountId) => {
        calendarAccounts = calendarAccounts.filter((a) => a.id !== accountId);
        emitCalendar();
      },
      setAccountTag: async (accountId, tag) => {
        calendarAccounts = calendarAccounts.map((a) => (a.id === accountId ? { ...a, tag } : a));
        emitCalendar();
      },
      onChange: calendarBus.subscribe,
    },
    media: {
      getState: async () => buildMediaSnapshot(),
      togglePlay: async () => {
        hasActiveMedia = true;
        isPlaying = !isPlaying;
        emitMedia();
      },
      nextTrack: async () => {
        currentTrackIndex = (currentTrackIndex + 1) % DEMO_MUSIC_TRACKS.length;
        seekSec = 0;
        hasActiveMedia = true;
        isPlaying = true;
        emitMedia();
      },
      prevTrack: async () => {
        currentTrackIndex = (currentTrackIndex - 1 + DEMO_MUSIC_TRACKS.length) % DEMO_MUSIC_TRACKS.length;
        seekSec = 0;
        hasActiveMedia = true;
        isPlaying = true;
        emitMedia();
      },
      seek: async (sec) => {
        seekSec = sec;
        emitMedia();
      },
      selectTrack: async (trackId) => {
        const idx = DEMO_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
        if (idx !== -1) {
          currentTrackIndex = idx;
          seekSec = 0;
          hasActiveMedia = true;
          isPlaying = true;
          emitMedia();
        }
      },
      connectSpotify: async () => {
        spotifyConnected = true;
        emitMedia();
        return { ok: true };
      },
      disconnectSpotify: async () => {
        spotifyConnected = false;
        emitMedia();
      },
      onChange: mediaBus.subscribe,
    },
    files: {
      listShelf: async () => [...shelfItems],
      addDroppedFiles: async (files) => {
        const prevLen = shelfItems.length;
        shelfItems = addShelfItems(shelfItems, filesToDemoShelfItems(files));
        emitShelf();
        return { items: [...shelfItems], addedCount: Math.max(0, shelfItems.length - prevLen) };
      },
      pickShelfFiles: async () => ({ items: [...shelfItems], addedCount: 0 }),
      removeShelfItem: async (id) => {
        const res = removeShelfItem(shelfItems, id);
        shelfItems = res.items;
        emitShelf();
        return res;
      },
      restoreShelfItem: async (item, index) => {
        shelfItems = restoreRemovedItem(shelfItems, item, index);
        emitShelf();
        return [...shelfItems];
      },
      clearShelf: async () => {
        shelfItems = clearShelf();
        emitShelf();
        return [...shelfItems];
      },
      copyAllShelf: async () => {
        const payload = formatCopyAllPayload(shelfItems);
        return { ok: payload.count > 0, count: payload.count };
      },
      startShelfDrag: () => {},
      listDownloads: async () => [...downloads],
      addDownloadToShelf: async (dlId) => {
        const match = downloads.find((d) => d.id === dlId);
        if (!match) return { items: [...shelfItems], addedCount: 0 };
        const prevLen = shelfItems.length;
        shelfItems = addShelfItems(shelfItems, [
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
        emitShelf();
        return {
          items: [...shelfItems],
          addedCount: Math.max(0, shelfItems.length - prevLen),
          fileName: match.fileName,
        };
      },
      openPath: async () => true,
      revealPath: async () => true,
      copyPath: async () => true,
      onShelfChange: shelfBus.subscribe,
    },
    clipboard: {
      list: async () => [...clipboardItems],
      togglePin: async (id) => {
        clipboardItems = togglePinClipboardItem(clipboardItems, id);
        emitClip();
        return [...clipboardItems];
      },
      clear: async () => {
        clipboardItems = clipboardItems.filter((item) => item.pinned);
        emitClip();
        return [...clipboardItems];
      },
      clearAll: async (expected) => {
        if (!clipboardSnapshotMatches(clipboardItems, expected)) {
          return { cleared: false, items: [...clipboardItems] };
        }
        clipboardItems = [];
        emitClip();
        return { cleared: true, items: [] };
      },
      copyItem: async () => true,
      pasteItem: async () => true,
      onChange: clipBus.subscribe,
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
      alerts = [];
      emitAlerts();
      settings = { ...settings, quietMode: false };
      emitSettings();
      timer = { ...timer, running: false, deadlineMs: undefined };
      emitTimer();
      isPlaying = false;
      emitMedia();

      if (preset === 'now_playing') {
        hasActiveMedia = true;
        isPlaying = true;
        emitMedia();
      } else if (preset === 'timer') {
        const secs = 25 * 60;
        timer = {
          label: 'Focus',
          remainingSec: secs,
          totalSec: secs,
          running: true,
          deadlineMs: Date.now() + secs * 1000,
        };
        emitTimer();
      } else if (preset === 'alert_meeting') {
        alerts = buildDemoAlerts(Date.now());
        emitAlerts();
      } else if (preset === 'quiet') {
        settings = { ...settings, quietMode: true };
        emitSettings();
      }
    },
  };

  return { host, demo };
}
