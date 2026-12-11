'use client';

import type React from 'react';
import { useRef } from 'react';

export function usePillDrag({
  panelOpen,
  onNativeDragStart,
  onNativeDragMove,
  onNativeDragEnd,
  onDragBegin,
}: {
  panelOpen: boolean;
  onNativeDragStart?: (screenX: number, screenY: number) => void;
  onNativeDragMove?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onNativeDragEnd?: (screenX: number, screenY: number, bypassSnap: boolean) => void;
  onDragBegin?: () => void;
}) {
  const suppressClickRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const canNativeDrag = Boolean(
      onNativeDragStart && onNativeDragMove && onNativeDragEnd && !panelOpen,
    );
    if (!canNativeDrag || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-pill-action="true"]')) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startScreenX = e.screenX;
    const startScreenY = e.screenY;
    let moved = false;

    const onPointerMove = (moveEvt: PointerEvent) => {
      if ((moveEvt.buttons & 1) === 0) return;
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        onDragBegin?.();
        onNativeDragStart?.(startScreenX, startScreenY);
      }
      if (moved) {
        onNativeDragMove?.(moveEvt.screenX, moveEvt.screenY, moveEvt.shiftKey);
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
        onNativeDragEnd?.(upEvt.screenX, upEvt.screenY, upEvt.shiftKey);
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

  return { dragOffset: null as { x: number; y: number } | null, handlePointerDown, consumeSuppressedClick };
}
