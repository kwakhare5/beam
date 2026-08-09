'use client';

import React from 'react';
import { Bell, Video } from 'lucide-react';
import type { QueuedAlert } from '@core/index.ts';
import { Button } from '@ui/components/ui';

export function TodayAlertBanner({
  alert,
  onJoin,
  onSnooze,
  onDismiss,
}: {
  alert: QueuedAlert;
  onJoin: (alert: QueuedAlert) => void;
  onSnooze: () => void;
  onDismiss: () => void;
}) {
  const isMeeting = alert.kind === 'meeting_now';

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${
              alert.joinUrl || isMeeting
                ? 'bg-cobalt/10 text-cobalt'
                : 'bg-orange/10 text-orange'
            }`}
          >
            {alert.joinUrl || isMeeting ? (
              <Video className="h-4 w-4" strokeWidth={1.85} />
            ) : (
              <Bell className="h-4 w-4" strokeWidth={1.85} />
            )}
          </span>
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            {isMeeting
              ? 'Starting now'
              : alert.kind === 'timer_done'
                ? 'Timer finished'
                : alert.kind === 'time_to_leave'
                  ? 'Time to leave'
                  : 'Upcoming'}
          </span>
        </div>

        <div>
          <h2 className="text-[16px] font-semibold leading-snug tracking-tight text-ink">
            {alert.title}
          </h2>
          {alert.subtitle && alert.kind !== 'timer_done' && (
            <p className="mt-0.5 text-[12.5px] text-muted">{alert.subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {alert.joinUrl && (
          <Button
            variant="primary"
            tone="cobalt"
            size="md"
            onClick={() => onJoin(alert)}
          >
            <Video className="h-3.5 w-3.5" strokeWidth={1.75} />
            Join
          </Button>
        )}
        <Button variant="secondary" size="md" onClick={onSnooze}>
          Snooze
        </Button>
        <Button variant="ghost" size="md" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
    </>
  );
}
