import type { ClipboardItem } from './types.ts';

export function clipboardSnapshot(items: ReadonlyArray<Pick<ClipboardItem, 'id' | 'pinned'>>): string[] {
  return items.map((item) => `${item.id}:${item.pinned}`);
}

export function clipboardSnapshotMatches(items: ReadonlyArray<Pick<ClipboardItem, 'id' | 'pinned'>>, expected: string[]): boolean {
  return Array.isArray(expected) && JSON.stringify(clipboardSnapshot(items).sort()) === JSON.stringify([...expected].sort());
}

export const BUILTIN_EXCLUDED_CLIPBOARD_APPS = [
  '1password',
  'bitwarden',
  'keepass',
  'lastpass',
  'dashlane',
  'enpass',
] as const;

function normalizeAppToken(name: string): string {
  return name.trim().toLowerCase().replace(/\.exe$/i, '');
}

/**
 * Determines whether a clipboard capture from sourceApp should be excluded for privacy.
 */
export function shouldExcludeSourceApp(
  appName: string,
  blocklist: string[],
  windowsExcludeHint: boolean = false
): boolean {
  if (windowsExcludeHint) {
    return true;
  }

  const normalizedApp = normalizeAppToken(appName);
  if (!normalizedApp) {
    return false;
  }

  const patterns = [...BUILTIN_EXCLUDED_CLIPBOARD_APPS, ...blocklist]
    .map(normalizeAppToken)
    .filter((token) => token.length > 0);

  return patterns.some(
    (pattern) =>
      normalizedApp === pattern || normalizedApp.includes(pattern)
  );
}

/**
 * Toggles the pinned state of the clipboard item with the given id.
 */
export function togglePinClipboardItem(
  items: ClipboardItem[],
  id: string
): ClipboardItem[] {
  return items.map((item) =>
    item.id === id ? { ...item, pinned: !item.pinned } : item
  );
}

/**
 * Filters clipboard items by content or sourceApp and orders pinned items first, then newest.
 */
export function searchClipboardItems(
  items: ClipboardItem[],
  query: string
): ClipboardItem[] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (item) =>
          item.content.toLowerCase().includes(q) ||
          item.sourceApp.toLowerCase().includes(q)
      )
    : [...items];

  return filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    return b.createdAtMs - a.createdAtMs;
  });
}

/**
 * Formats a clipboard item's age into a compact relative label ("now", "2m", "1h", "Yesterday", "3d").
 */
export function formatRelativeAge(
  createdAtMs: number,
  nowMs: number = Date.now()
): string {
  const diffMs = Math.max(0, nowMs - createdAtMs);
  const minuteMs = 60_000;
  const hourMs = 3_600_000;
  const dayMs = 86_400_000;

  if (diffMs < minuteMs) {
    return 'now';
  }
  if (diffMs < hourMs) {
    return `${Math.floor(diffMs / minuteMs)}m`;
  }
  if (diffMs < dayMs) {
    return `${Math.floor(diffMs / hourMs)}h`;
  }
  const days = Math.floor(diffMs / dayMs);
  if (days === 1) {
    return 'Yesterday';
  }
  return `${days}d`;
}
