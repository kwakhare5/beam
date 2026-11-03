import { app, clipboard, nativeImage, screen, shell } from 'electron';
import type { BeamSettings, ClipboardItem, DownloadItem, ShelfItem } from '../core/types.ts';
import { IPC } from '../shared/ipc.ts';
import { Bridge } from './bridge.ts';
import { ClipboardService, type ClipboardCaptureInput } from './clipboard-service.ts';
import { openBeamDatabase, type BeamDatabase } from './db/client.ts';
import { DownloadsService } from './downloads-service.ts';
import { registerHotkey } from './hotkey.ts';
import { registerCalendarIpc } from './ipc/calendar-ipc.ts';
import { registerClipboardIpc } from './ipc/clipboard-ipc.ts';
import { registerFilesIpc } from './ipc/files-ipc.ts';
import { registerMediaIpc } from './ipc/media-ipc.ts';
import { registerSettingsIpc } from './ipc/settings-ipc.ts';
import { registerShellIpc } from './ipc/shell-ipc.ts';
import { registerTimerAlertIpc } from './ipc/timer-alert-ipc.ts';
import { clipboardImagesDir, dbPath } from './paths.ts';
import { AlertService } from './services/alert-service.ts';
import { CalendarSyncService } from './services/calendar-sync.ts';
import { MusicService } from './services/music-service.ts';
import { TimerService } from './services/timer-service.ts';
import { BeamUpdater } from './services/updater.ts';
import { SettingsStore } from './settings.ts';
import { ShelfService } from './shelf-service.ts';
import { createTray } from './tray.ts';
import { WindowDragController } from './window-drag.ts';
import { WindowManager } from './window-manager.ts';

declare const __BEAM_GOOGLE_CLIENT_ID__: string | undefined;
declare const __BEAM_GOOGLE_CLIENT_SECRET__: string | undefined;
declare const __BEAM_SPOTIFY_CLIENT_ID__: string | undefined;

const bundledGoogleClientId =
  typeof __BEAM_GOOGLE_CLIENT_ID__ === 'string' ? __BEAM_GOOGLE_CLIENT_ID__ : '';
const bundledGoogleClientSecret =
  typeof __BEAM_GOOGLE_CLIENT_SECRET__ === 'string' ? __BEAM_GOOGLE_CLIENT_SECRET__ : '';
const bundledSpotifyClientId =
  typeof __BEAM_SPOTIFY_CLIENT_ID__ === 'string' ? __BEAM_SPOTIFY_CLIENT_ID__ : '';

app.disableHardwareAcceleration();
app.setAppUserModelId('com.beam.app');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  void app.whenReady().then(() => {
    boot();
  });
}

function boot(): void {
  const db: BeamDatabase = openBeamDatabase(dbPath());
  const settingsStore = new SettingsStore(db);
  let settings: BeamSettings = settingsStore.getAll();

  const sendToRenderer = <T>(channel: string, payload: T) => {
    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  };

  const windowManager = new WindowManager(
    settings.restAnchor,
    settings.lastView,
    (state) => {
      sendToRenderer(IPC.shellStateChanged, state);
      if (state.open) {
        sendToRenderer(IPC.shelfChanged, shelfService.refreshMissing());
      }
    },
    () => windowManager.collapse(),
  );

  const dragController = new WindowDragController(
    () => windowManager.browserWindow,
    () => !windowManager.isOpen,
    (settled, anchor) => {
      windowManager.updatePillBoundsAfterDrag(settled, anchor);
      if (settings.restAnchor !== anchor) {
        settings = settingsStore.update({ restAnchor: anchor });
        sendToRenderer(IPC.settingsChanged, settings);
      }
    },
  );

  const openExternalSafe = async (rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'spotify:') {
        await shell.openExternal(parsed.toString());
      }
    } catch {
      // ignore invalid URLs
    }
  };

  const alertService = new AlertService(
    db,
    (alerts) => sendToRenderer(IPC.alertsChanged, alerts),
    (url) => void openExternalSafe(url),
  );

  const timerService = new TimerService(
    db,
    (state) => sendToRenderer(IPC.timerChanged, state),
    (label, finishedAtMs) => {
      alertService.enqueue(
        {
          id: `timer-done-${finishedAtMs}`,
          kind: 'timer_done',
          title: `${label} is up`,
          subtitle: 'Timer finished',
          triggerAtMs: finishedAtMs,
        },
        finishedAtMs,
      );
    },
  );

  const bridge = new Bridge(
    (event) => {
      if (event.evt === 'fullscreen.changed') {
        const active = Boolean(event.payload?.active);
        if (settings.autoHideFullscreen) {
          windowManager.setFullscreen(active);
        }
      } else if (event.evt === 'clipboard.changed' && event.payload) {
        const capture = event.payload as unknown as ClipboardCaptureInput;
        const res = clipboardService.recordCapture(capture, settings.blockedClipboardApps);
        if (res.recorded) {
          emitClipboard(res.items);
        }
      } else if (event.evt === 'music.changed') {
        musicService.handleBridgeMusicEvent(event.payload);
      }
    },
    () => {},
    () => {
      void bridge.ping().then(() => {
        void musicService.refreshFromBridge();
      });
    },
  );

  const shelfService = new ShelfService(db, bridge, {
    openPath: (filePath) => shell.openPath(filePath),
    showItemInFolder: (filePath) => shell.showItemInFolder(filePath),
    writeClipboardText: (text) => clipboard.writeText(text),
  });
  const emitShelf = (items: ShelfItem[]) => sendToRenderer(IPC.shelfChanged, items);

  const clipboardService = new ClipboardService(
    db,
    bridge,
    { collapseWindow: () => windowManager.collapse(), reopenWindow: () => windowManager.openPanel() },
    clipboardImagesDir(),
    undefined,
    (buf) => {
      try {
        const img = nativeImage.createFromBuffer(buf);
        if (img.isEmpty()) return null;
        const resized = img.resize({ width: 56, height: 56 }).toPNG();
        return resized.length > 0 ? resized : null;
      } catch {
        return null;
      }
    },
  );
  const emitClipboard = (items: ClipboardItem[]) => sendToRenderer(IPC.clipboardChanged, items);

  const emitDownloads = (items: DownloadItem[]) => sendToRenderer(IPC.downloadsChanged, items);
  const downloadsService = new DownloadsService(bridge, emitDownloads);

  const musicService = new MusicService(
    db,
    bridge,
    openExternalSafe,
    () => settings.spotifyClientId || process.env.BEAM_SPOTIFY_CLIENT_ID || bundledSpotifyClientId,
    (state) => sendToRenderer(IPC.mediaChanged, state),
  );

  const calendarService = new CalendarSyncService(
    db,
    openExternalSafe,
    () => settings,
    () => ({
      clientId: settings.googleClientId || process.env.BEAM_GOOGLE_CLIENT_ID || bundledGoogleClientId,
      clientSecret: settings.googleClientId
        ? settings.googleClientSecret || ''
        : settings.googleClientSecret ||
          process.env.BEAM_GOOGLE_CLIENT_SECRET ||
          bundledGoogleClientSecret,
    }),
    (snapshot) => sendToRenderer(IPC.calendarChanged, snapshot),
    (generated) => {
      alertService.replaceCalendarAlerts(generated);
    },
  );

  const updater = new BeamUpdater({
    version: app.getVersion(),
    packaged: app.isPackaged,
    onChange: (snapshot) => sendToRenderer(IPC.updateChanged, snapshot),
    onBeforeInstall: async () => {
      downloadsService.stop();
      timerService.stop();
      alertService.stop();
      calendarService.stop();
      bridge.stop();
    },
  });

  const toggleFromHotkey = () => {
    windowManager.toggleOpen(true);
  };

  const { tray, updateMenu } = createTray({
    getHotkey: () => settings.hotkey,
    onOpenSearch: () => windowManager.openPanel(undefined, true),
    onOpenToday: () => windowManager.openPanel(undefined, false),
    onOpenSettings: () => windowManager.openPanel('settings', false),
    onResetPosition: () => {
      const anchor = windowManager.resetPosition();
      settings = settingsStore.update({ restAnchor: anchor });
      sendToRenderer(IPC.settingsChanged, settings);
    },
    onToggleHidden: () => {
      const hidden = windowManager.toggleUserHidden();
      updateMenu(hidden);
    },
    onQuit: () => app.quit(),
  });

  registerShellIpc({
    windowManager,
    dragController,
    settingsStore,
    timerService,
    getSettings: () => settings,
    setSettings: (next) => {
      settings = next;
    },
    updateTrayMenu: updateMenu,
  });

  registerSettingsIpc({
    windowManager,
    settingsStore,
    bridge,
    updater,
    getSettings: () => settings,
    setSettings: (next) => {
      settings = next;
    },
    toggleFromHotkey,
    onHotkeyChanged: () => updateMenu(),
    onOriginOrBufferChanged: () => {
      void calendarService.syncAll();
    },
  });

  registerFilesIpc({ windowManager, shelfService, downloadsService, emitShelf });
  registerClipboardIpc({ clipboardService, emitClipboard });
  registerTimerAlertIpc({ timerService, alertService });
  registerMediaIpc(musicService);
  registerCalendarIpc(calendarService);

  windowManager.create();
  timerService.startMonitor();
  alertService.startMonitor();
  calendarService.start();
  updater.start();
  bridge.start();
  void bridge.ping().then(() => {
    void downloadsService.start();
    void musicService.refreshFromBridge();
  });

  const boundShortcut = registerHotkey(toggleFromHotkey, settings.hotkey);
  if (boundShortcut && boundShortcut !== settings.hotkey) {
    settings = settingsStore.update({ hotkey: boundShortcut });
    updateMenu();
  }

  screen.on('display-metrics-changed', () => {
    windowManager.setRestAnchor(settings.restAnchor);
  });

  app.on('second-instance', () => {
    windowManager.showIfHidden();
    windowManager.openPanel(undefined, true);
  });

  app.on('window-all-closed', () => {
    // Keep Beam alive in tray unless Quit is explicitly chosen.
  });

  app.on('before-quit', () => {
    updater.dispose();
    calendarService.stop();
    alertService.stop();
    timerService.stop();
    downloadsService.stop();
    bridge.stop();
    tray.destroy();
    db.close();
  });
}
