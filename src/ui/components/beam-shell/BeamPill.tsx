'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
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
  formatClock,
  formatTrackDuration,
  getActiveAlert,
  getPendingCount,
  type MediaTrack,
  type PillMode,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { StarLogo } from '@ui/components/brand';
import { Button } from '@ui/components/ui';
import { DOWNLOAD_DRAG_MIME } from './types';
import type { ActiveTimerState, PillAnchor } from './types';

interface BeamPillProps {
  mode: PillMode;
  panelOpen: boolean;
  flashMessage: string | null;
  onTogglePanel: () => void;
  alerts: QueuedAlert[];
  nowMs: number;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  track: MediaTrack | null;
  isPlaying: boolean;
  seekSec: number;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  timer: ActiveTimerState;
  onToggleTimer?: () => void;
  shelfItems: ShelfItem[];
  onDropFilesOnPill?: (files: FileList) => void;
  onDropDownloadOnPill?: (dlId: string) => void;
  nextEventSummary?: string | null;
  quietMode?: boolean;
  anchor?: PillAnchor;
  onOpenBeam?: () => void;
  onStart25mTimer?: () => void;
  onToggleQuietMode?: () => void;
  onDragSnap?: (anchor: PillAnchor) => void;
  onDragPreviewAnchor?: (anchor: PillAnchor | null) => void;
  dragBoundsRef?: React.RefObject<HTMLDivElement | null>;
  onNativeDragStart?: (screenX: number, screenY: number) => void;
  onNativeDragMove?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onNativeDragEnd?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onNativeContextMenu?: () => void;
}

function resolveSnapAnchor(
  clientX: number,
  clientY: number,
  boundsEl: HTMLElement | null,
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

export function BeamPill({
  mode,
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
  onToggleTimer,
  shelfItems,
  onDropFilesOnPill,
  onDropDownloadOnPill,

  quietMode = false,
  anchor = 'bottom-center',
  onOpenBeam,
  onStart25mTimer,
  onToggleQuietMode,
  onDragSnap,
  onDragPreviewAnchor,
  dragBoundsRef,
  onNativeDragStart,
  onNativeDragMove,
  onNativeDragEnd,
  onNativeContextMenu,
}: BeamPillProps) {
  const [dragOver, setDragOver] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuBelow, setMenuBelow] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);

  const activeAlert = getActiveAlert(alerts, nowMs);
  const pendingCount = getPendingCount(alerts, nowMs);
  const totalAlerts = (activeAlert ? 1 : 0) + pendingCount;
  const validShelfCount = shelfItems.filter((item) => !item.missing).length;

  const visibleFlashMessage = mode === 'alert' && activeAlert ? null : flashMessage;
  const isQuiet = mode === 'quiet' || quietMode;
  const isResting = !dragOver && !visibleFlashMessage && (mode === 'idle' || mode === 'quiet');
  const hasInlineButtons =
    !dragOver &&
    !visibleFlashMessage &&
    ((mode === 'alert' && Boolean(activeAlert)) ||
      (mode === 'timer' && Boolean(onToggleTimer)) ||
      (mode === 'now_playing' && Boolean(track)));

  const pillProgressPct =
    mode === 'timer' && timer.totalSec > 0
      ? Math.min(100, Math.max(0, ((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
      : mode === 'now_playing' && track && track.durationSec > 0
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
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [menuOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const canNativeDrag = Boolean(onNativeDragStart && onNativeDragMove && onNativeDragEnd && !panelOpen);
    if ((!onDragSnap && !canNativeDrag) || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-pill-action="true"]')) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startScreenX = e.screenX;
    const startScreenY = e.screenY;
    let moved = false;
    let latestTarget: PillAnchor = anchor;

    const onPointerMove = (moveEvt: PointerEvent) => {
      if ((moveEvt.buttons & 1) === 0) return;
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        setMenuOpen(false);
        if (canNativeDrag) {
          onNativeDragStart?.(startScreenX, startScreenY);
        }
      }
      if (moved) {
        if (canNativeDrag) {
          onNativeDragMove?.(moveEvt.screenX, moveEvt.screenY, moveEvt.shiftKey);
          return;
        }
        setDragOffset({ x: dx, y: dy });
        latestTarget = resolveSnapAnchor(
          moveEvt.clientX,
          moveEvt.clientY,
          dragBoundsRef?.current ?? null,
        );
        onDragPreviewAnchor?.(latestTarget);
      }
    };

    const onPointerUp = (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
        if (canNativeDrag) {
          onNativeDragEnd?.(upEvt.screenX, upEvt.screenY, upEvt.shiftKey);
          return;
        }
        setDragOffset(null);
        onDragPreviewAnchor?.(null);
        onDragSnap?.(latestTarget);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const handleActivatePill = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    onTogglePanel();
  };

  const menuPlacementClass =
    anchor === 'top-center' || menuBelow
      ? 'top-full mt-2 left-1/2 -translate-x-1/2'
      : anchor === 'bottom-right'
        ? 'bottom-full mb-2 right-0'
        : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

  return (
    <div ref={wrapperRef} className="relative inline-flex w-max max-w-[520px]">
      <div
        onPointerDown={handlePointerDown}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onNativeContextMenu) {
            onNativeContextMenu();
            return;
          }
          const rect = wrapperRef.current?.getBoundingClientRect();
          setMenuBelow(Boolean(rect && rect.top < 175));
          setMenuOpen((open) => !open);
        }}
        onDragOver={(e) => {
          if (!onDropFilesOnPill && !onDropDownloadOnPill) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          if (!onDropFilesOnPill && !onDropDownloadOnPill) return;
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
          const dlId = e.dataTransfer?.getData(DOWNLOAD_DRAG_MIME);
          if (dlId && onDropDownloadOnPill) {
            onDropDownloadOnPill(dlId);
            return;
          }
          if (e.dataTransfer?.files?.length && onDropFilesOnPill) {
            onDropFilesOnPill(e.dataTransfer.files);
          }
        }}
        style={
          dragOffset
            ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
            : undefined
        }
        data-state={mode}
        className={`pill group relative inline-flex h-[36px] max-w-full whitespace-nowrap select-none items-center gap-2 overflow-hidden rounded-full text-[12px] motion-reduce:transition-none sm:max-w-[520px] ${
          isResting ? 'pill-rest text-white' : 'pill-paper-shell text-ink'
        } ${
          hasInlineButtons ? 'pl-3 pr-1.5' : 'px-3.5'
        } ${
          dragOffset
            ? 'z-40 cursor-grabbing transition-none'
            : onNativeDragStart
              ? 'cursor-grab'
              : onDragSnap
                ? 'cursor-grab transition-all duration-150'
                : 'cursor-pointer transition-all duration-150'
        } ${dragOver ? 'border-dashed border-gold bg-paper px-4 ring-2 ring-gold/25' : ''} ${
          isQuiet ? 'opacity-60 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          aria-expanded={panelOpen}
          aria-label={`Beam pill, click to ${panelOpen ? 'collapse' : 'open'}`}

          onClick={handleActivatePill}
          className="inline-flex min-w-0 items-center gap-2 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cobalt"
        >
          <span className={`inline-flex shrink-0 items-center ${isResting ? 'rounded-md bg-white p-[3px] shadow-sm' : ''}`}>
            <StarLogo size={isResting ? 14 : 16} />
          </span>

          {dragOver ? (
            <span className="font-medium text-ink">Drop to add</span>
          ) : visibleFlashMessage ? (
            <span role="status" className="inline-flex items-center gap-1 font-medium text-ink">
              {visibleFlashMessage}
            </span>
          ) : mode === 'alert' && activeAlert ? (
            <>
              <span className="max-w-[235px] truncate font-medium text-ink">
                {activeAlert.kind === 'meeting_now' ? 'Meeting starting now' : activeAlert.kind === 'time_to_leave' ? 'Time to leave' : activeAlert.kind === 'upcoming_reminder' ? 'Upcoming event' : activeAlert.title}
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
          ) : mode === 'timer' ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="timer-digits text-[12px] font-semibold text-ink">
                {formatClock(timer.remainingSec)}
              </span>
              <span className="max-w-[90px] truncate rounded-md bg-feature-today-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-today">
                {timer.label}
              </span>
            </span>
          ) : mode === 'now_playing' && track ? (
            <span className="inline-flex items-center gap-2">
              <span className="max-w-[140px] truncate text-[11.5px] font-medium text-ink">
                {track.title}
              </span>
              <span className="rounded-md bg-feature-music-bg px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-feature-music">
                {formatTrackDuration(seekSec)}
              </span>
            </span>
          ) : mode === 'shelf_badge' && validShelfCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium tabular-nums text-ink">
              <span className="font-semibold text-feature-files">{validShelfCount}</span>
              <span>{validShelfCount === 1 ? 'file' : 'files'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center pr-0.5">
              <span className={`font-[family-name:var(--font-display)] text-[12.5px] font-semibold tracking-tight ${isResting ? 'text-white' : 'text-ink'}`}>
                beam
              </span>
            </span>
          )}
        </button>

        {!dragOver && !visibleFlashMessage && mode === 'alert' && activeAlert && (
          <div className="flex shrink-0 items-center gap-1">
            {activeAlert.joinUrl && (
              <Button
                variant="primary"
                tone="cobalt"
                size="xs"
                data-pill-action="true"
                onClick={() => onJoinAlert(activeAlert)}
              >
                <Video className="h-3 w-3" strokeWidth={1.75} />
                Join
              </Button>
            )}
            <Button
              variant="secondary"
              size="xs"
              data-pill-action="true"
              onClick={onSnoozeAlert}
            >
              Snooze
            </Button>
            <Button
              variant="ghost"
              size="xs-icon"
              data-pill-action="true"
              onClick={onDismissAlert}
              aria-label="Dismiss alert"
            >
              <X className="h-3 w-3" strokeWidth={1.75} />
            </Button>
          </div>
        )}

        {!dragOver && !visibleFlashMessage && mode === 'timer' && onToggleTimer && (
          <div className="flex shrink-0 items-center">
            <Button
              variant="ghost"
              size="xs-icon"
              data-pill-action="true"
              onClick={onToggleTimer}
              aria-label={timer.running ? 'Pause timer' : 'Resume timer'}
            >
              {timer.running ? (
                <Pause className="h-3 w-3" strokeWidth={1.75} />
              ) : (
                <Play className="h-3 w-3" strokeWidth={1.75} />
              )}
            </Button>
          </div>
        )}

        {!dragOver && !visibleFlashMessage && mode === 'now_playing' && track && (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="primary"
              tone="ink"
              size="xs-icon"
              data-pill-action="true"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="h-3 w-3" strokeWidth={1.75} />
              ) : (
                <Play className="h-3 w-3" strokeWidth={1.75} />
              )}
            </Button>
            <Button
              variant="ghost"
              size="xs-icon"
              data-pill-action="true"
              onClick={onNextTrack}
              aria-label="Next track"
            >
              <SkipForward className="h-3 w-3" strokeWidth={1.75} />
            </Button>
          </div>
        )}

        {pillProgressPct !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-hairline/80"
          >
            <div
              className={`h-full transition-[width] duration-300 motion-reduce:transition-none ${
                mode === 'timer' ? 'bg-orange' : 'bg-emerald'
              }`}
              style={{ width: `${pillProgressPct}%` }}
            />
          </div>
        )}
      </div>

      {!onNativeContextMenu && menuOpen && (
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
              Dim pill
            </span>
            <span className="text-[11px] font-semibold text-muted">
              {quietMode ? 'On' : 'Off'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
