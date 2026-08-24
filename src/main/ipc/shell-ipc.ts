import { app, ipcMain, Menu } from 'electron';
import type { BeamSettings } from '../../core/types.ts';
import { IPC, type ShellBoundsPayload, type ShellView } from '../../shared/ipc.ts';
import type { SettingsStore } from '../settings.ts';
import type { TimerService } from '../services/timer-service.ts';
import type { WindowDragController } from '../window-drag.ts';
import type { WindowManager } from '../window-manager.ts';
import { emitSettings } from './settings-ipc.ts';

export function registerShellIpc(deps: {
  windowManager: WindowManager;
  dragController: WindowDragController;
  settingsStore: SettingsStore;
  timerService: TimerService;
  getSettings: () => BeamSettings;
  setSettings: (next: BeamSettings) => void;
  updateTrayMenu: (hidden: boolean) => void;
}): void {
  const {
    windowManager,
    dragController,
    settingsStore,
    timerService,
    getSettings,
    setSettings,
    updateTrayMenu,
  } = deps;

  ipcMain.handle(IPC.shellGetState, () => windowManager.getState());

  ipcMain.on(IPC.shellSyncBounds, (_event, payload: ShellBoundsPayload) => {
    windowManager.syncBounds(payload);
  });

  ipcMain.handle(IPC.shellRememberView, (_event, view: ShellView) => {
    if (view !== getSettings().lastView) {
      settingsStore.saveLastView(view);
      const next = { ...getSettings(), lastView: view };
      setSettings(next);
      windowManager.rememberView(view);
      emitSettings(windowManager, next);
    }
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
    const next = settingsStore.update({ restAnchor: anchor });
    setSettings(next);
    emitSettings(windowManager, next);
    return anchor;
  });

  ipcMain.on(IPC.shellContextMenu, () => {
    const win = windowManager.browserWindow;
    if (!win || win.isDestroyed()) return;
    const current = getSettings();
    const hotkeyLabel = current.hotkey?.trim();
    const menu = Menu.buildFromTemplate([
      { label: 'Open Beam', click: () => windowManager.openPanel(undefined, false) },
      {
        label: hotkeyLabel ? `Open Search (${hotkeyLabel})` : 'Open Search',
        click: () => windowManager.openPanel(undefined, true),
      },
      {
        label: 'Start 25m Timer',
        click: () => {
          timerService.start(25, '25m timer');
        },
      },
      {
        label: 'Dim pill',
        type: 'checkbox',
        checked: current.quietMode,
        click: () => {
          const next = settingsStore.update({ quietMode: !getSettings().quietMode });
          setSettings(next);
          emitSettings(windowManager, next);
        },
      },
      { type: 'separator' },
      { label: 'Settings', click: () => windowManager.openPanel('settings', false) },
      {
        label: 'Reset Position',
        click: () => {
          const anchor = windowManager.resetPosition();
          const next = settingsStore.update({ restAnchor: anchor });
          setSettings(next);
          emitSettings(windowManager, next);
        },
      },
      {
        label: 'Hide Pill',
        click: () => {
          const hidden = windowManager.toggleUserHidden();
          updateTrayMenu(hidden);
        },
      },
      { type: 'separator' },
      { label: 'Quit Beam', click: () => app.quit() },
    ]);
    menu.popup({ window: win });
  });
}
