import chimeUrl from './assets/beam-chime.wav';
import { clampMinutes, clock, timerData as buildTimerData, timerProgressPercent, type TimerPreset } from './core/timer';
import type { PanelData } from './ui';
import type { BeamApi } from './api';
import type { TimerSnapshot } from '../shared/ipc';

export type TimerDeps = {
  api: () => BeamApi | undefined;
  pill: () => HTMLElement | null;
  wrap: () => HTMLElement | null;
  render: () => void;
  wake: () => void;
  announce: (text: string) => void;
  stamp: () => void;
};

export class TimerView {
  private current: TimerSnapshot = { phase: 'idle', minutes: 0, totalMs: 0, remainingMs: 0, id: 0, alert: false };
  private presetValue: TimerPreset = '25';
  private customValue = '25';
  private chime: HTMLAudioElement | null = null;
  private chimedId = 0;
  private gain = 0.6;

  constructor(private readonly deps: TimerDeps) {}

  get snapshot(): TimerSnapshot {
    return this.current;
  }

  get preset(): TimerPreset {
    return this.presetValue;
  }

  set preset(next: TimerPreset) {
    this.presetValue = next;
  }

  get custom(): string {
    return this.customValue;
  }

  set custom(next: string) {
    this.customValue = next;
  }

  setVolume(volume: number): void {
    this.gain = volume;
  }

  syncCustomMinutes(minutes: number): void {
    const clean = String(clampMinutes(minutes));
    if (this.customValue === clean) return;
    this.customValue = clean;
  }

  data(): PanelData['timer'] {
    return buildTimerData(this.current.phase, this.current.remainingMs, this.presetValue, this.customValue);
  }

  apply(next: TimerSnapshot): void {
    const previous = this.current;
    const phaseChanged = next.phase !== previous.phase;
    this.current = next;
    if (next.phase === 'running' || next.phase === 'paused') {
      if (!phaseChanged && next.totalMs === previous.totalMs) {
        this.patchDigits();
        return;
      }
      this.deps.wake();
      this.deps.render();
      if (phaseChanged) {
        this.deps.announce(
          next.phase === 'paused'
            ? 'Timer paused'
            : `Timer started for ${next.minutes} ${next.minutes === 1 ? 'minute' : 'minutes'}`
        );
      }
      return;
    }
    if (next.phase === 'done') {
      this.deps.render();
      if (next.alert) {
        this.playChime(next.id);
        this.deps.announce('Timer finished');
      }
      return;
    }
    if (phaseChanged) this.deps.render();
  }

  private sendCommand(label: string, run: (api: BeamApi) => Promise<TimerSnapshot | null>): void {
    const api = this.deps.api();
    if (!api) return;
    void run(api)
      .then((snapshot) => {
        if (snapshot) this.apply(snapshot);
      })
      .catch((error: unknown) => console.error(`[timer] ${label} failed`, error));
  }

  start(): void {
    const minutes = this.presetValue === 'custom' ? clampMinutes(this.customValue) : Number(this.presetValue);
    if (this.presetValue === 'custom') this.persistCustom(minutes);
    this.startMinutes(minutes);
  }

  startMinutes(minutes: number): void {
    if (!this.deps.api()) return;
    this.deps.stamp();
    this.sendCommand('start', (api) => api.startTimer(clampMinutes(minutes)));
  }

  saveCustom(raw: unknown): number {
    const minutes = clampMinutes(raw);
    this.customValue = String(minutes);
    this.presetValue = 'custom';
    this.persistCustom(minutes);
    return minutes;
  }

  pause(): void {
    this.sendCommand('pause', (api) => api.pauseTimer());
  }

  resume(): void {
    this.sendCommand('resume', (api) => api.resumeTimer());
  }

  extend(minutes: number): void {
    this.deps.stamp();
    this.sendCommand('extend', (api) => api.extendTimer(minutes));
  }

  cancel(): void {
    this.sendCommand('cancel', (api) => api.cancelTimer());
  }

  dismiss(): void {
    this.sendCommand('dismiss', (api) => api.dismissTimer());
  }

  testChime(): void {
    this.chime ??= new Audio(chimeUrl);
    this.chime.currentTime = 0;
    this.chime.volume = this.gain;
    void this.chime.play().catch((error: unknown) => console.error('[settings] test chime failed', error));
  }

  private persistCustom(minutes: number): void {
    const api = this.deps.api();
    if (!api) return;
    void api.setSettings({ customMinutes: minutes }).catch((error: unknown) => console.error('[timer] save custom failed', error));
  }

  private patchDigits(): void {
    const digits = clock(this.current.remainingMs);
    const pill = this.deps.pill();
    const pillDigits = pill?.querySelector<HTMLElement>('[data-pill-digits]');
    if (pillDigits) pillDigits.textContent = digits;
    const progress = pill?.querySelector<HTMLElement>('[data-pill-progress]');
    if (progress && this.current.totalMs > 0) {
      progress.style.width = `${timerProgressPercent(this.current.totalMs, this.current.remainingMs)}%`;
    }
    const panelDigits = this.deps.wrap()?.querySelector<HTMLElement>('.panel-timer [data-timer-digits]');
    if (panelDigits) panelDigits.textContent = digits;
    pill?.setAttribute('aria-label', `${this.current.phase === 'paused' ? 'Timer paused' : 'Timer'} ${digits} — open panel`);
  }

  private playChime(id: number): void {
    if (id === this.chimedId) return;
    this.chimedId = id;
    this.chime ??= new Audio(chimeUrl);
    this.chime.currentTime = 0;
    this.chime.volume = this.gain;
    const api = this.deps.api();
    void this.chime
      .play()
      .then(() => api?.timerChimed(id, true))
      .catch((error: unknown) => {
        console.error('[timer] chime failed', error);
        api?.timerChimed(id, false);
      });
  }
}
