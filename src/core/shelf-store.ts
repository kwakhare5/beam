import type { ShelfItem } from './types.ts';

function normalizePathKey(filePath: string): string {
  const trimmed = filePath.trim();
  if (/^[a-zA-Z]:/.test(trimmed) || trimmed.includes('\\')) {
    return trimmed.toLowerCase();
  }
  return trimmed;
}

/**
 * Adds shelf items while deduplicating by file path (preserving existing items' order).
 */
export function addShelfItems(
  items: ShelfItem[],
  incoming: ShelfItem[]
): ShelfItem[] {
  const seen = new Set(items.map((item) => normalizePathKey(item.path)));
  const additions: ShelfItem[] = [];

  for (const candidate of incoming) {
    const key = normalizePathKey(candidate.path);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    additions.push({ ...candidate });
  }

  return [...items, ...additions];
}

/**
 * Removes an item by id and returns the updated list alongside the removed item and its index.
 */
export function removeShelfItem(
  items: ShelfItem[],
  id: string
): { items: ShelfItem[]; removed: ShelfItem | null; index: number } {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return { items: [...items], removed: null, index: -1 };
  }
  const removed = items[index];
  const next = items.filter((item) => item.id !== id);
  return { items: next, removed, index };
}

/**
 * Restores a previously removed shelf item at its original index (or appends if omitted).
 */
export function restoreRemovedItem(
  items: ShelfItem[],
  removed: ShelfItem | null,
  index?: number
): ShelfItem[] {
  if (!removed) {
    return [...items];
  }

  const removedKey = normalizePathKey(removed.path);
  const alreadyExists = items.some(
    (item) => item.id === removed.id || normalizePathKey(item.path) === removedKey
  );
  if (alreadyExists) {
    return [...items];
  }

  const next = [...items];
  const targetIndex =
    index !== undefined && index >= 0
      ? Math.min(index, next.length)
      : next.length;
  next.splice(targetIndex, 0, { ...removed });
  return next;
}

/**
 * Returns an empty shelf list.
 */
export function clearShelf(): ShelfItem[] {
  return [];
}

/**
 * Marks shelf items as missing when their path is absent from existingPaths.
 */
export function markMissingPaths(
  items: ShelfItem[],
  existingPaths: Set<string>
): ShelfItem[] {
  return items.map((item) => ({
    ...item,
    missing: !existingPaths.has(item.path),
  }));
}

/**
 * Joins all existing non-missing shelf paths with newlines for CF_HDROP / clipboard copy.
 */
export function formatCopyAllPayload(items: ShelfItem[]): {
  count: number;
  paths: string;
} {
  const validPaths = items
    .filter((item) => !item.missing && item.path.trim().length > 0)
    .map((item) => item.path);

  return {
    count: validPaths.length,
    paths: validPaths.join('\n'),
  };
}
