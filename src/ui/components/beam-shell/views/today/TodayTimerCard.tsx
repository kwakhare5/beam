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
    <section aria-label="Timer" className="card-elevated flex h-full min-h-0 flex-col justify-between gap-2 p-3.5">
      <div>
        <div className="inline-flex w-fit items-center rounded-full bg-feature-today-bg px-2 py-0.5 text-[11px] font-semibold text-feature-today">Timer</div>
        <div className="timer-digits mt-2 text-[28px] font-semibold leading-none tabular-nums text-ink">{formatClock(timer.remainingSec)}</div>
      </div>
      {active ? (
        <div className="flex flex-wrap gap-1">
          <Button variant="primary" tone="amber" size="xs" onClick={onToggleTimer}>{timer.running ? 'Pause' : 'Resume'}</Button>
          <Button variant="secondary" size="xs" onClick={onResetTimer}>Reset</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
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
            <input type="number" inputMode="numeric" min={1} max={180} value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="Min" aria-label="Custom timer minutes" className="beam-input-no-spin h-6 min-w-0 w-full rounded-lg border border-hairline bg-paper px-2 text-[11px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-black/[0.15]" />
            <Button type="submit" variant={valid ? 'primary' : 'secondary'} tone={valid ? 'amber' : 'ink'} size="xs" data-timer-start disabled={!valid}>Go</Button>
          </form>
        </div>
      )}
    </section>
  );
}
