import { ipcMain, shell } from 'electron';
import type { BeamSettings } from '../../core/types.ts';
import { IPC } from '../../shared/ipc.ts';
import type { Bridge } from '../bridge.ts';
import { rebindHotkey } from '../hotkey.ts';
import type { SettingsStore } from '../settings.ts';
import { isStartupEnabled, setStartupEnabled } from '../services/startup.ts';
import type { BeamUpdater } from '../services/updater.ts';
import type { WindowManager } from '../window-manager.ts';

export function emitSettings(windowManager: WindowManager, next: BeamSettings): void {
  const win = windowManager.browserWindow;
  if (win && !win.isDestroyed()) {
    win.webContents.send(IPC.settingsChanged, next);
  }
}

export function registerSettingsIpc(deps: {
  windowManager: WindowManager;
  settingsStore: SettingsStore;
  bridge: Bridge;
  updater: BeamUpdater;
  getSettings: () => BeamSettings;
  setSettings: (next: BeamSettings) => void;
  toggleFromHotkey: () => void;
  onHotkeyChanged?: () => void;
  onOriginOrBufferChanged?: () => void;
}): void {
  const {
    windowManager,
    settingsStore,
    bridge,
    updater,
    getSettings,
    setSettings,
    toggleFromHotkey,
    onHotkeyChanged,
    onOriginOrBufferChanged,
  } = deps;

  ipcMain.handle(IPC.settingsGet, () => getSettings());

  ipcMain.handle(IPC.settingsUpdate, (_event, patch: Partial<BeamSettings>) => {
    const prev = getSettings();
    const { lastView: _ignoredLastView, ...safePatch } = patch;
    const next = settingsStore.update(safePatch);
    setSettings(next);

    if (patch.restAnchor && patch.restAnchor !== prev.restAnchor) {
      windowManager.setRestAnchor(next.restAnchor);
    }
    if (
      typeof patch.autoHideFullscreen === 'boolean' &&
      patch.autoHideFullscreen !== prev.autoHideFullscreen
    ) {
      if (!next.autoHideFullscreen) {
        windowManager.setFullscreen(false);
      } else {
        void bridge.checkFullscreen().then((active) => windowManager.setFullscreen(active));
      }
    }
    if (
      (patch.originAddress !== undefined && patch.originAddress !== prev.originAddress) ||
      (patch.defaultLeadBufferMin !== undefined &&
        patch.defaultLeadBufferMin !== prev.defaultLeadBufferMin)
    ) {
      onOriginOrBufferChanged?.();
    }

    emitSettings(windowManager, next);
    return next;
  });

  ipcMain.handle(IPC.hotkeyRebind, (_event, chord: string) => {
    const result = rebindHotkey(chord, toggleFromHotkey);
    if (result.ok) {
      const next = settingsStore.update({ hotkey: result.shortcut });
      setSettings(next);
      emitSettings(windowManager, next);
      onHotkeyChanged?.();
    }
    return result;
  });

  ipcMain.handle(IPC.startupGet, () => isStartupEnabled());
  ipcMain.handle(IPC.startupSet, (_event, enabled: boolean) => setStartupEnabled(Boolean(enabled)));

  ipcMain.handle(IPC.updateGetState, () => updater.snapshot());
  ipcMain.handle(IPC.updateCheck, () => updater.check(true));
  ipcMain.handle(IPC.updateInstall, () => updater.install());

  ipcMain.handle(IPC.appOpenExternal, async (_event, rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      const allowed = new Set(['https:', 'http:', 'spotify:']);
      if (!allowed.has(parsed.protocol)) return false;
      await shell.openExternal(parsed.toString());
      return true;
    } catch {
      return false;
    }
  });
}
