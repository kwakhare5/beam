import type { BrowserWindow } from 'electron';
import { ipcMain } from 'electron';
import { IPC, type SettingsPatch, type SettingsResult, type SettingsSnapshot, type UpdateSnapshot } from '../shared/ipc';
import { currentHotkey, DEFAULT_HOTKEY, rebindHotkey } from './hotkey';
import type { BeamSettings } from './settings';
import { isStartupEnabled, setStartupEnabled } from './startup';
import type { BeamUpdater } from './updater';

export interface SettingsGate {
  window: BrowserWindow;
  settings: BeamSettings;
  updater: BeamUpdater;
  save: () => void;
  resetPosition: () => void;
  trayToggle: () => void;
}

export function registerSettingsIpc(gate: SettingsGate): void {
  const { window, settings } = gate;
  let error = '';

  const snapshot = (): SettingsSnapshot => ({
    startup: isStartupEnabled(),
    shortcut: currentHotkey() || settings.shortcut || DEFAULT_HOTKEY,
    volume: settings.volume,
    theme: settings.theme,
    customMinutes: settings.customMinutes,
    ...(error ? { error } : {})
  });
  const send = (): void => {
    if (!window.isDestroyed()) window.webContents.send(IPC.settingsState, snapshot());
  };
  const sendUpdate = (): void => {
    if (!window.isDestroyed()) window.webContents.send(IPC.updateState, gate.updater.snapshot());
  };

  window.webContents.on('did-finish-load', () => {
    send();
    sendUpdate();
  });

  ipcMain.handle(IPC.settingsGet, (event): SettingsSnapshot => {
    if (event.sender !== window.webContents) {
      throw new Error('untrusted sender');
    }
    return snapshot();
  });

  ipcMain.handle(IPC.settingsSet, (event, patch: unknown): SettingsResult => {
    if (event.sender !== window.webContents) {
      return { ok: false, settings: snapshot() };
    }
    if (!patch || typeof patch !== 'object') {
      return { ok: false, settings: snapshot() };
    }
    const change = patch as SettingsPatch;
    error = '';
    let ok = true;
    if (change.theme !== undefined) {
      if (change.theme === 'dark' || change.theme === 'light') settings.theme = change.theme;
      else {
        ok = false;
        error = 'Unknown theme';
      }
    }
    if (change.customMinutes !== undefined) {
      if (typeof change.customMinutes === 'number' && Number.isFinite(change.customMinutes)) {
        settings.customMinutes = Math.max(1, Math.min(999, Math.round(change.customMinutes)));
      } else {
        ok = false;
        error = 'Custom minutes must be 1 to 999';
      }
    }
    if (change.volume !== undefined) {
      const volume = change.volume;
      if (typeof volume === 'number' && Number.isFinite(volume)) {
        settings.volume = Math.max(0, Math.min(100, Math.round(volume)));
      } else {
        ok = false;
        error = 'Volume must be 0 to 100';
      }
    }
    if (change.startup !== undefined) {
      if (typeof change.startup === 'boolean') {
        const result = setStartupEnabled(change.startup);
        if (result.ok) settings.startup = change.startup;
        else {
          ok = false;
          error = result.error ?? 'Startup change failed';
        }
      } else {
        ok = false;
        error = 'Startup must be true or false';
      }
    }
    if (change.shortcut !== undefined) {
      if (typeof change.shortcut === 'string' && change.shortcut !== currentHotkey()) {
        const result = rebindHotkey(change.shortcut, gate.trayToggle);
        if (result.ok) settings.shortcut = result.shortcut;
        else {
          ok = false;
          error = result.error ?? 'Shortcut unavailable';
        }
      } else if (typeof change.shortcut !== 'string') {
        ok = false;
        error = 'Shortcut must be a chord';
      }
    }
    if (ok) gate.save();
    const current = snapshot();
    window.webContents.send(IPC.settingsState, current);
    console.log(
      `[settings] set ok=${ok} theme=${settings.theme} volume=${settings.volume} shortcut=${currentHotkey() || 'none'} startup=${current.startup}${error ? ` error=${error}` : ''}`
    );
    return { ok, settings: current };
  });

  ipcMain.handle(IPC.settingsResetPosition, (event): SettingsResult => {
    if (event.sender !== window.webContents) {
      return { ok: false, settings: snapshot() };
    }
    gate.resetPosition();
    return { ok: true, settings: snapshot() };
  });

  ipcMain.handle(IPC.updateGet, (event): UpdateSnapshot => {
    if (event.sender !== window.webContents) {
      throw new Error('untrusted sender');
    }
    return gate.updater.snapshot();
  });

  ipcMain.handle(IPC.updateCheck, (event): Promise<UpdateSnapshot> => {
    if (event.sender !== window.webContents) {
      return Promise.resolve(gate.updater.snapshot());
    }
    return gate.updater.check(true);
  });

  ipcMain.handle(IPC.updateInstall, (event): Promise<boolean> => {
    if (event.sender !== window.webContents) {
      return Promise.resolve(false);
    }
    return gate.updater.install();
  });
}
