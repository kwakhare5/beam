import { BrowserWindow, screen } from 'electron';
import type { RestAnchor, ShellBoundsPayload, ShellStatePayload, ShellView } from '../shared/ipc.ts';
import {
  clampPanelHeight,
  clampPanelWidth,
  clampToWorkArea,
  computeAnchorBounds,
  computePanelBounds,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  PILL_DEFAULT_WIDTH,
  PILL_HEIGHT,
  type Rect,
} from './geometry.ts';
import { preloadScriptPath, rendererHtmlPath } from './paths.ts';

const SHELL_GAP = 8;

export class WindowManager {
  private win: BrowserWindow | null = null;
  private open = false;
  private activeTab: ShellView = 'today';
  private restAnchor: RestAnchor = 'bottom-center';
  private pillSize = { width: PILL_DEFAULT_WIDTH, height: PILL_HEIGHT };
  private panelSize = { width: PANEL_WIDTH, height: PANEL_HEIGHT };
  private pillBounds: Rect | null = null;
  private hiddenByFullscreen = false;
  private hiddenByUser = false;
  private helperOk = true;
  private fullscreenActive = false;
  private ignoreBlurUntil = 0;
  private modalDialogOpen = false;

  constructor(
    initialAnchor: RestAnchor,
    private readonly onStateEmit: (state: ShellStatePayload) => void,
    private readonly onBlurCollapse: () => void,
  ) {
    this.restAnchor = initialAnchor;
  }

  get browserWindow(): BrowserWindow | null {
    return this.win;
  }

  get isOpen(): boolean {
    return this.open;
  }

  get isHiddenByUser(): boolean {
    return this.hiddenByUser;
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
      helperOk: this.helperOk,
      fullscreenActive: this.fullscreenActive,
    };
  }

  setHelperOk(ok: boolean): void {
    this.helperOk = ok;
  }

  setModalDialogOpen(open: boolean): void {
    this.modalDialogOpen = open;
    if (!open) {
      this.ignoreBlurUntil = Date.now() + 250;
    }
  }

  setFullscreen(active: boolean): void {
    this.fullscreenActive = active;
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
    return this.restAnchor;
  }

  openPanel(tab?: ShellView, focusSearch = false): void {
    if (!this.win || this.win.isDestroyed()) return;
    this.hiddenByUser = false;
    this.open = true;
    this.ignoreBlurUntil = Date.now() + 250;
    if (tab) this.activeTab = tab;
    this.placeWindow();
    if (!this.win.isVisible()) {
      this.win.show();
    }
    this.win.focus();
    this.onStateEmit(this.getState(tab, focusSearch));
  }

  collapse(): void {
    if (!this.win || this.win.isDestroyed()) return;
    if (!this.open) return;
    this.open = false;
    this.placeWindow();
    this.onStateEmit(this.getState(undefined, false));
  }

  toggleOpen(focusSearch = true): void {
    if (this.open) {
      this.collapse();
    } else {
      this.openPanel(undefined, focusSearch);
    }
  }

  syncBounds(payload: ShellBoundsPayload): void {
    if (!this.win || this.win.isDestroyed()) return;
    if (typeof payload.pillWidth === 'number' && payload.pillWidth > 0) {
      this.pillSize.width = Math.max(60, Math.round(payload.pillWidth));
    }
    if (typeof payload.pillHeight === 'number' && payload.pillHeight > 0) {
      this.pillSize.height = Math.max(28, Math.round(payload.pillHeight));
    }

    if (payload.open) {
      this.panelSize.width = clampPanelWidth(payload.width);
      this.panelSize.height = clampPanelHeight(payload.height);
    }

    this.open = payload.open;
    this.placeWindow();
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
      ? clampToWorkArea(
          {
            x: this.pillBounds.x,
            y: this.pillBounds.y,
            width: this.pillSize.width,
            height: this.pillSize.height,
          },
          workArea,
        )
      : anchorPill;
    this.pillBounds = pill;

    if (!this.open) {
      this.win.setBounds(pill);
      this.applyShape(pill, null);
      console.log(`[window] pill=${pill.x},${pill.y},${pill.width},${pill.height}`);
      return;
    }

    const totalHeight = this.panelSize.height + SHELL_GAP + this.pillSize.height;
    const panelOuter = computePanelBounds(
      pill,
      workArea,
      this.panelSize.width,
      this.panelSize.height,
      this.restAnchor,
    );

    const windowRect = clampToWorkArea(
      {
        x: panelOuter.x,
        y:
          this.restAnchor === 'top-center'
            ? pill.y
            : pill.y + pill.height - totalHeight,
        width: this.panelSize.width,
        height: totalHeight,
      },
      workArea,
    );

    this.win.setBounds(windowRect);
    this.applyShape(pill, windowRect);
    console.log(
      `[panel] bounds=${windowRect.x},${windowRect.y},${this.panelSize.width},${this.panelSize.height}`,
    );
  }

  private applyShape(pill: Rect, windowRect: Rect | null): void {
    if (!this.win || this.win.isDestroyed()) return;
    try {
      if (!windowRect) {
        this.win.setShape([{ x: 0, y: 0, width: pill.width, height: pill.height }]);
        return;
      }

      const panelRect =
        this.restAnchor === 'top-center'
          ? {
              x: 0,
              y: this.pillSize.height + SHELL_GAP,
              width: this.panelSize.width,
              height: this.panelSize.height,
            }
          : {
              x: 0,
              y: 0,
              width: this.panelSize.width,
              height: this.panelSize.height,
            };

      const pillLocalX =
        this.restAnchor === 'bottom-right'
          ? windowRect.width - this.pillSize.width
          : Math.round((windowRect.width - this.pillSize.width) / 2);
      const pillLocalY =
        this.restAnchor === 'top-center'
          ? 0
          : this.panelSize.height + SHELL_GAP;

      this.win.setShape([
        panelRect,
        {
          x: Math.max(0, pillLocalX),
          y: Math.max(0, pillLocalY),
          width: this.pillSize.width,
          height: this.pillSize.height,
        },
      ]);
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
