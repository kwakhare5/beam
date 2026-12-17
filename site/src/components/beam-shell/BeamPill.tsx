'use client';

import React, { useState } from 'react';
import {
  Check,
  Pause,
  Play,
  SkipForward,
  Video,
  X,
} from 'lucide-react';
import {
  getActiveAlert,
  getPendingCount,
  type PillMode,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { StarLogo } from '../brand';
import type { MusicTrack } from './seed-data';

export interface ActiveTimerState {
  label: string;
  remainingSec: number;
  totalSec: number;
  running: boolean;
}

interface BeamPillProps {
  mode: PillMode;
  logoVariant: 'b' | 'c';
  panelOpen: boolean;
  flashMessage: string | null;
  onTogglePanel: () => void;
  // Alert queue props
  alerts: QueuedAlert[];
  nowMs: number;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  // Music props
  track: MusicTrack;
  isPlaying: boolean;
  seekSec: number;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  // Timer props
  timer: ActiveTimerState;
  // Shelf props
  shelfItems: ShelfItem[];
  onDropFilesOnPill?: (files: FileList) => void;
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Compact Hardware Paper pill that stays collapsed by default, morphs text cleanly
 * for active context, accepts direct file drops, and expands on click.
 */
export function BeamPill({
  mode,
  logoVariant,
  panelOpen,
  flashMessage,
  onTogglePanel,
  alerts,
  nowMs,
  onJoinAlert,
  onSnoozeAlert,
  onDismissAlert,
  track,
  isPlaying,
  seekSec,
  onTogglePlay,
  onNextTrack,
  timer,
  shelfItems,
  onDropFilesOnPill,
}: BeamPillProps) {
  const [dragOver, setDragOver] = useState(false);

  const activeAlert = getActiveAlert(alerts, nowMs);
  const pendingCount = getPendingCount(alerts, nowMs);
  const totalAlerts = (activeAlert ? 1 : 0) + pendingCount;
  const validShelfCount = shelfItems.filter((item) => !item.missing).length;

  const isQuiet = mode === 'quiet';

  const urgencyDotColor =
    activeAlert?.kind === 'time_to_leave'
      ? '#FB7C01'
      : activeAlert?.kind === 'meeting_now'
        ? '#286EF9'
        : '#E5A915';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={panelOpen}
      aria-label={`Beam pill (${mode}) — click to ${panelOpen ? 'collapse' : 'expand'}`}
      onClick={onTogglePanel}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTogglePanel();
        }
      }}
      onDragOver={(e) => {
        if (!onDropFilesOnPill) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        if (!onDropFilesOnPill) return;
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
        if (e.dataTransfer?.files?.length) {
          onDropFilesOnPill(e.dataTransfer.files);
        }
      }}
      className={`pill-paper-shell group inline-flex max-w-full cursor-pointer select-none items-center gap-2 rounded-full px-3 py-1.5 text-[12px] text-ink transition-all duration-150 ${
        dragOver ? 'border-dashed border-ink bg-paper px-4' : ''
      } ${isQuiet ? 'opacity-60 hover:opacity-100' : 'opacity-90 hover:opacity-100'}`}
    >
      <span className="inline-flex shrink-0 items-center transition-transform duration-150 group-hover:scale-105">
        <StarLogo size={16} variant={logoVariant} />
      </span>

      {/* Priority 0: Drag-over or transient confirmation flash ("Pasted", "3 files") */}
      {dragOver ? (
        <span className="font-medium text-ink">Drop to stash</span>
      ) : flashMessage ? (
        <span className="inline-flex items-center gap-1 font-medium text-ink">
          <Check className="h-3 w-3 text-emerald" strokeWidth={2} />
          {flashMessage}
        </span>
      ) : mode === 'alert' && activeAlert ? (
        <>
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: urgencyDotColor }}
          />
          <span className="max-w-[185px] truncate font-medium text-ink">
            {activeAlert.title}
          </span>
          {totalAlerts > 1 && (
            <span className="shrink-0 text-[10.5px] tabular-nums text-muted">
              1 of {totalAlerts}
            </span>
          )}
          <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {activeAlert.joinUrl && (
              <button
                type="button"
                onClick={() => onJoinAlert(activeAlert)}
                className="btn-chip inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-cobalt"
              >
                <Video className="h-2.5 w-2.5" strokeWidth={1.75} />
                Join
              </button>
            )}
            <button
              type="button"
              onClick={onSnoozeAlert}
              className="btn-chip rounded-full px-2 py-0.5 text-[10.5px] font-medium text-muted hover:text-ink"
            >
              Snooze
            </button>
            <button
              type="button"
              onClick={onDismissAlert}
              aria-label="Dismiss alert"
              className="rounded-full p-0.5 text-muted transition-colors hover:bg-hover hover:text-ink"
            >
              <X className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
        </>
      ) : mode === 'timer' ? (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-orange" />
          <span className="timer-digits text-[12px] font-semibold text-ink">
            {formatCountdown(timer.remainingSec)}
          </span>
          <span className="max-w-[90px] truncate text-[11px] text-muted">
            {timer.label}
          </span>
        </span>
      ) : mode === 'now_playing' ? (
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
          <span className="max-w-[140px] truncate text-[11.5px] font-medium text-ink">
            {track.title}
          </span>
          <span className="text-[11px] tabular-nums text-muted">
            {Math.floor(seekSec / 60)}:{String(seekSec % 60).padStart(2, '0')}
          </span>
          <div
            className="hidden items-center gap-0.5 group-hover:flex"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="rounded-full p-0.5 text-ink hover:bg-hover"
            >
              {isPlaying ? (
                <Pause className="h-3 w-3" strokeWidth={1.75} />
              ) : (
                <Play className="h-3 w-3" strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Next track"
              className="rounded-full p-0.5 text-muted hover:bg-hover hover:text-ink"
            >
              <SkipForward className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      ) : mode === 'shelf_badge' && validShelfCount > 0 ? (
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tabular-nums text-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          {validShelfCount} {validShelfCount === 1 ? 'file' : 'files'}
        </span>
      ) : (
        <span className="pr-0.5 font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-tight text-ink">
          beam
        </span>
      )}
    </div>
  );
}
