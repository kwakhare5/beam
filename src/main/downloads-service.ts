import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync, watch, type FSWatcher } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { extractSourceDomain } from '../core/downloads-grouping.ts';
import type { DownloadItem } from '../core/types.ts';

const TEMP_EXTENSIONS = new Set([
  '.crdownload',
  '.part',
  '.tmp',
  '.opdownload',
  '.partial',
]);

const IGNORED_NAMES = new Set(['desktop.ini', 'thumbs.db', '.ds_store']);

export interface DownloadsBridgePort {
  getDownloadsPath(): Promise<string | null>;
  readZones(paths: string[]): Promise<Record<string, string | null>>;
}

function stableDownloadId(filePath: string): string {
  return `dl-${createHash('sha1').update(filePath.toLowerCase()).digest('hex').slice(0, 12)}`;
}

/**
 * Deep Downloads directory watcher + Zone.Identifier ADS domain mapper.
 */
export class DownloadsService {
  private watcher: FSWatcher | null = null;
  private parentWatcher: FSWatcher | null = null;
  private recoveryTimer: ReturnType<typeof setInterval> | null = null;
  private generation = 0;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private resolvedDir: string | null = null;
  private items: DownloadItem[] = [];
  private readonly maxItems: number;
  private readonly settleDelayMs: number;

  constructor(
    private readonly bridge: DownloadsBridgePort,
    private readonly onChanged: (items: DownloadItem[]) => void = () => {},
    options: { watchDir?: string; maxItems?: number; settleDelayMs?: number } = {},
  ) {
    this.resolvedDir = options.watchDir ?? null;
    this.maxItems = options.maxItems ?? 50;
    this.settleDelayMs = options.settleDelayMs ?? 350;
  }

  async resolveDirectory(): Promise<string> {
    if (this.resolvedDir) return this.resolvedDir;
    const fromBridge = await this.bridge.getDownloadsPath();
    this.resolvedDir = fromBridge || join(homedir(), 'Downloads');
    return this.resolvedDir;
  }

  async scan(): Promise<DownloadItem[]> {
    const dir = await this.resolveDirectory();
    if (!existsSync(dir)) {
      this.items = [];
      return this.items;
    }

    const candidates: Array<{
      fileName: string;
      path: string;
      sizeBytes: number;
      downloadedAtMs: number;
    }> = [];

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const lower = entry.name.toLowerCase();
      if (lower.startsWith('.') || IGNORED_NAMES.has(lower)) continue;
      if (TEMP_EXTENSIONS.has(extname(lower))) continue;

      const fullPath = join(dir, entry.name);
      try {
        const stat = statSync(fullPath);
        candidates.push({
          fileName: entry.name,
          path: fullPath,
          sizeBytes: stat.size,
          downloadedAtMs: Math.round(stat.mtimeMs),
        });
      } catch {
        // Ignore transient or locked files
      }
    }

    candidates.sort((a, b) => b.downloadedAtMs - a.downloadedAtMs);
    const recent = candidates.slice(0, this.maxItems);
    const zones = await this.bridge.readZones(recent.map((c) => c.path));

    this.items = recent.map((c) => {
      const rawZone = zones[c.path] ?? undefined;
      return {
        id: stableDownloadId(c.path),
        fileName: c.fileName,
        path: c.path,
        sizeBytes: c.sizeBytes,
        downloadedAtMs: c.downloadedAtMs,
        zoneIdentifierRaw: rawZone,
        sourceDomain: extractSourceDomain(rawZone),
      };
    });

    return this.items;
  }

  async start(): Promise<DownloadItem[]> {
    const generation = ++this.generation;
    const dir = await this.resolveDirectory();
    const initial = await this.scan();
    if (generation !== this.generation) return initial;
    this.onChanged(initial);
    this.ensureWatchers(dir);
    this.scheduleScan();
    if (!this.recoveryTimer) {
      this.recoveryTimer = setInterval(() => this.ensureWatchers(dir), 500);
      this.recoveryTimer.unref?.();
    }
    return initial;
  }

  stop(): void {
    this.generation += 1;
    if (this.recoveryTimer) {
      clearInterval(this.recoveryTimer);
      this.recoveryTimer = null;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    if (this.parentWatcher) {
      this.parentWatcher.close();
      this.parentWatcher = null;
    }
  }

  private ensureWatchers(dir: string): void {
    if (!this.parentWatcher && existsSync(dirname(dir))) {
      try {
        this.parentWatcher = watch(dirname(dir), { persistent: false }, (_event, name) => {
          if (name && name.toString().toLowerCase() !== dir.split(/[\\/]/).pop()?.toLowerCase()) return;
          this.watcher?.close();
          this.watcher = null;
          this.watchDirectory(dir);
          this.scheduleScan();
        });
      } catch {
        // Periodic recovery will retry if watching is unavailable.
      }
    }
    if (this.watcher && !existsSync(dir)) {
      this.watcher.close();
      this.watcher = null;
    }
    if (!this.watcher && existsSync(dir)) {
      this.watchDirectory(dir);
      if (this.watcher) this.scheduleScan();
    }
  }

  private watchDirectory(dir: string): void {
    if (this.watcher || !existsSync(dir)) return;
    try {
      this.watcher = watch(dir, { persistent: false }, () => this.scheduleScan());
    } catch {
      // Directory watch unavailable; scan() remains callable on open.
    }
  }

  private scheduleScan(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      const generation = this.generation;
      void this.scan().then((next) => {
        if (generation === this.generation) this.onChanged(next);
      });
    }, this.settleDelayMs);
    this.debounceTimer.unref?.();
  }
}
