import { app, BrowserWindow, dialog, globalShortcut, Menu, nativeImage, Notification, screen } from 'electron';
import { join } from 'node:path';
import { Bridge, type HelperEvent } from './bridge';
import { BeamTimer } from './timer';
import { IPC, type PanelTab, type TimerSnapshot, type UpdateSnapshot } from '../shared/ipc';
import { getSettingsPath, isFirstRun, loadSettings, saveSettings, SETTINGS_DEFAULTS, type BeamSettings } from './settings';
import { helperPath, trayIconPath } from './paths';
import { createTray } from './tray';
import { BeamUpdater } from './updater';
import {
  anchorBounds,
  isCursorNear,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  placeWindow,
  savedPillBounds,
  WINDOW_HEIGHT,
  WINDOW_WIDTH
} from './geometry';
import { WindowDragController } from './window-drag';
import { Shelf } from './shelf';
import { DEFAULT_HOTKEY, registerHotkey } from './hotkey';
import { isStartupEnabled } from './startup';
import { MusicService, type MusicPayload } from './music';
import { PanelController } from './panel';
import { IconCache } from './icons';
import { registerSettingsIpc } from './settings-ipc';
import { registerAppIpc } from './app-ipc';

app.disableHardwareAcceleration();
app.setAppUserModelId('com.beam.app');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  boot();
}

function boot(): void {
  let win: BrowserWindow | null = null;
  let tray: ReturnType<typeof createTray> | null = null;
  let pickingFiles = false;
  let hiddenByFullscreen = false;
  let hiddenByUser = false;
  let pillSize = { width: 78, height: 30 };
  let pillQuiet = false;
  let ignoreMouse = false;
  let shapeFailed = false;
  let fullscreenActive = false;
  let quitting = false;
  let settings: BeamSettings = { version: 1, position: null, ...SETTINGS_DEFAULTS };
  let pillPosition: Electron.Rectangle = { x: 0, y: 0, width: WINDOW_WIDTH, height: WINDOW_HEIGHT };
  let helperOk = true;

  const shelf = new Shelf();

  const syncIgnoreMouse = (target: BrowserWindow): void => {
    if (target.isDestroyed()) return;
    const next = pillQuiet && !panel.open && !windowDrag.active;
    if (next === ignoreMouse) return;
    ignoreMouse = next;
    target.setIgnoreMouseEvents(next);
  };

  const applyWindowShape = (target: BrowserWindow): void => {
    if (target.isDestroyed()) return;
    syncIgnoreMouse(target);
    try {
      if (panel.open) {
        target.setShape([{ x: 0, y: 0, width: PANEL_WIDTH, height: PANEL_HEIGHT }]);
        return;
      }
      const halo = 6;
      const width = Math.min(WINDOW_WIDTH, Math.max(1, Math.round(pillSize.width + halo * 2)));
      const height = Math.min(WINDOW_HEIGHT, Math.max(1, Math.round(pillSize.height + halo * 2)));
      target.setShape([
        {
          x: Math.round((WINDOW_WIDTH - width) / 2),
          y: Math.round((WINDOW_HEIGHT - height) / 2),
          width,
          height
        }
      ]);
    } catch (error) {
      if (!shapeFailed) {
        shapeFailed = true;
        console.error('[window] setShape failed', error);
      }
    }
  };

  const refreshPanelData = (): void => {
    void bridge.searchRefresh().catch((error: unknown) => {
      console.error(`[search] refresh failed ${error instanceof Error ? error.message : String(error)}`);
    });
    const rows = shelf.rows();
    if (icons.hasUncachedFiles(rows)) {
      void icons.enrichFiles(rows).then((enriched) => {
        if (win && !win.isDestroyed() && panel.open) {
          win.webContents.send(IPC.filesState, enriched);
        }
      });
    }
  };

  const panel = new PanelController(
    () => win,
    () => pillPosition,
    () => icons.attachCachedFiles(shelf.rows()),
    applyWindowShape,
    refreshPanelData
  );

  const windowDrag = new WindowDragController(
    () => win,
    () => !panel.open,
    (settled) => {
      pillPosition = settled;
      settings.position = { x: settled.x, y: settled.y };
      saveSettings(settings);
    }
  );

  const music = new MusicService((view) => {
    if (!win || win.isDestroyed()) return;
    win.webContents.send(IPC.musicState, view);
  });

  const sendHelperState = (): void => {
    if (!win || win.isDestroyed()) return;
    win.webContents.send(IPC.helperState, { ok: helperOk });
  };

  const sendTimer = (snapshot: TimerSnapshot = timer.snapshot()): void => {
    if (!win || win.isDestroyed()) return;
    win.webContents.send(IPC.timerState, snapshot);
  };

  const showTimerAlert = (): void => {
    if (Notification.isSupported()) {
      const notice = new Notification({ title: 'Beam', body: 'Timer finished', silent: true });
      notice.on('click', () => {
        if (!win || win.isDestroyed()) return;
        hiddenByFullscreen = false;
        hiddenByUser = false;
        win.showInactive();
      });
      notice.show();
      console.log('[timer] notify shown=notification');
      return;
    }
    if (tray) {
      tray.displayBalloon({
        title: 'Beam',
        content: 'Timer finished',
        icon: nativeImage.createFromPath(trayIconPath()),
        noSound: true
      });
      console.log('[timer] notify shown=balloon');
      return;
    }
    console.log('[timer] notify shown=none');
  };

  const timer = new BeamTimer(
    (snapshot) => sendTimer(snapshot),
    (alert) => {
      console.log(`[timer] done id=${alert.id} minutes=${alert.minutes} hidden=${hiddenByFullscreen}`);
      showTimerAlert();
    }
  );

  const openPanel = (tab?: PanelTab, search = false): void => {
    pillQuiet = false;
    if (win) syncIgnoreMouse(win);
    panel.show(tab, search);
  };

  const closePanel = (): void => panel.hide();

  const showPill = (source: string): void => {
    if (!win || win.isDestroyed()) return;
    hiddenByFullscreen = false;
    hiddenByUser = false;
    if (win.webContents.isLoading()) return;
    win.showInactive();
    console.log(`[fullscreen] shown (${source})`);
  };

  const hidePill = (): void => {
    if (!win || win.isDestroyed()) return;
    windowDrag.cancel();
    if (panel.open) closePanel();
    win.setBounds(pillPosition);
    hiddenByFullscreen = true;
    win.hide();
    console.log('[fullscreen] hidden');
  };

  const hideFromTray = (): void => {
    if (!win || win.isDestroyed()) return;
    hiddenByUser = true;
    hiddenByFullscreen = false;
    if (panel.open) closePanel();
    win.setBounds(pillPosition);
    win.hide();
    console.log('[window] hidden (tray)');
  };

  const handleFullscreen = (active: boolean): void => {
    if (!win || win.isDestroyed()) return;
    if (active) {
      if (hiddenByUser) return;
      if (!win.isVisible()) {
        hiddenByFullscreen = true;
        return;
      }
      hidePill();
    } else if (hiddenByFullscreen) {
      showPill('fullscreen exit');
    }
  };

  const showPillMenu = (): void => {
    if (!win || win.isDestroyed() || panel.open) return;
    const menu = Menu.buildFromTemplate([
      { label: 'Search', click: () => openPanel(undefined, true) },
      { type: 'separator' },
      { label: 'Music', click: () => openPanel('music') },
      { label: 'Files', click: () => openPanel('files') },
      { label: 'Timer', click: () => openPanel('timer') },
      { label: 'Calendar', click: () => openPanel('calendar') },
      { label: 'Settings', click: () => openPanel('settings') },
      { type: 'separator' },
      { label: 'Reset Position', click: resetPosition },
      { label: 'Hide', click: hideFromTray },
      { label: 'Quit', click: quitWithConfirm }
    ]);
    menu.popup({ window: win });
  };

  const toggleFromTrigger = (source: string, search: boolean): void => {
    if (!win || win.isDestroyed()) return;
    if (!win.isVisible()) {
      showPill(source);
      if (search && !panel.open) openPanel(undefined, true);
      return;
    }
    if (panel.open) closePanel();
    else openPanel(undefined, search);
  };

  const resetPosition = (): void => {
    windowDrag.cancel();
    settings.position = null;
    saveSettings(settings);
    pillPosition = anchorBounds();
    console.log(
      `[move] reset=${pillPosition.x},${pillPosition.y},${pillPosition.width},${pillPosition.height}`
    );
    if (panel.open) closePanel();
    else if (win && !win.isDestroyed()) {
      win.setBounds(pillPosition);
      applyWindowShape(win);
    }
  };

  const sendUpdateState = (snapshot: UpdateSnapshot): void => {
    if (!win || win.isDestroyed()) return;
    win.webContents.send(IPC.updateState, snapshot);
  };

  const stopRuntime = (): Promise<void> => {
    quitting = true;
    globalShortcut.unregisterAll();
    timer.dispose();
    updater.dispose();
    return new Promise((resolve) => {
      const forceStop = setTimeout(() => {
        console.error('[app] forced helper stop timeout');
        resolve();
      }, 2000);
      void bridge.stop().finally(() => {
        clearTimeout(forceStop);
        resolve();
      });
    });
  };

  const updater = new BeamUpdater({
    version: app.getVersion(),
    packaged: app.isPackaged,
    onChange: sendUpdateState,
    onReady: (nextVersion) => {
      if (!Notification.isSupported()) return;
      const notice = new Notification({
        title: 'Beam update ready',
        body: `v${nextVersion} will install on quit, or open Settings to restart.`,
        silent: true
      });
      notice.on('click', () => {
        if (!win || win.isDestroyed()) return;
        if (!win.isVisible()) showPill('update');
        openPanel('settings');
      });
      notice.show();
    },
    onBeforeInstall: stopRuntime
  });

  const quitWithConfirm = (): void => {
    if (!win || win.isDestroyed() || shelf.count === 0) {
      if (updater.isReady) void updater.install();
      else app.quit();
      return;
    }
    const count = shelf.count;
    const options = {
      type: 'warning' as const,
      title: 'Quit Beam?',
      message: `${count} ${count === 1 ? 'file' : 'files'} will be cleared`,
      detail: 'Beam keeps only file paths while it runs.',
      buttons: ['Keep Beam open', 'Quit and clear'],
      defaultId: 0,
      cancelId: 0,
      noLink: true
    };
    const choice = win.isVisible() ? dialog.showMessageBoxSync(win, options) : dialog.showMessageBoxSync(options);
    if (choice === 1) {
      if (updater.isReady) void updater.install();
      else app.quit();
    }
  };

  const onHelperEvent = (event: HelperEvent): void => {
    if (event.evt === 'fullscreen.changed') {
      const payload = event.payload as { active?: unknown } | null;
      fullscreenActive = payload?.active === true;
      handleFullscreen(fullscreenActive);
      return;
    }
    if (event.evt !== 'music.changed') return;
    const payload = event.payload as MusicPayload | null;
    if (!payload) {
      console.log('[music] none');
    } else {
      console.log(`[music] ${payload.title} - ${payload.artist} (${payload.app})`);
      console.log(`[music] art ${payload.art ? 'yes' : 'none'}`);
    }
    music.apply(payload);
  };

  const bridge = new Bridge(
    helperPath(),
    onHelperEvent,
    () => {
      helperOk = false;
      sendHelperState();
    },
    () => {
      console.log('[bridge] restarted');
      helperOk = true;
      sendHelperState();
      void bridge
        .ping()
        .then((version) => console.log(`[bridge] pong ${version}`))
        .catch((error: unknown) => {
          helperOk = false;
          sendHelperState();
          console.error('[bridge] restart ping failed', error);
        });
    }
  );
  const icons = new IconCache(bridge);

  const createWindow = (restored: boolean): BrowserWindow => {
    const target = new BrowserWindow({
      ...pillPosition,
      frame: false,
      transparent: true,
      backgroundColor: '#00000000',
      resizable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      show: false,
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });

    target.once('ready-to-show', () => {
      if (!hiddenByFullscreen && !hiddenByUser) target.showInactive();
      applyWindowShape(target);
      if (restored) {
        target.setBounds(pillPosition);
        console.log(
          `[window] restored=${pillPosition.x},${pillPosition.y},${pillPosition.width},${pillPosition.height}`
        );
        setTimeout(() => {
          if (!target.isDestroyed()) target.setBounds(pillPosition);
        }, 500);
        return;
      }
      placeWindow(target, true);
      pillPosition = target.getBounds();
      setTimeout(() => {
        if (target.isDestroyed() || panel.open || windowDrag.active) return;
        placeWindow(target, false);
        pillPosition = target.getBounds();
      }, 500);
    });

    target.on('blur', () => panel.dismissOnBlur(pickingFiles));
    target.on('closed', () => {
      win = null;
    });
    target.webContents.on('will-navigate', (event) => event.preventDefault());
    target.webContents.on('did-finish-load', () => {
      music.sendCurrent();
      sendHelperState();
      sendTimer();
    });

    void target.loadFile(join(__dirname, '../renderer/index.html'));
    win = target;
    return target;
  };

  const startNearPoll = (window: BrowserWindow): void => {
    let near = false;
    const pollNear = (): void => {
      if (window.isDestroyed()) return;
      const next = isCursorNear(screen.getCursorScreenPoint(), pillPosition, pillSize);
      if (next && pillQuiet) {
        pillQuiet = false;
        syncIgnoreMouse(window);
      }
      if (next === near) return;
      near = next;
      window.webContents.send(IPC.pillNear, next);
    };
    const nearPoll = setInterval(pollNear, 150);
    window.webContents.once('did-finish-load', () => {
      near = false;
      pollNear();
    });
    window.once('closed', () => clearInterval(nearPoll));
  };

  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    hiddenByFullscreen = false;
    hiddenByUser = false;
    win.showInactive();
  });

  app.whenReady().then(() => {
    settings = loadSettings();
    console.log(`[settings] path=${getSettingsPath()}`);
    console.log(
      `[settings] loaded theme=${settings.theme} volume=${settings.volume} shortcut=${settings.shortcut || 'default'} startup=${isStartupEnabled()}`
    );
    const restoredBounds = savedPillBounds(settings.position);
    pillPosition = restoredBounds ?? anchorBounds();

    bridge.start();
    void bridge
      .ping()
      .then((version) => {
        helperOk = true;
        console.log(`[bridge] pong ${version}`);
        sendHelperState();
      })
      .catch((error: unknown) => {
        helperOk = false;
        sendHelperState();
        console.error('[bridge] ping failed', error);
      });

    const window = createWindow(restoredBounds !== null);
    startNearPoll(window);

    if (app.isPackaged && isFirstRun()) {
      window.webContents.once('did-finish-load', () => {
        setTimeout(() => {
          if (window.isDestroyed() || hiddenByFullscreen || hiddenByUser) return;
          console.log('[panel] first run welcome');
          openPanel();
        }, 400);
      });
    }

    if (fullscreenActive) handleFullscreen(true);

    const trayToggle = (): void => toggleFromTrigger('tray', false);
    const hotkeyToggle = (): void => toggleFromTrigger('hotkey', true);

    tray = createTray(
      () => {
        if (!win || win.isDestroyed()) return;
        if (!win.isVisible()) showPill('tray');
        openPanel('settings');
      },
      resetPosition,
      trayToggle,
      hideFromTray,
      quitWithConfirm
    );
    console.log('[tray] ready');

    const hotkey = registerHotkey(hotkeyToggle, settings.shortcut || DEFAULT_HOTKEY);
    settings.startup = isStartupEnabled();
    if (hotkey && hotkey !== settings.shortcut) {
      settings.shortcut = hotkey;
      saveSettings(settings);
    }
    if (hotkey) {
      const preferred = settings.shortcut || DEFAULT_HOTKEY;
      console.log(`[hotkey] ${hotkey}${hotkey !== preferred ? ` (${preferred} taken)` : ''}`);
    } else {
      console.error('[hotkey] registration failed');
    }

    registerAppIpc({
      window,
      shelf,
      bridge,
      icons,
      settings,
      saveSettings: () => saveSettings(settings),
      timer,
      music,
      windowDrag: {
        start: (x, y) => windowDrag.start(x, y),
        move: (x, y, bypassSnap) => windowDrag.move(x, y, bypassSnap),
        end: (x, y, bypassSnap) => windowDrag.end(x, y, bypassSnap)
      },
      setPillSize: (width, height) => {
        pillSize = { width, height };
        if (!panel.open) applyWindowShape(window);
      },
      setPillQuiet: (quiet) => {
        pillQuiet = quiet;
        syncIgnoreMouse(window);
      },
      setPicking: (picking) => {
        pickingFiles = picking;
      },
      openPanel: () => openPanel(),
      showPillMenu,
      panelCollapsed: () => panel.collapsed()
    });

    registerSettingsIpc({
      window,
      settings,
      updater,
      save: () => saveSettings(settings),
      resetPosition,
      trayToggle
    });
    updater.start();
  });

  app.on('will-quit', (event) => {
    if (quitting) return;
    event.preventDefault();
    void stopRuntime().finally(() => app.exit(0));
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
