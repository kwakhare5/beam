'use client';

import React, { useState } from 'react';
import { Pause, Play, RotateCcw, Video } from 'lucide-react';
import {
  formatClock,
  formatShortTime,
  type CalendarEvent,
  type JoinLinkInfo,
} from '@core/index.ts';
import { Button } from '@ui/components/ui';
import type { ActiveTimerState, BeamView } from '../../types';

const TIMER_PRESETS = [5, 15, 25] as const;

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
            <div
              className={`timer-digits text-[28px] font-bold leading-none tabular-nums ${
                timer.running ? 'text-orange' : 'text-ink'
              }`}
            >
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
            className="h-full bg-orange transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="primary" tone="orange" size="md" onClick={onToggleTimer}>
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
  nextEvent,
  nextJoin,
  nextLeave,
  onJoinEvent,
  onNavigate,
}: {
  timer: ActiveTimerState;
  onStartTimer: (minutes: number, label?: string) => void;
  nextEvent: CalendarEvent | null;
  nextJoin: JoinLinkInfo | null;
  nextLeave: { leaveAtIso: string; mode: 'route' | 'buffer'; totalLeadMinutes: number } | null;
  onJoinEvent: (url: string, provider: string) => void;
  onNavigate: (view: BeamView) => void;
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
              className="beam-input-no-spin h-7 w-14 rounded-md border border-hairline bg-paper px-2 text-[11.5px] font-medium tabular-nums text-ink placeholder:text-muted/65 focus:border-cobalt/50 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-cobalt/15"
            />
            <Button
              type="submit"
              variant="primary"
              tone="orange"
              size="sm"
              data-timer-start
              disabled={!canStartCustom}
            >
              Go
            </Button>
          </form>
        </div>
      </div>

      {nextEvent && (
        <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2.5">
          <div className="flex min-w-0 items-center gap-1.5 text-[12px]">
            <span className="shrink-0 font-medium text-muted">Next up:</span>
            <span className="truncate font-semibold text-ink">{nextEvent.title}</span>
            <span className="shrink-0 tabular-nums text-muted">
              · {formatShortTime(nextEvent.startIso)}
            </span>
            {nextLeave?.mode === 'route' && (
              <span className="shrink-0 font-semibold tabular-nums text-orange">
                · Leave {formatShortTime(nextLeave.leaveAtIso)}
              </span>
            )}
          </div>

          {nextJoin ? (
            <Button
              variant="primary"
              tone="cobalt"
              size="sm"
              onClick={() => onJoinEvent(nextJoin.url, nextJoin.provider)}
            >
              <Video className="h-3 w-3" strokeWidth={1.75} />
              Join
            </Button>
          ) : (
            <Button
              variant="secondary"
              tone="cobalt"
              size="sm"
              onClick={() => onNavigate('calendar')}
            >
              Calendar
            </Button>
          )}
        </div>
      )}
    </>
  );
}
