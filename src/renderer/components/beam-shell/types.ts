import type { BeamSettings } from '@core/index.ts';

export type BeamView =
  | 'today'
  | 'calendar'
  | 'files'
  | 'clipboard'
  | 'music'
  | 'settings';

export type PillAnchor = BeamSettings['restAnchor'];

export interface ActiveTimerState {
  label: string;
  remainingSec: number;
  totalSec: number;
  running: boolean;
  deadlineMs?: number;
}

export interface ViewKeyboardAdapter {
  rowCount: number;
  onExecute: (index: number, opts: { shiftKey: boolean }) => void;
}

export interface ConnectedAccountsState {
  calendarConnected: boolean;
  spotifyConnected: boolean;
  launchAtStartup: boolean;
}
