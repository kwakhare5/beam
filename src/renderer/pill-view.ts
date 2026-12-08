import { bindMarquee, pill, transportControls } from './ui';
import { MASCOTS } from './ui/shared/mascots';
import { clock, timerProgressPercent } from './core/timer';
import { fileLabel } from './files';
import { QuietTimer, QUIET_AFTER, QUIET_RETURN } from './quiet';
import type { BeamApi } from './api';
import type { MusicState, ShelfFile, TimerSnapshot } from '../shared/ipc';

export type PillDeps = {
  api: () => BeamApi | undefined;
  isOpen: () => boolean;
  music: () => MusicState | null;
  timer: () => TimerSnapshot;
  announce: (text: string) => void;
  stampMusic: () => void;
  cancelTimer: () => void;
  dismissTimer: () => void;
};

/** Owns the floating capsule DOM, quiet auto-hide state, and pointer window drag. */
export class PillView {
  private readonly pillEl: HTMLElement | null;
  private readonly quiet: QuietTimer;
  private shelfCount = 0;
  private shelfMissing = false;
  private helperOk = true;
  private override: { state: string; label: string } | null = null;
  private pillHovered = false;
  private cursorNear = false;
  private lastReportedQuiet = false;
  private lastMusicKey = '';
  private suppressClick = false;
  private reportSizeFn: () => void = () => {};

  constructor(private readonly deps: PillDeps, app: HTMLElement | null) {
    if (app) {
      app.innerHTML = pill({ state: 'idle', title: 'Beam' });
    }
    this.pillEl = app?.querySelector<HTMLElement>('.pill') ?? null;
    this.quiet = new QuietTimer(() => this.quietEligible(), () => this.render());
  }

  get element(): HTMLElement | null {
    return this.pillEl;
  }

  focus(): void {
    this.pillEl?.focus({ preventScroll: true });
  }

  reportSize(): void {
    this.reportSizeFn();
  }

  wake(): void {
    this.quiet.wake();
  }

  scheduleQuiet(delay = QUIET_AFTER): void {
    this.quiet.schedule(delay);
  }

  setOverride(state: string, label: string): void {
    this.wake();
    this.override = { state, label };
    this.render();
  }

  clearOverride(): void {
    this.override = null;
    this.quiet.reset();
    this.render();
  }

  setFiles(files: ShelfFile[]): void {
    this.shelfCount = files.length;
    this.shelfMissing = files.some((file) => file.missing);
  }

  setHelperOk(ok: boolean): void {
    this.helperOk = ok;
    if (!ok) this.quiet.forceIdle();
    else this.scheduleQuiet();
  }

  setCursorNear(near: boolean): void {
    this.cursorNear = near;
    if (near) this.wake();
    else this.scheduleQuiet(QUIET_RETURN);
  }

  applyMusic(state: MusicState | null, apply: (next: MusicState | null) => void): void {
    const nextKey = state ? `${state.title}\0${state.artist}\0${state.playing}` : '';
    const changed = nextKey !== this.lastMusicKey;
    this.lastMusicKey = nextKey;
    if (changed && state) this.quiet.forceIdle();
    apply(state);
    if (changed) this.scheduleQuiet(state ? QUIET_AFTER : QUIET_RETURN);
  }

  render(): void {
    if (!this.pillEl) return;
    const track = this.deps.music();
    const snap = this.deps.timer();
    const timerState = snap.phase === 'running' || snap.phase === 'paused' ? 'timer' : snap.phase === 'done' ? 'done' : null;
    const canQuiet = this.helperOk && !this.override && !timerState;
    const quietState = canQuiet && this.quiet.active && !this.pillHovered;
    const baseState = this.helperOk
      ? this.override?.state ??
        timerState ??
        (track ? (track.playing ? 'playing' : 'paused') : this.shelfCount > 0 ? 'files' : 'idle')
      : 'error';
    const state = quietState ? 'quiet' : baseState;
    const label = this.helperOk
      ? this.override?.label ??
        (snap.phase === 'done'
          ? 'Done'
          : snap.phase === 'running' || snap.phase === 'paused'
            ? ''
            : track
              ? track.title || track.artist || 'Music'
              : this.shelfCount > 0
                ? fileLabel(this.shelfCount)
                : 'Beam')
      : 'Connection lost';
    const musicVisual = this.helperOk && Boolean(track) && (baseState === 'playing' || baseState === 'paused');

    this.pillEl.dataset.state = state;
    if (baseState === 'timer' && snap.phase === 'paused') {
      this.pillEl.dataset.paused = 'true';
    } else {
      delete this.pillEl.dataset.paused;
    }
    if (quietState !== this.lastReportedQuiet) {
      this.lastReportedQuiet = quietState;
      this.deps.api()?.setPillQuiet(quietState);
    }

    this.setMark(musicVisual && track ? track.art : null);
    this.setPip(
      !this.helperOk
        ? 'danger'
        : this.shelfMissing
          ? 'danger'
          : musicVisual && track
            ? track.playing
              ? 'playing'
              : 'paused'
            : baseState === 'timer' && track
              ? track.playing
                ? 'playing'
                : 'paused'
              : null
    );
    this.renderSlot(baseState, label, snap.remainingMs);
    this.renderProgress(baseState, snap);
    this.renderControls(baseState, track);
    this.renderX(baseState);

    this.pillEl.setAttribute(
      'role',
      baseState === 'playing' || baseState === 'paused' || baseState === 'timer' || baseState === 'done' ? 'group' : 'button'
    );
    this.pillEl.setAttribute(
      'aria-label',
      !this.helperOk
        ? 'Connection lost — open panel'
        : baseState === 'playing' || baseState === 'paused'
          ? `${track!.playing ? 'Playing' : 'Paused'} ${track!.title} — open panel`
          : baseState === 'timer'
            ? `${snap.phase === 'paused' ? 'Timer paused' : 'Timer'} ${clock(snap.remainingMs)} — open panel`
            : baseState === 'done'
              ? 'Timer finished — open panel'
              : baseState === 'files'
                ? `${fileLabel(this.shelfCount)} — open panel`
                : 'Beam — open panel'
    );
    this.deps.announce(
      !this.helperOk
        ? 'Connection lost'
        : quietState
          ? ''
          : baseState === 'playing' || baseState === 'paused'
            ? `${track!.playing ? 'Playing' : 'Paused'} ${track!.title}`
            : baseState === 'files'
              ? fileLabel(this.shelfCount)
              : ''
    );
  }

  bind(app: HTMLElement, beam: BeamApi): void {
    app.addEventListener('click', (event) => {
      if (this.suppressClick) {
        this.suppressClick = false;
        return;
      }
      const action = (event.target as Element).closest<HTMLElement>('.pill [data-action]')?.dataset.action;
      if (action === 'panel') {
        beam.openPanel();
        return;
      }
      if (action === 'pill-timer-cancel') {
        this.deps.cancelTimer();
        this.scheduleQuiet();
        return;
      }
      if (action === 'pill-timer-dismiss') {
        this.deps.dismissTimer();
        this.scheduleQuiet();
        return;
      }
      if (action === 'prev' || action === 'toggle' || action === 'next') {
        this.deps.stampMusic();
        void beam.musicCommand(action).catch((error: unknown) => console.error('[music] command failed', error));
        return;
      }
      if (!this.deps.isOpen() && !document.body.classList.contains('is-closing') && !(event.target as Element).closest('button')) {
        beam.openPanel();
      }
    });

    const el = this.pillEl;
    if (!el) return;
    el.draggable = false;
    el.querySelectorAll('img').forEach((image) => {
      image.draggable = false;
    });
    el.addEventListener('pointerenter', () => {
      this.pillHovered = true;
      this.wake();
    });
    el.addEventListener('pointerleave', () => {
      this.pillHovered = false;
      this.scheduleQuiet(QUIET_RETURN);
    });
    el.addEventListener('focusin', () => this.wake());
    el.addEventListener('focusout', () => this.scheduleQuiet(QUIET_RETURN));

    let sizeFrame = 0;
    this.reportSizeFn = (): void => {
      if (sizeFrame !== 0) return;
      sizeFrame = requestAnimationFrame(() => {
        sizeFrame = 0;
        if (!this.pillEl || this.deps.isOpen()) return;
        const rect = this.pillEl.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return;
        beam.setPillSize(Math.round(rect.width), Math.round(rect.height));
      });
    };
    const pillObserver = new ResizeObserver(() => this.reportSizeFn());
    pillObserver.observe(el);
    this.reportSizeFn();

    let press: { id: number; x: number; y: number; dragging: boolean } | null = null;
    el.addEventListener('contextmenu', (event) => {
      if (this.deps.isOpen() || document.body.classList.contains('is-closing')) return;
      event.preventDefault();
      this.wake();
      beam.showPillMenu();
    });
    el.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      if (this.deps.isOpen() || document.body.classList.contains('is-closing')) return;
      if ((event.target as Element).closest('button')) return;
      this.wake();
      this.suppressClick = false;
      press = { id: event.pointerId, x: event.screenX, y: event.screenY, dragging: false };
      el.setPointerCapture(event.pointerId);
    });
    el.addEventListener('pointermove', (event) => {
      if (!press || event.pointerId !== press.id) return;
      if (!press.dragging) {
        if (Math.hypot(event.screenX - press.x, event.screenY - press.y) < 4) return;
        press.dragging = true;
        beam.beginWindowDrag(event.screenX, event.screenY);
        return;
      }
      beam.moveWindowDrag(event.screenX, event.screenY, event.shiftKey);
    });
    const endPress = (event: PointerEvent): void => {
      if (!press || event.pointerId !== press.id) return;
      if (press.dragging) {
        beam.endWindowDrag(event.screenX, event.screenY, event.shiftKey);
        this.suppressClick = true;
      }
      press = null;
    };
    el.addEventListener('pointerup', endPress);
    el.addEventListener('pointercancel', endPress);
  }

  private quietEligible(): boolean {
    return (
      this.helperOk &&
      this.deps.timer().phase === 'idle' &&
      !this.override &&
      !this.pillHovered &&
      !this.cursorNear &&
      !this.pillEl?.matches(':hover') &&
      !this.pillEl?.matches(':focus, :focus-within') &&
      !this.deps.isOpen()
    );
  }

  private setPip(state: 'playing' | 'paused' | 'danger' | null): void {
    const wrap = this.pillEl?.querySelector('.mascot-wrap');
    if (!wrap) return;
    let pip = wrap.querySelector<HTMLElement>('.media-pip');
    if (!state) {
      pip?.remove();
      return;
    }
    if (!pip) {
      pip = document.createElement('span');
      pip.setAttribute('aria-hidden', 'true');
      wrap.appendChild(pip);
    }
    pip.className = `media-pip ${state}`;
  }

  private setMark(art: string | null): void {
    const mark = this.pillEl?.querySelector<HTMLImageElement>('.mascot');
    if (!mark) return;
    mark.classList.toggle('pill-art', Boolean(art));
    mark.classList.remove('art-fallback-img');
    delete mark.dataset.fallback;
    mark.src = art ?? MASCOTS.master;
  }

  private renderControls(state: string, track: MusicState | null): void {
    if (!this.pillEl) return;
    const show = Boolean(track) && (state === 'playing' || state === 'paused');
    const existing = this.pillEl.querySelector<HTMLElement>('.pill-controls');
    if (!show) {
      existing?.remove();
      return;
    }
    const toggle = existing?.querySelector<HTMLButtonElement>('[data-action="toggle"]');
    if (toggle && (toggle.getAttribute('aria-label') === 'Pause') === track!.playing) return;
    const markup = transportControls(track!.playing);
    if (existing) existing.outerHTML = markup;
    else this.pillEl.insertAdjacentHTML('beforeend', markup);
  }

  private renderSlot(state: string, label: string, remainingMs: number): void {
    if (!this.pillEl) return;
    const meta = this.pillEl.querySelector<HTMLElement>('.slot .meta');
    if (!meta) return;
    if (state === 'timer') {
      let digits = meta.querySelector<HTMLElement>('[data-pill-digits]');
      if (!digits) {
        meta.innerHTML = '<div class="digits" data-pill-digits></div>';
        digits = meta.querySelector<HTMLElement>('[data-pill-digits]');
      }
      if (digits) digits.textContent = clock(remainingMs);
      return;
    }
    if (state === 'done') {
      if (!meta.querySelector('.done-label')) meta.innerHTML = '<span class="done-label">Done</span>';
      return;
    }
    let text = meta.querySelector<HTMLElement>('.title-text');
    if (!text) {
      meta.innerHTML = '<div class="title"><span class="title-track"><span class="title-text"></span></span></div>';
      text = meta.querySelector<HTMLElement>('.title-text');
    }
    if (text) {
      if (text.textContent !== label) text.textContent = label;
      const title = text.closest<HTMLElement>('.title');
      if (title && title.title !== label) title.title = label;
    }
    bindMarquee(this.pillEl);
  }

  private renderProgress(state: string, snap: TimerSnapshot): void {
    if (!this.pillEl) return;
    let bar = this.pillEl.querySelector<HTMLElement>('[data-pill-progress]');
    if (state !== 'timer' || snap.totalMs <= 0) {
      bar?.remove();
      return;
    }
    const pct = timerProgressPercent(snap.totalMs, snap.remainingMs);
    if (!bar) {
      this.pillEl.insertAdjacentHTML('beforeend', `<span class="pill-progress" data-pill-progress style="width:${pct}%"></span>`);
      return;
    }
    bar.style.width = `${pct}%`;
  }

  private renderX(state: string): void {
    if (!this.pillEl) return;
    const kind = state === 'timer' ? 'pill-timer-cancel' : state === 'done' ? 'pill-timer-dismiss' : '';
    let button = this.pillEl.querySelector<HTMLButtonElement>('.pill-x');
    if (!kind) {
      button?.remove();
      return;
    }
    if (!button) {
      this.pillEl.insertAdjacentHTML('beforeend', '<button type="button" class="icon-btn pill-x"></button>');
      button = this.pillEl.querySelector<HTMLButtonElement>('.pill-x');
    }
    if (!button || button.dataset.action === kind) return;
    button.dataset.action = kind;
    button.setAttribute('aria-label', kind === 'pill-timer-cancel' ? 'Cancel timer' : 'Dismiss');
    button.innerHTML = '<svg aria-hidden="true" focusable="false"><use href="#i-x"/></svg>';
  }
}
