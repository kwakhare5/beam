import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync, watch, type FSWatcher } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';
import { extractSourceDomain } from '../core/downloads-grouping.ts';
import type { DownloadItem } from '../core/types.ts';

const TEMP_EXTENSIONS = new Set(['.crdownload', '.part', '.tmp', '.opdownload', '.partial']);
const IGNORED_NAMES = new Set(['desktop.ini', 'thumbs.db', '.ds_store']);
const RETRY_DELAYS_MS = [500, 2000, 5000];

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
  private recoveryTimer: ReturnType<typeof setTimeout> | null = null;
  private retryAttempt = 0;
  private generation = 0;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private resolvedDir: string | null = null;
  private readonly maxItems = 50;
  private readonly settleDelayMs: number;

  constructor(
    private readonly bridge: DownloadsBridgePort,
    private readonly onChanged: (items: DownloadItem[]) => void = () => {},
    options: { watchDir?: string; settleDelayMs?: number } = {},
  ) {
    this.resolvedDir = options.watchDir ?? null;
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
    if (!existsSync(dir)) return [];

    const candidates: Array<{ fileName: string; path: string; sizeBytes: number; downloadedAtMs: number }> = [];

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const lower = entry.name.toLowerCase();
      if (lower.startsWith('.') || IGNORED_NAMES.has(lower)) continue;
      if (TEMP_EXTENSIONS.has(extname(lower))) continue;

      const fullPath = join(dir, entry.name);
      try {
        const stat = statSync(fullPath);
        candidates.push({ fileName: entry.name, path: fullPath, sizeBytes: stat.size, downloadedAtMs: Math.round(stat.mtimeMs) });
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if (code !== 'ENOENT' && code !== 'EBUSY' && code !== 'EPERM') {
          console.warn('[downloads] statSync failed:', fullPath, err);
        }
      }
    }

    candidates.sort((a, b) => b.downloadedAtMs - a.downloadedAtMs);
    const recent = candidates.slice(0, this.maxItems);
    const zones = await this.bridge.readZones(recent.map((c) => c.path));

    return recent.map((c) => {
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
  }

  async start(): Promise<DownloadItem[]> {
    const generation = ++this.generation;
    const dir = await this.resolveDirectory();
    const initial = await this.scan();
    if (generation !== this.generation) return initial;
    this.resetWatchers();
    this.onChanged(initial);
    this.ensureWatchers(dir, generation);
    this.scheduleScan();
    return initial;
  }

  stop(): void {
    this.generation += 1;
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = null;
    this.resetWatchers();
  }

  private resetWatchers(): void {
    this.clearRecovery();
    this.closeWatcher('watcher');
    this.closeWatcher('parentWatcher');
  }

  private ensureWatchers(dir: string, generation: number): void {
    if (generation !== this.generation) return;
    if (!this.parentWatcher && existsSync(dirname(dir))) {
      const target = basename(dir).toLowerCase();
      this.attach('parentWatcher', dirname(dir), dir, generation, (name) => {
        if (name && name.toString().toLowerCase() !== target) return;
        this.closeWatcher('watcher');
        this.ensureWatchers(dir, generation);
        this.scheduleScan();
      });
    }
    if (this.watcher && !existsSync(dir)) this.closeWatcher('watcher');
    if (!this.watcher && existsSync(dir)) {
      this.attach('watcher', dir, dir, generation, () => this.scheduleScan());
      if (this.watcher) this.scheduleScan();
    }
    if (!this.parentWatcher || (!this.watcher && existsSync(dir))) this.scheduleRetry(dir, generation);
    else this.clearRecovery();
  }

  private clearRecovery(): void {
    if (this.recoveryTimer) clearTimeout(this.recoveryTimer);
    this.recoveryTimer = null;
    this.retryAttempt = 0;
  }

  private attach(key: 'watcher' | 'parentWatcher', watchPath: string, dir: string, generation: number, onEvent: (name: string | null) => void): void {
    try {
      const w = watch(watchPath, { persistent: false }, (_event, name) => {
        if (generation === this.generation && this[key] === w) onEvent(name);
      });
      const onLost = () => {
        if (generation !== this.generation || this[key] !== w) return;
        this.closeWatcher(key);
        this.scheduleRetry(dir, generation);
      };
      this[key] = w;
      w.on('error', onLost);
      w.on('close', onLost);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== 'ENOENT' && code !== 'ENOTDIR') {
        console.warn('[downloads] watch unavailable:', watchPath, err);
      }
    }
  }

  private scheduleRetry(dir: string, generation: number): void {
    if (this.recoveryTimer || generation !== this.generation) return;
    const delay = RETRY_DELAYS_MS[Math.min(this.retryAttempt++, RETRY_DELAYS_MS.length - 1)];
    this.recoveryTimer = setTimeout(() => {
      this.recoveryTimer = null;
      this.ensureWatchers(dir, generation);
    }, delay);
    this.recoveryTimer.unref?.();
  }

  private closeWatcher(key: 'watcher' | 'parentWatcher'): void {
    const w = this[key];
    this[key] = null;
    w?.close();
  }

  private scheduleScan(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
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
