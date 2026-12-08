import { bindArtFallback, iconSprite, type Tab } from './ui';
import { pickTab, type LastUsed } from './core/tabs';
import { chordFromEvent } from './core/shortcut';
import { bindDropTarget } from './files';
import { PanelView } from './panel-view';
import { PillView } from './pill-view';
import { TimerView } from './timer-view';

document.body.insertAdjacentHTML('afterbegin', iconSprite());
document.body.insertAdjacentHTML('afterbegin', '<div class="sr-only" role="status" aria-live="polite" data-live></div>');
bindArtFallback(document);

const liveEl = document.querySelector<HTMLElement>('[data-live]');
let liveText = '';

function announce(text: string): void {
  if (!liveEl || text === liveText) return;
  liveText = text;
  liveEl.textContent = text;
}

const app = document.querySelector<HTMLElement>('#app');
const beam = window.beam;
let lastUsed: LastUsed | null = null;

const stamp = (tab: LastUsed): void => {
  lastUsed = tab;
};

const isOpen = (): boolean => document.body.classList.contains('is-open');

let timer!: TimerView;
let view!: PanelView;
let pillView!: PillView;

function openedTab(rows: number): Tab {
  if (timer.snapshot.phase !== 'idle') return 'timer';
  if (view.music.hasMusic) return 'music';
  if (rows > 0) return 'files';
  return pickTab(lastUsed, false, 0);
}

pillView = new PillView(
  {
    api: () => beam,
    isOpen,
    music: () => view.music.state,
    timer: () => timer.snapshot,
    announce,
    stampMusic: () => stamp('music'),
    cancelTimer: () => timer.cancel(),
    dismissTimer: () => timer.dismiss()
  },
  app
);

timer = new TimerView({
  api: () => beam,
  pill: () => pillView.element,
  wrap: () => view.wrap,
  render: () => {
    pillView.render();
    if (isOpen()) view.render();
  },
  wake: () => pillView.wake(),
  announce,
  stamp: () => stamp('timer')
});

view = new PanelView(
  {
    api: () => beam,
    stamp,
    renderPill: () => pillView.render(),
    wake: () => pillView.wake(),
    setPill: (state, label) => pillView.setOverride(state, label),
    showShelf: () => pillView.clearOverride(),
    scheduleQuiet: () => pillView.scheduleQuiet(),
    reportPillSize: () => pillView.reportSize(),
    focusPill: () => pillView.focus(),
    filesChanged: (files) => pillView.setFiles(files),
    openedTab,
    timer
  },
  app
);

bindDropTarget(
  view.shelf,
  (state, label) => pillView.setOverride(state, label),
  () => pillView.clearOverride()
);

if (app && beam) {
  pillView.bind(app, beam);

  beam.onPanelOpen((files, tab, search) => view.open(files, tab, search));
  beam.onPanelDismiss(() => view.dismiss());
  beam.onFilesState((files) => view.shelf.apply(files));
  beam.onHelperState((state) => {
    pillView.setHelperOk(state.ok);
    if (!state.ok) {
      view.music.clear();
      if (view.wrap && isOpen()) view.render();
    }
    pillView.render();
  });
  beam.onPillNear((near) => pillView.setCursorNear(near));
  beam.onTimerState((state) => timer.apply(state));
  beam.onSettingsState((state) => view.settings.apply(state));
  beam.onUpdateState((state) => view.settings.applyUpdate(state));
  void beam
    .getSettings()
    .then((state) => view.settings.apply(state))
    .catch((error: unknown) => console.error('[settings] load failed', error));
  void beam
    .getUpdateState()
    .then((state) => view.settings.applyUpdate(state))
    .catch((error: unknown) => console.error('[updater] load failed', error));
  beam.onMusicState((state) => pillView.applyMusic(state, (next) => view.music.apply(next)));

  window.addEventListener(
    'keydown',
    (event) => {
      if (!view.rebinding) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') {
        view.settings.cancelRebind();
        return;
      }
      view.settings.submit(chordFromEvent(event));
    },
    true
  );

  window.addEventListener('keydown', (event) => {
    if (isOpen() && !view.rebinding && (event.ctrlKey || event.metaKey)) {
      if (event.key.toLowerCase() === 'v' && view.currentTab === 'files' && !view.search.isActive) {
        event.preventDefault();
        stamp('files');
        view.shelf.paste();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        view.stepTab(event.shiftKey ? -1 : 1);
        return;
      }
      const tabs: ReadonlyArray<Tab> = ['music', 'files', 'timer', 'calendar', 'settings'];
      const digit = Number(event.key);
      if (digit >= 1 && digit <= tabs.length) {
        const targetTab = tabs[digit - 1];
        if (targetTab) {
          event.preventDefault();
          view.switchTab(targetTab);
          return;
        }
      }
    }
    if (event.key === 'Escape') {
      view.dismiss();
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target !== pillView.element) return;
    if (isOpen() || document.body.classList.contains('is-closing')) return;
    event.preventDefault();
    beam.openPanel();
  });

  pillView.scheduleQuiet();
}
