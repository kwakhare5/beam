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
import { PillContent } from './pill/PillContent';
import { usePillDrag } from './pill/usePillDrag';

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
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { dragOffset, handlePointerDown, consumeSuppressedClick } = usePillDrag({
    anchor,
    panelOpen,
    onDragSnap,
    onDragPreviewAnchor,
    dragBoundsRef,
    onNativeDragStart,
    onNativeDragMove,
    onNativeDragEnd,
    onDragBegin: () => setMenuOpen(false),
  });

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

  const handleActivatePill = () => {
    if (consumeSuppressedClick()) return;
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
          <span className="inline-flex shrink-0 items-center">
            <StarLogo size={isResting ? 18 : 16} />
          </span>

          <PillContent
            mode={mode}
            dragOver={dragOver}
            visibleFlashMessage={visibleFlashMessage}
            activeAlert={activeAlert}
            totalAlerts={totalAlerts}
            timer={timer}
            track={track}
            seekSec={seekSec}
            validShelfCount={validShelfCount}
            isResting={isResting}
          />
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
