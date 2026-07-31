import type { BeamSettings, ClipboardItem, DownloadItem, ShelfItem } from '../core/types.ts';

export type { BeamSettings, ClipboardItem, DownloadItem, ShelfItem };

export type ShellView = 'today' | 'calendar' | 'files' | 'clipboard' | 'music' | 'settings';
export type RestAnchor = BeamSettings['restAnchor'];

export interface ShellBoundsPayload {
  open: boolean;
  width: number;
  height: number;
  pillWidth?: number;
  pillHeight?: number;
  quiet?: boolean;
}

export interface ShellStatePayload {
  open: boolean;
  tab?: ShellView;
  focusSearch?: boolean;
  restAnchor: RestAnchor;
  helperOk: boolean;
  fullscreenActive: boolean;
}

export interface HotkeyRebindResult {
  ok: boolean;
  shortcut: string;
  error?: string;
}

export const IPC = {
  shellGetState: 'beam:shell:get-state',
  shellSyncBounds: 'beam:shell:sync-bounds',
  shellOpen: 'beam:shell:open',
  shellCollapse: 'beam:shell:collapse',
  shellStateChanged: 'beam:shell:state-changed',
  shellDragStart: 'beam:shell:drag-start',
  shellDragMove: 'beam:shell:drag-move',
  shellDragEnd: 'beam:shell:drag-end',
  shellResetPosition: 'beam:shell:reset-position',
  shellContextMenu: 'beam:shell:context-menu',
  settingsGet: 'beam:settings:get',
  settingsUpdate: 'beam:settings:update',
  settingsChanged: 'beam:settings:changed',
  hotkeyRebind: 'beam:hotkey:rebind',
  appOpenExternal: 'beam:app:open-external',
  bridgePing: 'beam:bridge:ping',
  bridgeStatusChanged: 'beam:bridge:status-changed',
  shelfList: 'beam:shelf:list',
  shelfAddPaths: 'beam:shelf:add-paths',
  shelfPickFiles: 'beam:shelf:pick-files',
  shelfRemove: 'beam:shelf:remove',
  shelfRestore: 'beam:shelf:restore',
  shelfClear: 'beam:shelf:clear',
  shelfValidate: 'beam:shelf:validate',
  shelfCopyAll: 'beam:shelf:copy-all',
  shelfStartDrag: 'beam:shelf:start-drag',
  shelfChanged: 'beam:shelf:changed',
  filesOpenPath: 'beam:files:open-path',
  filesRevealPath: 'beam:files:reveal-path',
  filesCopyPath: 'beam:files:copy-path',
  clipboardList: 'beam:clipboard:list',
  clipboardTogglePin: 'beam:clipboard:toggle-pin',
  clipboardClear: 'beam:clipboard:clear',
  clipboardCopy: 'beam:clipboard:copy',
  clipboardPaste: 'beam:clipboard:paste',
  clipboardChanged: 'beam:clipboard:changed',
  downloadsList: 'beam:downloads:list',
  downloadsChanged: 'beam:downloads:changed',
} as const;

export interface BeamPreloadApi {
  getShellState: () => Promise<ShellStatePayload>;
  syncShellBounds: (payload: ShellBoundsPayload) => void;
  openShell: (tab?: ShellView, focusSearch?: boolean) => void;
  collapseShell: () => void;
  startDrag: (screenX: number, screenY: number) => void;
  moveDrag: (screenX: number, screenY: number, bypassSnap?: boolean) => void;
  endDrag: (screenX: number, screenY: number, bypassSnap?: boolean) => void;
  resetPosition: () => Promise<RestAnchor>;
  showContextMenu: () => void;
  getSettings: () => Promise<BeamSettings>;
  updateSettings: (patch: Partial<BeamSettings>) => Promise<BeamSettings>;
  rebindHotkey: (chord: string) => Promise<HotkeyRebindResult>;
  openExternal: (url: string) => Promise<boolean>;
  pingBridge: () => Promise<{ ok: boolean; version?: string; error?: string }>;
  getPathForFiles: (files: ArrayLike<object> | Iterable<object>) => string[];
  listShelf: () => Promise<ShelfItem[]>;
  addShelfPaths: (paths: string[]) => Promise<{ items: ShelfItem[]; addedCount: number }>;
  pickShelfFiles: () => Promise<{ items: ShelfItem[]; addedCount: number }>;
  removeShelfItem: (id: string) => Promise<{ items: ShelfItem[]; removed: ShelfItem | null; index: number }>;
  restoreShelfItem: (item: ShelfItem, index?: number) => Promise<ShelfItem[]>;
  clearShelf: () => Promise<ShelfItem[]>;
  validateShelf: () => Promise<ShelfItem[]>;
  copyAllShelf: () => Promise<{ ok: boolean; count: number; error?: string }>;
  startShelfDrag: (paths: string[]) => void;
  openFilePath: (filePath: string) => Promise<boolean>;
  revealFilePath: (filePath: string) => Promise<boolean>;
  copyFilePath: (text: string) => Promise<boolean>;
  listClipboard: () => Promise<ClipboardItem[]>;
  toggleClipboardPin: (id: string) => Promise<ClipboardItem[]>;
  clearClipboard: () => Promise<ClipboardItem[]>;
  copyClipboardItem: (id: string) => Promise<boolean>;
  pasteClipboardItem: (id: string) => Promise<boolean>;
  listDownloads: () => Promise<DownloadItem[]>;
  onShellState: (listener: (state: ShellStatePayload) => void) => () => void;
  onSettingsChanged: (listener: (settings: BeamSettings) => void) => () => void;
  onBridgeStatus: (listener: (status: { ok: boolean }) => void) => () => void;
  onShelfChanged: (listener: (items: ShelfItem[]) => void) => () => void;
  onClipboardChanged: (listener: (items: ClipboardItem[]) => void) => () => void;
  onDownloadsChanged: (listener: (items: DownloadItem[]) => void) => () => void;
}
