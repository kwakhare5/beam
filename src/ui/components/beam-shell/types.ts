import type {
  ActiveTimerState,
  PillAnchor,
  ShellView,
} from '@core/index.ts';

export type { ActiveTimerState, PillAnchor };
export type BeamView = ShellView;

export interface ViewKeyboardAdapter {
  rowCount: number;
  onExecute: (index: number, modifiers: { shiftKey: boolean }) => void;
}

export interface ShellBoundsSnapshot {
  open: boolean;
  tab?: BeamView;
  width: number;
  height: number;
  pillWidth?: number;
  pillHeight?: number;
}

export interface ShellStateSnapshot {
  open: boolean;
  tab?: BeamView;
  focusSearch?: boolean;
  restAnchor: PillAnchor;
  helperOk: boolean;
  fullscreenActive: boolean;
  pillOffsetX?: number;
  expandDown?: boolean;
}
