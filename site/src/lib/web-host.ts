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
import type { BeamView, ShellStateSnapshot } from '@ui/components/beam-shell/types';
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
  DEMO_TRAVEL_MIN,
  filesToDemoShelfItems,
} from './demo-seed';

export type DemoPresetId =
  | 'idle'
  | 'now_playing'
  | 'timer'
  | 'alert_meeting'
  | 'alert_leave'
  | 'shelf_badge'
  | 'quiet';

export interface WebDemoControls {
  previewPillPreset: (preset: DemoPresetId) => void;
  addSampleFileToShelf: () => void;
  togglePanel: () => void;
}

export function createWebDemoHostAdapter(options: {
  initialOpen?: boolean;
  initialView?: BeamView;
  bindGlobalHotkeys?: boolean;
  collapseOnOutsideClick?: boolean;
} = {}): { host: BeamHostAdapter; demo: WebDemoControls } {
  const now = Date.now();
  let settings: BeamSettings = { ...DEMO_DEFAULT_SETTINGS };
  let shellState: ShellStateSnapshot = {
    open: Boolean(options.initialOpen),
    tab: options.initialView ?? 'today',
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
  let calendarEvents = buildDemoCalendarEvents(new Date(now));
  let shelfItems: ShelfItem[] = [...DEMO_SHELF_ITEMS];
  let clipboardItems: ClipboardItem[] = buildDemoClipboardItems(now);
  const downloads = buildDemoDownloads(now);

  let currentTrackIndex = 0;
  let hasActiveMedia = true;
  let isPlaying = false;
  let seekSec = 84;
  let spotifyConnected = true;

  const shellListeners = new Set<(s: ShellStateSnapshot) => void>();
  const settingsListeners = new Set<(s: BeamSettings) => void>();
  const timerListeners = new Set<(t: ActiveTimerState) => void>();
  const alertListeners = new Set<(a: QueuedAlert[]) => void>();
  const calendarListeners = new Set<(c: CalendarStateSnapshot) => void>();
  const mediaListeners = new Set<(m: MediaStateSnapshot) => void>();
  const shelfListeners = new Set<(s: ShelfItem[]) => void>();
  const clipListeners = new Set<(c: ClipboardItem[]) => void>();

  const emitShell = (dismissSearch = false) => shellListeners.forEach((fn) => fn({ ...shellState, dismissSearch }));
  const emitSettings = () => settingsListeners.forEach((fn) => fn({ ...settings }));
  const emitTimer = () => timerListeners.forEach((fn) => fn({ ...timer }));
  const emitAlerts = () => alertListeners.forEach((fn) => fn([...alerts]));
  const emitCalendar = () => calendarListeners.forEach((fn) => fn(buildCalendarSnapshot()));
  const emitMedia = () => mediaListeners.forEach((fn) => fn(buildMediaSnapshot()));
  const emitShelf = () => shelfListeners.forEach((fn) => fn([...shelfItems]));
  const emitClip = () => clipListeners.forEach((fn) => fn([...clipboardItems]));

  function buildCalendarSnapshot(): CalendarStateSnapshot {
    return {
      accounts: calendarAccounts,
      events: calendarEvents,
      travelMinutesByEventId: DEMO_TRAVEL_MIN,
    };
  }

  function buildMediaSnapshot(): MediaStateSnapshot {
    return {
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
    };
  }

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
      onStateChange: (fn) => {
        shellListeners.add(fn);
        return () => shellListeners.delete(fn);
      },
    },

    settings: {
      get: async () => ({ ...settings }),
      update: async (patch) => {
        settings = { ...settings, ...patch };
        emitSettings();
        return { ...settings };
      },
      onChange: (fn) => {
        settingsListeners.add(fn);
        return () => settingsListeners.delete(fn);
      },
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
        const base = timer.running && timer.deadlineMs
          ? Math.max(0, Math.ceil((timer.deadlineMs - Date.now()) / 1000))
          : timer.remainingSec <= 0 ? timer.totalSec : timer.remainingSec;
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
        timer = {
          ...timer,
          remainingSec: timer.totalSec,
          running: false,
          deadlineMs: undefined,
        };
        emitTimer();
        return { ...timer };
      },
      onChange: (fn) => {
        timerListeners.add(fn);
        return () => timerListeners.delete(fn);
      },
    },

    alerts: {
      list: async () => [...alerts],
      join: async (alert) => {
        if (!alerts.some((item) => item.id === alert.id && item.status !== 'dismissed')) {
          return { joined: false, alerts: [...alerts] };
        }
        alerts = alerts.map((item) => item.id === alert.id ? { ...item, status: 'dismissed' as const } : item);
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
      onChange: (fn) => {
        alertListeners.add(fn);
        return () => alertListeners.delete(fn);
      },
    },

    calendar: {
      getState: async () => buildCalendarSnapshot(),
      connectAccount: async (tag) => {
        const id = `demo-${tag}-${Date.now()}`;
        calendarAccounts = [
          ...calendarAccounts,
          {
            id,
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
        calendarAccounts = calendarAccounts.map((a) =>
          a.id === accountId ? { ...a, tag } : a,
        );
        emitCalendar();
      },
      onChange: (fn) => {
        calendarListeners.add(fn);
        return () => calendarListeners.delete(fn);
      },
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
        currentTrackIndex =
          (currentTrackIndex - 1 + DEMO_MUSIC_TRACKS.length) % DEMO_MUSIC_TRACKS.length;
        seekSec = 0;
        hasActiveMedia = true;
        isPlaying = true;
        emitMedia();
      },
      stopMedia: async () => {
        isPlaying = false;
        hasActiveMedia = false;
        seekSec = 0;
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
      onChange: (fn) => {
        mediaListeners.add(fn);
        return () => mediaListeners.delete(fn);
      },
    },

    files: {
      listShelf: async () => [...shelfItems],
      addDroppedFiles: async (files) => {
        const incoming = filesToDemoShelfItems(files);
        const prevLen = shelfItems.length;
        shelfItems = addShelfItems(shelfItems, incoming);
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
      onShelfChange: (fn) => {
        shelfListeners.add(fn);
        return () => shelfListeners.delete(fn);
      },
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
        if (!clipboardSnapshotMatches(clipboardItems, expected)) return { cleared: false, items: [...clipboardItems] };
        clipboardItems = [];
        emitClip();
        return { cleared: true, items: [] };
      },
      copyItem: async () => true,
      pasteItem: async () => true,
      onChange: (fn) => {
        clipListeners.add(fn);
        return () => clipListeners.delete(fn);
      },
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
      } else if (preset === 'alert_meeting' || preset === 'alert_leave') {
        const t = Date.now();
        alerts = buildDemoAlerts(t).map((a) =>
          preset === 'alert_leave' && a.id === 'alert-meet-sync'
            ? { ...a, snoozedUntilMs: t + 10 * 60_000, status: 'queued' as const }
            : a,
        );
        emitAlerts();
      } else if (preset === 'quiet') {
        settings = { ...settings, quietMode: true };
        emitSettings();
      }
    },

    addSampleFileToShelf: () => {
      const t = Date.now();
      shelfItems = addShelfItems(shelfItems, [
        {
          id: `sample-${t}`,
          path: 'C:\\Users\\alex\\Desktop\\project-notes.pdf',
          name: 'project-notes.pdf',
          sizeBytes: 1_420_800,
          isDir: false,
          missing: false,
          addedAtMs: t,
        },
      ]);
      emitShelf();
    },

    togglePanel: () => {
      shellState = { ...shellState, open: !shellState.open };
      emitShell();
    },
  };

  return { host, demo };
}
