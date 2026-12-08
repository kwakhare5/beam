import type { TimerSnapshot } from '../shared/ipc';

const MINUTE_MS = 60_000;

type TimerAlert = { id: number; minutes: number };

export class BeamTimer {
  private phase: TimerSnapshot['phase'] = 'idle';
  private deadline = 0;
  private totalMs = 0;
  private pausedRemainingMs = 0;
  private minutes = 0;
  private id = 0;
  private displayed = -1;
  private ticker: NodeJS.Timeout | null = null;

  constructor(
    private readonly onChange: (snapshot: TimerSnapshot) => void,
    private readonly onDone: (alert: TimerAlert) => void
  ) {}

  snapshot(alert = false): TimerSnapshot {
    const remainingMs =
      this.phase === 'running'
        ? Math.max(0, this.deadline - Date.now())
        : this.phase === 'paused'
          ? this.pausedRemainingMs
          : 0;
    return {
      phase: this.phase,
      minutes: this.minutes,
      totalMs: this.totalMs,
      remainingMs,
      id: this.id,
      alert
    };
  }

  start(minutes: number): TimerSnapshot {
    this.stopTicker();
    this.id += 1;
    this.minutes = minutes;
    this.totalMs = minutes * MINUTE_MS;
    this.pausedRemainingMs = 0;
    this.phase = 'running';
    this.deadline = Date.now() + this.totalMs;
    this.displayed = this.secondsLeft();
    this.startTicker();
    const snapshot = this.snapshot();
    this.onChange(snapshot);
    return snapshot;
  }

  pause(): TimerSnapshot {
    if (this.phase !== 'running') return this.snapshot();
    this.pausedRemainingMs = Math.max(0, this.deadline - Date.now());
    this.stopTicker();
    this.deadline = 0;
    this.phase = 'paused';
    const snapshot = this.snapshot();
    this.onChange(snapshot);
    return snapshot;
  }

  resume(): TimerSnapshot {
    if (this.phase !== 'paused') return this.snapshot();
    this.deadline = Date.now() + this.pausedRemainingMs;
    this.pausedRemainingMs = 0;
    this.phase = 'running';
    this.displayed = this.secondsLeft();
    this.startTicker();
    const snapshot = this.snapshot();
    this.onChange(snapshot);
    return snapshot;
  }

  extend(minutes: number): TimerSnapshot {
    const addMs = minutes * MINUTE_MS;
    if (this.phase === 'running') {
      this.deadline += addMs;
      const remaining = Math.max(0, this.deadline - Date.now());
      this.totalMs = Math.max(this.totalMs, remaining);
      this.displayed = this.secondsLeft();
      const snapshot = this.snapshot();
      this.onChange(snapshot);
      return snapshot;
    }
    if (this.phase === 'paused') {
      this.pausedRemainingMs += addMs;
      this.totalMs = Math.max(this.totalMs, this.pausedRemainingMs);
      const snapshot = this.snapshot();
      this.onChange(snapshot);
      return snapshot;
    }
    return this.start(minutes);
  }

  cancel(): TimerSnapshot {
    if (this.phase !== 'running' && this.phase !== 'paused') return this.snapshot();
    this.stopTicker();
    this.phase = 'idle';
    this.deadline = 0;
    this.totalMs = 0;
    this.pausedRemainingMs = 0;
    const snapshot = this.snapshot();
    this.onChange(snapshot);
    return snapshot;
  }

  dismiss(): TimerSnapshot {
    if (this.phase !== 'done') return this.snapshot();
    this.phase = 'idle';
    this.deadline = 0;
    this.totalMs = 0;
    this.pausedRemainingMs = 0;
    const snapshot = this.snapshot();
    this.onChange(snapshot);
    return snapshot;
  }

  dispose(): void {
    this.stopTicker();
  }

  private secondsLeft(): number {
    return Math.max(0, Math.ceil((this.deadline - Date.now()) / 1000));
  }

  private startTicker(): void {
    this.ticker = setInterval(this.tick, 200);
    this.ticker.unref();
  }

  private tick = (): void => {
    if (this.phase !== 'running') return;
    if (Date.now() >= this.deadline) {
      this.complete();
      return;
    }
    const seconds = this.secondsLeft();
    if (seconds === this.displayed) return;
    this.displayed = seconds;
    this.onChange(this.snapshot());
  };

  private complete(): void {
    this.stopTicker();
    this.phase = 'done';
    this.deadline = 0;
    this.pausedRemainingMs = 0;
    this.onChange(this.snapshot(true));
    this.onDone({ id: this.id, minutes: this.minutes });
  }

  private stopTicker(): void {
    if (this.ticker === null) return;
    clearInterval(this.ticker);
    this.ticker = null;
  }
}
