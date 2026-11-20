'use client';

import { useEffect, useState } from 'react';
import type { PillMode } from '@core/index.ts';

export function usePillMode({
  hasActiveAlert,
  timerRunning,
  isPlaying,
  shelfBadgeActive,
  validShelfCount,
  quietMode,
  quietFadeSeconds,
  panelOpen,
}: {
  hasActiveAlert: boolean;
  timerRunning: boolean;
  isPlaying: boolean;
  shelfBadgeActive: boolean;
  validShelfCount: number;
  quietMode: boolean;
  quietFadeSeconds: number;
  panelOpen: boolean;
}) {
  const [autoFaded, setAutoFaded] = useState(false);

  const pillMode: PillMode = hasActiveAlert
    ? 'alert'
    : timerRunning
      ? 'timer'
      : isPlaying
        ? 'now_playing'
        : shelfBadgeActive && validShelfCount > 0
          ? 'shelf_badge'
          : quietMode || autoFaded
            ? 'quiet'
            : 'idle';

  useEffect(() => {
    if (quietFadeSeconds <= 0 || panelOpen || hasActiveAlert || timerRunning || isPlaying) {
      setAutoFaded(false);
      return;
    }
    const timeout = window.setTimeout(() => setAutoFaded(true), quietFadeSeconds * 1000);
    return () => window.clearTimeout(timeout);
  }, [quietFadeSeconds, panelOpen, hasActiveAlert, timerRunning, isPlaying]);

  return { pillMode, autoFaded, setAutoFaded };
}
