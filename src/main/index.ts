import { app, clipboard, dialog, ipcMain, Menu, nativeImage, screen, shell } from 'electron';
import { existsSync, readFileSync } from 'node:fs';
import type { BeamSettings, ClipboardItem, DownloadItem, ShelfItem } from '../core/types.ts';
import { IPC, type ShellBoundsPayload, type ShellView } from '../shared/ipc.ts';
import { Bridge } from './bridge.ts';
import { ClipboardService, type ClipboardCaptureInput } from './clipboard-service.ts';
import { openBeamDatabase, type BeamDatabase } from './db/client.ts';
import { DownloadsService } from './downloads-service.ts';
import { rebindHotkey, registerHotkey } from './hotkey.ts';
import { clipboardImagesDir, dbPath, logoSvgPath } from './paths.ts';
import { SettingsStore } from './settings.ts';
import { ShelfService } from './shelf-service.ts';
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
      if (state.open) {
        win.webContents.send(IPC.shelfChanged, shelfService.refreshMissing());
      }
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
      } else if (event.evt === 'clipboard.changed' && event.payload) {
        const capture = event.payload as unknown as ClipboardCaptureInput;
        const res = clipboardService.recordCapture(capture, settings.blockedClipboardApps);
        if (res.recorded) {
          emitClipboard(res.items);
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

  const shelfService = new ShelfService(db, bridge, {
    openPath: (filePath) => shell.openPath(filePath),
    showItemInFolder: (filePath) => shell.showItemInFolder(filePath),
    writeClipboardText: (text) => clipboard.writeText(text),
  });

  const emitShelf = (items: ShelfItem[]) => {
    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.shelfChanged, items);
    }
  };

  const clipboardService = new ClipboardService(
    db,
    bridge,
    { collapseWindow: () => windowManager.collapse() },
    clipboardImagesDir(),
  );

  const emitClipboard = (items: ClipboardItem[]) => {
    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.clipboardChanged, items);
    }
  };

  const emitDownloads = (items: DownloadItem[]) => {
    const win = windowManager.browserWindow;
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.downloadsChanged, items);
    }
  };

  const downloadsService = new DownloadsService(bridge, emitDownloads);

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
  void bridge.ping().then(() => {
    void downloadsService.start();
  });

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
    downloadsService.stop();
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

  ipcMain.handle(IPC.shelfList, () => shelfService.refreshMissing());

  ipcMain.handle(IPC.shelfAddPaths, (_event, paths: string[]) => {
    const res = shelfService.addPaths(Array.isArray(paths) ? paths : []);
    if (res.addedCount > 0) emitShelf(res.items);
    return res;
  });

  ipcMain.handle(IPC.shelfPickFiles, async () => {
    const win = windowManager.browserWindow;
    windowManager.setModalDialogOpen(true);
    try {
      const dialogResult = win && !win.isDestroyed()
        ? await dialog.showOpenDialog(win, {
            title: 'Add files to Beam Shelf',
            properties: ['openFile', 'multiSelections'],
          })
        : await dialog.showOpenDialog({
            title: 'Add files to Beam Shelf',
            properties: ['openFile', 'multiSelections'],
          });
      if (dialogResult.canceled || dialogResult.filePaths.length === 0) {
        return { items: shelfService.list(), addedCount: 0 };
      }
      const res = shelfService.addPaths(dialogResult.filePaths);
      if (res.addedCount > 0) emitShelf(res.items);
      return res;
    } finally {
      windowManager.setModalDialogOpen(false);
    }
  });

  ipcMain.handle(IPC.shelfRemove, (_event, id: string) => {
    const res = shelfService.remove(id);
    if (res.removed) emitShelf(res.items);
    return res;
  });

  ipcMain.handle(
    IPC.shelfRestore,
    (_event, payload: { item: ShelfItem; index?: number }) => {
      const items = shelfService.restore(payload.item, payload.index);
      emitShelf(items);
      return items;
    },
  );

  ipcMain.handle(IPC.shelfClear, () => {
    const items = shelfService.clear();
    emitShelf(items);
    return items;
  });

  ipcMain.handle(IPC.shelfValidate, () => {
    const items = shelfService.refreshMissing();
    emitShelf(items);
    return items;
  });

  ipcMain.handle(IPC.shelfCopyAll, async () => {
    const res = await shelfService.copyAll();
    emitShelf(res.items);
    return { ok: res.ok, count: res.count, error: res.error };
  });

  ipcMain.on(IPC.shelfStartDrag, async (event, paths: string[]) => {
    const valid = shelfService.getValidDragPaths(Array.isArray(paths) ? paths : []);
    if (valid.length === 0) return;
    let icon = nativeImage.createEmpty();
    try {
      icon = await app.getFileIcon(valid[0], { size: 'normal' });
    } catch {
      // Fallback to Beam logo below
    }
    if (icon.isEmpty()) {
      const svg = logoSvgPath();
      if (existsSync(svg)) {
        const dataUrl = `data:image/svg+xml;base64,${Buffer.from(readFileSync(svg, 'utf8'), 'utf8').toString('base64')}`;
        icon = nativeImage.createFromDataURL(dataUrl).resize({ width: 24, height: 24 });
      }
    }
    if (icon.isEmpty()) {
      icon = nativeImage.createFromDataURL(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAQAAAC1+jfqAAAAEUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      );
    }
    event.sender.startDrag({
      file: valid[0],
      files: valid,
      icon,
    });
  });

  ipcMain.handle(IPC.filesOpenPath, (_event, filePath: string) =>
    shelfService.openPath(filePath),
  );

  ipcMain.handle(IPC.filesRevealPath, (_event, filePath: string) =>
    shelfService.revealPath(filePath),
  );

  ipcMain.handle(IPC.filesCopyPath, (_event, text: string) =>
    shelfService.copyPathText(text),
  );

  ipcMain.handle(IPC.clipboardList, () => clipboardService.list());

  ipcMain.handle(IPC.clipboardTogglePin, (_event, id: string) => {
    const items = clipboardService.togglePin(id);
    emitClipboard(items);
    return items;
  });

  ipcMain.handle(IPC.clipboardClear, () => {
    const items = clipboardService.clear();
    emitClipboard(items);
    return items;
  });

  ipcMain.handle(IPC.clipboardCopy, (_event, id: string) =>
    clipboardService.copyItem(id),
  );

  ipcMain.handle(IPC.clipboardPaste, (_event, id: string) =>
    clipboardService.pasteItem(id),
  );

  ipcMain.handle(IPC.downloadsList, () => downloadsService.scan());
}
