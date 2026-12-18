'use client';

import React, { useEffect, useState } from 'react';
import { RotateCcw, Video } from 'lucide-react';
import {
  dismissActiveAlert,
  formatClock,
  getActiveAlert,
  getPendingCount,
  snoozeActiveAlert,
  type QueuedAlert,
} from '@core/index.ts';
import { SEED_ANCHOR_MS, buildSeedAlerts } from '../../beam-shell/seed-data';

function buildBentoTtlAlerts(): QueuedAlert[] {
  return buildSeedAlerts(SEED_ANCHOR_MS).filter((a) => a.id !== 'alert-meet-sync');
}

/** Interactive Time-to-Leave & Countdown Timer card in the Bento grid. */
export function TtlTimerCard() {
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [alerts, setAlerts] = useState<QueuedAlert[]>(buildBentoTtlAlerts);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (timerRunning && remainingSec === 0) {
      setTimerRunning(false);
    }
  }, [timerRunning, remainingSec]);

  const activeAlert = getActiveAlert(alerts, SEED_ANCHOR_MS);
  const pendingCount = getPendingCount(alerts, SEED_ANCHOR_MS);
  const totalAlerts = (activeAlert ? 1 : 0) + pendingCount;

  const handleJoin = () => {
    setAlerts((prev) => dismissActiveAlert(prev, SEED_ANCHOR_MS));
    setStatusNote('Joined');
  };

  const handleSnooze = () => {
    setAlerts((prev) => snoozeActiveAlert(prev, 5, SEED_ANCHOR_MS));
    setStatusNote('Snoozed 5m');
  };

  const handleDismiss = () => {
    setAlerts((prev) => dismissActiveAlert(prev, SEED_ANCHOR_MS));
    setStatusNote('Dismissed');
  };

  const handleRestore = () => {
    setAlerts(buildBentoTtlAlerts());
    setStatusNote(null);
  };

  return (
    <div className="recessed-tray space-y-2.5 rounded-lg p-3 text-ink">
      {/* Live 25:00 Timer */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              timerRunning ? 'bg-orange' : 'bg-hairline'
            }`}
          />
          <span className="timer-digits text-[16px] font-bold text-ink">
            {formatClock(remainingSec)}
          </span>
          <span className="truncate text-[11.5px] text-muted">Focus</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {remainingSec !== 25 * 60 && (
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setRemainingSec(25 * 60);
              }}
              aria-label="Reset countdown"
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (remainingSec === 0) setRemainingSec(25 * 60);
              setTimerRunning((r) => !r);
            }}
            className={`inline-flex h-7 shrink-0 whitespace-nowrap items-center rounded-md px-2.5 text-[11px] font-semibold ${
              timerRunning ? 'btn-chip text-ink' : 'btn-accent bg-orange text-white'
            }`}
          >
            {timerRunning ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>

      {/* Leave in 12m Alert Preview */}
      <div className="rounded-lg border border-hairline bg-surface p-3">
        {activeAlert ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-ink">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    activeAlert.kind === 'time_to_leave' ? 'bg-orange' : 'bg-cobalt'
                  }`}
                />
                <span
                  className={`truncate ${
                    activeAlert.kind === 'time_to_leave' ? 'text-orange' : 'text-ink'
                  }`}
                >
                  {activeAlert.id === 'alert-ttl-coffee' ? 'Leave in 12m' : activeAlert.title}
                </span>
              </span>
              <span className="shrink-0 text-[11px] tabular-nums text-muted">
                1 of {totalAlerts}
              </span>
            </div>

            <div className="mt-1 truncate text-[11.5px] text-muted">
              {activeAlert.id === 'alert-ttl-coffee'
                ? 'Coffee with Dev · 18m drive + 10m buffer'
                : activeAlert.subtitle}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                {activeAlert.joinUrl && (
                  <button
                    type="button"
                    onClick={handleJoin}
                    className="btn-accent inline-flex h-7 shrink-0 whitespace-nowrap items-center gap-1 rounded-md bg-cobalt px-2.5 text-[11px] font-semibold text-white"
                  >
                    <Video className="h-3 w-3" strokeWidth={1.75} />
                    Join
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSnooze}
                  className="btn-chip inline-flex h-7 shrink-0 whitespace-nowrap items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
                >
                  Snooze 5m
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="btn-chip inline-flex h-7 shrink-0 whitespace-nowrap items-center rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
                >
                  Dismiss
                </button>
              </div>
              {statusNote && (
                <span className="text-[11px] text-muted">{statusNote}</span>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] text-muted">Alert queue clear</span>
            <button
              type="button"
              onClick={handleRestore}
              className="btn-chip inline-flex h-7 shrink-0 whitespace-nowrap items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              Reset alert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
