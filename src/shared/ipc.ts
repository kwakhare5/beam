export type ShelfFile = {
  path: string;
  name: string;
  sizeBytes: number;
  kind: 'file' | 'folder';
  missing: boolean;
  icon?: string;
};

export type AddResult = {
  count: number;
  accepted: number;
  truncated: boolean;
  limit: number;
  files: ShelfFile[];
};

export type CopyResult = { ok: boolean; error?: string };

export type FileChange = { ok: boolean; files: ShelfFile[] };

export type SearchResultKind = 'app' | 'file' | 'folder';

export type SearchResult = {
  kind: SearchResultKind;
  name: string;
  detail: string;
  launch: string;
  icon?: string;
};

export type SearchOpenAction = 'open' | 'reveal' | 'shelf';

export type SearchOpenResult = {
  ok: boolean;
  error?: string;
  files?: ShelfFile[];
};

export type SearchReply = {
  results: SearchResult[];
  indexing: boolean;
  count: number;
  error?: string;
};

export type MusicState = {
  title: string;
  artist: string;
  app?: string;
  playing: boolean;
  art: string | null;
  positionMs: number;
  durationMs: number;
  sessionCount?: number;
};

export type HelperState = { ok: boolean };

export type Theme = 'dark' | 'light';
export type PanelTab = 'music' | 'files' | 'timer' | 'calendar' | 'settings';

export type SettingsSnapshot = {
  startup: boolean;
  shortcut: string;
  volume: number;
  theme: Theme;
  customMinutes?: number;
  error?: string;
};

export type SettingsPatch = {
  startup?: boolean;
  shortcut?: string;
  volume?: number;
  theme?: Theme;
  customMinutes?: number;
};

export type SettingsResult = { ok: boolean; settings: SettingsSnapshot };

export type UpdatePhase = 'idle' | 'checking' | 'downloading' | 'ready' | 'error';

export type UpdateSnapshot = {
  version: string;
  phase: UpdatePhase;
  availableVersion?: string;
  percent?: number;
  error?: string;
  packaged: boolean;
};

export type TimerSnapshot = {
  phase: 'idle' | 'running' | 'paused' | 'done';
  minutes: number;
  totalMs: number;
  remainingMs: number;
  id: number;
  alert: boolean;
};

export const IPC = {
  filesAdd: 'beam:files:add',
  filesPick: 'beam:files:pick',
  filesPaste: 'beam:files:paste',
  filesOpen: 'beam:files:open',
  filesState: 'beam:files:state',
  filesCopy: 'beam:files:copy',
  filesDrag: 'beam:files:drag',
  filesRemove: 'beam:files:remove',
  filesClear: 'beam:files:clear',
  musicCommand: 'beam:music:command',
  musicSeek: 'beam:music:seek',
  musicCycle: 'beam:music:cycle',
  musicState: 'beam:music:state',
  searchQuery: 'beam:search:query',
  searchOpen: 'beam:search:open',
  helperState: 'beam:helper:state',
  timerStart: 'beam:timer:start',
  timerPause: 'beam:timer:pause',
  timerResume: 'beam:timer:resume',
  timerExtend: 'beam:timer:extend',
  timerCancel: 'beam:timer:cancel',
  timerDismiss: 'beam:timer:dismiss',
  timerState: 'beam:timer:state',
  timerChimed: 'beam:timer:chimed',
  settingsGet: 'beam:settings:get',
  settingsSet: 'beam:settings:set',
  settingsState: 'beam:settings:state',
  settingsResetPosition: 'beam:settings:reset-position',
  updateGet: 'beam:update:get',
  updateCheck: 'beam:update:check',
  updateInstall: 'beam:update:install',
  updateState: 'beam:update:state',
  panelOpen: 'beam:panel:open',
  panelDismiss: 'beam:panel:dismiss',
  panelRequestOpen: 'beam:panel:request-open',
  panelCollapsed: 'beam:panel:collapsed',
  panelTiming: 'beam:panel:timing',
  pillSize: 'beam:pill:size',
  pillQuiet: 'beam:pill:quiet',
  pillNear: 'beam:pill:near',
  pillMenu: 'beam:pill:menu',
  windowDragStart: 'beam:window:drag-start',
  windowDragMove: 'beam:window:drag-move',
  windowDragEnd: 'beam:window:drag-end'
} as const;
