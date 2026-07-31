import { existsSync, mkdtempSync, rmSync } from 'node:fs';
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

    // Consecutive identical capture is deduplicated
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

    // Reopen DB and verify image capture + paste ordering + clear cleanup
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

    expect(svc2.clear()).toEqual([]);
    expect(existsSync(imgItem!.imagePath!)).toBe(false);
    db2.close();
  });
});
