'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ActiveTimerState } from '@core/index.ts';
import type { BeamHostAdapter } from '../host-adapter';

const INITIAL_TIMER: ActiveTimerState = {
  label: 'Focus',
  remainingSec: 25 * 60,
  totalSec: 25 * 60,
  running: false,
};

export function useTimerState(
  host: BeamHostAdapter,
  nowMs: number,
  onStarted?: (label: string) => void,
) {
  const [timer, setTimer] = useState<ActiveTimerState>(INITIAL_TIMER);

  useEffect(() => {
    let mounted = true;
    void host.timer.get().then((loaded) => {
      if (mounted) setTimer(loaded);
    });
    const off = host.timer.onChange?.((next) => {
      setTimer(next);
    });
    return () => {
      mounted = false;
      off?.();
    };
  }, [host]);

  const effectiveRemainingSec =
    timer.running && timer.deadlineMs
      ? Math.max(0, Math.ceil((timer.deadlineMs - nowMs) / 1000))
      : timer.remainingSec;

  const displayTimer: ActiveTimerState =
    effectiveRemainingSec === timer.remainingSec
      ? timer
      : { ...timer, remainingSec: effectiveRemainingSec };

  const startTimer = useCallback(
    async (minutes = 25, label?: string) => {
      const next = await host.timer.start(minutes, label);
      setTimer(next);
      onStarted?.(
        minutes < 1
          ? `${Math.max(1, Math.round(minutes * 60))}s timer`
          : `${Math.round(minutes * 10) / 10}m timer`,
      );
      return next;
    },
    [host, onStarted],
  );

  const toggleTimer = useCallback(async () => {
    const next = await host.timer.toggle();
    setTimer(next);
    return next;
  }, [host]);

  const resetTimer = useCallback(async () => {
    const next = await host.timer.reset();
    setTimer(next);
    return next;
  }, [host]);

  return {
    timer: displayTimer,
    startTimer,
    toggleTimer,
    resetTimer,
  };
}
