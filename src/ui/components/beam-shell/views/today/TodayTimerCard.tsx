'use client';

import { useState } from 'react';
import { formatClock } from '@core/index.ts';
import { Button } from '@ui/components/ui';
import type { ActiveTimerState } from '../../types';

const TIMER_PRESETS = [5, 15, 25] as const;

export function TodayCompactTimerCard({ timer, onStartTimer, onToggleTimer, onResetTimer }: {
  timer: ActiveTimerState;
  onStartTimer: (minutes: number, label?: string) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}) {
  const [minutes, setMinutes] = useState('');
  const value = Number(minutes);
  const valid = minutes.trim().length > 0 && Number.isFinite(value) && value >= 1;
  const active = timer.running || timer.remainingSec < timer.totalSec;

  return (
    <section aria-label="Timer" className="flex h-full min-h-0 flex-col gap-2 rounded-xl border border-hairline bg-feature-today-bg p-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-feature-today">Timer</div>
      <div className="timer-digits text-[24px] font-bold leading-none tracking-tight tabular-nums text-ink">{formatClock(timer.remainingSec)}</div>
      {active ? (
        <div className="flex flex-wrap gap-1">
          <Button variant="primary" tone="ink" size="xs" onClick={onToggleTimer}>{timer.running ? 'Pause' : 'Resume'}</Button>
          <Button variant="secondary" size="xs" onClick={onResetTimer}>Reset</Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1">
            {TIMER_PRESETS.map(mins => <Button key={mins} variant="secondary" size="xs" data-timer-preset={mins} onClick={() => onStartTimer(mins, `${mins}m timer`)}>{mins}m</Button>)}
          </div>
          <form className="flex min-w-0 gap-1" onSubmit={e => {
            e.preventDefault();
            if (!valid) return;
            const clamped = Math.min(180, Math.max(1, Math.round(value)));
            onStartTimer(clamped, `${clamped}m timer`);
            setMinutes('');
          }}>
            <input type="number" inputMode="numeric" min={1} max={180} value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="Min" aria-label="Custom timer minutes" className="beam-input-no-spin h-6 min-w-0 w-full rounded-md border border-bevel bg-surface px-1.5 text-[11px] text-ink focus:outline-none focus:ring-2 focus:ring-cobalt/30" />
            <Button type="submit" variant="primary" tone="ink" size="xs" data-timer-start disabled={!valid}>Go</Button>
          </form>
        </>
      )}
    </section>
  );
}
