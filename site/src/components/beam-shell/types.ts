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

export type OverviewWidgetId =
  | 'calendar'
  | 'timer'
  | 'music'
  | 'shelf'
  | 'clipboard';

export type OverviewWidgetMode = 'active' | 'pinned' | 'hidden';
export type OverviewWidgetSpan = 1 | 2;

export interface OverviewWidgetConfig {
  id: OverviewWidgetId;
  mode: OverviewWidgetMode;
  span: OverviewWidgetSpan;
}
