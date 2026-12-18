import { describe, expect, it } from 'vitest';
import {
  clampPanelHeight,
  clampToWorkArea,
  computeAnchorBounds,
  computePanelBounds,
  inferRestAnchor,
  PANEL_MAX_HEIGHT,
  PANEL_MIN_HEIGHT,
  PANEL_WIDTH,
  PILL_GAP,
  PILL_HEIGHT,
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

  it('clamps panel height to 280-420px and expands upward from bottom anchors or downward from top-center', () => {
    expect(clampPanelHeight(120)).toBe(PANEL_MIN_HEIGHT);
    expect(clampPanelHeight(600)).toBe(PANEL_MAX_HEIGHT);
    expect(clampPanelHeight(340)).toBe(340);

    const bottomPill = computeAnchorBounds('bottom-center', WORK_AREA, 92, PILL_HEIGHT);
    const bottomPanel = computePanelBounds(bottomPill, WORK_AREA, PANEL_WIDTH, 340, 'bottom-center');
    expect(bottomPanel).toEqual({
      x: Math.round((1920 - PANEL_WIDTH) / 2),
      y: bottomPill.y + bottomPill.height - 340,
      width: PANEL_WIDTH,
      height: 340,
    });

    const topPill = computeAnchorBounds('top-center', WORK_AREA, 92, PILL_HEIGHT);
    const topPanel = computePanelBounds(topPill, WORK_AREA, PANEL_WIDTH, 340, 'top-center');
    expect(topPanel).toEqual({
      x: Math.round((1920 - PANEL_WIDTH) / 2),
      y: topPill.y,
      width: PANEL_WIDTH,
      height: 340,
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
});
