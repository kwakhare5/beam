import { contextBridge, ipcRenderer } from 'electron';
import { IPC, type BeamPreloadApi, type ShellStatePayload, type ShellView } from '../shared/ipc.ts';
import type { BeamSettings } from '../core/types.ts';

function subscribe<T>(channel: string, listener: (payload: T) => void): () => void {
  const handler = (_event: Electron.IpcRendererEvent, payload: T) => listener(payload);
  ipcRenderer.on(channel, handler);
  return () => {
    ipcRenderer.removeListener(channel, handler);
  };
}

const api: BeamPreloadApi = {
  getShellState: () => ipcRenderer.invoke(IPC.shellGetState),
  syncShellBounds: (payload) => ipcRenderer.send(IPC.shellSyncBounds, payload),
  openShell: (tab?: ShellView, focusSearch = false) =>
    ipcRenderer.send(IPC.shellOpen, { tab, focusSearch }),
  collapseShell: () => ipcRenderer.send(IPC.shellCollapse),
  startDrag: (screenX: number, screenY: number) =>
    ipcRenderer.send(IPC.shellDragStart, { screenX, screenY }),
  moveDrag: (screenX: number, screenY: number, bypassSnap = false) =>
    ipcRenderer.send(IPC.shellDragMove, { screenX, screenY, bypassSnap }),
  endDrag: (screenX: number, screenY: number, bypassSnap = false) =>
    ipcRenderer.send(IPC.shellDragEnd, { screenX, screenY, bypassSnap }),
  resetPosition: () => ipcRenderer.invoke(IPC.shellResetPosition),
  showContextMenu: () => ipcRenderer.send(IPC.shellContextMenu),
  getSettings: () => ipcRenderer.invoke(IPC.settingsGet),
  updateSettings: (patch: Partial<BeamSettings>) => ipcRenderer.invoke(IPC.settingsUpdate, patch),
  rebindHotkey: (chord: string) => ipcRenderer.invoke(IPC.hotkeyRebind, chord),
  openExternal: (url: string) => ipcRenderer.invoke(IPC.appOpenExternal, url),
  pingBridge: () => ipcRenderer.invoke(IPC.bridgePing),
  onShellState: (listener: (state: ShellStatePayload) => void) =>
    subscribe<ShellStatePayload>(IPC.shellStateChanged, listener),
  onSettingsChanged: (listener: (settings: BeamSettings) => void) =>
    subscribe<BeamSettings>(IPC.settingsChanged, listener),
  onBridgeStatus: (listener: (status: { ok: boolean }) => void) =>
    subscribe<{ ok: boolean }>(IPC.bridgeStatusChanged, listener),
};

contextBridge.exposeInMainWorld('beam', api);
