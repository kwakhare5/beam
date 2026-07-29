import { app, ipcMain, Menu, screen, shell } from 'electron';
import type { BeamSettings } from '../core/types.ts';
import { IPC, type ShellBoundsPayload, type ShellView } from '../shared/ipc.ts';
import { Bridge } from './bridge.ts';
import { openBeamDatabase, type BeamDatabase } from './db/client.ts';
import { rebindHotkey, registerHotkey } from './hotkey.ts';
import { dbPath } from './paths.ts';
import { SettingsStore } from './settings.ts';
import { createTray } from './tray.ts';
import { WindowDragController } from './window-drag.ts';
import { WindowManager } from './window-manager.ts';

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
  let settings = settingsStore.getAll();

  const emitShellState = (state: ReturnType<WindowManager['getState']>) => {
    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.shellStateChanged, state);
    }
  };

  const windowManager = new WindowManager(
    settings.restAnchor,
    emitShellState,
    () => windowManager.collapse(),
  );

  const dragController = new WindowDragController(
    () => windowManager.browserWindow,
    () => !windowManager.isOpen,
    (settled, anchor) => {
      windowManager.updatePillBoundsAfterDrag(settled, anchor);
      if (settings.restAnchor !== anchor) {
        settings = settingsStore.update({ restAnchor: anchor });
        const win = windowManager.browserWindow;
        if (win && !win.isDestroyed()) {
          win.webContents.send(IPC.settingsChanged, settings);
        }
      }
    },
  );

  const bridge = new Bridge(
    (event) => {
      if (event.evt === 'fullscreen.changed') {
        const active = Boolean(event.payload?.active);
        if (settings.autoHideFullscreen) {
          windowManager.setFullscreen(active);
        }
      }
    },
    (ok) => {
      windowManager.setHelperOk(ok);
      const win = windowManager.browserWindow;
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC.bridgeStatusChanged, { ok });
      }
    },
    () => {
      void bridge.ping();
    },
  );

  const toggleFromHotkey = () => {
    windowManager.toggleOpen(true);
  };

  const { tray, updateMenu } = createTray({
    onOpenSearch: () => windowManager.openPanel(undefined, true),
    onOpenToday: () => windowManager.openPanel('today', false),
    onOpenSettings: () => windowManager.openPanel('settings', false),
    onResetPosition: () => {
      const anchor = windowManager.resetPosition();
      settings = settingsStore.update({ restAnchor: anchor });
      const win = windowManager.browserWindow;
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC.settingsChanged, settings);
      }
    },
    onToggleHidden: () => {
      const hidden = windowManager.toggleUserHidden();
      updateMenu(hidden);
    },
    onQuit: () => {
      app.quit();
    },
  });

  windowManager.create();
  bridge.start();
  void bridge.ping();

  const boundShortcut = registerHotkey(toggleFromHotkey, settings.hotkey);
  if (boundShortcut && boundShortcut !== settings.hotkey) {
    settings = settingsStore.update({ hotkey: boundShortcut });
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
    bridge.stop();
    tray.destroy();
    db.close();
  });

  ipcMain.handle(IPC.shellGetState, () => windowManager.getState());

  ipcMain.on(IPC.shellSyncBounds, (_event, payload: ShellBoundsPayload) => {
    windowManager.syncBounds(payload);
  });

  ipcMain.on(
    IPC.shellOpen,
    (_event, payload: { tab?: ShellView; focusSearch?: boolean } | undefined) => {
      windowManager.openPanel(payload?.tab, Boolean(payload?.focusSearch));
    },
  );

  ipcMain.on(IPC.shellCollapse, () => {
    windowManager.collapse();
  });

  ipcMain.on(IPC.shellDragStart, (_event, payload: { screenX: number; screenY: number }) => {
    dragController.start(payload.screenX, payload.screenY);
  });

  ipcMain.on(
    IPC.shellDragMove,
    (_event, payload: { screenX: number; screenY: number; bypassSnap?: boolean }) => {
      dragController.move(payload.screenX, payload.screenY, Boolean(payload.bypassSnap));
    },
  );

  ipcMain.on(
    IPC.shellDragEnd,
    (_event, payload: { screenX: number; screenY: number; bypassSnap?: boolean }) => {
      dragController.end(payload.screenX, payload.screenY, Boolean(payload.bypassSnap));
    },
  );

  ipcMain.handle(IPC.shellResetPosition, () => {
    const anchor = windowManager.resetPosition();
    settings = settingsStore.update({ restAnchor: anchor });
    return anchor;
  });

  ipcMain.on(IPC.shellContextMenu, () => {
    const win = windowManager.browserWindow;
    if (!win || win.isDestroyed()) return;
    const menu = Menu.buildFromTemplate([
      { label: 'Open Search', click: () => windowManager.openPanel(undefined, true) },
      { label: 'Settings', click: () => windowManager.openPanel('settings', false) },
      { type: 'separator' },
      {
        label: 'Reset Position',
        click: () => {
          const anchor = windowManager.resetPosition();
          settings = settingsStore.update({ restAnchor: anchor });
          win.webContents.send(IPC.settingsChanged, settings);
        },
      },
      {
        label: 'Hide Pill',
        click: () => {
          const hidden = windowManager.toggleUserHidden();
          updateMenu(hidden);
        },
      },
      { type: 'separator' },
      { label: 'Quit Beam', click: () => app.quit() },
    ]);
    menu.popup({ window: win });
  });

  ipcMain.handle(IPC.settingsGet, () => settings);

  ipcMain.handle(IPC.settingsUpdate, (_event, patch: Partial<BeamSettings>) => {
    const prevAnchor = settings.restAnchor;
    const prevAutoHide = settings.autoHideFullscreen;
    settings = settingsStore.update(patch);

    if (patch.restAnchor && patch.restAnchor !== prevAnchor) {
      windowManager.setRestAnchor(settings.restAnchor);
    }
    if (typeof patch.autoHideFullscreen === 'boolean' && patch.autoHideFullscreen !== prevAutoHide) {
      if (!settings.autoHideFullscreen) {
        windowManager.setFullscreen(false);
      } else {
        void bridge.checkFullscreen().then((active) => windowManager.setFullscreen(active));
      }
    }

    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.settingsChanged, settings);
    }
    return settings;
  });

  ipcMain.handle(IPC.hotkeyRebind, (_event, chord: string) => {
    const result = rebindHotkey(chord, toggleFromHotkey);
    if (result.ok) {
      settings = settingsStore.update({ hotkey: result.shortcut });
      const win = windowManager.browserWindow;
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC.settingsChanged, settings);
      }
    }
    return result;
  });

  ipcMain.handle(IPC.appOpenExternal, async (_event, rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
      await shell.openExternal(parsed.toString());
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle(IPC.bridgePing, () => bridge.ping());
}
