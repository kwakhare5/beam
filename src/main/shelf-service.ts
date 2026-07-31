import { randomUUID } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { addShelfItems, removeShelfItem, restoreRemovedItem } from '../core/shelf-store.ts';
import type { ShelfItem } from '../core/types.ts';
import type { BeamDatabase } from './db/client.ts';

export interface ShelfBridgePort {
  copyFiles(paths: string[]): Promise<{ ok: boolean; error?: string }>;
}

export interface ShelfShellPort {
  openPath(filePath: string): Promise<string>;
  showItemInFolder(filePath: string): void;
  writeClipboardText(text: string): void;
}

interface ShelfRow {
  id: string;
  path: string;
  name: string;
  size_bytes: number;
  is_dir: number;
  missing: number;
  added_at: number;
  sort_order: number;
}

interface FileStatSnapshot {
  exists: boolean;
  isDir: boolean;
  sizeBytes: number;
}

function probeFile(filePath: string): FileStatSnapshot {
  try {
    const stat = statSync(filePath);
    const isDir = stat.isDirectory();
    return {
      exists: true,
      isDir,
      sizeBytes: isDir ? 0 : stat.size,
    };
  } catch {
    return {
      exists: false,
      isDir: false,
      sizeBytes: 0,
    };
  }
}

function toShelfItem(row: ShelfRow): ShelfItem {
  return {
    id: row.id,
    path: row.path,
    name: row.name,
    sizeBytes: row.size_bytes,
    isDir: row.is_dir === 1,
    missing: row.missing === 1,
    addedAtMs: row.added_at,
  };
}

/**
 * Deep Shelf service owning SQLite persistence (`shelf_items`), real-disk
 * existence validation, CF_HDROP batch copy via BeamBridge, and OS open/reveal.
 */
export class ShelfService {
  private readonly listStmt;
  private readonly clearStmt;
  private readonly insertStmt;
  private readonly updateMissingStmt;

  constructor(
    private readonly db: BeamDatabase,
    private readonly bridge: ShelfBridgePort,
    private readonly shellPort: ShelfShellPort,
  ) {
    this.listStmt = this.db.prepare(
      'SELECT id, path, name, size_bytes, is_dir, missing, added_at, sort_order FROM shelf_items ORDER BY sort_order ASC, added_at ASC',
    );
    this.clearStmt = this.db.prepare('DELETE FROM shelf_items');
    this.insertStmt = this.db.prepare(
      'INSERT INTO shelf_items (id, path, name, size_bytes, is_dir, missing, added_at, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    );
    this.updateMissingStmt = this.db.prepare(
      'UPDATE shelf_items SET size_bytes = ?, is_dir = ?, missing = ? WHERE id = ?',
    );
  }

  list(): ShelfItem[] {
    const rows = this.listStmt.all() as ShelfRow[];
    return rows.map(toShelfItem);
  }

  refreshMissing(): ShelfItem[] {
    const current = this.list();
    if (current.length === 0) return current;

    const updated: ShelfItem[] = [];
    const tx = this.db.transaction((items: ShelfItem[]) => {
      for (const item of items) {
        const snap = probeFile(item.path);
        const nextMissing = !snap.exists;
        const nextSize = snap.exists ? snap.sizeBytes : item.sizeBytes;
        const nextIsDir = snap.exists ? snap.isDir : item.isDir;

        if (
          nextMissing !== item.missing ||
          nextSize !== item.sizeBytes ||
          nextIsDir !== item.isDir
        ) {
          this.updateMissingStmt.run(nextSize, nextIsDir ? 1 : 0, nextMissing ? 1 : 0, item.id);
        }

        updated.push({
          ...item,
          sizeBytes: nextSize,
          isDir: nextIsDir,
          missing: nextMissing,
        });
      }
    });

    tx(current);
    return updated;
  }

  addPaths(paths: string[], nowMs: number = Date.now()): { items: ShelfItem[]; addedCount: number } {
    const existing = this.list();
    const candidates: ShelfItem[] = [];

    for (const raw of paths) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const snap = probeFile(trimmed);
      if (!snap.exists) continue;
      const name = basename(trimmed) || trimmed;
      candidates.push({
        id: `shelf-${randomUUID()}`,
        path: trimmed,
        name,
        sizeBytes: snap.sizeBytes,
        isDir: snap.isDir,
        missing: false,
        addedAtMs: nowMs,
      });
    }

    if (candidates.length === 0) {
      return { items: existing, addedCount: 0 };
    }

    const next = addShelfItems(existing, candidates);
    const addedCount = next.length - existing.length;
    if (addedCount > 0) {
      this.replaceAll(next);
    }
    return { items: next, addedCount };
  }

  remove(id: string): { items: ShelfItem[]; removed: ShelfItem | null; index: number } {
    const existing = this.list();
    const res = removeShelfItem(existing, id);
    if (res.removed) {
      this.replaceAll(res.items);
    }
    return res;
  }

  restore(item: ShelfItem, index?: number): ShelfItem[] {
    const existing = this.list();
    const snap = probeFile(item.path);
    const validated: ShelfItem = {
      ...item,
      sizeBytes: snap.exists ? snap.sizeBytes : item.sizeBytes,
      isDir: snap.exists ? snap.isDir : item.isDir,
      missing: !snap.exists,
    };
    const next = restoreRemovedItem(existing, validated, index);
    if (next.length !== existing.length) {
      this.replaceAll(next);
    }
    return next;
  }

  clear(): ShelfItem[] {
    this.clearStmt.run();
    return [];
  }

  async copyAll(): Promise<{ ok: boolean; count: number; error?: string; items: ShelfItem[] }> {
    const items = this.refreshMissing();
    const validPaths = items.filter((item) => !item.missing).map((item) => item.path);
    if (validPaths.length === 0) {
      return { ok: false, count: 0, error: 'No existing files to copy', items };
    }

    const res = await this.bridge.copyFiles(validPaths);
    return {
      ok: res.ok,
      count: res.ok ? validPaths.length : 0,
      error: res.error,
      items,
    };
  }

  getValidDragPaths(paths: string[]): string[] {
    return paths.map((p) => p.trim()).filter((p) => p.length > 0 && existsSync(p));
  }

  async openPath(filePath: string): Promise<boolean> {
    if (!filePath || !existsSync(filePath)) return false;
    const err = await this.shellPort.openPath(filePath);
    return err === '';
  }

  revealPath(filePath: string): boolean {
    if (!filePath || !existsSync(filePath)) return false;
    this.shellPort.showItemInFolder(filePath);
    return true;
  }

  copyPathText(text: string): boolean {
    if (!text) return false;
    this.shellPort.writeClipboardText(text);
    return true;
  }

  private replaceAll(items: ShelfItem[]): void {
    const tx = this.db.transaction((rows: ShelfItem[]) => {
      this.clearStmt.run();
      rows.forEach((item, idx) => {
        this.insertStmt.run(
          item.id,
          item.path,
          item.name,
          item.sizeBytes,
          item.isDir ? 1 : 0,
          item.missing ? 1 : 0,
          item.addedAtMs,
          idx,
        );
      });
    });
    tx(items);
  }
}
