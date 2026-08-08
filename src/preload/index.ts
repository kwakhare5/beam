import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  IPC,
  type ActiveTimerState,
  type BeamPreloadApi,
  type BeamSettings,
  type CalendarStateSnapshot,
  type ClipboardItem,
  type DownloadItem,
  type MediaStateSnapshot,
  type QueuedAlert,
  type ShelfItem,
  type ShellStatePayload,
  type ShellView,
  type UpdateSnapshot,
} from '../shared/ipc.ts';
import type { AlertKind } from '../core/types.ts';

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
  getStartup: () => ipcRenderer.invoke(IPC.startupGet),
  setStartup: (enabled: boolean) => ipcRenderer.invoke(IPC.startupSet, enabled),
  getUpdateState: () => ipcRenderer.invoke(IPC.updateGetState),
  checkForUpdates: () => ipcRenderer.invoke(IPC.updateCheck),
  installUpdate: () => ipcRenderer.invoke(IPC.updateInstall),
  openExternal: (url: string) => ipcRenderer.invoke(IPC.appOpenExternal, url),
  pingBridge: () => ipcRenderer.invoke(IPC.bridgePing),
  getPathForFiles: (files: ArrayLike<object> | Iterable<object>) =>
    Array.from(files)
      .map((file) => {
        try {
          return webUtils.getPathForFile(file as Parameters<typeof webUtils.getPathForFile>[0]);
        } catch {
          return '';
        }
      })
      .filter((p) => p.length > 0),
  listShelf: () => ipcRenderer.invoke(IPC.shelfList),
  addShelfPaths: (paths: string[]) => ipcRenderer.invoke(IPC.shelfAddPaths, paths),
  pickShelfFiles: () => ipcRenderer.invoke(IPC.shelfPickFiles),
  removeShelfItem: (id: string) => ipcRenderer.invoke(IPC.shelfRemove, id),
  restoreShelfItem: (item: ShelfItem, index?: number) =>
    ipcRenderer.invoke(IPC.shelfRestore, { item, index }),
  clearShelf: () => ipcRenderer.invoke(IPC.shelfClear),
  validateShelf: () => ipcRenderer.invoke(IPC.shelfValidate),
  copyAllShelf: () => ipcRenderer.invoke(IPC.shelfCopyAll),
  startShelfDrag: (paths: string[]) => ipcRenderer.send(IPC.shelfStartDrag, paths),
  openFilePath: (filePath: string) => ipcRenderer.invoke(IPC.filesOpenPath, filePath),
  revealFilePath: (filePath: string) => ipcRenderer.invoke(IPC.filesRevealPath, filePath),
  copyFilePath: (text: string) => ipcRenderer.invoke(IPC.filesCopyPath, text),
  listClipboard: () => ipcRenderer.invoke(IPC.clipboardList),
  toggleClipboardPin: (id: string) => ipcRenderer.invoke(IPC.clipboardTogglePin, id),
  clearClipboard: () => ipcRenderer.invoke(IPC.clipboardClear),
  copyClipboardItem: (id: string) => ipcRenderer.invoke(IPC.clipboardCopy, id),
  pasteClipboardItem: (id: string) => ipcRenderer.invoke(IPC.clipboardPaste, id),
  listDownloads: () => ipcRenderer.invoke(IPC.downloadsList),
  getTimer: () => ipcRenderer.invoke(IPC.timerGet),
  startTimer: (minutes: number, label?: string) =>
    ipcRenderer.invoke(IPC.timerStart, { minutes, label }),
  toggleTimer: () => ipcRenderer.invoke(IPC.timerToggle),
  resetTimer: () => ipcRenderer.invoke(IPC.timerReset),
  listAlerts: () => ipcRenderer.invoke(IPC.alertsList),
  joinAlert: (alert: QueuedAlert) => ipcRenderer.invoke(IPC.alertsJoin, alert),
  snoozeAlert: (minutes?: number) => ipcRenderer.invoke(IPC.alertsSnooze, minutes),
  dismissAlert: () => ipcRenderer.invoke(IPC.alertsDismiss),
  triggerTestAlert: (kind?: AlertKind) => ipcRenderer.invoke(IPC.alertsTriggerTest, kind),
  getMediaState: () => ipcRenderer.invoke(IPC.mediaGetState),
  mediaTogglePlay: () => ipcRenderer.invoke(IPC.mediaTogglePlay),
  mediaNext: () => ipcRenderer.invoke(IPC.mediaNext),
  mediaPrev: () => ipcRenderer.invoke(IPC.mediaPrev),
  mediaStop: () => ipcRenderer.invoke(IPC.mediaStop),
  mediaSeek: (sec: number) => ipcRenderer.invoke(IPC.mediaSeek, sec),
  mediaSelectTrack: (trackId: string) => ipcRenderer.invoke(IPC.mediaSelectTrack, trackId),
  mediaSwitchSession: (sessionId: string) => ipcRenderer.invoke(IPC.mediaSwitchSession, sessionId),
  connectSpotify: () => ipcRenderer.invoke(IPC.mediaSpotifyConnect),
  disconnectSpotify: () => ipcRenderer.invoke(IPC.mediaSpotifyDisconnect),
  searchSpotify: (query: string) => ipcRenderer.invoke(IPC.mediaSpotifySearch, query),
  getCalendarState: () => ipcRenderer.invoke(IPC.calendarGetState),
  connectCalendarAccount: (tag: 'work' | 'personal') =>
    ipcRenderer.invoke(IPC.calendarConnect, tag),
  disconnectCalendarAccount: (accountId: string) =>
    ipcRenderer.invoke(IPC.calendarDisconnect, accountId),
  setCalendarAccountTag: (accountId: string, tag: 'work' | 'personal') =>
    ipcRenderer.invoke(IPC.calendarSetTag, { accountId, tag }),
  syncCalendarNow: () => ipcRenderer.invoke(IPC.calendarSync),
  onShellState: (listener: (state: ShellStatePayload) => void) =>
    subscribe<ShellStatePayload>(IPC.shellStateChanged, listener),
  onSettingsChanged: (listener: (settings: BeamSettings) => void) =>
    subscribe<BeamSettings>(IPC.settingsChanged, listener),
  onUpdateChanged: (listener: (snapshot: UpdateSnapshot) => void) =>
    subscribe<UpdateSnapshot>(IPC.updateChanged, listener),
  onBridgeStatus: (listener: (status: { ok: boolean }) => void) =>
    subscribe<{ ok: boolean }>(IPC.bridgeStatusChanged, listener),
  onShelfChanged: (listener: (items: ShelfItem[]) => void) =>
    subscribe<ShelfItem[]>(IPC.shelfChanged, listener),
  onClipboardChanged: (listener: (items: ClipboardItem[]) => void) =>
    subscribe<ClipboardItem[]>(IPC.clipboardChanged, listener),
  onDownloadsChanged: (listener: (items: DownloadItem[]) => void) =>
    subscribe<DownloadItem[]>(IPC.downloadsChanged, listener),
  onTimerChanged: (listener: (state: ActiveTimerState) => void) =>
    subscribe<ActiveTimerState>(IPC.timerChanged, listener),
  onAlertsChanged: (listener: (alerts: QueuedAlert[]) => void) =>
    subscribe<QueuedAlert[]>(IPC.alertsChanged, listener),
  onMediaChanged: (listener: (state: MediaStateSnapshot) => void) =>
    subscribe<MediaStateSnapshot>(IPC.mediaChanged, listener),
  onCalendarChanged: (listener: (state: CalendarStateSnapshot) => void) =>
    subscribe<CalendarStateSnapshot>(IPC.calendarChanged, listener),
};

contextBridge.exposeInMainWorld('beam', api);
