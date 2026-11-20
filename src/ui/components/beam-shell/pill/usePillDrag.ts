'use client';

import type React from 'react';
import { useRef, useState } from 'react';
import type { PillAnchor } from '../types';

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

export function usePillDrag({
  anchor,
  panelOpen,
  onDragSnap,
  onDragPreviewAnchor,
  dragBoundsRef,
  onNativeDragStart,
  onNativeDragMove,
  onNativeDragEnd,
  onDragBegin,
}: {
  anchor: PillAnchor;
  panelOpen: boolean;
  onDragSnap?: (anchor: PillAnchor) => void;
  onDragPreviewAnchor?: (anchor: PillAnchor | null) => void;
  dragBoundsRef?: React.RefObject<HTMLDivElement | null>;
  onNativeDragStart?: (screenX: number, screenY: number) => void;
  onNativeDragMove?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onNativeDragEnd?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onDragBegin?: () => void;
}) {
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const canNativeDrag = Boolean(
      onNativeDragStart && onNativeDragMove && onNativeDragEnd && !panelOpen,
    );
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
        onDragBegin?.();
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

  const consumeSuppressedClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return true;
    }
    return false;
  };

  return { dragOffset, handlePointerDown, consumeSuppressedClick };
}
