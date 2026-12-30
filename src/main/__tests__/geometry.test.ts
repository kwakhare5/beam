import { describe, expect, it } from 'vitest';
import {
  clampPanelHeight,
  clampPanelWidth,
  clampToWorkArea,
  computeAnchorBounds,
  computeExpandedShellLayout,
  inferRestAnchor,
  resizeAnchoredPillBounds,
  snapBoundsToWorkArea,
} from '../geometry.ts';

const WORK_AREA = { x: 0, y: 0, width: 1920, height: 1032 };

describe('geometry', () => {
  it('places bottom-center pill 12px above the taskbar work area', () => {
    const bounds = computeAnchorBounds('bottom-center', WORK_AREA, 92, 34);
    expect(bounds).toEqual({ x: 914, y: 986, width: 92, height: 34 });
  });

  it('places bottom-right and top-center anchors with 12px margin', () => {
    expect(computeAnchorBounds('bottom-right', WORK_AREA, 92, 34)).toEqual({
      x: 1816,
      y: 986,
      width: 92,
      height: 34,
    });
    expect(computeAnchorBounds('top-center', WORK_AREA, 92, 34)).toEqual({
      x: 914,
      y: 12,
      width: 92,
      height: 34,
    });
  });

  it('clamps panel width and height to their configured limits', () => {
    expect(clampPanelWidth(420)).toBe(480);
    expect(clampPanelWidth(720)).toBe(660);
    expect(clampPanelWidth(540)).toBe(540);

    expect(clampPanelHeight(200)).toBe(310);
    expect(clampPanelHeight(600)).toBe(366);
    expect(clampPanelHeight(346)).toBe(346);
  });

  it('magnetically snaps dragged pill bounds to anchor targets and infers restAnchor', () => {
    const snapped = snapBoundsToWorkArea({ x: 1810, y: 981, width: 92, height: 34 }, WORK_AREA);
    expect(snapped).toEqual({ x: 1816, y: 986, width: 92, height: 34 });
    expect(inferRestAnchor(snapped, WORK_AREA)).toBe('bottom-right');
    expect(inferRestAnchor({ x: 914, y: 12, width: 92, height: 34 }, WORK_AREA)).toBe('top-center');
    expect(
      clampToWorkArea({ x: -40, y: 2000, width: 92, height: 34 }, WORK_AREA),
    ).toEqual({ x: 0, y: 998, width: 92, height: 34 });
  });

  it('keeps center or right edge anchored when collapsed pill width changes', () => {
    const centerPill = { x: 722, y: 770, width: 92, height: 34 };
    const grownCenter = resizeAnchoredPillBounds(centerPill, 220, 34, 'bottom-center', WORK_AREA);
    expect(grownCenter.x + grownCenter.width / 2).toBeCloseTo(centerPill.x + centerPill.width / 2, 0);
    expect(grownCenter.y + grownCenter.height).toBe(centerPill.y + centerPill.height);

    const rightPill = { x: 1816, y: 986, width: 92, height: 34 };
    const grownRight = resizeAnchoredPillBounds(rightPill, 220, 34, 'bottom-right', WORK_AREA);
    expect(grownRight.x + grownRight.width).toBe(rightPill.x + rightPill.width);
    expect(grownRight.y + grownRight.height).toBe(rightPill.y + rightPill.height);
  });

  it('keeps pill aligned horizontally when panel clamps to workArea edge and flips downward if space above is tight', () => {
    const smallWorkArea = { x: 0, y: 0, width: 1536, height: 816 };
    const leftEdgePill = { x: 24, y: 770, width: 86, height: 34 };
    const edgeLayout = computeExpandedShellLayout(
      leftEdgePill,
      smallWorkArea,
      540,
      346,
      8,
      'bottom-center',
    );
    expect(edgeLayout.expandDown).toBe(false);
    expect(edgeLayout.windowRect.x).toBe(0);
    expect(edgeLayout.pillLocalRect.x).toBe(leftEdgePill.x - edgeLayout.windowRect.x);
    expect(edgeLayout.windowRect.y + edgeLayout.pillLocalRect.y).toBe(leftEdgePill.y);

    const upperMidPill = { x: 722, y: 290, width: 86, height: 34 };
    const flipped = computeExpandedShellLayout(
      upperMidPill,
      smallWorkArea,
      540,
      346,
      8,
      'bottom-center',
    );
    expect(flipped.expandDown).toBe(true);
    expect(flipped.windowRect.y).toBeGreaterThanOrEqual(smallWorkArea.y);
    expect(flipped.windowRect.y + flipped.windowRect.height).toBeLessThanOrEqual(
      smallWorkArea.y + smallWorkArea.height,
    );
    expect(flipped.pillLocalRect.y).toBe(0);
    expect(flipped.panelRect.y).toBe(upperMidPill.height + 8);
  });
});
