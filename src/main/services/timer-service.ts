import type { ActiveTimerState } from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';

interface TimerRow {
  label: string;
  total_sec: number;
  remaining_sec: number;
  running: number;
  deadline_ms: number | null;
}

const DEFAULT_TIMER: ActiveTimerState = {
  label: 'Focus',
  totalSec: 25 * 60,
  remainingSec: 25 * 60,
  running: false,
};

/**
 * Main-owned countdown timer persisted in SQLite (`timer_state`) using a deadline timestamp
 * so Windows sleep or renderer reloads never lose or drift the countdown.
 */
export class TimerService {
  private readonly getStmt;
  private readonly upsertStmt;
  private state: ActiveTimerState;
  private checkInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly db: BeamDatabase,
    private readonly onChanged: (state: ActiveTimerState) => void = () => {},
    private readonly onCompleted: (label: string, finishedAtMs: number) => void = () => {},
  ) {
    this.getStmt = this.db.prepare(
      'SELECT label, total_sec, remaining_sec, running, deadline_ms FROM timer_state WHERE id = 1',
    );
    this.upsertStmt = this.db.prepare(
      'INSERT INTO timer_state (id, label, total_sec, remaining_sec, running, deadline_ms) VALUES (1, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET label = excluded.label, total_sec = excluded.total_sec, remaining_sec = excluded.remaining_sec, running = excluded.running, deadline_ms = excluded.deadline_ms',
    );
    this.state = this.load();
    if (this.state.running) {
      this.ensureMonitor();
    }
  }

  startMonitor(): void {
    if (!this.state.running) return;
    this.ensureMonitor();
    this.tick();
  }

  private ensureMonitor(): void {
    if (this.checkInterval || !this.state.running) return;
    this.checkInterval = setInterval(() => {
      this.tick();
    }, 1000);
    this.checkInterval.unref();
  }

  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  getState(nowMs: number = Date.now()): ActiveTimerState {
    if (this.state.running && this.state.deadlineMs) {
      const rem = Math.max(0, Math.ceil((this.state.deadlineMs - nowMs) / 1000));
      return { ...this.state, remainingSec: rem };
    }
    return { ...this.state };
  }

  start(minutes: number, label = 'Focus', nowMs: number = Date.now()): ActiveTimerState {
    if (this.state.running && this.state.deadlineMs && nowMs >= this.state.deadlineMs) this.tick(nowMs);
    const secs = Math.max(1, Math.round(minutes * 60));
    const cleanLabel = label.trim() || 'Focus';
    this.state = {
      label: cleanLabel,
      totalSec: secs,
      remainingSec: secs,
      running: true,
      deadlineMs: nowMs + secs * 1000,
    };
    this.save();
    this.ensureMonitor();
    this.onChanged(this.getState(nowMs));
    return this.getState(nowMs);
  }

  toggle(nowMs: number = Date.now()): ActiveTimerState {
    if (this.state.running && this.state.deadlineMs && nowMs >= this.state.deadlineMs) {
      this.tick(nowMs);
      return this.getState(nowMs);
    }
    if (this.state.running && this.state.deadlineMs) {
      const rem = Math.max(0, Math.ceil((this.state.deadlineMs - nowMs) / 1000));
      this.state = {
        ...this.state,
        remainingSec: rem,
        running: false,
        deadlineMs: undefined,
      };
      this.stop();
    } else {
      const baseRemaining =
        this.state.remainingSec <= 0 ? this.state.totalSec : this.state.remainingSec;
      this.state = {
        ...this.state,
        remainingSec: baseRemaining,
        running: true,
        deadlineMs: nowMs + baseRemaining * 1000,
      };
      this.ensureMonitor();
    }
    this.save();
    this.onChanged(this.getState(nowMs));
    return this.getState(nowMs);
  }

  reset(): ActiveTimerState {
    const nowMs = Date.now();
    if (this.state.running && this.state.deadlineMs && nowMs >= this.state.deadlineMs) this.tick(nowMs);
    this.state = {
      ...this.state,
      remainingSec: this.state.totalSec,
      running: false,
      deadlineMs: undefined,
    };
    this.stop();
    this.save();
    this.onChanged(this.getState());
    return this.getState();
  }

  tick(nowMs: number = Date.now()): boolean {
    if (!this.state.running || !this.state.deadlineMs) {
      this.stop();
      return false;
    }
    if (nowMs < this.state.deadlineMs) return false;

    const completedLabel = this.state.label;
    this.state = {
      ...this.state,
      remainingSec: 0,
      running: false,
      deadlineMs: undefined,
    };
    this.stop();
    this.save();
    this.onChanged(this.getState(nowMs));
    this.onCompleted(completedLabel, nowMs);
    return true;
  }

  private load(): ActiveTimerState {
    const row = this.getStmt.get() as TimerRow | undefined;
    if (!row) return { ...DEFAULT_TIMER };
    return {
      label: row.label || DEFAULT_TIMER.label,
      totalSec: Math.max(1, row.total_sec),
      remainingSec: Math.max(0, row.remaining_sec),
      running: row.running === 1,
      deadlineMs: row.deadline_ms ?? undefined,
    };
  }

  private save(): void {
    this.upsertStmt.run(
      this.state.label,
      this.state.totalSec,
      this.state.remainingSec,
      this.state.running ? 1 : 0,
      this.state.deadlineMs ?? null,
    );
  }
}
