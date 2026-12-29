import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBeamDatabase } from '../db/client.ts';
import { AlertService } from '../services/alert-service.ts';
import { TimerService } from '../services/timer-service.ts';

const tempDirs: string[] = [];

function makeTempDb(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-timer-alert-'));
  tempDirs.push(dir);
  return join(dir, 'beam.db');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('TimerService & AlertService', () => {
  it('delivers an elapsed timer before reset or replacement', () => {
    vi.useFakeTimers();
    const db = openBeamDatabase(makeTempDb());
    const completed = vi.fn();
    const timer = new TimerService(db, undefined, completed);
    try {
      vi.setSystemTime(1000);
      timer.start(1, 'First');
      vi.setSystemTime(61_001);
      timer.reset();
      expect(completed).toHaveBeenCalledOnce();
      timer.start(1, 'Second');
      vi.setSystemTime(121_002);
      timer.start(1, 'Third');
      expect(completed).toHaveBeenCalledTimes(2);
      expect(timer.getState().label).toBe('Third');
    } finally {
      timer.stop();
      db.close();
      vi.useRealTimers();
    }
  });
  it('delivers completion if pause is requested after the deadline before a tick', () => {
    const db = openBeamDatabase(makeTempDb());
    const completed = vi.fn();
    const timer = new TimerService(db, undefined, completed);
    try {
      timer.start(1, 'Synthetic', 1000);
      timer.toggle(61_001);
      expect(completed).toHaveBeenCalledOnce();
      expect(timer.getState(61_001).running).toBe(false);
      timer.tick(62_000);
      expect(completed).toHaveBeenCalledOnce();
    } finally {
      timer.stop();
      db.close();
    }
  });
  it('ignores stale join actions and opens the stored link for an existing alert', () => {
    const db = openBeamDatabase(makeTempDb());
    try {
    const openExternal = vi.fn();
    const alerts = new AlertService(db, undefined, openExternal);
    const now = 1_700_000_000_000;
    alerts.enqueue({ id: 'meeting', kind: 'meeting_now', title: 'Meeting', subtitle: '', joinUrl: 'https://meet.google.com/synthetic', triggerAtMs: now }, now);
    const active = alerts.list().find((alert) => alert.id === 'meeting')!;
    const stale = alerts.join({ ...active, id: 'stale', joinUrl: 'https://example.com/stale' }, now);
    expect(stale.joined).toBe(false);
    expect(openExternal).not.toHaveBeenCalled();
    expect(alerts.list().find((alert) => alert.id === 'meeting')?.status).toBe('active');
    const joined = alerts.join({ ...active, joinUrl: 'https://example.com/changed' }, now);
    expect(joined.joined).toBe(true);
    expect(openExternal).toHaveBeenCalledOnce();
    expect(openExternal).toHaveBeenCalledWith('https://meet.google.com/synthetic');
    } finally {
      db.close();
    }
  });

  it('persists deadline-based timer across restart and fires completion once', () => {
    const dbPath = makeTempDb();
    const db1 = openBeamDatabase(dbPath);
    const t0 = 1_700_000_000_000;
    const svc1 = new TimerService(db1);
    const started = svc1.start(10, 'Deep Work', t0);
    expect(started.running).toBe(true);
    expect(started.deadlineMs).toBe(t0 + 600_000);
    db1.close();

    const db2 = openBeamDatabase(dbPath);
    const onCompleted = vi.fn();
    const svc2 = new TimerService(db2, undefined, onCompleted);
    const mid = svc2.getState(t0 + 120_000);
    expect(mid.running).toBe(true);
    expect(mid.remainingSec).toBe(480);

    expect(svc2.tick(t0 + 600_500)).toBe(true);
    expect(onCompleted).toHaveBeenCalledWith('Deep Work', t0 + 600_500);
    expect(svc2.tick(t0 + 601_500)).toBe(false);
    db2.close();
  });

  it('persists alert_queue, prioritizes due alerts, snoozes, and dismisses', () => {
    const db = openBeamDatabase(makeTempDb());
    const openExternal = vi.fn();
    const alerts = new AlertService(db, undefined, openExternal);
    const t0 = 1_700_000_000_000;

    alerts.enqueue(
      { id: 'reminder', kind: 'upcoming_reminder', title: 'Upcoming sync', subtitle: 'In 10m', triggerAtMs: t0 - 1000 },
      t0,
    );
    alerts.enqueue(
      {
        id: 'meet',
        kind: 'meeting_now',
        title: 'Standup',
        subtitle: 'Meet',
        joinUrl: 'https://meet.google.com/abc',
        triggerAtMs: t0 - 500,
      },
      t0,
    );

    const active1 = alerts.list().find((a) => a.status === 'active');
    expect(active1?.id).toBe('meet');

    alerts.snooze(5, t0);
    const active2 = alerts.list().find((a) => a.status === 'active');
    expect(active2?.id).toBe('reminder');

    alerts.join(
      {
        id: 'meet',
        kind: 'meeting_now',
        priority: 1,
        title: 'Standup',
        subtitle: 'Meet',
        joinUrl: 'https://meet.google.com/abc',
        triggerAtMs: t0 - 500,
        status: 'active',
      },
      t0,
    );
    expect(openExternal).toHaveBeenCalledWith('https://meet.google.com/abc');

    alerts.enqueue(
      { id: 'timer-1', kind: 'timer_done', title: 'Done', subtitle: '', triggerAtMs: t0 + 100 },
      t0 + 200,
    );
    alerts.join(
      {
        id: 'reminder',
        kind: 'upcoming_reminder',
        priority: 3,
        title: 'Upcoming sync',
        subtitle: 'In 10m',
        triggerAtMs: t0 - 1000,
        status: 'queued',
      },
      t0 + 200,
    );
    const afterJoin = alerts.list();
    expect(afterJoin.find((a) => a.id === 'reminder')?.status).toBe('dismissed');
    expect(afterJoin.find((a) => a.id === 'timer-1')?.status).toBe('active');
    db.close();
  });
});
