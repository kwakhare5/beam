import type { AlertKind, QueuedAlert } from './types.ts';

export const ALERT_PRIORITY: Record<AlertKind, 1 | 2 | 3> = {
  timer_done: 1,
  meeting_now: 1,
  time_to_leave: 2,
  upcoming_reminder: 3,
};

function effectiveTriggerMs(alert: QueuedAlert): number {
  return alert.snoozedUntilMs ?? alert.triggerAtMs;
}

function isDueAt(alert: QueuedAlert, nowMs: number): boolean {
  return alert.status !== 'dismissed' && effectiveTriggerMs(alert) <= nowMs;
}

function compareDueAlerts(a: QueuedAlert, b: QueuedAlert): number {
  if (a.priority !== b.priority) {
    return a.priority - b.priority;
  }
  if (a.triggerAtMs !== b.triggerAtMs) {
    return a.triggerAtMs - b.triggerAtMs;
  }
  const effDiff = effectiveTriggerMs(a) - effectiveTriggerMs(b);
  if (effDiff !== 0) {
    return effDiff;
  }
  return a.id.localeCompare(b.id);
}

function compareFutureAlerts(a: QueuedAlert, b: QueuedAlert): number {
  const effDiff = effectiveTriggerMs(a) - effectiveTriggerMs(b);
  if (effDiff !== 0) {
    return effDiff;
  }
  if (a.priority !== b.priority) {
    return a.priority - b.priority;
  }
  return a.id.localeCompare(b.id);
}

function reconcileQueue(queue: QueuedAlert[], nowMs: number): QueuedAlert[] {
  const due: QueuedAlert[] = [];
  const future: QueuedAlert[] = [];
  const dismissed: QueuedAlert[] = [];

  for (const item of queue) {
    if (item.status === 'dismissed') {
      dismissed.push({ ...item });
    } else if (isDueAt(item, nowMs)) {
      due.push({ ...item });
    } else {
      future.push({ ...item, status: 'queued' });
    }
  }

  due.sort(compareDueAlerts);
  future.sort(compareFutureAlerts);

  const normalizedDue = due.map((item, idx) => ({
    ...item,
    status: (idx === 0 ? 'active' : 'queued') as QueuedAlert['status'],
  }));

  return [...normalizedDue, ...future, ...dismissed];
}

/**
 * Inserts or replaces an alert by id, sorts due alerts by priority then trigger time,
 * and marks only the first due alert as 'active'.
 */
export function enqueueAlert(
  queue: QueuedAlert[],
  input: Omit<QueuedAlert, 'priority' | 'status'>,
  nowMs: number = Date.now()
): QueuedAlert[] {
  const filtered = queue.filter((item) => item.id !== input.id);
  const nextAlert: QueuedAlert = {
    ...input,
    priority: ALERT_PRIORITY[input.kind],
    status: 'queued',
  };
  return reconcileQueue([...filtered, nextAlert], nowMs);
}

/**
 * Returns the single highest-priority alert that is due at nowMs, or null.
 */
export function getActiveAlert(
  queue: QueuedAlert[],
  nowMs: number
): QueuedAlert | null {
  const reconciled = reconcileQueue(queue, nowMs);
  return reconciled.find((item) => item.status === 'active') ?? null;
}

/**
 * Returns how many due alerts are waiting behind the active alert at nowMs.
 */
export function getPendingCount(queue: QueuedAlert[], nowMs: number): number {
  const dueCount = queue.filter((item) => isDueAt(item, nowMs)).length;
  return Math.max(0, dueCount - 1);
}

/**
 * Snoozes the currently active alert for snoozeMinutes and promotes the next due alert.
 */
export function snoozeActiveAlert(
  queue: QueuedAlert[],
  snoozeMinutes: number,
  nowMs: number
): QueuedAlert[] {
  const active = getActiveAlert(queue, nowMs);
  if (!active) {
    return reconcileQueue(queue, nowMs);
  }

  const snoozedUntilMs = nowMs + Math.max(1, snoozeMinutes) * 60_000;
  const updated = queue.map((item) =>
    item.id === active.id
      ? { ...item, snoozedUntilMs, status: 'queued' as const }
      : item
  );
  return reconcileQueue(updated, nowMs);
}

/**
 * Dismisses the currently active alert and promotes the next due alert.
 */
export function dismissActiveAlert(
  queue: QueuedAlert[],
  nowMs: number
): QueuedAlert[] {
  const active = getActiveAlert(queue, nowMs);
  if (!active) {
    return reconcileQueue(queue, nowMs);
  }

  const updated = queue.map((item) =>
    item.id === active.id ? { ...item, status: 'dismissed' as const } : item
  );
  return reconcileQueue(updated, nowMs);
}
