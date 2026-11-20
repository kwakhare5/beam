'use client';

import {
  formatClock,
  formatTrackDuration,
  type MediaTrack,
  type PillMode,
  type QueuedAlert,
} from '@core/index.ts';
import type { ActiveTimerState } from '../types';

export function PillContent({
  mode,
  dragOver,
  visibleFlashMessage,
  activeAlert,
  totalAlerts,
  timer,
  track,
  seekSec,
  validShelfCount,
  isResting,
}: {
  mode: PillMode;
  dragOver: boolean;
  visibleFlashMessage: string | null;
  activeAlert: QueuedAlert | null;
  totalAlerts: number;
  timer: ActiveTimerState;
  track: MediaTrack | null;
  seekSec: number;
  validShelfCount: number;
  isResting: boolean;
}) {
  if (dragOver) {
    return <span className="font-medium text-ink">Drop to add</span>;
  }

  if (visibleFlashMessage) {
    return (
      <span role="status" className="inline-flex items-center gap-1 font-medium text-ink">
        {visibleFlashMessage}
      </span>
    );
  }

  if (mode === 'alert' && activeAlert) {
    return (
      <>
        <span className="max-w-[235px] truncate font-medium text-ink">
          {activeAlert.kind === 'meeting_now'
            ? 'Meeting starting now'
            : activeAlert.kind === 'time_to_leave'
              ? 'Time to leave'
              : activeAlert.kind === 'upcoming_reminder'
                ? 'Upcoming event'
                : activeAlert.title}
        </span>
        {totalAlerts > 1 && (
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
              activeAlert.kind === 'meeting_now'
                ? 'bg-cobalt/10 text-cobalt'
                : 'bg-orange/10 text-orange'
            }`}
          >
            1 of {totalAlerts}
          </span>
        )}
      </>
    );
  }

  if (mode === 'timer') {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="timer-digits text-[12px] font-semibold text-ink">
          {formatClock(timer.remainingSec)}
        </span>
        <span className="max-w-[90px] truncate rounded-md bg-feature-today-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-today">
          {timer.label}
        </span>
      </span>
    );
  }

  if (mode === 'now_playing' && track) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="max-w-[140px] truncate text-[11.5px] font-medium text-ink">
          {track.title}
        </span>
        <span className="rounded-md bg-feature-music-bg px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-feature-music">
          {formatTrackDuration(seekSec)}
        </span>
      </span>
    );
  }

  if (mode === 'shelf_badge' && validShelfCount > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium tabular-nums text-ink">
        <span className="font-semibold text-feature-files">{validShelfCount}</span>
        <span>{validShelfCount === 1 ? 'file' : 'files'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center pr-0.5">
      <span
        className={`font-[family-name:var(--font-display)] text-[12.5px] font-semibold tracking-tight ${
          isResting ? 'text-white' : 'text-ink'
        }`}
      >
        beam
      </span>
    </span>
  );
}
