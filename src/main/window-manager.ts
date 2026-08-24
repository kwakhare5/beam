import { pathToFileURL } from 'node:url';
import { BrowserWindow, screen } from 'electron';
import type { RestAnchor, ShellBoundsPayload, ShellStatePayload, ShellView } from '../shared/ipc.ts';
import { SHELL_FILES_PANEL_WIDTH, SHELL_PANEL_WIDTH } from '../shared/ipc.ts';
import {
  clampPanelHeight,
  clampPanelWidth,
  computeAnchorBounds,
  computeExpandedShellLayout,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  PILL_DEFAULT_WIDTH,
  PILL_HEIGHT,
  resizeAnchoredPillBounds,
  type Rect,
} from './geometry.ts';
import { preloadScriptPath, rendererHtmlPath } from './paths.ts';

const SHELL_GAP = 8;

export class WindowManager {
  private win: BrowserWindow | null = null;
  private open = false;
  private activeTab: ShellView;
  private rememberedTab: ShellView;
  private restAnchor: RestAnchor = 'bottom-center';
  private pillSize = { width: PILL_DEFAULT_WIDTH, height: PILL_HEIGHT };
  private panelSize = { width: PANEL_WIDTH, height: PANEL_HEIGHT };
  private pillBounds: Rect | null = null;
  private pillOffsetX: number | undefined;
  private expandDown: boolean | undefined;
  private hiddenByFullscreen = false;
  private hiddenByUser = false;
  private ignoreBlurUntil = 0;
  private modalDialogOpen = false;

  constructor(
    initialAnchor: RestAnchor,
    initialView: ShellView,
    private readonly onStateEmit: (state: ShellStatePayload) => void,
    private readonly onBlurCollapse: () => void,
  ) {
    this.restAnchor = initialAnchor;
    this.activeTab = initialView;
    this.rememberedTab = initialView;
  }

  get browserWindow(): BrowserWindow | null {
    return this.win;
  }

  get isOpen(): boolean {
    return this.open;
  }

  create(): BrowserWindow {
    const { workArea } = screen.getPrimaryDisplay();
    const initial = computeAnchorBounds(
      this.restAnchor,
      workArea,
      this.pillSize.width,
      this.pillSize.height,
    );
    this.pillBounds = initial;

    const win = new BrowserWindow({
      width: initial.width,
      height: initial.height,
      x: initial.x,
      y: initial.y,
      frame: false,
      transparent: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: false,
      show: false,
      backgroundColor: '#00000000',
      webPreferences: {
        preload: preloadScriptPath(),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    win.setAlwaysOnTop(true, 'screen-saver');

    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

    const allowedRendererHref = pathToFileURL(rendererHtmlPath()).href;
    win.webContents.on('will-navigate', (event, targetUrl) => {
      try {
        const parsed = new URL(targetUrl);
        parsed.hash = '';
        parsed.search = '';
        if (parsed.href !== allowedRendererHref) {
          event.preventDefault();
        }
      } catch {
        event.preventDefault();
      }
    });

    win.on('blur', () => {
      if (this.open && !this.modalDialogOpen && Date.now() >= this.ignoreBlurUntil) {
        this.onBlurCollapse();
      }
    });

    win.on('closed', () => {
      this.win = null;
    });

    win.once('ready-to-show', () => {
      if (!this.hiddenByFullscreen && !this.hiddenByUser && !win.isDestroyed()) {
        this.placeWindow();
        win.showInactive();
      }
    });

    void win.loadFile(rendererHtmlPath());
    this.win = win;
    return win;
  }

  getState(tab?: ShellView, focusSearch = false): ShellStatePayload {
    return {
      open: this.open,
      tab: tab ?? this.activeTab,
      focusSearch,
      restAnchor: this.restAnchor,
      pillOffsetX: this.pillOffsetX,
      expandDown: this.expandDown,
    };
  }

  setModalDialogOpen(open: boolean): void {
    this.modalDialogOpen = open;
    if (!open) {
      this.ignoreBlurUntil = Date.now() + 250;
    }
  }

  setFullscreen(active: boolean): void {
    this.hiddenByFullscreen = active;
    if (active && this.open) {
      this.collapse();
    }
    this.syncVisibility();
  }

  toggleUserHidden(): boolean {
    this.hiddenByUser = !this.hiddenByUser;
    if (this.hiddenByUser && this.open) {
      this.collapse();
    }
    this.syncVisibility();
    return this.hiddenByUser;
  }

  showIfHidden(): void {
    this.hiddenByUser = false;
    this.syncVisibility();
  }

  setRestAnchor(anchor: RestAnchor, customPillBounds?: Rect): void {
    this.restAnchor = anchor;
    if (customPillBounds) {
      this.pillBounds = customPillBounds;
    } else {
      const { workArea } = this.activeWorkArea();
      this.pillBounds = computeAnchorBounds(
        anchor,
        workArea,
        this.pillSize.width,
        this.pillSize.height,
      );
    }
    this.placeWindow();
    if (this.open) {
      this.onStateEmit(this.getState(undefined, false));
    }
  }

  resetPosition(): RestAnchor {
    this.restAnchor = 'bottom-center';
    const { workArea } = screen.getPrimaryDisplay();
    this.pillBounds = computeAnchorBounds(
      this.restAnchor,
      workArea,
      this.pillSize.width,
      this.pillSize.height,
    );
    this.placeWindow();
    if (this.open) {
      this.onStateEmit(this.getState(undefined, false));
    }
    return this.restAnchor;
  }

  openPanel(tab?: ShellView, focusSearch = false): void {
    if (!this.win || this.win.isDestroyed()) return;
    const previousTab = this.activeTab;
    const wasOpen = this.open;
    if (tab) this.activeTab = tab;
    else if (!this.open) this.activeTab = this.rememberedTab;
    this.hiddenByUser = false;
    this.open = true;
    this.ignoreBlurUntil = Date.now() + 250;
    if (!wasOpen || this.activeTab !== previousTab) {
      this.panelSize.width = this.activeTab === 'files' ? SHELL_FILES_PANEL_WIDTH : SHELL_PANEL_WIDTH;
    }
    this.placeWindow();
    if (!this.win.isVisible()) {
      this.win.show();
    }
    this.win.focus();
    this.onStateEmit({
      ...this.getState(tab, focusSearch),
      tab: wasOpen && focusSearch && !tab ? undefined : this.activeTab,
      dismissSearch: Boolean(tab && !focusSearch),
    });
  }

  collapse(): void {
    if (!this.win || this.win.isDestroyed()) return;
    if (!this.open) return;
    this.open = false;
    this.placeWindow();
    this.onStateEmit(this.getState(undefined, false));
  }

  toggleOpen(focusSearch = true): void {
    if (this.open && !focusSearch) {
      this.collapse();
    } else {
      this.openPanel(undefined, focusSearch);
    }
  }

  rememberView(view: ShellView): void {
    this.rememberedTab = view;
  }

  syncBounds(payload: ShellBoundsPayload): void {
    if (!this.win || this.win.isDestroyed()) return;
    if (typeof payload.pillWidth === 'number' && payload.pillWidth > 0) {
      this.pillSize.width = Math.max(60, Math.round(payload.pillWidth));
    }
    if (typeof payload.pillHeight === 'number' && payload.pillHeight > 0) {
      this.pillSize.height = Math.max(28, Math.round(payload.pillHeight));
    }

    if (payload.open && this.open) {
      if (payload.tab) this.activeTab = payload.tab;
      this.panelSize.width = clampPanelWidth(payload.width);
      this.panelSize.height = clampPanelHeight(payload.height);
    }

    const prevOffset = this.pillOffsetX;
    const prevExpandDown = this.expandDown;
    this.placeWindow();
    if (this.open && (this.pillOffsetX !== prevOffset || this.expandDown !== prevExpandDown)) {
      this.onStateEmit(this.getState(undefined, false));
    }
  }

  updatePillBoundsAfterDrag(settledBounds: Rect, anchor: RestAnchor): void {
    this.restAnchor = anchor;
    this.pillBounds = settledBounds;
  }

  private activeWorkArea(): { workArea: Rect } {
    if (this.pillBounds) {
      return screen.getDisplayMatching(this.pillBounds);
    }
    return screen.getPrimaryDisplay();
  }

  private placeWindow(): void {
    if (!this.win || this.win.isDestroyed()) return;
    const { workArea } = this.activeWorkArea();

    const anchorPill = computeAnchorBounds(
      this.restAnchor,
      workArea,
      this.pillSize.width,
      this.pillSize.height,
    );
    const pill = this.pillBounds
      ? resizeAnchoredPillBounds(
          this.pillBounds,
          this.pillSize.width,
          this.pillSize.height,
          this.restAnchor,
          workArea,
        )
      : anchorPill;
    this.pillBounds = pill;

    if (!this.open) {
      this.pillOffsetX = undefined;
      this.expandDown = this.restAnchor === 'top-center';
      this.win.setBounds(pill);
      this.applyShape(pill, null);
      console.log(`[window] pill=${pill.x},${pill.y},${pill.width},${pill.height}`);
      return;
    }

    const layout = computeExpandedShellLayout(
      pill,
      workArea,
      this.panelSize.width,
      this.panelSize.height,
      SHELL_GAP,
      this.restAnchor,
    );
    this.pillOffsetX = layout.pillLocalRect.x;
    this.expandDown = layout.expandDown;

    this.win.setBounds(layout.windowRect);
    this.applyShape(pill, layout);
    console.log(
      `[panel] bounds=${layout.windowRect.x},${layout.windowRect.y},${layout.panelRect.width},${layout.panelRect.height}`,
    );
  }

  private applyShape(
    pill: Rect,
    layout: { panelRect: Rect; pillLocalRect: Rect } | null,
  ): void {
    if (!this.win || this.win.isDestroyed()) return;
    try {
      if (!layout) {
        this.win.setShape([{ x: 0, y: 0, width: pill.width, height: pill.height }]);
        return;
      }

      this.win.setShape([layout.panelRect, layout.pillLocalRect]);
    } catch {
      // Ignore setShape failures on headless/unsupported surfaces.
    }
  }

  private syncVisibility(): void {
    if (!this.win || this.win.isDestroyed()) return;
    if (this.hiddenByFullscreen || this.hiddenByUser) {
      if (this.win.isVisible()) this.win.hide();
      return;
    }
    if (!this.win.isVisible()) {
      this.placeWindow();
      if (this.open) {
        this.win.show();
      } else {
        this.win.showInactive();
      }
    }
  }
}
