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
  UpdateSnapshot,
} from '@core/index.ts';
import type { BeamView, ShellBoundsSnapshot, ShellStateSnapshot } from './types';

export interface BeamHostCapabilities {
  frameless: boolean;
  bindGlobalHotkeys: boolean;
  collapseOnOutsideClick: boolean;
  hasNativeDrag: boolean;
  hasNativeContextMenu: boolean;
  supportsFilePicker: boolean;
  supportsHotkeyRebind: boolean;
  supportsStartupToggle: boolean;
  supportsUpdates: boolean;
  supportsResetPosition: boolean;
  supportsOAuthClientConfig: boolean;
}

export interface BeamHostAdapter {
  capabilities: BeamHostCapabilities;

  shell: {
    getState: () => Promise<ShellStateSnapshot>;
    open: (tab?: BeamView, focusSearch?: boolean) => void;
    collapse: () => void;
    syncBounds: (bounds: ShellBoundsSnapshot) => void;
    startDrag?: (screenX: number, screenY: number) => void;
    moveDrag?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
    endDrag?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
    showContextMenu?: () => void;
    resetPosition?: () => Promise<PillAnchor>;
    onStateChange?: (listener: (state: ShellStateSnapshot) => void) => () => void;
  };

  settings: {
    get: () => Promise<BeamSettings>;
    update: (patch: Partial<BeamSettings>) => Promise<BeamSettings>;
    onChange?: (listener: (settings: BeamSettings) => void) => () => void;
    rebindHotkey?: (chord: string) => Promise<{ ok: boolean; shortcut: string; error?: string }>;
    getStartup?: () => Promise<boolean>;
    setStartup?: (enabled: boolean) => Promise<{ ok: boolean; enabled: boolean; error?: string }>;
    getUpdateState?: () => Promise<UpdateSnapshot>;
    checkForUpdates?: () => Promise<UpdateSnapshot>;
    installUpdate?: () => Promise<boolean>;
    onUpdateState?: (listener: (snapshot: UpdateSnapshot) => void) => () => void;
    pingBridge?: () => Promise<{ ok: boolean; version?: string; error?: string }>;
    onBridgeStatus?: (listener: (status: { ok: boolean }) => void) => () => void;
  };

  timer: {
    get: () => Promise<ActiveTimerState>;
    start: (minutes: number, label?: string) => Promise<ActiveTimerState>;
    toggle: () => Promise<ActiveTimerState>;
    reset: () => Promise<ActiveTimerState>;
    onChange?: (listener: (state: ActiveTimerState) => void) => () => void;
  };

  alerts: {
    list: () => Promise<QueuedAlert[]>;
    join: (alert: QueuedAlert) => Promise<QueuedAlert[]>;
    snooze: (minutes?: number) => Promise<QueuedAlert[]>;
    dismiss: () => Promise<QueuedAlert[]>;
    triggerTest?: (kind?: AlertKind) => Promise<QueuedAlert[]>;
    onChange?: (listener: (alerts: QueuedAlert[]) => void) => () => void;
  };

  calendar: {
    getState: () => Promise<CalendarStateSnapshot>;
    connectAccount: (tag: 'work' | 'personal') => Promise<{ ok: boolean; error?: string }>;
    disconnectAccount: (accountId: string) => Promise<void>;
    setAccountTag?: (accountId: string, tag: 'work' | 'personal') => Promise<void>;
    syncNow?: () => Promise<void>;
    onChange?: (listener: (state: CalendarStateSnapshot) => void) => () => void;
  };

  media: {
    getState: () => Promise<MediaStateSnapshot>;
    togglePlay: () => Promise<void>;
    nextTrack: () => Promise<void>;
    prevTrack: () => Promise<void>;
    stopMedia: () => Promise<void>;
    seek: (sec: number) => Promise<void>;
    selectTrack: (trackId: string) => Promise<void>;
    switchSession?: (sessionId: string) => Promise<void>;
    connectSpotify: () => Promise<{ ok: boolean; error?: string }>;
    disconnectSpotify?: () => Promise<void>;
    searchSpotify?: (query: string) => Promise<void>;
    onChange?: (listener: (state: MediaStateSnapshot) => void) => () => void;
  };

  files: {
    listShelf: () => Promise<ShelfItem[]>;
    addDroppedFiles: (files: FileList) => Promise<{ items: ShelfItem[]; addedCount: number }>;
    pickShelfFiles: () => Promise<{ items: ShelfItem[]; addedCount: number }>;
    removeShelfItem: (id: string) => Promise<{ items: ShelfItem[]; removed: ShelfItem | null; index: number }>;
    restoreShelfItem: (item: ShelfItem, index?: number) => Promise<ShelfItem[]>;
    clearShelf: () => Promise<ShelfItem[]>;
    copyAllShelf: () => Promise<{ ok: boolean; count: number; error?: string }>;
    startShelfDrag: (paths: string[]) => void;
    listDownloads: () => Promise<DownloadItem[]>;
    addDownloadToShelf: (dlId: string) => Promise<{ items: ShelfItem[]; addedCount: number; fileName?: string }>;
    openPath: (filePath: string) => Promise<boolean>;
    revealPath: (filePath: string) => Promise<boolean>;
    copyPath: (text: string) => Promise<boolean>;
    onShelfChange?: (listener: (items: ShelfItem[]) => void) => () => void;
    onDownloadsChange?: (listener: (items: DownloadItem[]) => void) => () => void;
  };

  clipboard: {
    list: () => Promise<ClipboardItem[]>;
    togglePin: (id: string) => Promise<ClipboardItem[]>;
    clear: () => Promise<ClipboardItem[]>;
    copyItem: (item: ClipboardItem) => Promise<boolean>;
    pasteItem: (item: ClipboardItem) => Promise<boolean>;
    onChange?: (listener: (items: ClipboardItem[]) => void) => () => void;
  };

  app: {
    openExternal: (url: string) => Promise<boolean>;
    copyText: (text: string) => Promise<boolean>;
  };
}
