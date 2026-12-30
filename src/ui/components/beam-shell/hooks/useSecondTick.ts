'use client';

import { useEffect, useState } from 'react';
import type { ActiveTimerState } from '../types';

export function useSecondTick(active: boolean): number {
  const [nowMs, setNowMs] = useState<number>(() => (active ? Date.now() : 0));

  useEffect(() => {
    if (!active) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  return nowMs;
}

export function getTimerRemainingSec(timer: ActiveTimerState, nowMs: number): number {
  return timer.running && timer.deadlineMs && nowMs > 0
    ? Math.max(0, Math.ceil((timer.deadlineMs - nowMs) / 1000))
    : timer.remainingSec;
}
