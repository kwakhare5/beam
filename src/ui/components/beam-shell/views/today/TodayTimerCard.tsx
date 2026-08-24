'use client';

import React, { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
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
    <section aria-label="Timer" className="flex h-full min-h-0 flex-col gap-2 rounded-xl border border-hairline bg-surface p-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">Timer</div>
      <div className="timer-digits text-[20px] font-bold leading-none tabular-nums text-ink">{formatClock(timer.remainingSec)}</div>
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

export function TodayActiveTimerCard({
  timer,
  onToggleTimer,
  onResetTimer,
}: {
  timer: ActiveTimerState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}) {
  const progressPct =
    timer.totalSec > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100)),
        )
      : 0;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
              Timer
            </div>
            <div className="timer-digits text-[28px] font-bold leading-none tabular-nums text-ink">
              {formatClock(timer.remainingSec)}
            </div>
          </div>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
              timer.running ? 'bg-orange/10 text-orange' : 'bg-hover text-muted'
            }`}
          >
            {timer.label}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
          <div
            className="h-full bg-ink transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="primary" tone="ink" size="md" onClick={onToggleTimer}>
          {timer.running ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          {timer.running ? 'Pause' : 'Resume'}
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={onResetTimer}
          aria-label="Reset timer"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Reset
        </Button>
      </div>
    </>
  );
}

export function TodayIdleTimerCard({
  timer,
  onStartTimer,
  nextEventSummary,
}: {
  timer: ActiveTimerState;
  onStartTimer: (minutes: number, label?: string) => void;
  nextEventSummary: string;
}) {
  const [customMinutes, setCustomMinutes] = useState('');
  const parsedCustomMinutes = Number(customMinutes);
  const canStartCustom =
    customMinutes.trim().length > 0 &&
    Number.isFinite(parsedCustomMinutes) &&
    parsedCustomMinutes >= 1;

  const handleStartCustomTimer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStartCustom) return;
    const clamped = Math.min(180, Math.max(1, Math.round(parsedCustomMinutes)));
    onStartTimer(clamped, `${clamped}m timer`);
    setCustomMinutes('');
  };

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
              Timer
            </div>
            <div className="timer-digits text-[24px] font-bold leading-none tabular-nums text-ink">
              {formatClock(timer.remainingSec)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TIMER_PRESETS.map((mins) => (
            <Button
              key={mins}
              variant="secondary"
              size="sm"
              data-timer-preset={mins}
              className="px-2.5 tabular-nums"
              onClick={() => onStartTimer(mins, `${mins}m timer`)}
            >
              {mins}m
            </Button>
          ))}

          <form onSubmit={handleStartCustomTimer} className="flex items-center gap-1.5 pl-1">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              placeholder="Min"
              aria-label="Custom timer minutes"
              className="beam-input-no-spin h-7 w-14 rounded-md border border-bevel bg-surface px-2 text-[11.5px] font-medium tabular-nums text-ink placeholder:text-muted/65 focus:border-cobalt/50 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-cobalt/15"
            />
            <Button
              type="submit"
              variant="primary"
              tone="ink"
              size="sm"
              data-timer-start
              disabled={!canStartCustom}
            >
              Go
            </Button>
          </form>
        </div>
        <div className="border-t border-hairline pt-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">Up next</div>
          <p className="mt-0.5 truncate text-xs font-medium text-ink">{nextEventSummary}</p>
        </div>
      </div>
    </>
  );
}
