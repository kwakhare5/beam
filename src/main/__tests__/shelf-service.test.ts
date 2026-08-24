import { mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openBeamDatabase } from '../db/client.ts';
import { ShelfService, type ShelfBridgePort, type ShelfShellPort } from '../shelf-service.ts';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-shelf-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('ShelfService (SQLite + real fs + bridge seam)', () => {
  it('persists added paths, deduplicates case-insensitively, and flags deleted files as missing', async () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const fileA = join(dir, 'Spec.pdf');
    const fileB = join(dir, 'Notes.txt');
    writeFileSync(fileA, 'spec-bytes');
    writeFileSync(fileB, 'notes-content');

    const copiedBatches: string[][] = [];
    const bridge: ShelfBridgePort = {
      copyFiles: async (paths) => {
        copiedBatches.push(paths);
        return { ok: true };
      },
    };
    const opened: string[] = [];
    const revealed: string[] = [];
    const shellPort: ShelfShellPort = {
      openPath: async (p) => {
        opened.push(p);
        return '';
      },
      showItemInFolder: (p) => revealed.push(p),
      writeClipboardText: () => {},
    };

    const db1 = openBeamDatabase(dbPath);
    const shelf1 = new ShelfService(db1, bridge, shellPort);
    const added = shelf1.addPaths([fileA, fileB, fileA.toLowerCase()]);
    expect(added.addedCount).toBe(2);
    expect(added.items.map((i) => i.name)).toEqual(['Spec.pdf', 'Notes.txt']);
    expect(added.items[0].sizeBytes).toBe('spec-bytes'.length);
    expect(added.items[0].missing).toBe(false);
    db1.close();

    // Delete fileA on disk, reopen DB, and verify Missing detection + Copy All filtering
    unlinkSync(fileA);
    const db2 = openBeamDatabase(dbPath);
    const shelf2 = new ShelfService(db2, bridge, shellPort);
    const refreshed = shelf2.refreshMissing();
    expect(refreshed[0].missing).toBe(true);
    expect(refreshed[1].missing).toBe(false);

    const copyRes = await shelf2.copyAll();
    expect(copyRes.ok).toBe(true);
    expect(copyRes.count).toBe(1);
    expect(copiedBatches).toEqual([[fileB]]);

    expect(await shelf2.openPath(fileA)).toBe(false);
    expect(await shelf2.openPath(fileB)).toBe(true);
    expect(shelf2.revealPath(fileB)).toBe(true);
    expect(opened).toEqual([fileB]);
    expect(revealed).toEqual([fileB]);
    db2.close();
  });

  it('removes, restores at original index, and clears shelf items', () => {
    const dir = makeTempDir();
    const fileA = join(dir, 'one.txt');
    const fileB = join(dir, 'two.txt');
    writeFileSync(fileA, '1');
    writeFileSync(fileB, '2');

    const db = openBeamDatabase(join(dir, 'beam.db'));
    const shelf = new ShelfService(
      db,
      { copyFiles: async () => ({ ok: true }) },
      { openPath: async () => '', showItemInFolder: () => {}, writeClipboardText: () => {} },
    );

    const { items } = shelf.addPaths([fileA, fileB]);
    const removed = shelf.remove(items[0].id);
    expect(removed.removed?.name).toBe('one.txt');
    expect(removed.items.map((i) => i.name)).toEqual(['two.txt']);

    const restored = shelf.restore(removed.removed!, removed.index);
    expect(restored.map((i) => i.name)).toEqual(['one.txt', 'two.txt']);

    expect(shelf.clear()).toEqual([]);
    expect(shelf.list()).toEqual([]);
    expect(readFileSync(fileA, 'utf8')).toBe('1');
    expect(readFileSync(fileB, 'utf8')).toBe('2');
    db.close();
  });
});
