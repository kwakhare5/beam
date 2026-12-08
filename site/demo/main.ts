import '../../src/renderer/styles.css';
import chimeUrl from '../../src/renderer/assets/beam-chime.wav';
import { bindMarquee, bindPanelTabs, iconSprite, panel, pill, type PanelData, type Tab } from '../../src/renderer/ui';
import { clampMinutes, clock, timerData as buildTimerData, type TimerPreset } from '../../src/renderer/core/timer';
import { shiftMonth } from '../../src/renderer/core/calendar';
import { beginClose, endClose, openSurface, SURFACE_CLOSING_MS } from '../../src/renderer/core/surface';
import { DemoHost } from './host';
import { DemoState, type Track } from './state';
import { bindDemo } from './wire';

document.body.insertAdjacentHTML('afterbegin', iconSprite());

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Beam demo needs #app');

const base = import.meta.env.BASE_URL;
const params = new URLSearchParams(window.location.search);
const instance = params.get('instance') ?? 'demo';
const showcase = params.get('showcase');
const interactiveShowcase = params.get('interactive') === '1';

const TRACKS: readonly Track[] = [
  { title: 'Ovo', artist: 'Arulo', src: `${base}ovo.mp3`, art: `${base}cover-ovo.webp` },
  { title: 'Carti Bih', artist: 'Arulo', src: `${base}carti-bih.mp3`, art: `${base}cover-carti-bih.webp` }
];

function renderShowcase(mode: string): void {
  if (mode === 'quiet') {
    document.body.style.gap = '12px';
    app!.innerHTML = [
      pill({ state: 'idle', title: 'Beam' }),
      '<span style="font-size:12px;color:#5f5c56">→</span>',
      pill({ state: 'quiet', title: '' })
    ].join('');
    return;
  }

  document.body.classList.add('is-open');
  const wrap = document.createElement('div');
  wrap.className = 'panel-wrap';
  app!.appendChild(wrap);

  let activeTab: Tab =
    mode === 'files' || mode === 'timer' || mode === 'calendar' ? mode : 'music';
  let timerPreset: TimerPreset = '25';
  let timerCustom = '25';
  let timerMode: 'idle' | 'custom' | 'running' | 'done' = 'idle';
  let timerDeadline = 0;
  let calView = new Date();
  let files = [
    { path: 'demo:1', name: 'brief-v2.pdf', size: '1.4 MB', kind: 'file' as const },
    { path: 'demo:2', name: 'exports', size: '', kind: 'folder' as const },
    { path: 'demo:3', name: 'release-notes.txt', size: '4.2 KB', kind: 'file' as const }
  ];
  let removed: { row: (typeof files)[number]; index: number } | null = null;
  let playing = true;
  let trackIdx = 0;

  const paint = (first = false): void => {
    const track = TRACKS[trackIdx]!;
    const remaining = timerMode === 'running' ? Math.max(0, timerDeadline - Date.now()) : 25 * 60_000;
    const data: PanelData = {
      music: {
        title: track.title,
        subtitle: track.artist,
        art: track.art,
        playing,
        positionMs: 44_000,
        durationMs: 99_000
      },
      files,
      timer: buildTimerData(timerMode, remaining, timerPreset, timerCustom),
      calendar: { view: calView, today: new Date() },
      settings: { startup: false, shortcut: 'Alt + Space', volume: 70, theme: 'dark' }
    };
    if (mode === 'search') {
      data.search = {
        active: true,
        query: 'spot',
        selected: 0,
        indexing: false,
        results: [
          { kind: 'app', name: 'Spotify', detail: 'App', launch: 'spotify' },
          { kind: 'file', name: 'spot-notes.md', detail: 'Documents', launch: 'spot-notes.md' },
          { kind: 'folder', name: 'spotlight-assets', detail: 'Desktop', launch: 'spotlight-assets' }
        ]
      };
    }
    wrap.innerHTML = panel(activeTab, data);
    const panelNode = wrap.querySelector<HTMLElement>('.panel');
    if (first && panelNode) {
      panelNode.style.transition = 'none';
      panelNode.style.transform = 'none';
      panelNode.style.opacity = '1';
    } else if (panelNode) {
      panelNode.style.transform = 'none';
      panelNode.style.opacity = '1';
    }
  };

  paint(true);

  if (!interactiveShowcase) return;

  bindPanelTabs(wrap);
  wrap.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tab = target.closest<HTMLElement>('[role="tab"]');
    if (tab?.id.startsWith('tab-')) {
      activeTab = tab.id.replace('tab-', '') as Tab;
      return;
    }
    const action = target.closest<HTMLElement>('.music-controls [data-action]')?.dataset.action;
    if (action === 'toggle') {
      playing = !playing;
      paint();
      return;
    }
    if (action === 'prev' || action === 'next') {
      trackIdx = (trackIdx + (action === 'next' ? 1 : -1) + TRACKS.length) % TRACKS.length;
      playing = true;
      paint();
      return;
    }
    const preset = target.closest<HTMLElement>('[data-timer-preset]')?.dataset.timerPreset as TimerPreset | undefined;
    if (preset) {
      timerPreset = preset;
      timerMode = preset === 'custom' ? 'custom' : 'idle';
      paint();
      return;
    }
    if (target.closest('[data-timer-set]')) {
      const input = wrap.querySelector<HTMLInputElement>('[data-timer-minutes]');
      timerCustom = String(clampMinutes(input?.value));
      timerPreset = 'custom';
      timerMode = 'idle';
      paint();
      return;
    }
    if (target.closest('[data-timer-start]')) {
      const mins = timerPreset === 'custom' ? Number(timerCustom) : Number(timerPreset);
      timerDeadline = Date.now() + clampMinutes(mins) * 60_000;
      timerMode = 'running';
      paint();
      return;
    }
    if (target.closest('[data-timer-cancel], [data-timer-dismiss]')) {
      timerMode = 'idle';
      paint();
      return;
    }
    if (target.closest('[data-cal-prev]')) {
      calView = shiftMonth(calView, -1);
      paint();
      return;
    }
    if (target.closest('[data-cal-next]')) {
      calView = shiftMonth(calView, 1);
      paint();
      return;
    }
    if (target.closest('[data-cal-today]')) {
      calView = new Date();
      paint();
      return;
    }
    const removePath = target.closest<HTMLElement>('[data-remove-path]')?.dataset.removePath;
    if (removePath) {
      const idx = files.findIndex((f) => f.path === removePath);
      if (idx >= 0) {
        const [row] = files.splice(idx, 1);
        if (row) removed = { row, index: idx };
        paint();
        const btn = wrap.querySelector<HTMLElement>('[data-files-undo]');
        const note = wrap.querySelector<HTMLElement>('[data-files-status]');
        if (btn) btn.hidden = false;
        if (note) note.textContent = 'Removed';
      }
      return;
    }
    if (target.closest('[data-files-undo]') && removed) {
      files.splice(removed.index, 0, removed.row);
      removed = null;
      paint();
    }
  });

  window.setInterval(() => {
    if (timerMode !== 'running') return;
    const digits = wrap.querySelector<HTMLElement>('.panel-timer [data-timer-digits]');
    if (digits) digits.textContent = clock(Math.max(0, timerDeadline - Date.now()));
  }, 500);
}

if (showcase) {
  renderShowcase(showcase);
} else {
  const panelWrap = document.createElement('div');
  panelWrap.className = 'panel-wrap';
  app.appendChild(panelWrap);

  let activeTab: Tab = 'music';
  let pillEl: HTMLElement | null = null;
  let panelEl: HTMLElement | null = null;
  let lastPillHtml = '';
  let closingTimer: number | undefined;
  let statusTimer: number | undefined;

  const state = new DemoState(TRACKS, instance, {
    renderPill: () => renderPill(),
    renderPanel: () => {
      if (state.panelOpen) renderPanel();
    }
  });
  const host = new DemoHost(instance);
  const chime = new Audio(chimeUrl);

  function defaultNote(): string {
    return state.filesList.length ? 'Files clear on quit' : '';
  }

  function renderUndo(): void {
    const note = panelWrap.querySelector<HTMLElement>('[data-files-status]');
    const button = panelWrap.querySelector<HTMLElement>('[data-files-undo]');
    if (!note || !button) return;
    note.textContent = state.undoPath ? 'Removed' : defaultNote();
    button.hidden = state.undoPath === null;
  }

  function renderPanel(): void {
    panelWrap.innerHTML = panel(activeTab, state.panelData());
    panelEl = panelWrap.querySelector<HTMLElement>('.panel');
    renderUndo();
  }

  function renderPill(): void {
    const html = pill(state.pillData());
    if (html === lastPillHtml) return;
    lastPillHtml = html;
    if (pillEl) pillEl.outerHTML = html;
    else app!.insertAdjacentHTML('afterbegin', html);
    pillEl = app!.querySelector<HTMLElement>('.pill');
    if (pillEl) bindMarquee(pillEl);
  }

  function status(text: string): void {
    const node = panelWrap.querySelector<HTMLElement>('[data-files-status]');
    if (!node) return;
    node.textContent = text;
    if (statusTimer !== undefined) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      statusTimer = undefined;
      const current = panelWrap.querySelector<HTMLElement>('[data-files-status]');
      if (current) current.textContent = defaultNote();
    }, 2500);
  }

  function open(forcedTab?: Tab): void {
    if (closingTimer !== undefined) {
      window.clearTimeout(closingTimer);
      closingTimer = undefined;
      endClose(document.body);
    }
    activeTab = forcedTab ?? state.openedTab();
    renderPanel();
    host.notifyTab(activeTab);
    if (document.body.classList.contains('is-open')) {
      panelEl?.focus({ preventScroll: true });
      return;
    }
    host.requestOpen(() => openSurface(document.body, panelEl));
  }

  function close(): void {
    if (!document.body.classList.contains('is-open')) return;
    if (closingTimer !== undefined) window.clearTimeout(closingTimer);
    beginClose(document.body);
    closingTimer = window.setTimeout(() => {
      closingTimer = undefined;
      endClose(document.body);
      pillEl?.focus({ preventScroll: true });
      host.requestClosed();
    }, SURFACE_CLOSING_MS);
  }

  host.onCloseRequest(close);
  host.onOpenTabRequest((tab) => {
    if (tab === 'music' || tab === 'files' || tab === 'timer' || tab === 'calendar' || tab === 'settings') {
      open(tab);
    }
  });

  panelWrap.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tab = target.closest<HTMLElement>('[role="tab"]');
    if (tab?.id.startsWith('tab-')) {
      activeTab = tab.id.replace('tab-', '') as Tab;
      host.notifyTab(activeTab);
    }
  });

  bindDemo({
    state,
    app,
    panelWrap,
    open: () => open(),
    close,
    renderPanel,
    renderPill,
    status,
    chime: () => {
      chime.volume = Math.min(1, Math.max(0, state.panelData().settings.volume / 100));
      chime.currentTime = 0;
      void chime.play().catch(() => {});
    }
  });

  renderPill();
  renderPanel();
  host.notifyReady();
  state.audio.src = TRACKS[0]!.src;
  state.audio.load();
  void state.audio.play().catch(() => {});
}
