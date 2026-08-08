import type {
  ActiveTimerState,
  AlertKind,
  BeamSettings,
  CalendarStateSnapshot,
  ClipboardItem,
  DownloadItem,
  MediaStateSnapshot,
  PillAnchor,
  QueuedAlert,
  ShelfItem,
  ShellView,
  UpdateSnapshot,
} from '../core/types.ts';

export type {
  ActiveTimerState,
  BeamSettings,
  CalendarStateSnapshot,
  ClipboardItem,
  DownloadItem,
  MediaStateSnapshot,
  QueuedAlert,
  ShelfItem,
  ShellView,
  UpdateSnapshot,
};

export type RestAnchor = PillAnchor;

export interface ShellBoundsPayload {
  open: boolean;
  tab?: ShellView;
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
  pillOffsetX?: number;
  expandDown?: boolean;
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
  startupGet: 'beam:startup:get',
  startupSet: 'beam:startup:set',
  updateGetState: 'beam:update:get-state',
  updateCheck: 'beam:update:check',
  updateInstall: 'beam:update:install',
  updateChanged: 'beam:update:changed',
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
  timerGet: 'beam:timer:get',
  timerStart: 'beam:timer:start',
  timerToggle: 'beam:timer:toggle',
  timerReset: 'beam:timer:reset',
  timerChanged: 'beam:timer:changed',
  alertsList: 'beam:alerts:list',
  alertsJoin: 'beam:alerts:join',
  alertsSnooze: 'beam:alerts:snooze',
  alertsDismiss: 'beam:alerts:dismiss',
  alertsTriggerTest: 'beam:alerts:trigger-test',
  alertsChanged: 'beam:alerts:changed',
  mediaGetState: 'beam:media:get-state',
  mediaTogglePlay: 'beam:media:toggle-play',
  mediaNext: 'beam:media:next',
  mediaPrev: 'beam:media:prev',
  mediaStop: 'beam:media:stop',
  mediaSeek: 'beam:media:seek',
  mediaSelectTrack: 'beam:media:select-track',
  mediaSwitchSession: 'beam:media:switch-session',
  mediaSpotifyConnect: 'beam:media:spotify-connect',
  mediaSpotifyDisconnect: 'beam:media:spotify-disconnect',
  mediaSpotifySearch: 'beam:media:spotify-search',
  mediaChanged: 'beam:media:changed',
  calendarGetState: 'beam:calendar:get-state',
  calendarConnect: 'beam:calendar:connect',
  calendarDisconnect: 'beam:calendar:disconnect',
  calendarSetTag: 'beam:calendar:set-tag',
  calendarSync: 'beam:calendar:sync',
  calendarChanged: 'beam:calendar:changed',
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
  getStartup: () => Promise<boolean>;
  setStartup: (enabled: boolean) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
  getUpdateState: () => Promise<UpdateSnapshot>;
  checkForUpdates: () => Promise<UpdateSnapshot>;
  installUpdate: () => Promise<boolean>;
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
  getTimer: () => Promise<ActiveTimerState>;
  startTimer: (minutes: number, label?: string) => Promise<ActiveTimerState>;
  toggleTimer: () => Promise<ActiveTimerState>;
  resetTimer: () => Promise<ActiveTimerState>;
  listAlerts: () => Promise<QueuedAlert[]>;
  joinAlert: (alert: QueuedAlert) => Promise<QueuedAlert[]>;
  snoozeAlert: (minutes?: number) => Promise<QueuedAlert[]>;
  dismissAlert: () => Promise<QueuedAlert[]>;
  triggerTestAlert: (kind?: AlertKind) => Promise<QueuedAlert[]>;
  getMediaState: () => Promise<MediaStateSnapshot>;
  mediaTogglePlay: () => Promise<void>;
  mediaNext: () => Promise<void>;
  mediaPrev: () => Promise<void>;
  mediaStop: () => Promise<void>;
  mediaSeek: (sec: number) => Promise<void>;
  mediaSelectTrack: (trackId: string) => Promise<void>;
  mediaSwitchSession: (sessionId: string) => Promise<void>;
  connectSpotify: () => Promise<{ ok: boolean; error?: string }>;
  disconnectSpotify: () => Promise<void>;
  searchSpotify: (query: string) => Promise<void>;
  getCalendarState: () => Promise<CalendarStateSnapshot>;
  connectCalendarAccount: (tag: 'work' | 'personal') => Promise<{ ok: boolean; error?: string }>;
  disconnectCalendarAccount: (accountId: string) => Promise<void>;
  setCalendarAccountTag: (accountId: string, tag: 'work' | 'personal') => Promise<void>;
  syncCalendarNow: () => Promise<void>;
  onShellState: (listener: (state: ShellStatePayload) => void) => () => void;
  onSettingsChanged: (listener: (settings: BeamSettings) => void) => () => void;
  onUpdateChanged: (listener: (snapshot: UpdateSnapshot) => void) => () => void;
  onBridgeStatus: (listener: (status: { ok: boolean }) => void) => () => void;
  onShelfChanged: (listener: (items: ShelfItem[]) => void) => () => void;
  onClipboardChanged: (listener: (items: ClipboardItem[]) => void) => () => void;
  onDownloadsChanged: (listener: (items: DownloadItem[]) => void) => () => void;
  onTimerChanged: (listener: (state: ActiveTimerState) => void) => () => void;
  onAlertsChanged: (listener: (alerts: QueuedAlert[]) => void) => () => void;
  onMediaChanged: (listener: (state: MediaStateSnapshot) => void) => () => void;
  onCalendarChanged: (listener: (state: CalendarStateSnapshot) => void) => () => void;
}
