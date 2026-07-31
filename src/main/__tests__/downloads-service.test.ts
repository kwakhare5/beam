import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { groupDownloadsBySource, parseZoneIdentifier } from '../../core/downloads-grouping.ts';
import { DownloadsService, type DownloadsBridgePort } from '../downloads-service.ts';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-dl-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('DownloadsService (Zone.Identifier seam + temp-file filter + grouping)', () => {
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
});
