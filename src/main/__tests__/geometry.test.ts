import { describe, expect, it } from 'vitest';
import {
  clampPanelHeight,
  clampPanelWidth,
  clampToWorkArea,
  computeAnchorBounds,
  computeExpandedShellLayout,
  computePanelBounds,
  inferRestAnchor,
  PANEL_HEIGHT,
  PANEL_MAX_HEIGHT,
  PANEL_MAX_WIDTH,
  PANEL_MIN_HEIGHT,
  PANEL_MIN_WIDTH,
  PANEL_WIDTH,
  PILL_GAP,
  PILL_HEIGHT,
  resizeAnchoredPillBounds,
  snapBoundsToWorkArea,
} from '../geometry.ts';

const WORK_AREA = { x: 0, y: 0, width: 1920, height: 1032 };

describe('geometry', () => {
  it('places bottom-center pill 12px above the taskbar work area', () => {
    const bounds = computeAnchorBounds('bottom-center', WORK_AREA, 92, PILL_HEIGHT);
    expect(bounds).toEqual({
      x: Math.round((1920 - 92) / 2),
      y: 1032 - PILL_GAP - PILL_HEIGHT,
      width: 92,
      height: PILL_HEIGHT,
    });
  });

  it('places bottom-right and top-center anchors with 12px margin', () => {
    expect(computeAnchorBounds('bottom-right', WORK_AREA, 92, PILL_HEIGHT)).toEqual({
      x: 1920 - PILL_GAP - 92,
      y: 1032 - PILL_GAP - PILL_HEIGHT,
      width: 92,
      height: PILL_HEIGHT,
    });
    expect(computeAnchorBounds('top-center', WORK_AREA, 92, PILL_HEIGHT)).toEqual({
      x: Math.round((1920 - 92) / 2),
      y: PILL_GAP,
      width: 92,
      height: PILL_HEIGHT,
    });
  });

  it('clamps panel width (560-640px) and height (330-370px) and expands from anchor', () => {
    expect(clampPanelWidth(420)).toBe(PANEL_MIN_WIDTH);
    expect(clampPanelWidth(720)).toBe(PANEL_MAX_WIDTH);
    expect(clampPanelWidth(600)).toBe(600);

    expect(clampPanelHeight(200)).toBe(PANEL_MIN_HEIGHT);
    expect(clampPanelHeight(600)).toBe(PANEL_MAX_HEIGHT);
    expect(clampPanelHeight(PANEL_HEIGHT)).toBe(PANEL_HEIGHT);

    const bottomPill = computeAnchorBounds('bottom-center', WORK_AREA, 92, PILL_HEIGHT);
    const bottomPanel = computePanelBounds(bottomPill, WORK_AREA, 640, 350, 'bottom-center');
    expect(bottomPanel).toEqual({
      x: Math.round((1920 - 640) / 2),
      y: bottomPill.y + bottomPill.height - 350,
      width: 640,
      height: 350,
    });

    const topPill = computeAnchorBounds('top-center', WORK_AREA, 92, PILL_HEIGHT);
    const topPanel = computePanelBounds(topPill, WORK_AREA, PANEL_WIDTH, 350, 'top-center');
    expect(topPanel).toEqual({
      x: Math.round((1920 - PANEL_WIDTH) / 2),
      y: topPill.y,
      width: PANEL_WIDTH,
      height: 350,
    });
  });

  it('magnetically snaps dragged pill bounds to anchor targets and infers restAnchor', () => {
    const nearBottomRight = {
      x: 1920 - PILL_GAP - 92 - 6,
      y: 1032 - PILL_GAP - PILL_HEIGHT - 5,
      width: 92,
      height: PILL_HEIGHT,
    };
    const snapped = snapBoundsToWorkArea(nearBottomRight, WORK_AREA);
    expect(snapped).toEqual({
      x: 1920 - PILL_GAP - 92,
      y: 1032 - PILL_GAP - PILL_HEIGHT,
      width: 92,
      height: PILL_HEIGHT,
    });
    expect(inferRestAnchor(snapped, WORK_AREA)).toBe('bottom-right');
    expect(
      inferRestAnchor(computeAnchorBounds('top-center', WORK_AREA, 92, PILL_HEIGHT), WORK_AREA),
    ).toBe('top-center');
    expect(
      clampToWorkArea({ x: -40, y: 2000, width: 92, height: 34 }, WORK_AREA),
    ).toEqual({ x: 0, y: 1032 - 34, width: 92, height: 34 });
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
      580,
      350,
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
      580,
      350,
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
