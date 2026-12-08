import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  IPC,
  type AddResult,
  type CopyResult,
  type FileChange,
  type HelperState,
  type MusicState,
  type PanelTab,
  type SearchOpenAction,
  type SearchOpenResult,
  type SearchReply,
  type SettingsPatch,
  type SettingsResult,
  type SettingsSnapshot,
  type ShelfFile,
  type TimerSnapshot,
  type UpdateSnapshot
} from '../shared/ipc';

contextBridge.exposeInMainWorld('beam', {
  getPathForFile: (file: File): string => webUtils.getPathForFile(file),
  addFiles: (paths: string[]): Promise<AddResult> => ipcRenderer.invoke(IPC.filesAdd, paths),
  pickFiles: (): Promise<AddResult | null> => ipcRenderer.invoke(IPC.filesPick),
  pasteFiles: (): Promise<AddResult> => ipcRenderer.invoke(IPC.filesPaste),
  openFile: (path: string): Promise<{ ok: boolean; error?: string }> => ipcRenderer.invoke(IPC.filesOpen, path),
  onFilesState: (callback: (files: ShelfFile[]) => void): void => {
    ipcRenderer.on(IPC.filesState, (_event, files: ShelfFile[]) => callback(files));
  },
  copyFiles: (paths: string[], source: 'row' | 'all'): Promise<CopyResult> =>
    ipcRenderer.invoke(IPC.filesCopy, { paths, source }),
  startFileDrag: (paths: string[]): void => ipcRenderer.send(IPC.filesDrag, paths),
  removeFile: (path: string): Promise<FileChange> => ipcRenderer.invoke(IPC.filesRemove, path),
  clearFiles: (): Promise<FileChange> => ipcRenderer.invoke(IPC.filesClear),
  openPanel: (): void => ipcRenderer.send(IPC.panelRequestOpen),
  showPillMenu: (): void => ipcRenderer.send(IPC.pillMenu),
  panelCollapsed: (): void => ipcRenderer.send(IPC.panelCollapsed),
  setPillSize: (width: number, height: number): void => ipcRenderer.send(IPC.pillSize, width, height),
  setPillQuiet: (quiet: boolean): void => ipcRenderer.send(IPC.pillQuiet, quiet),
  beginWindowDrag: (x: number, y: number): void => ipcRenderer.send(IPC.windowDragStart, x, y),
  moveWindowDrag: (x: number, y: number, bypassSnap = false): void => ipcRenderer.send(IPC.windowDragMove, x, y, bypassSnap),
  endWindowDrag: (x: number, y: number, bypassSnap = false): void => ipcRenderer.send(IPC.windowDragEnd, x, y, bypassSnap),
  onPanelOpen: (callback: (files: ShelfFile[], tab?: PanelTab, search?: boolean) => void): void => {
    ipcRenderer.on(IPC.panelOpen, (_event, files: ShelfFile[], tab?: PanelTab, search?: boolean) =>
      callback(files, tab, search === true)
    );
  },
  onPanelDismiss: (callback: () => void): void => {
    ipcRenderer.on(IPC.panelDismiss, () => callback());
  },
  onMusicState: (callback: (state: MusicState | null) => void): void => {
    ipcRenderer.on(IPC.musicState, (_event, state: MusicState | null) => callback(state));
  },
  onHelperState: (callback: (state: HelperState) => void): void => {
    ipcRenderer.on(IPC.helperState, (_event, state: HelperState) => callback(state));
  },
  onPillNear: (callback: (near: boolean) => void): void => {
    ipcRenderer.on(IPC.pillNear, (_event, near: boolean) => callback(near));
  },
  startTimer: (minutes: number): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerStart, minutes),
  pauseTimer: (): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerPause),
  resumeTimer: (): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerResume),
  extendTimer: (minutes: number): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerExtend, minutes),
  cancelTimer: (): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerCancel),
  dismissTimer: (): Promise<TimerSnapshot | null> => ipcRenderer.invoke(IPC.timerDismiss),
  timerChimed: (id: number, ok: boolean): void => ipcRenderer.send(IPC.timerChimed, id, ok),
  onTimerState: (callback: (state: TimerSnapshot) => void): void => {
    ipcRenderer.on(IPC.timerState, (_event, state: TimerSnapshot) => callback(state));
  },
  getSettings: (): Promise<SettingsSnapshot> => ipcRenderer.invoke(IPC.settingsGet),
  setSettings: (patch: SettingsPatch): Promise<SettingsResult> => ipcRenderer.invoke(IPC.settingsSet, patch),
  resetPosition: (): Promise<SettingsResult> => ipcRenderer.invoke(IPC.settingsResetPosition),
  onSettingsState: (callback: (state: SettingsSnapshot) => void): void => {
    ipcRenderer.on(IPC.settingsState, (_event, state: SettingsSnapshot) => callback(state));
  },
  getUpdateState: (): Promise<UpdateSnapshot> => ipcRenderer.invoke(IPC.updateGet),
  checkForUpdates: (): Promise<UpdateSnapshot> => ipcRenderer.invoke(IPC.updateCheck),
  installUpdate: (): Promise<boolean> => ipcRenderer.invoke(IPC.updateInstall),
  onUpdateState: (callback: (state: UpdateSnapshot) => void): void => {
    ipcRenderer.on(IPC.updateState, (_event, state: UpdateSnapshot) => callback(state));
  },
  reportPanelTiming: (ms: number, reduced: boolean): void => ipcRenderer.send(IPC.panelTiming, ms, reduced),
  musicCommand: (cmd: 'toggle' | 'next' | 'prev'): Promise<{ ok: boolean; error?: string }> =>
    ipcRenderer.invoke(IPC.musicCommand, cmd),
  musicSeek: (positionMs: number): Promise<{ ok: boolean; error?: string }> =>
    ipcRenderer.invoke(IPC.musicSeek, positionMs),
  musicCycle: (): Promise<{ ok: boolean; error?: string }> => ipcRenderer.invoke(IPC.musicCycle),
  search: (query: string): Promise<SearchReply> => ipcRenderer.invoke(IPC.searchQuery, query),
  openSearchResult: (launch: string, action?: SearchOpenAction): Promise<SearchOpenResult> =>
    ipcRenderer.invoke(IPC.searchOpen, { launch, action })
});
