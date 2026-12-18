import type { RestAnchor } from '../shared/ipc.ts';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const PILL_DEFAULT_WIDTH = 92;
export const PILL_HEIGHT = 34;
export const PILL_GAP = 12;
export const PANEL_MIN_WIDTH = 560;
export const PANEL_WIDTH = 580;
export const PANEL_MAX_WIDTH = 640;
export const PANEL_MIN_HEIGHT = 330;
export const PANEL_HEIGHT = 350;
export const PANEL_MAX_HEIGHT = 370;
export const SNAP_DISTANCE = 10;

export function clampPanelWidth(width: number): number {
  return Math.round(Math.min(PANEL_MAX_WIDTH, Math.max(PANEL_MIN_WIDTH, width)));
}

export function clampPanelHeight(height: number): number {
  return Math.round(Math.min(PANEL_MAX_HEIGHT, Math.max(PANEL_MIN_HEIGHT, height)));
}

export function clampToWorkArea(bounds: Rect, workArea: Rect): Rect {
  const width = Math.min(bounds.width, workArea.width);
  const height = Math.min(bounds.height, workArea.height);
  return {
    x: Math.round(Math.min(Math.max(bounds.x, workArea.x), workArea.x + workArea.width - width)),
    y: Math.round(Math.min(Math.max(bounds.y, workArea.y), workArea.y + workArea.height - height)),
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function computeAnchorBounds(
  restAnchor: RestAnchor,
  workArea: Rect,
  pillWidth = PILL_DEFAULT_WIDTH,
  pillHeight = PILL_HEIGHT,
): Rect {
  const w = Math.max(40, Math.round(pillWidth));
  const h = Math.max(24, Math.round(pillHeight));
  const centerX = Math.round(workArea.x + (workArea.width - w) / 2);
  const bottomY = workArea.y + workArea.height - PILL_GAP - h;

  if (restAnchor === 'top-center') {
    return clampToWorkArea({ x: centerX, y: workArea.y + PILL_GAP, width: w, height: h }, workArea);
  }
  if (restAnchor === 'bottom-right') {
    return clampToWorkArea(
      { x: workArea.x + workArea.width - PILL_GAP - w, y: bottomY, width: w, height: h },
      workArea,
    );
  }
  return clampToWorkArea({ x: centerX, y: bottomY, width: w, height: h }, workArea);
}

function snapAxis(value: number, targets: number[]): number {
  let best = value;
  let bestDist = SNAP_DISTANCE + 1;
  for (const target of targets) {
    const dist = Math.abs(value - target);
    if (dist < bestDist) {
      bestDist = dist;
      best = target;
    }
  }
  return best;
}

export function snapBoundsToWorkArea(bounds: Rect, workArea: Rect): Rect {
  const x = snapAxis(bounds.x, [
    workArea.x + PILL_GAP,
    Math.round(workArea.x + (workArea.width - bounds.width) / 2),
    workArea.x + workArea.width - PILL_GAP - bounds.width,
  ]);
  const y = snapAxis(bounds.y, [
    workArea.y + PILL_GAP,
    workArea.y + workArea.height - PILL_GAP - bounds.height,
  ]);
  return clampToWorkArea({ x, y, width: bounds.width, height: bounds.height }, workArea);
}

export function inferRestAnchor(bounds: Rect, workArea: Rect): RestAnchor {
  const centerY = bounds.y + bounds.height / 2;
  if (centerY < workArea.y + workArea.height * 0.35) {
    return 'top-center';
  }
  const centerX = bounds.x + bounds.width / 2;
  if (centerX > workArea.x + workArea.width * 0.7) {
    return 'bottom-right';
  }
  return 'bottom-center';
}

export function computePanelBounds(
  pillBounds: Rect,
  workArea: Rect,
  panelWidth = PANEL_WIDTH,
  panelHeight = PANEL_HEIGHT,
  restAnchor: RestAnchor = inferRestAnchor(pillBounds, workArea),
): Rect {
  const width = clampPanelWidth(panelWidth);
  const height = clampPanelHeight(panelHeight);

  let x: number;
  if (restAnchor === 'bottom-right') {
    x = pillBounds.x + pillBounds.width - width;
  } else {
    x = Math.round(pillBounds.x + (pillBounds.width - width) / 2);
  }

  const y =
    restAnchor === 'top-center'
      ? pillBounds.y
      : pillBounds.y + pillBounds.height - height;

  return clampToWorkArea({ x, y, width, height }, workArea);
}

export function resizeAnchoredPillBounds(
  currentPill: Rect,
  newWidth: number,
  newHeight: number,
  restAnchor: RestAnchor,
  workArea: Rect,
): Rect {
  const maxWidth = Math.max(60, workArea.width - PILL_GAP * 2);
  const w = Math.min(maxWidth, Math.max(60, Math.round(newWidth)));
  const h = Math.max(28, Math.round(newHeight));

  let x: number;
  if (restAnchor === 'bottom-right') {
    x = currentPill.x + currentPill.width - w;
  } else {
    x = Math.round(currentPill.x + (currentPill.width - w) / 2);
  }

  const y =
    restAnchor === 'top-center'
      ? currentPill.y
      : currentPill.y + currentPill.height - h;

  return clampToWorkArea({ x, y, width: w, height: h }, workArea);
}

export interface ExpandedShellLayout {
  windowRect: Rect;
  panelRect: Rect;
  pillLocalRect: Rect;
  expandDown: boolean;
}

export function computeExpandedShellLayout(
  pill: Rect,
  workArea: Rect,
  panelWidth: number,
  panelHeight: number,
  gap: number,
  restAnchor: RestAnchor = inferRestAnchor(pill, workArea),
): ExpandedShellLayout {
  const width = Math.min(clampPanelWidth(panelWidth), workArea.width);
  const maxPanelHeight = Math.max(200, workArea.height - gap - pill.height);
  const height = Math.min(clampPanelHeight(panelHeight), maxPanelHeight);
  const totalHeight = height + gap + pill.height;

  const spaceAbove = pill.y - workArea.y;
  const spaceBelow = workArea.y + workArea.height - (pill.y + pill.height);

  let expandDown: boolean;
  if (restAnchor === 'top-center') {
    expandDown = spaceBelow >= height + gap || spaceBelow >= spaceAbove;
  } else {
    expandDown = spaceAbove < height + gap && spaceBelow > spaceAbove;
  }

  const rawX =
    restAnchor === 'bottom-right'
      ? pill.x + pill.width - width
      : Math.round(pill.x + (pill.width - width) / 2);

  const rawY = expandDown ? pill.y : pill.y + pill.height - totalHeight;

  const windowRect = clampToWorkArea(
    { x: rawX, y: rawY, width, height: totalHeight },
    workArea,
  );

  const pillLocalX = Math.max(
    0,
    Math.min(windowRect.width - pill.width, Math.round(pill.x - windowRect.x)),
  );
  const pillLocalY = expandDown ? 0 : height + gap;

  return {
    windowRect,
    panelRect: {
      x: 0,
      y: expandDown ? pill.height + gap : 0,
      width: windowRect.width,
      height,
    },
    pillLocalRect: {
      x: pillLocalX,
      y: pillLocalY,
      width: pill.width,
      height: pill.height,
    },
    expandDown,
  };
}
