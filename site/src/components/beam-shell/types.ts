import type { BeamSettings } from '@core/index.ts';

export type BeamView =
  | 'home'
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

export interface QuickCommand {
  id: 'timer' | 'test_alert' | 'quiet' | 'settings' | 'clear_shelf';
  syntax: string;
  label: string;
  minutes?: number;
}
