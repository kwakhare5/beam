import type { BeamSettings } from '../core/types.ts';

export type { BeamSettings };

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
  onShellState: (listener: (state: ShellStatePayload) => void) => () => void;
  onSettingsChanged: (listener: (settings: BeamSettings) => void) => () => void;
  onBridgeStatus: (listener: (status: { ok: boolean }) => void) => () => void;
}
