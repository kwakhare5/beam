import {
  bindClearAll,
  bindFileDrag,
  bindFilesActions,
  bindMusicSeek,
  bindPanelTabs,
  formatSize,
  panel,
  type PanelData,
  type Tab
} from './ui';
import { ENABLED_TABS, type LastUsed } from './core/tabs';
import { beginClose, endClose, SURFACE_CLOSING_MS, SURFACE_COLLAPSE_MS, SURFACE_PILL_SETTLE_MS } from './core/surface';
import { dayKey, shiftMonth } from './core/calendar';
import { clampMinutes } from './core/timer';
import { FileShelf } from './files';
import { MusicSession } from './music';
import { SearchView } from './search';
import { SettingsController } from './settings';
import type { BeamApi } from './api';
import type { TimerView } from './timer-view';
import type { PanelTab, ShelfFile } from '../shared/ipc';

export type PanelDeps = {
  api: () => BeamApi | undefined;
  stamp: (tab: LastUsed) => void;
  renderPill: () => void;
  wake: () => void;
  setPill: (state: string, label: string) => void;
  showShelf: () => void;
  scheduleQuiet: () => void;
  reportPillSize: () => void;
  focusPill: () => void;
  filesChanged: (files: ShelfFile[]) => void;
  openedTab: (rows: number) => Tab;
  timer: TimerView;
};

/** Owns the 5-tab panel DOM, open/close animation timings, and tab action wiring. */
export class PanelView {
  readonly music: MusicSession;
  readonly shelf: FileShelf;
  readonly settings: SettingsController;
  readonly search: SearchView;
  private readonly app: HTMLElement | null;
  private readonly data: PanelData = {
    music: { title: '', subtitle: '', playing: false, positionMs: 0, durationMs: 0 },
    files: [],
    timer: { mode: 'idle', digits: '25:00', note: 'Pick a length', preset: '25' },
    calendar: { view: new Date(), today: new Date() },
    settings: { startup: false, shortcut: 'Alt + Space', volume: 60, theme: 'dark' },
    enabledTabs: ENABLED_TABS
  };
  private active: Tab = 'music';
  private panelEl: HTMLElement | null = null;
  private wrapEl: HTMLElement | null = null;
  private calendarView = new Date();
  private calendarPicking = false;
  private calendarCopied = false;
  private calendarCopyTimer: number | undefined;
  private todayKey = dayKey(new Date());
  private closingTimer: number | undefined;
  private collapseTimer: number | undefined;
  private pillSizeTimer: number | undefined;

  constructor(private readonly deps: PanelDeps, app: HTMLElement | null) {
    this.app = app;
    this.music = new MusicSession(
      () => this.onMusicChange(),
      () => this.wrapEl,
      () => this.isOpen()
    );
    this.settings = new SettingsController(() => deps.api(), {
      setVolume: (volume) => deps.timer.setVolume(volume),
      setCustomMinutes: (minutes) => deps.timer.syncCustomMinutes(minutes),
      apply: (data) => {
        this.data.settings = data;
      },
      render: () => {
        if (this.panelEl) this.render();
      }
    });
    this.shelf = new FileShelf(() => deps.api(), {
      stamp: () => deps.stamp('files'),
      root: () => this.wrapEl,
      rows: (files) => {
        this.data.files = files.map((file) => ({
          path: file.path,
          name: file.name,
          size: formatSize(file.sizeBytes),
          kind: file.kind,
          missing: file.missing,
          icon: file.icon
        }));
        deps.filesChanged(files);
        deps.showShelf();
        this.render();
      },
      setPill: deps.setPill,
      showShelf: deps.showShelf
    });
    this.search = new SearchView({
      api: () => deps.api(),
      panel: () => this.panelEl,
      dismiss: () => this.dismiss(),
      refresh: () => this.render(),
      openTab: (tab) => this.switchTab(tab),
      startTimer: (minutes) => deps.timer.startMinutes(minutes),
      applyShelf: (files) => this.shelf.apply(files)
    });
    window.setInterval(() => this.music.tick(), 1000);
    window.setInterval(() => this.checkDay(), 30_000);
    document.body.addEventListener('click', (event) => {
      if (!this.isOpen()) return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('.panel')) return;
      this.dismiss();
    });
  }

  get wrap(): HTMLElement | null {
    return this.wrapEl;
  }

  get rebinding(): boolean {
    return this.settings.rebinding;
  }

  get currentTab(): Tab {
    return this.active;
  }

  open(files: ShelfFile[], tab?: PanelTab, search = false): void {
    this.cancelClose();
    this.search.exit(false);
    this.calendarPicking = false;
    this.deps.wake();
    this.active = tab ?? this.deps.openedTab(files.length);
    this.shelf.apply(files);
    const el = this.panelEl;
    if (!el) return;
    void el.offsetWidth;
    requestAnimationFrame(() => {
      this.reportOpenTiming(el);
      document.body.classList.add('is-open');
      el.focus({ preventScroll: true });
      if (search) this.search.activate();
    });
  }

  switchTab(tab: Tab): void {
    this.search.exit(false);
    this.calendarPicking = false;
    this.active = tab;
    if (tab !== 'settings') this.deps.stamp(tab);
    this.render();
    this.panelEl?.querySelector<HTMLElement>(`#tab-${tab}`)?.focus({ preventScroll: true });
  }

  stepTab(delta: number): void {
    const enabled = this.data.enabledTabs ?? ENABLED_TABS;
    if (enabled.length === 0) return;
    const idx = enabled.indexOf(this.active);
    const next = enabled[(idx + delta + enabled.length) % enabled.length];
    if (next) this.switchTab(next);
  }

  render(): void {
    if (!this.app || this.search.isActive) return;
    this.data.music = this.music.data;
    this.data.timer = this.deps.timer.data();
    this.data.calendar = {
      view: this.calendarView,
      today: new Date(),
      picking: this.calendarPicking,
      copied: this.calendarCopied
    };
    this.data.settings.rebinding = this.settings.rebinding;
    if (!this.wrapEl) {
      const wrap = document.createElement('div');
      wrap.className = 'panel-wrap';
      this.app.appendChild(wrap);
      this.wrapEl = wrap;
      this.bind(wrap);
    }
    const hadFocus = this.wrapEl.contains(document.activeElement);
    this.wrapEl.innerHTML = panel(this.active, this.data);
    this.panelEl = this.wrapEl.querySelector<HTMLElement>('.panel');
    this.shelf.renderUndo();
    if (hadFocus && !this.wrapEl.contains(document.activeElement)) {
      this.panelEl?.focus({ preventScroll: true });
    }
  }

  dismiss(): void {
    if (!this.isOpen()) return;
    this.search.exit(false);
    this.cancelClose();
    beginClose(document.body);
    this.closingTimer = window.setTimeout(() => {
      this.closingTimer = undefined;
      endClose(document.body);
      this.deps.focusPill();
    }, SURFACE_CLOSING_MS);
    this.collapseTimer = window.setTimeout(() => {
      this.collapseTimer = undefined;
      this.deps.api()?.panelCollapsed();
    }, SURFACE_COLLAPSE_MS);
    this.pillSizeTimer = window.setTimeout(() => {
      this.pillSizeTimer = undefined;
      this.deps.reportPillSize();
    }, SURFACE_PILL_SETTLE_MS);
    this.deps.scheduleQuiet();
  }

  cancelClose(): void {
    if (this.closingTimer !== undefined) {
      window.clearTimeout(this.closingTimer);
      this.closingTimer = undefined;
    }
    if (this.collapseTimer !== undefined) {
      window.clearTimeout(this.collapseTimer);
      this.collapseTimer = undefined;
    }
    if (this.pillSizeTimer !== undefined) {
      window.clearTimeout(this.pillSizeTimer);
      this.pillSizeTimer = undefined;
    }
    endClose(document.body);
  }

  private isOpen(): boolean {
    return document.body.classList.contains('is-open');
  }

  private checkDay(): void {
    const key = dayKey(new Date());
    if (key === this.todayKey) return;
    this.todayKey = key;
    if (this.wrapEl && this.isOpen()) this.render();
  }

  private onMusicChange(): void {
    this.data.music = this.music.data;
    this.deps.renderPill();
    if (this.wrapEl && this.isOpen()) this.render();
  }

  private reportOpenTiming(el: HTMLElement): void {
    const api = this.deps.api();
    let started = 0;
    let reported = false;
    const finish = (): void => {
      if (reported) return;
      reported = true;
      el.removeEventListener('transitionrun', begin);
      el.removeEventListener('transitionend', done);
      api?.reportPanelTiming(
        started ? Math.round(performance.now() - started) : 260,
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    };
    const begin = (event: TransitionEvent): void => {
      if (event.target !== el || event.propertyName !== 'transform' || started) return;
      started = performance.now();
    };
    const done = (event: TransitionEvent): void => {
      if (event.target === el && event.propertyName === 'transform') finish();
    };
    el.addEventListener('transitionrun', begin);
    el.addEventListener('transitionend', done);
    setTimeout(finish, 260);
  }

  private selectTab(tabEl: HTMLElement): void {
    this.active = tabEl.id.replace('tab-', '') as Tab;
    if (this.active !== 'settings') this.deps.stamp(this.active);
  }

  private handleLocalClick(target: Element, root: HTMLElement): boolean {
    if (target.closest('[data-open-search]')) {
      this.search.activate();
      return true;
    }
    const preset = target.closest<HTMLElement>('[data-timer-preset]')?.dataset.timerPreset;
    if (preset) {
      this.deps.timer.preset = preset as '5' | '10' | '25' | 'custom';
      this.deps.stamp('timer');
      this.render();
      return true;
    }
    if (target.closest('[data-timer-set]')) {
      const input = root.querySelector<HTMLInputElement>('[data-timer-minutes]');
      this.deps.timer.saveCustom(input?.value);
      this.deps.stamp('timer');
      this.render();
      return true;
    }
    if (target.closest('[data-timer-start]')) {
      const input = root.querySelector<HTMLInputElement>('[data-timer-minutes]');
      if (input) this.deps.timer.saveCustom(input.value);
      this.deps.timer.start();
      return true;
    }
    if (target.closest('[data-timer-pause]')) {
      this.deps.timer.pause();
      return true;
    }
    if (target.closest('[data-timer-resume]')) {
      this.deps.timer.resume();
      return true;
    }
    const extendMinutes = Number(target.closest<HTMLElement>('[data-timer-extend]')?.dataset.timerExtend ?? '0');
    if (extendMinutes > 0) {
      this.deps.timer.extend(extendMinutes);
      return true;
    }
    if (target.closest('[data-timer-cancel]')) {
      this.deps.timer.cancel();
      return true;
    }
    if (target.closest('[data-timer-dismiss]')) {
      this.deps.timer.dismiss();
      return true;
    }
    if (target.closest('[data-cal-jump]')) {
      this.calendarPicking = !this.calendarPicking;
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    if (target.closest('[data-cal-year-prev]')) {
      this.calendarView = new Date(this.calendarView.getFullYear() - 1, this.calendarView.getMonth(), 1);
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    if (target.closest('[data-cal-year-next]')) {
      this.calendarView = new Date(this.calendarView.getFullYear() + 1, this.calendarView.getMonth(), 1);
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    const monthAttr = target.closest<HTMLElement>('[data-cal-month]')?.dataset.calMonth;
    if (monthAttr !== undefined) {
      const month = Number(monthAttr);
      if (Number.isFinite(month) && month >= 0 && month <= 11) {
        this.calendarView = new Date(this.calendarView.getFullYear(), month, 1);
        this.calendarPicking = false;
        this.deps.stamp('calendar');
        this.render();
      }
      return true;
    }
    const dateIso = target.closest<HTMLElement>('[data-cal-date]')?.dataset.calDate;
    if (dateIso) {
      this.deps.stamp('calendar');
      void this.copyDate(dateIso);
      return true;
    }
    if (target.closest('[data-cal-prev]')) {
      this.calendarView = shiftMonth(this.calendarView, -1);
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    if (target.closest('[data-cal-next]')) {
      this.calendarView = shiftMonth(this.calendarView, 1);
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    if (target.closest('[data-cal-today]')) {
      this.calendarView = new Date();
      this.calendarPicking = false;
      this.deps.stamp('calendar');
      this.render();
      return true;
    }
    return false;
  }

  private async copyDate(iso: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(iso);
      this.calendarCopied = true;
      if (this.calendarCopyTimer !== undefined) window.clearTimeout(this.calendarCopyTimer);
      this.calendarCopyTimer = window.setTimeout(() => {
        this.calendarCopyTimer = undefined;
        this.calendarCopied = false;
        if (this.isOpen() && this.active === 'calendar') this.render();
      }, 1500);
      this.render();
    } catch (error) {
      console.error('[calendar] copy failed', error);
    }
  }

  private handleApiClick(target: Element, event: MouseEvent, api: BeamApi): void {
    if (target.closest('[data-files-undo]')) {
      this.shelf.restore();
      return;
    }
    if (target.closest('[data-add-files]')) {
      this.shelf.pick();
      return;
    }
    const action = target.closest<HTMLElement>('[data-action]')?.dataset.action;
    if (action === 'cycle') {
      event.stopPropagation();
      this.deps.stamp('music');
      void api.musicCycle().catch((error: unknown) => console.error('[music] cycle failed', error));
      return;
    }
    if (action === 'prev' || action === 'toggle' || action === 'next') {
      event.stopPropagation();
      this.deps.stamp('music');
      void api.musicCommand(action).catch((error: unknown) => console.error('[music] command failed', error));
      return;
    }
    const setting = target.closest<HTMLElement>('[data-setting]')?.dataset.setting;
    if (setting === 'startup') {
      this.settings.patch({ startup: !this.data.settings.startup });
      return;
    }
    if (setting === 'theme') {
      this.settings.patch({ theme: this.data.settings.theme === 'dark' ? 'light' : 'dark' });
      return;
    }
    if (setting === 'volume-test') {
      this.deps.timer.testChime();
      return;
    }
    if (setting === 'reset') {
      this.settings.reset();
      return;
    }
    if (setting === 'shortcut') {
      this.settings.beginRebind();
      return;
    }
    if (setting === 'update-check') {
      this.settings.checkUpdates();
      return;
    }
    if (setting === 'update-install') {
      this.settings.installUpdate();
      return;
    }
    const step = target.closest<HTMLElement>('[data-volume-step]')?.dataset.volumeStep;
    if (step) {
      const delta = Number(step);
      const next = Math.max(0, Math.min(100, this.data.settings.volume + (Number.isFinite(delta) ? delta : 0)));
      this.settings.patch({ volume: next });
    }
  }

  private bind(wrap: HTMLElement): void {
    const api = this.deps.api();
    bindPanelTabs(wrap);
    this.search.bind(wrap);
    bindMusicSeek(wrap, (positionMs) => (api ? this.music.seek(api, positionMs) : undefined));
    wrap.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const tab = target.closest<HTMLElement>('[role="tab"]');
      if (tab) this.selectTab(tab);
      if (this.handleLocalClick(target, wrap) || !api) return;
      this.handleApiClick(target, event, api);
    });
    wrap.addEventListener('dblclick', (event) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest('.row-actions')) return;
      const row = target.closest<HTMLElement>('.row:not(.missing)[data-drag-path]');
      const path = row?.dataset.dragPath;
      if (!path) return;
      this.deps.stamp('files');
      this.shelf.open(path);
    });
    wrap.addEventListener('keydown', (event) => {
      const target = event.target;
      if (event.key === 'Escape' && this.active === 'calendar' && this.calendarPicking && !this.search.isActive) {
        event.preventDefault();
        event.stopPropagation();
        this.calendarPicking = false;
        this.render();
        return;
      }
      if (
        event.key === 'Enter' &&
        target instanceof HTMLInputElement &&
        target.matches('[data-timer-minutes]')
      ) {
        event.preventDefault();
        const minutes = this.deps.timer.saveCustom(target.value);
        this.deps.timer.startMinutes(minutes);
        return;
      }
      if (this.active === 'music' && !this.search.isActive && api) {
        const el = target instanceof Element ? target : null;
        if (event.key === ' ' && !el?.closest('button, input, [role="tab"]')) {
          event.preventDefault();
          this.deps.stamp('music');
          void api.musicCommand('toggle').catch((error: unknown) => console.error('[music] toggle failed', error));
          return;
        }
        if (
          (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
          !el?.closest('[role="slider"], [role="tab"], input')
        ) {
          event.preventDefault();
          this.deps.stamp('music');
          void this.music.seek(api, this.music.livePositionMs + (event.key === 'ArrowLeft' ? -5000 : 5000));
          return;
        }
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
      const selected = wrap.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (selected) this.selectTab(selected);
    });
    bindClearAll(wrap);
    wrap.addEventListener('beam:files:clear', () => {
      this.deps.stamp('files');
      void this.shelf.clear();
    });
    if (!api) return;
    bindFilesActions(
      wrap,
      (paths, source) => {
        this.deps.stamp('files');
        return api.copyFiles(paths, source);
      },
      (path) => {
        this.deps.stamp('files');
        void this.shelf.remove(path);
      },
      (text) => this.shelf.status(text)
    );
    bindFileDrag(wrap, (paths) => api.startFileDrag(paths));
  }
}
