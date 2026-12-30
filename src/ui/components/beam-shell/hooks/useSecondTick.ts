'use client';

import { useEffect, useState } from 'react';
import type { ActiveTimerState } from '../types';

export function useSecondTick(active: boolean, resetKey?: number): number {
  const [tick, setTick] = useState<{ key: number | undefined; nowMs: number }>(() => ({
    key: resetKey,
    nowMs: active ? Date.now() : 0,
  }));

  useEffect(() => {
    if (!active) return;
    setTick({ key: resetKey, nowMs: Date.now() });
    const id = window.setInterval(() => setTick({ key: resetKey, nowMs: Date.now() }), 1000);
    return () => window.clearInterval(id);
  }, [active, resetKey]);

  return active && tick.key === resetKey ? tick.nowMs : 0;
}

export function getTimerRemainingSec(timer: ActiveTimerState, nowMs: number): number {
  return timer.running && timer.deadlineMs && nowMs > 0
    ? Math.max(0, Math.ceil((timer.deadlineMs - nowMs) / 1000))
    : timer.remainingSec;
}
