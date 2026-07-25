'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  EyeOff,
  Maximize2,
  Pause,
  Play,
  SkipForward,
  Timer,
  Video,
  X,
} from 'lucide-react';
import {
  getActiveAlert,
  getPendingCount,
  type BeamSettings,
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

export type PillAnchor = BeamSettings['restAnchor'];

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
  // Hover upcoming summary, context menu & magnetic drag-snap
  nextEventSummary?: string | null;
  quietMode?: boolean;
  anchor?: PillAnchor;
  onOpenBeam?: () => void;
  onStart25mTimer?: () => void;
  onTestAlertQueue?: () => void;
  onToggleQuietMode?: () => void;
  onDragSnap?: (anchor: PillAnchor) => void;
  onDragPreviewAnchor?: (anchor: PillAnchor | null) => void;
  dragBoundsRef?: React.RefObject<HTMLDivElement | null>;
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

function resolveSnapAnchor(
  clientX: number,
  clientY: number,
  boundsEl: HTMLElement | null
): PillAnchor {
  const rect = boundsEl?.getBoundingClientRect();
  const relY = rect
    ? (clientY - rect.top) / Math.max(1, rect.height)
    : clientY / Math.max(1, window.innerHeight);
  const relX = rect
    ? (clientX - rect.left) / Math.max(1, rect.width)
    : clientX / Math.max(1, window.innerWidth);

  if (relY < 0.42) return 'top-center';
  if (relX > 0.62) return 'bottom-right';
  return 'bottom-center';
}

/**
 * Compact Hardware Paper pill that stays collapsed by default, morphs text cleanly
 * for active context, supports right-click quick actions and magnetic drag-snap,
 * accepts direct file drops, and expands on click.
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
  nextEventSummary,
  quietMode = false,
  anchor = 'bottom-center',
  onOpenBeam,
  onStart25mTimer,
  onTestAlertQueue,
  onToggleQuietMode,
  onDragSnap,
  onDragPreviewAnchor,
  dragBoundsRef,
}: BeamPillProps) {
  const [dragOver, setDragOver] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);

  const activeAlert = getActiveAlert(alerts, nowMs);
  const pendingCount = getPendingCount(alerts, nowMs);
  const totalAlerts = (activeAlert ? 1 : 0) + pendingCount;
  const validShelfCount = shelfItems.filter((item) => !item.missing).length;

  const isQuiet = mode === 'quiet' || quietMode;

  const urgencyDotColor =
    activeAlert?.kind === 'meeting_now' ? '#286EF9' : '#FB7C01';

  const pillProgressPct =
    mode === 'timer' && timer.totalSec > 0
      ? Math.min(100, Math.max(0, ((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
      : mode === 'now_playing' && track.durationSec > 0
        ? Math.min(100, Math.max(0, (seekSec / track.durationSec) * 100))
        : null;

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onDragSnap || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    let latestTarget: PillAnchor = anchor;

    const onPointerMove = (moveEvt: PointerEvent) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        setMenuOpen(false);
      }
      if (moved) {
        setDragOffset({ x: dx, y: dy });
        latestTarget = resolveSnapAnchor(
          moveEvt.clientX,
          moveEvt.clientY,
          dragBoundsRef?.current ?? null
        );
        onDragPreviewAnchor?.(latestTarget);
      }
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
        setDragOffset(null);
        onDragPreviewAnchor?.(null);
        onDragSnap(latestTarget);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const menuPlacementClass =
    anchor === 'top-center'
      ? 'top-full mt-2 left-1/2 -translate-x-1/2'
      : anchor === 'bottom-right'
        ? 'bottom-full mb-2 right-0'
        : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

  return (
    <div ref={wrapperRef} className="relative inline-flex max-w-full">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={panelOpen}
        aria-label={`Beam pill (${mode}) — click to ${panelOpen ? 'collapse' : 'expand'}`}
        onPointerDown={handlePointerDown}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          if (menuOpen) {
            setMenuOpen(false);
            return;
          }
          onTogglePanel();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setMenuOpen((open) => !open);
        }}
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
        style={
          dragOffset
            ? {
                transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
              }
            : undefined
        }
        className={`pill-paper-shell group relative inline-flex max-w-full select-none items-center gap-2 overflow-hidden rounded-full px-3 py-1.5 text-[12px] text-ink ${
          dragOffset
            ? 'z-40 cursor-grabbing transition-none'
            : onDragSnap
              ? 'cursor-grab transition-all duration-150'
              : 'cursor-pointer transition-all duration-150'
        } ${dragOver ? 'border-dashed border-ink bg-paper px-4' : ''} ${
          isQuiet ? 'opacity-60 hover:opacity-100' : 'opacity-90 hover:opacity-100'
        }`}
      >
        <span className="inline-flex shrink-0 items-center transition-transform duration-150 group-hover:rotate-[6deg] group-hover:scale-105">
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
            <div
              className="flex shrink-0 items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {activeAlert.joinUrl && (
                <button
                  type="button"
                  onClick={() => onJoinAlert(activeAlert)}
                  className="btn-accent inline-flex h-6 items-center gap-1 rounded-md bg-cobalt px-2 text-[10.5px] font-semibold text-white"
                >
                  <Video className="h-2.5 w-2.5" strokeWidth={1.75} />
                  Join
                </button>
              )}
              <button
                type="button"
                onClick={onSnoozeAlert}
                className={`inline-flex h-6 items-center rounded-md px-2 text-[10.5px] font-semibold ${
                  activeAlert.joinUrl
                    ? 'btn-chip text-orange'
                    : 'btn-accent bg-orange text-white'
                }`}
              >
                Snooze
              </button>
              <button
                type="button"
                onClick={onDismissAlert}
                aria-label="Dismiss alert"
                className="btn-hairline inline-flex h-6 w-6 items-center justify-center rounded-md text-[10.5px] text-muted hover:text-ink"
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
              className="hidden items-center gap-1 group-hover:flex"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="btn-accent inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald text-[10.5px] text-white"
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
                className="btn-chip inline-flex h-6 w-6 items-center justify-center rounded-md text-[10.5px] text-muted hover:text-ink"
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
          <span className="inline-flex items-center pr-0.5">
            <span className="font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-tight text-ink">
              beam
            </span>
            {nextEventSummary && (
              <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-medium tabular-nums text-muted opacity-0 transition-all duration-150 group-hover:ml-1.5 group-hover:max-w-[175px] group-hover:opacity-100">
                · {nextEventSummary}
              </span>
            )}
          </span>
        )}

        {/* 1.5px bottom hairline progress track during now_playing or timer */}
        {pillProgressPct !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-hairline/80"
          >
            <div
              className={`h-full transition-[width] duration-300 ${
                mode === 'timer' ? 'bg-orange' : 'bg-emerald'
              }`}
              style={{ width: `${pillProgressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Right-click capsule menu */}
      {menuOpen && (
        <div
          role="menu"
          aria-label="Beam quick actions"
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 min-w-[176px] rounded-lg border border-hairline bg-surface p-1 shadow-lg ${menuPlacementClass}`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpenBeam?.();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11.5px] font-medium text-ink transition-colors hover:bg-hover"
          >
            <Maximize2 className="h-3 w-3 text-muted" strokeWidth={1.75} />
            Open Beam
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onStart25mTimer?.();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11.5px] font-medium text-ink transition-colors hover:bg-hover"
          >
            <Timer className="h-3 w-3 text-muted" strokeWidth={1.75} />
            Start 25m Timer
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onTestAlertQueue?.();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11.5px] font-medium text-ink transition-colors hover:bg-hover"
          >
            <Bell className="h-3 w-3 text-muted" strokeWidth={1.75} />
            Test Alert Queue
          </button>
          <div className="my-1 border-t border-hairline" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onToggleQuietMode?.();
            }}
            className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[11.5px] font-medium text-ink transition-colors hover:bg-hover"
          >
            <span className="inline-flex items-center gap-2">
              <EyeOff className="h-3 w-3 text-muted" strokeWidth={1.75} />
              Quiet Mode
            </span>
            <span className="text-[10px] font-semibold text-muted">
              {quietMode ? 'On' : 'Off'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
