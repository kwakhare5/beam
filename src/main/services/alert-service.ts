import {
  dismissActiveAlert,
  enqueueAlert,
  getActiveAlert,
  snoozeActiveAlert,
} from '../../core/alert-queue.ts';
import type { AlertKind, QueuedAlert } from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';

interface AlertRow {
  id: string;
  kind: string;
  priority: number;
  title: string;
  subtitle: string | null;
  join_url: string | null;
  trigger_at: number;
  snoozed_until: number | null;
  status: string;
}

function toAlert(row: AlertRow): QueuedAlert {
  return {
    id: row.id,
    kind: row.kind as AlertKind,
    priority: (row.priority === 1 || row.priority === 2 || row.priority === 3
      ? row.priority
      : 3) as 1 | 2 | 3,
    title: row.title,
    subtitle: row.subtitle ?? '',
    joinUrl: row.join_url ?? undefined,
    triggerAtMs: row.trigger_at,
    snoozedUntilMs: row.snoozed_until ?? undefined,
    status: (row.status as QueuedAlert['status']) || 'queued',
  };
}

/**
 * Main-owned non-stacking Priority Alert Queue persisted in SQLite (`alert_queue`).
 */
export class AlertService {
  private readonly listStmt;
  private readonly clearStmt;
  private readonly insertStmt;
  private readonly clearCalendarPrefixStmt;
  private ticker: ReturnType<typeof setInterval> | null = null;
  private lastEmittedActiveId: string | null = null;
  private cachedAlerts: QueuedAlert[] = [];
  private hasPendingAlerts = false;

  constructor(
    private readonly db: BeamDatabase,
    private readonly onChanged: (alerts: QueuedAlert[]) => void = () => {},
    private readonly openExternal: (url: string) => void = () => {},
  ) {
    this.listStmt = this.db.prepare(
      'SELECT id, kind, priority, title, subtitle, join_url, trigger_at, snoozed_until, status FROM alert_queue ORDER BY priority ASC, trigger_at ASC',
    );
    this.clearStmt = this.db.prepare('DELETE FROM alert_queue');
    this.clearCalendarPrefixStmt = this.db.prepare(
      "DELETE FROM alert_queue WHERE id LIKE 'cal-%' AND status != 'dismissed'",
    );
    this.insertStmt = this.db.prepare(
      'INSERT INTO alert_queue (id, kind, priority, title, subtitle, join_url, trigger_at, snoozed_until, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    this.list();
  }

  startMonitor(): void {
    if (this.ticker) return;
    this.ticker = setInterval(() => {
      if (!this.hasPendingAlerts) return;
      const current = this.cachedAlerts;
      const active = getActiveAlert(current, Date.now());
      const activeId = active?.id ?? null;
      if (activeId !== this.lastEmittedActiveId) {
        this.lastEmittedActiveId = activeId;
        this.onChanged(current);
      }
    }, 5000);
    this.ticker.unref();
  }

  stop(): void {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
  }

  list(): QueuedAlert[] {
    const rows = this.listStmt.all() as AlertRow[];
    const alerts = rows.map(toAlert);
    this.updateCache(alerts);
    return alerts;
  }

  enqueue(
    input: Omit<QueuedAlert, 'priority' | 'status'>,
    nowMs: number = Date.now(),
  ): QueuedAlert[] {
    const next = enqueueAlert(this.list(), input, nowMs);
    this.replaceAll(next);
    this.emit(next, nowMs);
    return next;
  }

  replaceCalendarAlerts(
    inputs: Array<Omit<QueuedAlert, 'priority' | 'status'>>,
    nowMs: number = Date.now(),
  ): QueuedAlert[] {
    const existing = this.list();
    const preservedDismissed = new Map(
      existing
        .filter((a) => a.id.startsWith('cal-') && (a.status === 'dismissed' || a.snoozedUntilMs))
        .map((a) => [a.id, a]),
    );

    const nonCal = existing.filter((a) => !a.id.startsWith('cal-'));
    let next = nonCal;
    for (const input of inputs) {
      const prev = preservedDismissed.get(input.id);
      if (prev?.status === 'dismissed') {
        next = [...next, prev];
        continue;
      }
      next = enqueueAlert(
        next,
        {
          ...input,
          snoozedUntilMs: prev?.snoozedUntilMs,
        },
        nowMs,
      );
    }

    this.replaceAll(next);
    this.emit(next, nowMs);
    return next;
  }

  join(alert: QueuedAlert, nowMs: number = Date.now()): QueuedAlert[] {
    if (alert.joinUrl) {
      this.openExternal(alert.joinUrl);
    }
    const existing = this.list();
    if (!existing.some((a) => a.id === alert.id)) {
      return this.dismiss(nowMs);
    }
    const next = existing.map((a) =>
      a.id === alert.id ? { ...a, status: 'dismissed' as const } : a,
    );
    this.replaceAll(next);
    this.emit(next, nowMs);
    return next;
  }

  snooze(minutes: number = 5, nowMs: number = Date.now()): QueuedAlert[] {
    const next = snoozeActiveAlert(this.list(), minutes, nowMs);
    this.replaceAll(next);
    this.emit(next, nowMs);
    return next;
  }

  dismiss(nowMs: number = Date.now()): QueuedAlert[] {
    const next = dismissActiveAlert(this.list(), nowMs);
    this.replaceAll(next);
    this.emit(next, nowMs);
    return next;
  }

  triggerTest(kind: AlertKind = 'time_to_leave', nowMs: number = Date.now()): QueuedAlert[] {
    const input: Omit<QueuedAlert, 'priority' | 'status'> =
      kind === 'timer_done'
        ? {
            id: `test-timer-${nowMs}`,
            kind: 'timer_done',
            title: '25m timer is up',
            subtitle: 'Timer finished',
            triggerAtMs: nowMs - 200,
          }
        : kind === 'meeting_now'
          ? {
              id: `test-meet-${nowMs}`,
              kind: 'meeting_now',
              title: 'Meeting starting now',
              subtitle: 'Google Meet',
              joinUrl: 'https://meet.google.com',
              triggerAtMs: nowMs - 200,
            }
          : {
              id: `test-leave-${nowMs}`,
              kind: 'time_to_leave',
              title: 'Leave in 10m',
              subtitle: '18m drive · +10m early',
              triggerAtMs: nowMs - 200,
            };
    return this.enqueue(input, nowMs);
  }

  private emit(alerts: QueuedAlert[], nowMs: number): void {
    this.lastEmittedActiveId = getActiveAlert(alerts, nowMs)?.id ?? null;
    this.onChanged(alerts);
  }

  private updateCache(alerts: QueuedAlert[]): void {
    this.cachedAlerts = alerts;
    this.hasPendingAlerts = alerts.some((item) => item.status !== 'dismissed');
  }

  private replaceAll(alerts: QueuedAlert[]): void {
    const tx = this.db.transaction((rows: QueuedAlert[]) => {
      this.clearStmt.run();
      for (const item of rows) {
        this.insertStmt.run(
          item.id,
          item.kind,
          item.priority,
          item.title,
          item.subtitle ?? null,
          item.joinUrl ?? null,
          item.triggerAtMs,
          item.snoozedUntilMs ?? null,
          item.status,
        );
      }
    });
    tx(alerts);
    this.updateCache(alerts);
  }
}
