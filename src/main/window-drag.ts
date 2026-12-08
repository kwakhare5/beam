import { screen, type BrowserWindow, type Rectangle } from 'electron';
import { clampToWorkArea, snapToWorkArea } from './geometry';

/** Manages pointer-captured pill dragging, magnetic snapping, work-area clamping, and position persistence. */
export class WindowDragController {
  private drag: { pointerX: number; pointerY: number; bounds: Rectangle } | null = null;

  constructor(
    private readonly window: () => BrowserWindow | null,
    private readonly canStart: () => boolean,
    private readonly onSettled: (bounds: Rectangle) => void
  ) {}

  get active(): boolean {
    return this.drag !== null;
  }

  cancel(): void {
    this.drag = null;
  }

  start(x: number, y: number): void {
    const win = this.window();
    if (!this.canStart() || !win || win.isDestroyed()) return;
    this.drag = { pointerX: x, pointerY: y, bounds: win.getBounds() };
  }

  move(x: number, y: number, bypassSnap = false): void {
    const win = this.window();
    if (!this.drag || !win || win.isDestroyed()) return;
    const raw: Rectangle = {
      x: Math.round(this.drag.bounds.x + x - this.drag.pointerX),
      y: Math.round(this.drag.bounds.y + y - this.drag.pointerY),
      width: this.drag.bounds.width,
      height: this.drag.bounds.height
    };
    const next = bypassSnap ? raw : snapToWorkArea(raw, screen.getDisplayMatching(raw).workArea);
    win.setBounds(next);
  }

  end(x: number, y: number, bypassSnap = false): void {
    const win = this.window();
    if (!this.drag || !win || win.isDestroyed()) return;
    this.move(x, y, bypassSnap);
    const size = this.drag.bounds;
    const current = win.getBounds();
    const display = screen.getDisplayMatching(current);
    const candidate = { x: current.x, y: current.y, width: size.width, height: size.height };
    const settled = bypassSnap ? clampToWorkArea(candidate, display.workArea) : snapToWorkArea(candidate, display.workArea);
    win.setBounds(settled);
    console.log(`[move] end=${settled.x},${settled.y},${settled.width},${settled.height} display=${display.id}`);
    this.drag = null;
    this.onSettled(settled);
  }
}
