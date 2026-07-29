import { screen, type BrowserWindow } from 'electron';
import type { RestAnchor } from '../shared/ipc.ts';
import { clampToWorkArea, inferRestAnchor, snapBoundsToWorkArea, type Rect } from './geometry.ts';

export class WindowDragController {
  private drag: { pointerX: number; pointerY: number; bounds: Rect } | null = null;

  constructor(
    private readonly getWindow: () => BrowserWindow | null,
    private readonly canStart: () => boolean,
    private readonly onSettled: (bounds: Rect, anchor: RestAnchor) => void,
  ) {}

  get active(): boolean {
    return this.drag !== null;
  }

  cancel(): void {
    this.drag = null;
  }

  start(screenX: number, screenY: number): void {
    const win = this.getWindow();
    if (!this.canStart() || !win || win.isDestroyed()) return;
    this.drag = { pointerX: screenX, pointerY: screenY, bounds: win.getBounds() };
  }

  move(screenX: number, screenY: number, bypassSnap = false): void {
    const win = this.getWindow();
    if (!this.drag || !win || win.isDestroyed()) return;
    const raw: Rect = {
      x: Math.round(this.drag.bounds.x + screenX - this.drag.pointerX),
      y: Math.round(this.drag.bounds.y + screenY - this.drag.pointerY),
      width: this.drag.bounds.width,
      height: this.drag.bounds.height,
    };
    const { workArea } = screen.getDisplayMatching(raw);
    const next = bypassSnap ? clampToWorkArea(raw, workArea) : snapBoundsToWorkArea(raw, workArea);
    win.setBounds(next);
  }

  end(screenX: number, screenY: number, bypassSnap = false): void {
    const win = this.getWindow();
    if (!this.drag || !win || win.isDestroyed()) return;
    this.move(screenX, screenY, bypassSnap);
    const current = win.getBounds();
    const display = screen.getDisplayMatching(current);
    const candidate: Rect = {
      x: current.x,
      y: current.y,
      width: this.drag.bounds.width,
      height: this.drag.bounds.height,
    };
    const settled = bypassSnap
      ? clampToWorkArea(candidate, display.workArea)
      : snapBoundsToWorkArea(candidate, display.workArea);
    win.setBounds(settled);
    const anchor = inferRestAnchor(settled, display.workArea);
    this.drag = null;
    this.onSettled(settled, anchor);
  }
}
