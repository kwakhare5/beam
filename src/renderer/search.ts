import type { ShelfFile } from '../shared/ipc';
import type { BeamApi } from './api';
import type { Tab } from './ui';
import { mergeSearchResults, searchRows, type SearchRowItem } from './ui/panel/search';

const VALID_TABS: ReadonlyArray<Tab> = ['music', 'files', 'timer', 'calendar', 'settings'];

function parseTab(id: string): Tab | null {
  return VALID_TABS.find((tab) => tab === id) ?? null;
}

type SearchDeps = {
  api: () => BeamApi | undefined;
  panel: () => HTMLElement | null;
  dismiss: () => void;
  refresh: () => void;
  openTab: (tab: Tab) => void;
  startTimer: (minutes: number) => void;
  applyShelf: (files: ShelfFile[]) => void;
};

export class SearchView {
  private active = false;
  private query = '';
  private results: SearchRowItem[] = [];
  private selected = 0;
  private indexing = false;
  private note = '';
  private requestId = 0;
  private noteTimer: number | undefined;

  constructor(private readonly deps: SearchDeps) {}

  get isActive(): boolean {
    return this.active;
  }

  bind(wrap: HTMLElement): void {
    wrap.addEventListener('input', (event) => {
      const target = event.target;
      if (!this.active || !(target instanceof HTMLInputElement) || !target.classList.contains('search-input')) return;
      this.query = target.value;
      this.selected = 0;
      this.syncClear();
      void this.request();
    });

    wrap.addEventListener('click', (event) => {
      const target = event.target;
      if (!this.active || !(target instanceof Element)) return;
      if (target.closest('[data-search-clear]')) {
        this.clearQuery();
        return;
      }
      const shelfBtn = target.closest<HTMLElement>('[data-search-shelf]');
      if (shelfBtn) {
        event.stopPropagation();
        void this.open(shelfBtn.dataset.searchShelf ?? '', 'shelf');
        return;
      }
      const row = target.closest<HTMLElement>('[data-search-launch]');
      if (!row) return;
      void this.open(row.dataset.searchLaunch ?? '', 'open');
    });

    wrap.addEventListener('keydown', (event) => {
      if (!this.active) return;
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.classList.contains('search-input')) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (this.results.length === 0) return;
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.selected = (this.selected + step + this.results.length) % this.results.length;
        this.paint();
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        const item = this.results[this.selected];
        const action = event.ctrlKey ? 'shelf' : event.shiftKey ? 'reveal' : 'open';
        void this.open(item?.launch, action);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.exit();
      }
    });
  }

  activate(): void {
    this.active = true;
    this.query = '';
    this.results = [];
    this.selected = 0;
    this.indexing = false;
    this.note = '';
    this.clearNoteTimer();
    this.requestId++;
    const panel = this.deps.panel();
    panel?.classList.add('is-search');
    const layer = panel?.querySelector<HTMLElement>('[data-search-layer]');
    if (layer) layer.hidden = false;
    const input = layer?.querySelector<HTMLInputElement>('.search-input');
    if (input) {
      input.value = '';
      requestAnimationFrame(() => input.focus());
    }
    this.syncClear();
    this.paint();
  }

  exit(showTabs = true): void {
    if (!this.active) return;
    this.active = false;
    this.clearNoteTimer();
    this.requestId++;
    const panel = this.deps.panel();
    panel?.classList.remove('is-search');
    const layer = panel?.querySelector<HTMLElement>('[data-search-layer]');
    if (layer) layer.hidden = true;
    if (showTabs) this.deps.refresh();
    this.deps.panel()?.focus({ preventScroll: true });
  }

  private clearQuery(): void {
    this.query = '';
    this.results = [];
    this.selected = 0;
    this.note = '';
    this.requestId++;
    const input = this.deps.panel()?.querySelector<HTMLInputElement>('.search-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    this.syncClear();
    this.paint();
  }

  private syncClear(): void {
    const clear = this.deps.panel()?.querySelector<HTMLElement>('[data-search-clear]');
    if (clear) clear.hidden = this.query.length === 0;
  }

  private clearNoteTimer(): void {
    if (this.noteTimer !== undefined) {
      window.clearTimeout(this.noteTimer);
      this.noteTimer = undefined;
    }
  }

  private flashNote(text: string): void {
    this.clearNoteTimer();
    this.note = text;
    this.paint();
    this.noteTimer = window.setTimeout(() => {
      this.noteTimer = undefined;
      if (!this.active) return;
      this.note = '';
      this.paint();
    }, 1800);
  }

  private async request(): Promise<void> {
    const id = ++this.requestId;
    const api = this.deps.api();
    const trimmed = this.query.trim();
    if (!trimmed) {
      this.results = [];
      this.indexing = false;
      this.note = '';
      this.paint();
      return;
    }
    if (!api) {
      this.results = mergeSearchResults(trimmed, []);
      this.selected = 0;
      this.indexing = false;
      this.note = this.results.length === 0 ? 'Search is offline' : '';
      this.paint();
      return;
    }
    try {
      const reply = await api.search(trimmed);
      if (id !== this.requestId || !this.active) return;
      this.results = mergeSearchResults(trimmed, reply.results);
      this.selected = 0;
      this.indexing = reply.indexing;
      this.note = reply.error ?? '';
      this.paint();
    } catch (error) {
      console.error('[search] query failed', error);
      if (id !== this.requestId || !this.active) return;
      this.results = mergeSearchResults(trimmed, []);
      this.selected = 0;
      this.indexing = false;
      this.note = this.results.length === 0 ? 'Search is offline' : '';
      this.paint();
    }
  }

  private async open(launch: string | undefined, action: 'open' | 'reveal' | 'shelf'): Promise<void> {
    if (!launch) return;
    if (launch.startsWith('beam:timer:')) {
      const minutes = Number(launch.slice('beam:timer:'.length));
      if (Number.isFinite(minutes) && minutes >= 1) {
        this.deps.startTimer(minutes);
        this.exit(false);
        this.deps.dismiss();
      }
      return;
    }
    if (launch.startsWith('beam:tab:')) {
      const tab = parseTab(launch.slice('beam:tab:'.length));
      if (!tab) return;
      this.exit(false);
      this.deps.openTab(tab);
      return;
    }

    const api = this.deps.api();
    if (!api) return;
    try {
      const reply = await api.openSearchResult(launch, action);
      if (!reply.ok) {
        this.flashNote(
          action === 'shelf' ? (reply.error ?? 'Only files or folders can be added') : 'Could not open'
        );
        return;
      }
      if (action === 'shelf') {
        if (reply.files) this.deps.applyShelf(reply.files);
        this.flashNote('Added to Files');
        return;
      }
      this.exit(false);
      this.deps.dismiss();
    } catch (error) {
      console.error('[search] open failed', error);
      this.flashNote('Could not open');
    }
  }

  private paint(): void {
    const panel = this.deps.panel();
    const list = panel?.querySelector<HTMLElement>('[data-search-list]');
    if (list) {
      list.innerHTML = searchRows(this.results, this.selected, this.query.trim(), this.indexing, this.note);
      list.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }
    const note = panel?.querySelector<HTMLElement>('[data-search-note]');
    if (note) {
      const hint =
        this.results.length > 0
          ? 'Enter Open · Shift+Enter Reveal · Ctrl+Enter Shelf · Esc Back'
          : 'Esc Back to tabs';
      const text = this.note || (this.indexing ? 'indexing…' : hint);
      note.textContent = text;
      note.hidden = text.length === 0;
    }
  }
}
