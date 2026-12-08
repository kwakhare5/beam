import { extname } from 'node:path';
import type { SearchResult, SearchResultKind, ShelfFile } from '../shared/ipc';
import type { Bridge, IconRequestItem } from './bridge';

const MAX_CACHE_ENTRIES = 300;
const PER_FILE_ICON_EXTS = new Set(['.exe', '.lnk', '.ico', '.cur', '.url']);

export function iconKey(kind: SearchResultKind, launch: string): string {
  if (kind === 'app') {
    return launch.toLowerCase().endsWith('.lnk') ? `path:${launch.toLowerCase()}` : `app:${launch}`;
  }
  if (kind === 'folder') {
    return 'folder';
  }
  const ext = extname(launch).toLowerCase();
  if (!ext || PER_FILE_ICON_EXTS.has(ext)) {
    return `path:${launch.toLowerCase()}`;
  }
  return `ext:${ext}`;
}

export class IconCache {
  private readonly cache = new Map<string, string | null>();

  constructor(private readonly bridge: Bridge) {}

  hasUncachedFiles(files: ShelfFile[]): boolean {
    return files.some((file) => !file.missing && !this.cache.has(iconKey(file.kind, file.path)));
  }

  attachCachedFiles(files: ShelfFile[]): ShelfFile[] {
    return files.map((file) => {
      if (file.missing) return file;
      const icon = this.cache.get(iconKey(file.kind, file.path));
      return icon ? { ...file, icon } : file;
    });
  }

  async enrichSearch(results: SearchResult[]): Promise<SearchResult[]> {
    if (results.length === 0) return results;
    await this.fetchMissing(results.map((row) => ({ key: iconKey(row.kind, row.launch), kind: row.kind, launch: row.launch })));
    return results.map((row) => {
      const icon = this.cache.get(iconKey(row.kind, row.launch));
      return icon ? { ...row, icon } : row;
    });
  }

  async enrichFiles(files: ShelfFile[]): Promise<ShelfFile[]> {
    const active = files.filter((file) => !file.missing);
    if (active.length === 0) return files;
    await this.fetchMissing(active.map((file) => ({ key: iconKey(file.kind, file.path), kind: file.kind, launch: file.path })));
    return this.attachCachedFiles(files);
  }

  private async fetchMissing(candidates: IconRequestItem[]): Promise<void> {
    const missing = new Map<string, IconRequestItem>();
    for (const item of candidates) {
      if (!this.cache.has(item.key) && !missing.has(item.key)) {
        missing.set(item.key, item);
      }
    }
    if (missing.size === 0) return;

    try {
      const icons = await this.bridge.getIcons([...missing.values()]);
      if (this.cache.size + missing.size > MAX_CACHE_ENTRIES) {
        this.cache.clear();
      }
      for (const key of missing.keys()) {
        const value = icons[key];
        this.cache.set(key, typeof value === 'string' && value.length > 0 ? value : null);
      }
    } catch (error) {
      console.error(`[icons] fetch failed ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
