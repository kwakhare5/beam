import { describe, expect, it } from 'vitest';
import { clipboardSnapshot, clipboardSnapshotMatches } from '../../core/clipboard-store.ts';

describe('clipboard clear confirmation snapshot', () => {
  it('matches the same items regardless of order and rejects changed pins or items', () => {
    const items = [{ id: 'one', pinned: true }, { id: 'two', pinned: false }];
    const snapshot = clipboardSnapshot(items);
    expect(clipboardSnapshotMatches([...items].reverse(), snapshot)).toBe(true);
    expect(clipboardSnapshotMatches([{ id: 'one', pinned: false }, items[1]], snapshot)).toBe(false);
    expect(clipboardSnapshotMatches([items[0]], snapshot)).toBe(false);
    expect(clipboardSnapshotMatches(items, ['one:true', 'two:false', 'extra:false'])).toBe(false);
  });
});
