import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, renameSync, rmSync, utimesSync, writeFileSync, type FSWatcher } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { groupDownloadsBySource, parseZoneIdentifier } from '../../core/downloads-grouping.ts';
import { DownloadsService, type DownloadsBridgePort } from '../downloads-service.ts';

const watchOverride = vi.hoisted(() => ({
  impl: null as null | typeof import('node:fs').watch,
}));

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    watch: (...args: Parameters<typeof actual.watch>) => (watchOverride.impl ?? actual.watch)(...args),
  };
});

class FakeWatcher extends EventEmitter {
  closed = false;
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.emit('close');
  }
}

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-dl-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  watchOverride.impl = null;
  vi.useRealTimers();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('DownloadsService (Zone.Identifier seam + temp-file filter + grouping)', () => {
  it('does not start a watcher or publish after being stopped during startup', async () => {
    const dir = makeTempDir();
    let finishZones!: (zones: Record<string, string | null>) => void;
    let signalStarted!: () => void;
    const started = new Promise<void>((resolve) => { signalStarted = resolve; });
    const emitted: string[][] = [];
    const svc = new DownloadsService({ getDownloadsPath: async () => dir, readZones: () => new Promise((resolve) => { finishZones = resolve; signalStarted(); }) },
      (items) => emitted.push(items.map((item) => item.fileName)), { watchDir: dir, settleDelayMs: 40 });
    const starting = svc.start();
    await started;
    svc.stop();
    finishZones({});
    await starting;
    writeFileSync(join(dir, 'sample.txt'), 'synthetic');
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(emitted).toEqual([]);
  });

  it('resumes monitoring after the Downloads directory is replaced', async () => {
    const root = makeTempDir();
    const dir = join(root, 'Downloads');
    mkdirSync(dir);
    const emitted: string[][] = [];
    const svc = new DownloadsService({ getDownloadsPath: async () => dir, readZones: async (paths) => Object.fromEntries(paths.map((path) => [path, null])) },
      (items) => emitted.push(items.map((item) => item.fileName)), { watchDir: dir, settleDelayMs: 40 });
    try {
      await svc.start();
      renameSync(dir, join(root, 'old-downloads'));
      mkdirSync(dir);
      writeFileSync(join(dir, 'new.txt'), 'synthetic');
      for (let i = 0; i < 30 && !emitted.some((items) => items.includes('new.txt')); i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      expect(emitted.some((items) => items.includes('new.txt'))).toBe(true);
    } finally {
      svc.stop();
    }
  });

  it('starts watching when a missing Downloads directory is created later', async () => {
    const dir = join(makeTempDir(), 'Downloads');
    const emitted: string[][] = [];
    const bridge: DownloadsBridgePort = {
      getDownloadsPath: async () => dir,
      readZones: async (paths) => Object.fromEntries(paths.map((path) => [path, null])),
    };
    const svc = new DownloadsService(bridge, (items) => emitted.push(items.map((item) => item.fileName)), { watchDir: dir, settleDelayMs: 40 });
    try {
      await svc.start();
      mkdirSync(dir);
      writeFileSync(join(dir, 'sample.txt'), 'synthetic');
      for (let i = 0; i < 20 && !emitted.some((items) => items.includes('sample.txt')); i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      expect(emitted.some((items) => items.includes('sample.txt'))).toBe(true);
    } finally {
      svc.stop();
    }
  });

  it('scans downloads, skips active temp files, maps Zone.Identifier domains, and groups newest first', async () => {
    const dir = makeTempDir();
    const ghExe = join(dir, 'beam-setup.exe');
    const drivePdf = join(dir, 'roadmap.pdf');
    const localZip = join(dir, 'local-export.zip');
    const activeDownload = join(dir, 'pending.crdownload');

    writeFileSync(ghExe, 'exe-bytes');
    writeFileSync(drivePdf, 'pdf-bytes');
    writeFileSync(localZip, 'zip-bytes');
    writeFileSync(activeDownload, 'partial');
    writeFileSync(join(dir, 'desktop.ini'), '[ViewState]');

    utimesSync(localZip, new Date(10_000), new Date(10_000));
    utimesSync(drivePdf, new Date(20_000), new Date(20_000));
    utimesSync(ghExe, new Date(30_000), new Date(30_000));

    const zones: Record<string, string | null> = {
      [ghExe]:
        '[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=https://objects.githubusercontent.com/releases/beam-setup.exe',
      [drivePdf]:
        '[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://drive.google.com/drive/my-drive',
      [localZip]: null,
    };

    const bridge: DownloadsBridgePort = {
      getDownloadsPath: async () => dir,
      readZones: async (paths) => {
        const out: Record<string, string | null> = {};
        for (const p of paths) out[p] = zones[p] ?? null;
        return out;
      },
    };

    const svc = new DownloadsService(bridge, () => {}, { watchDir: dir, settleDelayMs: 50 });
    const items = await svc.scan();

    expect(items.map((i) => i.fileName)).toEqual([
      'beam-setup.exe',
      'roadmap.pdf',
      'local-export.zip',
    ]);
    expect(items.map((i) => i.sourceDomain)).toEqual([
      'github.com',
      'drive.google.com',
      'Direct / Unknown',
    ]);
    expect(parseZoneIdentifier(items[0].zoneIdentifierRaw ?? '').zoneId).toBe(3);

    const grouped = groupDownloadsBySource(items);
    expect(grouped.map((g) => g.domain)).toEqual([
      'github.com',
      'drive.google.com',
      'Direct / Unknown',
    ]);
    svc.stop();
  });

  it('debounces fs.watch updates when a new completed download lands', async () => {
    const dir = makeTempDir();
    const emitted: string[][] = [];

    const bridge: DownloadsBridgePort = {
      getDownloadsPath: async () => dir,
      readZones: async (paths) =>
        Object.fromEntries(
          paths.map((p) => [
            p,
            '[ZoneTransfer]\nZoneId=3\nHostUrl=https://cdn.discordapp.com/attachments/1/shot.png',
          ]),
        ),
    };

    const svc = new DownloadsService(
      bridge,
      (items) => emitted.push(items.map((i) => i.fileName)),
      { watchDir: dir, settleDelayMs: 40 },
    );

    await svc.start();
    expect(emitted).toEqual([[]]);

    writeFileSync(join(dir, 'shot.png'), 'png');
    await new Promise((resolve) => setTimeout(resolve, 250));
    svc.stop();

    const last = emitted[emitted.length - 1];
    expect(last).toEqual(['shot.png']);
  });

  it('runs zero timers while both watchers are healthy or waiting on a healthy parent watcher', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const bridge = (dir: string): DownloadsBridgePort => ({
      getDownloadsPath: async () => dir,
      readZones: async () => ({}),
    });

    const healthyDir = makeTempDir();
    const healthyWatchCalls: string[] = [];
    watchOverride.impl = ((path: Parameters<typeof import('node:fs').watch>[0]) => {
      healthyWatchCalls.push(String(path));
      return new FakeWatcher() as unknown as FSWatcher;
    }) as typeof import('node:fs').watch;

    const svc1 = new DownloadsService(bridge(healthyDir), () => {}, { watchDir: healthyDir, settleDelayMs: 40 });
    await svc1.start();
    await vi.advanceTimersByTimeAsync(40);
    expect(healthyWatchCalls).toEqual([dirname(healthyDir), healthyDir]);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(healthyWatchCalls).toHaveLength(2);
    svc1.stop();

    const missingDir = join(makeTempDir(), 'Downloads');
    const missingWatchCalls: string[] = [];
    watchOverride.impl = ((path: Parameters<typeof import('node:fs').watch>[0]) => {
      missingWatchCalls.push(String(path));
      return new FakeWatcher() as unknown as FSWatcher;
    }) as typeof import('node:fs').watch;

    const svc2 = new DownloadsService(bridge(missingDir), () => {}, { watchDir: missingDir, settleDelayMs: 40 });
    await svc2.start();
    await vi.advanceTimersByTimeAsync(40);
    expect(missingWatchCalls).toEqual([dirname(missingDir)]);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(missingWatchCalls).toHaveLength(1);
    svc2.stop();
  });

  it('recovers from watcher error/close with bounded backoff (500ms -> 2s -> 5s, capped) and resets when healthy', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const dir = makeTempDir();
    const parent = dirname(dir);
    const dirWatchers: FakeWatcher[] = [];
    const parentWatchers: FakeWatcher[] = [];
    let failDirCalls = 0;

    watchOverride.impl = ((path: Parameters<typeof import('node:fs').watch>[0]) => {
      const target = String(path);
      if (target === parent) {
        const w = new FakeWatcher();
        parentWatchers.push(w);
        return w as unknown as FSWatcher;
      }
      if (failDirCalls > 0) {
        failDirCalls -= 1;
        throw new Error('EBUSY');
      }
      const w = new FakeWatcher();
      dirWatchers.push(w);
      return w as unknown as FSWatcher;
    }) as typeof import('node:fs').watch;

    const svc = new DownloadsService(
      { getDownloadsPath: async () => dir, readZones: async () => ({}) },
      () => {},
      { watchDir: dir, settleDelayMs: 40 },
    );

    await svc.start();
    await vi.advanceTimersByTimeAsync(40);
    expect(parentWatchers).toHaveLength(1);
    expect(dirWatchers).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);

    // Unexpected error on dir watcher triggers 500 -> 2000 -> 5000 -> 5000 (capped)
    let dirAttempts = 0;
    const baseImpl = watchOverride.impl;
    watchOverride.impl = ((...args: Parameters<typeof import('node:fs').watch>) => {
      if (String(args[0]) === dir) dirAttempts += 1;
      return baseImpl(...args);
    }) as typeof import('node:fs').watch;

    failDirCalls = 3;
    dirWatchers[0].emit('error', new Error('EPERM'));
    expect(dirWatchers[0].closed).toBe(true);

    await vi.advanceTimersByTimeAsync(499);
    expect(dirAttempts).toBe(0);
    await vi.advanceTimersByTimeAsync(1); // 500ms -> fail #1
    expect(dirAttempts).toBe(1);

    await vi.advanceTimersByTimeAsync(1999);
    expect(dirAttempts).toBe(1);
    await vi.advanceTimersByTimeAsync(1); // 2000ms -> fail #2
    expect(dirAttempts).toBe(2);

    await vi.advanceTimersByTimeAsync(4999);
    expect(dirAttempts).toBe(2);
    await vi.advanceTimersByTimeAsync(1); // 5000ms -> fail #3
    expect(dirAttempts).toBe(3);

    await vi.advanceTimersByTimeAsync(4999);
    expect(dirAttempts).toBe(3);
    await vi.advanceTimersByTimeAsync(1); // 5000ms (capped) -> succeeds
    expect(dirAttempts).toBe(4);
    expect(dirWatchers).toHaveLength(2);

    await vi.advanceTimersByTimeAsync(40); // flush debounce scan
    expect(vi.getTimerCount()).toBe(0);

    // Backoff must be reset: unexpected parent close retries after 500ms
    parentWatchers[0].emit('close');
    await vi.advanceTimersByTimeAsync(499);
    expect(parentWatchers).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(parentWatchers).toHaveLength(2);
    expect(vi.getTimerCount()).toBe(0);

    svc.stop();
    expect(vi.getTimerCount()).toBe(0);
    expect(parentWatchers[1].closed).toBe(true);
    expect(dirWatchers[1].closed).toBe(true);
  });

  it('cancels a pending retry timer on stop()', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const dir = makeTempDir();
    let watchCalls = 0;
    watchOverride.impl = (() => {
      watchCalls += 1;
      throw new Error('EACCES');
    }) as typeof import('node:fs').watch;

    const svc = new DownloadsService(
      { getDownloadsPath: async () => dir, readZones: async () => ({}) },
      () => {},
      { watchDir: dir, settleDelayMs: 40 },
    );

    await svc.start();
    await vi.advanceTimersByTimeAsync(40);
    expect(watchCalls).toBe(2);
    expect(vi.getTimerCount()).toBe(1);

    svc.stop();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(watchCalls).toBe(2);
  });
});
