import type { ClipboardItem, ClipboardKind } from './types.ts';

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

function resolveClipboardKind(
  content: string,
  explicitKind?: ClipboardKind
): ClipboardKind {
  if (explicitKind && explicitKind !== 'text') {
    return explicitKind;
  }
  const trimmed = content.trim();
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return 'link';
  }
  return explicitKind ?? 'text';
}

/**
 * Prepends a clipboard item, deduplicates consecutive top matches, auto-detects links,
 * and caps unpinned items at maxUnpinned while preserving all pinned items.
 */
export function pushClipboardItem(
  items: ClipboardItem[],
  incoming: Omit<ClipboardItem, 'kind'> & { kind?: ClipboardKind },
  maxUnpinned: number = 200
): ClipboardItem[] {
  const resolvedKind = resolveClipboardKind(incoming.content, incoming.kind);
  const nextItem: ClipboardItem = {
    ...incoming,
    kind: resolvedKind,
  };

  if (
    items.length > 0 &&
    items[0].kind === nextItem.kind &&
    items[0].content === nextItem.content
  ) {
    return [...items];
  }

  const combined = [nextItem, ...items];
  const cap = Math.max(0, maxUnpinned);
  let unpinnedCount = 0;

  return combined.filter((item) => {
    if (item.pinned) {
      return true;
    }
    unpinnedCount += 1;
    return unpinnedCount <= cap;
  });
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
