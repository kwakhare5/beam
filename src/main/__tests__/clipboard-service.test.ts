import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ClipboardService,
  type ClipboardBridgePort,
  type ClipboardShellPort,
} from '../clipboard-service.ts';
import { openBeamDatabase } from '../db/client.ts';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-clip-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('ClipboardService (SQLite + exclusion + 200 cap + paste seam)', () => {
  it('reopens the panel when the native paste fails', async () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    const events: string[] = [];
    try {
      const svc = new ClipboardService(db, {
        copyClipboard: async () => ({ ok: true }),
        pasteClipboard: async () => { events.push('paste'); return { ok: false }; },
      }, {
        collapseWindow: () => events.push('collapse'),
        reopenWindow: () => events.push('reopen'),
      }, join(dir, 'images'));
      const item = svc.recordCapture({ kind: 'text', textContent: 'sample', sourceApp: 'Test' }, [], 1000).items[0];
      expect(await svc.pasteItem(item.id)).toBe(false);
      expect(events).toEqual(['collapse', 'paste', 'reopen']);
    } finally { db.close(); }
  });
  it('keeps an out-of-directory image retryable without blocking new captures', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    try {
      const svc = new ClipboardService(db, { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) }, { collapseWindow: () => {} }, join(dir, 'images'), 1);
      const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('image').toString('base64'), sourceApp: 'Test' }, [], 1000).items[0];
      db.prepare('UPDATE clipboard_items SET image_path = ? WHERE id = ?').run(join(dir, 'old', 'image.png'), image.id);
      expect(svc.recordCapture({ kind: 'text', textContent: 'new', sourceApp: 'Test' }, [], 2000).recorded).toBe(true);
      expect(svc.list().find(item => item.id === image.id)?.pendingCleanup).toBe(true);
      expect(() => svc.clear()).toThrow();
    } finally { db.close(); }
  });
  it('preserves image files when a database delete fails during clear', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    try {
      const svc = new ClipboardService(db, { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) }, { collapseWindow: () => {} }, join(dir, 'images'));
      const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('synthetic').toString('base64'), sourceApp: 'Test' }, [], 1000).items[0];
      db.exec("CREATE TRIGGER reject_clip_delete BEFORE DELETE ON clipboard_items BEGIN SELECT RAISE(ABORT, 'synthetic failure'); END");
      expect(() => svc.clear()).toThrow();
      expect(svc.list().map(item => item.id)).toContain(image.id);
      expect(existsSync(image.imagePath!)).toBe(true);
    } finally { db.close(); }
  });
  it('keeps an image retryable when its thumbnail cannot be removed', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    const svc = new ClipboardService(db, { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) }, { collapseWindow: () => {} }, join(dir, 'images'), 1);
    const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('synthetic image').toString('base64'), sourceApp: 'Test' }, [], 1000).items[0];
    const thumb = image.imagePath!.replace(/\.png$/i, '.thumb.png');
    rmSync(thumb);
    mkdirSync(thumb);
    expect(() => svc.clear()).toThrow();
    expect(svc.list().map(item => item.id)).toContain(image.id);
    svc.recordCapture({ kind: 'text', textContent: 'synthetic', sourceApp: 'Test' }, [], 2000);
    expect(svc.list().map(item => item.id)).toContain(image.id);
    rmSync(thumb, { recursive: true });
    svc.clear();
    expect(svc.list()).toHaveLength(0);
    db.close();
  });
  it('retries pending cleanup on restart without removing pinned history', () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const bridge = { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) };
    const shell = { collapseWindow: () => {} };
    const db = openBeamDatabase(dbPath);
    const svc = new ClipboardService(db, bridge, shell, join(dir, 'images'));
    const pinned = svc.recordCapture({ kind: 'text', textContent: 'keep', sourceApp: 'Test' }, [], 1000).items[0];
    svc.togglePin(pinned.id);
    const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('image').toString('base64'), sourceApp: 'Test' }, [], 2000).items.find(item => item.kind === 'image')!;
    const thumb = image.imagePath!.replace(/\.png$/i, '.thumb.png');
    rmSync(thumb);
    mkdirSync(thumb);
    expect(() => svc.clear()).toThrow();
    expect(svc.list().find(item => item.id === image.id)?.pendingCleanup).toBe(true);
    db.close();
    rmSync(thumb, { recursive: true });
    const reopenedDb = openBeamDatabase(dbPath);
    try {
      const reopened = new ClipboardService(reopenedDb, bridge, shell, join(dir, 'images'));
      expect(reopened.list().map(item => item.id)).toEqual([pinned.id]);
      expect(existsSync(image.imagePath!)).toBe(false);
    } finally { reopenedDb.close(); }
  });
  it('keeps pending cleanup when the image directory changes', () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const bridge = { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) };
    const shell = { collapseWindow: () => {} };
    const db = openBeamDatabase(dbPath);
    const svc = new ClipboardService(db, bridge, shell, join(dir, 'images'));
    const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('image').toString('base64'), sourceApp: 'Test' }, [], 1000).items[0];
    const thumb = image.imagePath!.replace(/\.png$/i, '.thumb.png');
    rmSync(thumb);
    mkdirSync(thumb);
    expect(() => svc.clear()).toThrow();
    db.close();
    rmSync(thumb, { recursive: true });
    const reopenedDb = openBeamDatabase(dbPath);
    try {
      const moved = new ClipboardService(reopenedDb, bridge, shell, join(dir, 'other-images'));
      expect(moved.list().find(item => item.id === image.id)?.pendingCleanup).toBe(true);
      expect(existsSync(image.imagePath!)).toBe(true);
      const restored = new ClipboardService(reopenedDb, bridge, shell, join(dir, 'images'));
      expect(restored.list()).toEqual([]);
      expect(existsSync(image.imagePath!)).toBe(false);
    } finally { reopenedDb.close(); }
  });
  it('retries safely when files were removed but journal acknowledgement failed', () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const bridge = { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) };
    const shell = { collapseWindow: () => {} };
    const db = openBeamDatabase(dbPath);
    const svc = new ClipboardService(db, bridge, shell, join(dir, 'images'));
    const image = svc.recordCapture({ kind: 'image', imageBase64: Buffer.from('image').toString('base64'), sourceApp: 'Test' }, [], 1000).items[0];
    db.exec("CREATE TRIGGER reject_ack BEFORE DELETE ON settings WHEN OLD.key LIKE 'clipboard.cleanup.%' BEGIN SELECT RAISE(ABORT, 'synthetic failure'); END");
    expect(() => svc.clear()).toThrow();
    expect(existsSync(image.imagePath!)).toBe(false);
    expect(svc.list().find(item => item.id === image.id)?.pendingCleanup).toBe(true);
    db.close();
    const reopenedDb = openBeamDatabase(dbPath);
    try {
      const reopened = new ClipboardService(reopenedDb, bridge, shell, join(dir, 'images'));
      expect(reopened.list().find(item => item.id === image.id)?.pendingCleanup).toBe(true);
      const stale = reopened.clearAllIfUnchanged(['stale:false']);
      expect(stale.cleared).toBe(false);
      expect(stale.items.find(item => item.id === image.id)?.pendingCleanup).toBe(true);
      reopenedDb.exec('DROP TRIGGER reject_ack');
      reopened.clear();
      expect(reopened.list()).toEqual([]);
    } finally { reopenedDb.close(); }
  });
  it('refuses to clear all when the confirmed clipboard snapshot is stale', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    const svc = new ClipboardService(db, { copyClipboard: async () => ({ ok: true }), pasteClipboard: async () => ({ ok: true }) }, { collapseWindow: () => {} }, join(dir, 'images'));
    const item = svc.recordCapture({ kind: 'text', textContent: 'one', sourceApp: 'Editor' }, [], 1000).items[0];
    svc.togglePin(item.id);
    const snapshot = svc.list().map(clip => `${clip.id}:${clip.pinned}`);
    svc.recordCapture({ kind: 'text', textContent: 'two', sourceApp: 'Editor' }, [], 2000);
    expect(svc.clearAllIfUnchanged(snapshot).cleared).toBe(false);
    expect(svc.list()).toHaveLength(2);
    expect(svc.clearAllIfUnchanged(svc.list().map(clip => `${clip.id}:${clip.pinned}`)).cleared).toBe(true);
    expect(svc.list()).toHaveLength(0);
    db.close();
  });
  it('preserves pinned clips when clearing history', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    const svc = new ClipboardService(db, {
      copyClipboard: async () => ({ ok: true }),
      pasteClipboard: async () => ({ ok: true }),
    }, { collapseWindow: () => {} }, join(dir, 'images'));
    const pinned = svc.recordCapture({ kind: 'text', textContent: 'pinned', sourceApp: 'Editor' }, [], 1000).items[0];
    svc.togglePin(pinned.id);
    const image = svc.recordCapture({ kind: 'image', imageBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', imageWidth: 1, imageHeight: 1, sourceApp: 'Editor' }, [], 1500).items.find(item => item.kind === 'image')!;
    svc.togglePin(image.id);
    svc.recordCapture({ kind: 'text', textContent: 'ordinary', sourceApp: 'Editor' }, [], 2000);
    expect(svc.clear().map(item => item.id)).toEqual(expect.arrayContaining([pinned.id, image.id]));
    expect(svc.list()).toHaveLength(2);
    expect(existsSync(image.imagePath!)).toBe(true);
    db.close();
    const reopenedDb = openBeamDatabase(join(dir, 'beam.db'));
    const reopened = new ClipboardService(reopenedDb, {
      copyClipboard: async () => ({ ok: true }),
      pasteClipboard: async () => ({ ok: true }),
    }, { collapseWindow: () => {} }, join(dir, 'images'));
    expect(reopened.list().map(item => item.id)).toEqual(expect.arrayContaining([pinned.id, image.id]));
    expect(reopened.list()).toHaveLength(2);
    reopenedDb.close();
  });
  it('excludes built-in password managers, custom blocklist apps, and Windows exclude hints', () => {
    const dir = makeTempDir();
    const db = openBeamDatabase(join(dir, 'beam.db'));
    const svc = new ClipboardService(
      db,
      {
        copyClipboard: async () => ({ ok: true }),
        pasteClipboard: async () => ({ ok: true }),
      },
      { collapseWindow: () => {} },
      join(dir, 'images'),
    );

    expect(
      svc.recordCapture(
        { kind: 'text', textContent: 'hunter2', sourceApp: '1Password', exeName: '1Password.exe' },
        [],
      ).recorded,
    ).toBe(false);

    expect(
      svc.recordCapture(
        { kind: 'text', textContent: 'secret', sourceApp: 'MyVault', exeName: 'MyVault.exe' },
        ['MyVault'],
      ).recorded,
    ).toBe(false);

    expect(
      svc.recordCapture(
        {
          kind: 'text',
          textContent: 'otp-1234',
          sourceApp: 'Chrome',
          windowsExcludeHint: true,
        },
        [],
      ).recorded,
    ).toBe(false);

    const ok = svc.recordCapture(
      {
        kind: 'text',
        textContent: 'https://beam.app/docs',
        sourceApp: 'Google Chrome',
        exeName: 'chrome.exe',
      },
      [],
      1000,
    );
    expect(ok.recorded).toBe(true);
    expect(ok.items).toHaveLength(1);
    expect(ok.items[0].kind).toBe('link');

    expect(
      svc.recordCapture(
        { kind: 'text', textContent: 'https://beam.app/docs', sourceApp: 'Google Chrome' },
        [],
        2000,
      ).recorded,
    ).toBe(false);

    db.close();
  });

  it('retains 200 unpinned plus unlimited pinned items across reopen and collapses before paste', async () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const imageDir = join(dir, 'images');
    const events: string[] = [];

    const bridge: ClipboardBridgePort = {
      copyClipboard: async (payload) => {
        events.push(`copy:${payload.textContent ?? payload.kind}`);
        return { ok: true };
      },
      pasteClipboard: async (payload) => {
        events.push(`paste:${payload.textContent ?? payload.kind}`);
        return { ok: true };
      },
    };
    const shellPort: ClipboardShellPort = {
      collapseWindow: () => events.push('collapse'),
    };

    const db1 = openBeamDatabase(dbPath);
    const svc1 = new ClipboardService(db1, bridge, shellPort, imageDir);

    const pinnedRes = svc1.recordCapture(
      { kind: 'text', textContent: 'keep-me-pinned', sourceApp: 'Terminal' },
      [],
      1000,
    );
    const pinnedId = pinnedRes.items[0].id;
    svc1.togglePin(pinnedId);

    for (let i = 0; i < 205; i++) {
      svc1.recordCapture(
        { kind: 'text', textContent: `clip-${i}`, sourceApp: 'VS Code' },
        [],
        2000 + i,
      );
    }

    const all1 = svc1.list();
    expect(all1.filter((x) => x.pinned)).toHaveLength(1);
    expect(all1.filter((x) => !x.pinned)).toHaveLength(200);
    expect(all1[0].id).toBe(pinnedId);
    db1.close();

    const db2 = openBeamDatabase(dbPath);
    const svc2 = new ClipboardService(db2, bridge, shellPort, imageDir);
    expect(svc2.list()).toHaveLength(201);

    const onePixelPng =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const imgRes = svc2.recordCapture(
      {
        kind: 'image',
        imageBase64: onePixelPng,
        imageWidth: 1,
        imageHeight: 1,
        sourceApp: 'Snipping Tool',
      },
      [],
      999_999,
    );
    expect(imgRes.recorded).toBe(true);
    const imgItem = imgRes.items.find((i) => i.kind === 'image');
    expect(imgItem?.imagePath).toBeTruthy();
    expect(existsSync(imgItem!.imagePath!)).toBe(true);

    expect(await svc2.pasteItem(pinnedId)).toBe(true);
    expect(events).toEqual(['collapse', 'paste:keep-me-pinned']);

    expect(svc2.clear(true)).toEqual([]);
    expect(existsSync(imgItem!.imagePath!)).toBe(false);
    db2.close();
  });

  it('shows image previews, copies full-resolution images, and removes image files on prune and clear', async () => {
    const dir = makeTempDir();
    const dbPath = join(dir, 'beam.db');
    const imageDir = join(dir, 'images');
    const copiedImagePaths: Array<string | undefined> = [];

    const bridge: ClipboardBridgePort = {
      copyClipboard: async (payload) => {
        copiedImagePaths.push(payload.imagePath);
        return { ok: true };
      },
      pasteClipboard: async (payload) => {
        copiedImagePaths.push(payload.imagePath);
        return { ok: true };
      },
    };
    const shellPort: ClipboardShellPort = { collapseWindow: () => {} };

    const thumbBytes = Buffer.from('thumb-bytes');
    const fullPngB64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const db1 = openBeamDatabase(dbPath);
    const svc1 = new ClipboardService(db1, bridge, shellPort, imageDir, 2, () => thumbBytes);

    const first = svc1.recordCapture(
      {
        kind: 'image',
        imageBase64: fullPngB64,
        imageWidth: 100,
        imageHeight: 100,
        sourceApp: 'Snipping Tool',
      },
      [],
      1000,
    );
    expect(first.recorded).toBe(true);
    const item1 = first.items[0];
    expect(item1.imagePath).toBeTruthy();
    const fullPath1 = item1.imagePath!;
    const thumbPath1 = fullPath1.replace(/\.png$/i, '.thumb.png');

    expect(existsSync(fullPath1)).toBe(true);
    expect(existsSync(thumbPath1)).toBe(true);
    expect(readFileSync(fullPath1)).toEqual(Buffer.from(fullPngB64, 'base64'));
    expect(readFileSync(thumbPath1)).toEqual(thumbBytes);

    const expectedPreview = `data:image/png;base64,${thumbBytes.toString('base64')}`;
    expect(item1.imageDataUrl).toBe(expectedPreview);

    expect(await svc1.copyItem(item1.id)).toBe(true);
    expect(await svc1.pasteItem(item1.id)).toBe(true);
    expect(copiedImagePaths).toEqual([fullPath1, fullPath1]);
    db1.close();

    const db2 = openBeamDatabase(dbPath);
    const svc2 = new ClipboardService(db2, bridge, shellPort, imageDir, 2, () => thumbBytes);
    const listed1 = svc2.list();
    expect(listed1[0].imageDataUrl).toBe(expectedPreview);

    const second = svc2.recordCapture(
      {
        kind: 'image',
        imageBase64: Buffer.from('second-image').toString('base64'),
        sourceApp: 'Paint',
      },
      [],
      2000,
    );
    const fullPath2 = second.items[0].imagePath!;
    const thumbPath2 = fullPath2.replace(/\.png$/i, '.thumb.png');
    expect(existsSync(thumbPath2)).toBe(true);

    svc2.recordCapture(
      { kind: 'text', textContent: 'newest-text', sourceApp: 'Notepad' },
      [],
      3000,
    );
    expect(existsSync(fullPath1)).toBe(false);
    expect(existsSync(thumbPath1)).toBe(false);

    expect(svc2.clear()).toEqual([]);
    expect(existsSync(fullPath2)).toBe(false);
    expect(existsSync(thumbPath2)).toBe(false);
    db2.close();
  });
});
