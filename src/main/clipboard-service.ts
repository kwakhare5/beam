import { createHash, randomUUID } from 'node:crypto';
import { basename, join, resolve } from 'node:path';
import { clipboardSnapshotMatches, shouldExcludeSourceApp } from '../core/clipboard-store.ts';
import type { ClipboardItem, ClipboardKind } from '../core/types.ts';
import { ClipboardImageStore, defaultCreateThumbnail } from './clipboard-images.ts';
import type { BeamDatabase } from './db/client.ts';

const CLIPBOARD_UNPINNED_CAP = 200;
const CLEANUP_PREFIX = 'clipboard.cleanup.';

export interface ClipboardBridgePort {
  copyClipboard(payload: {
    kind: ClipboardKind;
    textContent?: string;
    filePaths?: string[];
    imagePath?: string;
  }): Promise<{ ok: boolean; error?: string }>;
  pasteClipboard(payload: {
    kind: ClipboardKind;
    textContent?: string;
    filePaths?: string[];
    imagePath?: string;
  }): Promise<{ ok: boolean; error?: string }>;
}

export interface ClipboardShellPort {
  collapseWindow(): void;
  reopenWindow?(): void;
}

export interface ClipboardCaptureInput {
  kind: 'text' | 'link' | 'file' | 'image' | 'excluded';
  sourceApp: string;
  exeName?: string;
  sourceIconB64?: string | null;
  windowsExcludeHint?: boolean;
  textContent?: string;
  filePaths?: string[];
  imageBase64?: string;
  imageWidth?: number;
  imageHeight?: number;
}

interface ClipboardRow {
  id: string;
  kind: string;
  text_content: string | null;
  image_path: string | null;
  file_paths_json: string | null;
  source_app: string | null;
  source_icon_b64: string | null;
  pinned: number;
  content_hash: string;
  created_at: number;
}

function resolveKind(kind: ClipboardCaptureInput['kind'], content: string): ClipboardKind {
  if (kind === 'file' || kind === 'image' || kind === 'link') return kind;
  if (/^https?:\/\/\S+$/i.test(content.trim())) return 'link';
  return 'text';
}

function parseFilePaths(json: string | null): string[] | undefined {
  if (!json) return undefined;
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return undefined;
    const valid = parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
    return valid.length > 0 ? valid : undefined;
  } catch {
    return undefined;
  }
}

function computeContentHash(kind: ClipboardKind, contentKey: string): string {
  return createHash('sha256').update(`${kind}\0${contentKey}`).digest('hex');
}

/**
 * Deep Clipboard History service owning SQLite persistence (`clipboard_items`),
 * privacy exclusion filtering, 200-unpinned cap retention, Pin, and focus-restored paste-back.
 */
export class ClipboardService {
  private readonly listStmt;
  private readonly latestStmt;
  private readonly getByIdStmt;
  private readonly insertStmt;
  private readonly togglePinStmt;
  private readonly pruneSelectStmt;
  private readonly deleteByIdStmt;
  private readonly pendingStmt;
  private readonly addPendingStmt;
  private readonly deletePendingStmt;
  private readonly images: ClipboardImageStore;

  constructor(
    private readonly db: BeamDatabase,
    private readonly bridge: ClipboardBridgePort,
    private readonly shellPort: ClipboardShellPort,
    private readonly imageDir: string,
    private readonly maxUnpinned: number = CLIPBOARD_UNPINNED_CAP,
    createThumbnail: (pngBuffer: Buffer) => Buffer | null = defaultCreateThumbnail,
  ) {
    this.images = new ClipboardImageStore(imageDir, createThumbnail);
    this.listStmt = this.db.prepare(
      'SELECT id, kind, text_content, image_path, file_paths_json, source_app, source_icon_b64, pinned, content_hash, created_at FROM clipboard_items ORDER BY pinned DESC, created_at DESC',
    );
    this.latestStmt = this.db.prepare(
      'SELECT id, content_hash FROM clipboard_items ORDER BY created_at DESC LIMIT 1',
    );
    this.getByIdStmt = this.db.prepare(
      'SELECT id, kind, text_content, image_path, file_paths_json, source_app, source_icon_b64, pinned, content_hash, created_at FROM clipboard_items WHERE id = ?',
    );
    this.insertStmt = this.db.prepare(
      'INSERT INTO clipboard_items (id, kind, text_content, image_path, file_paths_json, source_app, source_icon_b64, pinned, content_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    this.togglePinStmt = this.db.prepare(
      'UPDATE clipboard_items SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END WHERE id = ?',
    );
    this.pruneSelectStmt = this.db.prepare(
      'SELECT id, image_path FROM clipboard_items WHERE pinned = 0 ORDER BY created_at DESC LIMIT -1 OFFSET ?',
    );
    this.deleteByIdStmt = this.db.prepare('DELETE FROM clipboard_items WHERE id = ?');
    this.pendingStmt = this.db.prepare("SELECT key, value_json FROM settings WHERE key GLOB 'clipboard.cleanup.*'");
    this.addPendingStmt = this.db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)');
    this.deletePendingStmt = this.db.prepare('DELETE FROM settings WHERE key = ?');
    this.drainPending();
  }

  list(): ClipboardItem[] {
    const rows = this.listStmt.all() as ClipboardRow[];
    const pending = this.pendingStmt.all() as Array<{ key: string; value_json: string }>;
    return [...rows.map((row) => this.toClipboardItem(row)), ...pending.map((row) => ({
      id: row.key.slice(CLEANUP_PREFIX.length), kind: 'image' as const,
      content: 'Image cleanup pending', sourceApp: 'Clipboard', pinned: false,
      createdAtMs: 0, pendingCleanup: true,
    }))];
  }

  private stageRow(row: ClipboardRow): boolean {
    if (row.image_path) {
      const actualPath = resolve(row.image_path);
      if (!/^clip-[0-9a-f-]{36}$/i.test(row.id)) return false;
      this.addPendingStmt.run(CLEANUP_PREFIX + row.id, JSON.stringify({ imagePath: actualPath }));
    }
    this.deleteByIdStmt.run(row.id);
    return true;
  }

  private drainPending(): boolean {
    let complete = true;
    for (const entry of this.pendingStmt.all() as Array<{ key: string; value_json: string }>) {
      const id = entry.key.slice(CLEANUP_PREFIX.length);
      if (!/^clip-[0-9a-f-]{36}$/i.test(id)) { complete = false; continue; }
      let imagePath: unknown;
      try { imagePath = (JSON.parse(entry.value_json) as { imagePath?: unknown }).imagePath; } catch { complete = false; continue; }
      const expectedPath = resolve(this.imageDir, `${id}.png`);
      if (typeof imagePath !== 'string' || (process.platform === 'win32' ? imagePath.toLowerCase() !== expectedPath.toLowerCase() : imagePath !== expectedPath)) { complete = false; continue; }
      if (!this.images.removeFiles(join(this.imageDir, `${id}.png`))) { complete = false; continue; }
      try {
        this.deletePendingStmt.run(entry.key);
      } catch {
        complete = false;
        continue;
      }
      this.images.deleteCached(id);
    }
    return complete;
  }

  private toClipboardItem(row: ClipboardRow, includePreview = true): ClipboardItem {
    const filePaths = parseFilePaths(row.file_paths_json);
    const content =
      row.text_content ??
      (filePaths ? filePaths.map((p) => basename(p) || p).join(', ') : row.image_path ? 'Image' : '');

    return {
      id: row.id,
      kind: (row.kind as ClipboardKind) || 'text',
      content,
      imagePath: row.image_path ?? undefined,
      imageDataUrl:
        includePreview && row.kind === 'image'
          ? this.images.loadPreview(row.id, row.image_path)
          : undefined,
      filePaths,
      sourceApp: row.source_app || 'Windows',
      sourceIconB64: row.source_icon_b64 ?? undefined,
      pinned: row.pinned === 1,
      createdAtMs: row.created_at,
    };
  }

  recordCapture(
    capture: ClipboardCaptureInput,
    blockedApps: string[],
    nowMs: number = Date.now(),
  ): { recorded: boolean; items: ClipboardItem[] } {
    const excludedByApp =
      shouldExcludeSourceApp(capture.sourceApp, blockedApps, Boolean(capture.windowsExcludeHint)) ||
      (capture.exeName ? shouldExcludeSourceApp(capture.exeName, blockedApps, false) : false);

    if (excludedByApp || capture.kind === 'excluded') {
      return { recorded: false, items: this.list() };
    }

    const id = `clip-${randomUUID()}`;
    let kind: ClipboardKind;
    let textContent: string | null = null;
    let filePathsJson: string | null = null;
    let imagePath: string | null = null;
    let contentKey = '';

    if (capture.kind === 'file') {
      const files = (capture.filePaths ?? []).map((p) => p.trim()).filter((p) => p.length > 0);
      if (files.length === 0) return { recorded: false, items: this.list() };
      kind = 'file';
      filePathsJson = JSON.stringify(files);
      textContent = files.map((p) => basename(p) || p).join(', ');
      contentKey = files.join('\n');
    } else if (capture.kind === 'image') {
      if (!capture.imageBase64) return { recorded: false, items: this.list() };
      kind = 'image';
      const dims =
        capture.imageWidth && capture.imageHeight
          ? `${capture.imageWidth}×${capture.imageHeight}`
          : 'Image';
      textContent = `Image (${dims})`;
      contentKey = capture.imageBase64;
    } else {
      const text = capture.textContent ?? '';
      if (!text.trim()) return { recorded: false, items: this.list() };
      kind = resolveKind(capture.kind, text);
      textContent = text;
      contentKey = text;
    }

    const hash = computeContentHash(kind, contentKey);
    const latest = this.latestStmt.get() as { id: string; content_hash: string } | undefined;
    if (latest && latest.content_hash === hash) {
      return { recorded: false, items: this.list() };
    }

    if (kind === 'image' && capture.imageBase64) {
      imagePath = this.images.saveImage(id, capture.imageBase64);
    }

    const removedIds: string[] = [];
    const tx = this.db.transaction(() => {
      this.insertStmt.run(
        id,
        kind,
        textContent,
        imagePath,
        filePathsJson,
        capture.sourceApp || 'Windows',
        capture.sourceIconB64 ?? null,
        0,
        hash,
        nowMs,
      );

      const overflow = this.pruneSelectStmt.all(Math.max(0, this.maxUnpinned)) as Array<{ id: string }>;
      for (const old of overflow) {
        const row = this.getByIdStmt.get(old.id) as ClipboardRow;
        if (this.stageRow(row)) removedIds.push(old.id);
      }
    });
    tx();
    this.drainPending();

    for (const oldId of removedIds) {
      this.images.deleteCached(oldId);
    }

    return { recorded: true, items: this.list() };
  }

  togglePin(id: string): ClipboardItem[] {
    this.togglePinStmt.run(id);
    return this.list();
  }

  clearAllIfUnchanged(expected: string[]): { cleared: boolean; items: ClipboardItem[] } {
    const items = this.list();
    if (!clipboardSnapshotMatches(items.filter(item => !item.pendingCleanup), expected)) return { cleared: false, items };
    return { cleared: true, items: this.clear(true) };
  }

  clear(includePinned = false): ClipboardItem[] {
    let failed = false;
    this.db.transaction(() => {
      for (const row of this.listStmt.all() as ClipboardRow[]) {
        if (!includePinned && row.pinned === 1) continue;
        if (!this.stageRow(row)) failed = true;
        this.images.deleteCached(row.id);
      }
    })();
    if (!this.drainPending() || failed) throw new Error('Some clipboard images could not be removed');
    return this.list();
  }

  private clipboardPayload(item: ClipboardItem) {
    return {
      kind: item.kind,
      textContent: item.kind === 'text' || item.kind === 'link' ? item.content : undefined,
      filePaths: item.filePaths,
      imagePath: item.imagePath,
    };
  }

  async copyItem(id: string): Promise<boolean> {
    const row = this.getByIdStmt.get(id) as ClipboardRow | undefined;
    if (!row) return false;
    const item = this.toClipboardItem(row, false);
    const res = await this.bridge.copyClipboard(this.clipboardPayload(item));
    return res.ok;
  }

  async pasteItem(id: string): Promise<boolean> {
    const row = this.getByIdStmt.get(id) as ClipboardRow | undefined;
    if (!row) return false;
    const item = this.toClipboardItem(row, false);
    this.shellPort.collapseWindow();
    try {
      const res = await this.bridge.pasteClipboard(this.clipboardPayload(item));
      if (!res.ok) this.shellPort.reopenWindow?.();
      return res.ok;
    } catch (error) {
      this.shellPort.reopenWindow?.();
      throw error;
    }
  }
}
