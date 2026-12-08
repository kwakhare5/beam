import { app } from 'electron';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Theme } from '../shared/ipc';

export interface SavedPosition {
  x: number;
  y: number;
}

export const MAX_SEARCH_MRU = 20;

export interface BeamSettings {
  version: 1;
  position: SavedPosition | null;
  startup: boolean;
  shortcut: string;
  volume: number;
  theme: Theme;
  customMinutes: number;
  searchMru: string[];
  [key: string]: unknown;
}

export const SETTINGS_DEFAULTS = {
  startup: false,
  shortcut: '',
  volume: 60,
  theme: 'dark' as Theme,
  customMinutes: 25,
  searchMru: [] as string[]
};

let firstRun = false;

export function isFirstRun(): boolean {
  return firstRun;
}

export function getSettingsPath(): string {
  const override = process.env.BEAM_SETTINGS_PATH;
  if (override && override.length > 0) return override;
  return join(app.getPath('userData'), 'settings.json');
}

function isSavedPosition(value: unknown): value is SavedPosition {
  if (!value || typeof value !== 'object') return false;
  const position = value as Record<string, unknown>;
  return (
    typeof position.x === 'number' &&
    Number.isFinite(position.x) &&
    typeof position.y === 'number' &&
    Number.isFinite(position.y)
  );
}

function cleanVolume(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return SETTINGS_DEFAULTS.volume;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function cleanCustomMinutes(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return SETTINGS_DEFAULTS.customMinutes;
  return Math.max(1, Math.min(999, Math.round(value)));
}

function cleanMru(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const next: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || item.trim().length === 0) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(item);
    if (next.length >= MAX_SEARCH_MRU) break;
  }
  return next;
}

export function pushSearchMru(list: string[], launch: string): string[] {
  const trimmed = launch.trim();
  if (!trimmed) return list;
  const key = trimmed.toLowerCase();
  return [trimmed, ...list.filter((entry) => entry.toLowerCase() !== key)].slice(0, MAX_SEARCH_MRU);
}

export function loadSettings(): BeamSettings {
  const defaults: BeamSettings = { version: 1, position: null, ...SETTINGS_DEFAULTS };
  try {
    const raw = JSON.parse(readFileSync(getSettingsPath(), 'utf8')) as Record<string, unknown>;
    const position = isSavedPosition(raw.position)
      ? { x: Math.round(raw.position.x), y: Math.round(raw.position.y) }
      : null;
    if (raw.position != null && !position) console.log('[settings] dropped an invalid position');
    return {
      ...raw,
      version: 1,
      position,
      startup: raw.startup === true,
      shortcut: typeof raw.shortcut === 'string' ? raw.shortcut : SETTINGS_DEFAULTS.shortcut,
      volume: cleanVolume(raw.volume),
      theme: raw.theme === 'light' ? 'light' : 'dark',
      customMinutes: cleanCustomMinutes(raw.customMinutes),
      searchMru: cleanMru(raw.searchMru)
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') firstRun = true;
    else console.log('[settings] unreadable, starting from defaults');
    return defaults;
  }
}

export function saveSettings(settings: BeamSettings): boolean {
  try {
    const file = getSettingsPath();
    mkdirSync(dirname(file), { recursive: true });
    const temp = `${file}.tmp`;
    writeFileSync(temp, `${JSON.stringify(settings, null, 2)}\n`);
    renameSync(temp, file);
    return true;
  } catch (error) {
    console.error('[settings] save failed', error);
    return false;
  }
}
