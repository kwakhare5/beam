'use client';

import React from 'react';
import {
  Bell,
  Clock,
  Copy,
  Layers,
  Music2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Video,
  X,
} from 'lucide-react';
import {
  getActiveAlert,
  getPendingCount,
  type AlertKind,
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
  hotkey: string;
  panelOpen: boolean;
  onTogglePanel: () => void;
  // Alert queue props
  alerts: QueuedAlert[];
  nowMs: number;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  onTriggerSampleAlert: () => void;
  // Music props
  track: MusicTrack;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  // Timer props
  timer: ActiveTimerState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  // Shelf props
  shelfItems: ShelfItem[];
  onCopyAllShelf: () => void;
  onOpenShelfTab: () => void;
}

const ALERT_BADGE_META: Record<AlertKind, { label: string; color: string }> = {
  timer_done: { label: 'Timer done', color: '#E5A915' },
  meeting_now: { label: 'Starting now', color: '#286EF9' },
  time_to_leave: { label: 'Time to leave', color: '#FB7C01' },
  upcoming_reminder: { label: 'Upcoming', color: '#894EF0' },
};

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
 * Adaptive dark floating Beam command pill supporting all 6 live PillMode states.
 */
export function BeamPill({
  mode,
  logoVariant,
  hotkey,
  panelOpen,
  onTogglePanel,
  alerts,
  nowMs,
  onJoinAlert,
  onSnoozeAlert,
  onDismissAlert,
  onTriggerSampleAlert,
  track,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  timer,
  onToggleTimer,
  onResetTimer,
  shelfItems,
  onCopyAllShelf,
  onOpenShelfTab,
}: BeamPillProps) {
  const activeAlert = getActiveAlert(alerts, nowMs);
  const pendingCount = getPendingCount(alerts, nowMs);
  const validShelfCount = shelfItems.filter((item) => !item.missing).length;
  const latestShelfItem = shelfItems[0];

  const isQuiet = mode === 'quiet';

  return (
    <div
      role="region"
      aria-label={`Beam floating pill (${mode})`}
      className={`obsidian-rim inline-flex max-w-full items-center gap-2.5 rounded-full border border-app-border bg-app-panel px-3 py-1.5 text-[12px] text-[#F5F5F3] transition-all duration-200 ${
        isQuiet ? 'opacity-45 hover:opacity-100' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onTogglePanel}
        title={panelOpen ? 'Collapse Beam panel' : 'Open Beam panel'}
        className="inline-flex shrink-0 items-center rounded-full p-0.5 transition-transform hover:scale-105 active:scale-95"
      >
        <StarLogo size={18} variant={logoVariant} />
      </button>

      {mode === 'idle' && (
        <>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F5F3]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
            Ready
          </span>
          <span className="h-3 w-px bg-app-border" />
          <span className="hidden text-[11px] text-[#F5F5F3]/60 sm:inline">
            {validShelfCount} shelf · {pendingCount + (activeAlert ? 1 : 0)} alerts
          </span>
          <span className="rounded border border-app-border bg-app-card px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/75">
            {hotkey}
          </span>
        </>
      )}

      {mode === 'now_playing' && (
        <>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: '#10A76026', color: '#10A760' }}
          >
            <Music2 className="h-2.5 w-2.5" />
            {track.sourceApp}
          </span>
          <div className="min-w-0 max-w-[190px]">
            <div className="truncate text-[11.5px] font-semibold text-[#F5F5F3]">
              {track.title}
            </div>
            <div className="truncate text-[10px] text-[#F5F5F3]/60">{track.artist}</div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className="btn-tactile-accent rounded-full bg-emerald p-1 text-white"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Next track"
              className="rounded-full p-1 text-[#F5F5F3]/70 hover:bg-app-card hover:text-white"
            >
              <SkipForward className="h-3 w-3" />
            </button>
          </div>
        </>
      )}

      {mode === 'timer' && (
        <>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: '#E5A91526', color: '#E5A915' }}
          >
            <Clock className="h-2.5 w-2.5" />
            Timer
          </span>
          <span className="font-[family-name:var(--font-mono)] text-[12.5px] font-semibold tabular-nums text-[#F5F5F3]">
            {formatCountdown(timer.remainingSec)}
          </span>
          <span className="max-w-[130px] truncate text-[11px] text-[#F5F5F3]/65">
            {timer.label}
          </span>
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={timer.running ? 'Pause timer' : 'Resume timer'}
            className="btn-tactile-accent rounded-full bg-gold px-2 py-0.5 text-[10.5px] font-semibold text-[#111318]"
          >
            {timer.running ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            onClick={onResetTimer}
            aria-label="Reset timer"
            className="rounded-full p-1 text-[#F5F5F3]/65 hover:bg-app-card hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </>
      )}

      {mode === 'alert' &&
        (activeAlert ? (
          <>
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: `${ALERT_BADGE_META[activeAlert.kind].color}26`,
                color: ALERT_BADGE_META[activeAlert.kind].color,
              }}
            >
              <Bell className="h-2.5 w-2.5" />
              {ALERT_BADGE_META[activeAlert.kind].label}
            </span>
            <span className="max-w-[175px] truncate font-medium text-[#F5F5F3]">
              {activeAlert.title}
            </span>
            {pendingCount > 0 && (
              <span className="shrink-0 rounded-full border border-app-border bg-app-card px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#F5F5F3]/75">
                +{pendingCount}
              </span>
            )}
            {activeAlert.joinUrl && (
              <button
                type="button"
                onClick={() => onJoinAlert(activeAlert)}
                className="btn-tactile-accent inline-flex shrink-0 items-center gap-1 rounded-full bg-cobalt px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
              >
                <Video className="h-2.5 w-2.5" />
                Join
              </button>
            )}
            <button
              type="button"
              onClick={onSnoozeAlert}
              className="shrink-0 rounded-full border border-app-border bg-app-card px-2 py-0.5 text-[10.5px] font-medium text-[#F5F5F3]/85 hover:border-[#F5F5F3]/30 hover:text-white"
            >
              Snooze 5m
            </button>
            <button
              type="button"
              onClick={onDismissAlert}
              aria-label="Dismiss alert"
              title="Dismiss and promote next queued alert"
              className="shrink-0 rounded-full p-1 text-[#F5F5F3]/60 hover:bg-app-card hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <>
            <span className="text-[11px] text-[#F5F5F3]/65">Queue clear</span>
            <button
              type="button"
              onClick={onTriggerSampleAlert}
              className="btn-tactile-accent rounded-full bg-cobalt px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
            >
              + Trigger alert
            </button>
          </>
        ))}

      {mode === 'shelf_badge' && (
        <>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: '#E5A91526', color: '#E5A915' }}
          >
            <Layers className="h-2.5 w-2.5" />
            {validShelfCount} {validShelfCount === 1 ? 'file' : 'files'}
          </span>
          <button
            type="button"
            onClick={onOpenShelfTab}
            className="max-w-[165px] truncate text-[11px] font-medium text-[#F5F5F3]/85 hover:text-white"
          >
            {latestShelfItem ? latestShelfItem.name : 'Shelf empty'}
          </button>
          <button
            type="button"
            onClick={onCopyAllShelf}
            disabled={validShelfCount === 0}
            className="btn-tactile-accent inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-[10.5px] font-semibold text-[#111318] disabled:opacity-40"
          >
            <Copy className="h-2.5 w-2.5" />
            Copy all
          </button>
        </>
      )}

      {mode === 'quiet' && (
        <>
          <span className="text-[11px] font-medium text-[#F5F5F3]/75">
            Quiet · Hover to wake
          </span>
          <span className="rounded-full bg-app-card px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/60">
            {isPlaying ? track.title : hotkey}
          </span>
        </>
      )}
    </div>
  );
}
