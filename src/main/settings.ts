import type { BeamSettings } from '../core/types.ts';
import type { BeamDatabase } from './db/client.ts';

export const DEFAULT_BEAM_SETTINGS: BeamSettings = {
  originAddress: '',
  defaultLeadBufferMin: 10,
  hotkey: 'Alt+Space',
  autoHideFullscreen: true,
  quietFadeSeconds: 5,
  restAnchor: 'bottom-center',
  blockedClipboardApps: ['1Password', 'Bitwarden', 'KeePassXC'],
};

const VALID_ANCHORS = new Set<BeamSettings['restAnchor']>([
  'bottom-center',
  'top-center',
  'bottom-right',
]);

function normalizeSettings(raw: Partial<BeamSettings>): BeamSettings {
  const lead =
    typeof raw.defaultLeadBufferMin === 'number' && Number.isFinite(raw.defaultLeadBufferMin)
      ? Math.max(0, Math.min(120, Math.round(raw.defaultLeadBufferMin)))
      : DEFAULT_BEAM_SETTINGS.defaultLeadBufferMin;

  const quietFade =
    typeof raw.quietFadeSeconds === 'number' && Number.isFinite(raw.quietFadeSeconds)
      ? Math.max(0, Math.min(60, Math.round(raw.quietFadeSeconds)))
      : DEFAULT_BEAM_SETTINGS.quietFadeSeconds;

  const restAnchor =
    raw.restAnchor && VALID_ANCHORS.has(raw.restAnchor)
      ? raw.restAnchor
      : DEFAULT_BEAM_SETTINGS.restAnchor;

  const blockedClipboardApps = Array.isArray(raw.blockedClipboardApps)
    ? raw.blockedClipboardApps.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [...DEFAULT_BEAM_SETTINGS.blockedClipboardApps];

  return {
    originAddress:
      typeof raw.originAddress === 'string' ? raw.originAddress : DEFAULT_BEAM_SETTINGS.originAddress,
    defaultLeadBufferMin: lead,
    hotkey:
      typeof raw.hotkey === 'string' && raw.hotkey.trim().length > 0
        ? raw.hotkey.trim()
        : DEFAULT_BEAM_SETTINGS.hotkey,
    autoHideFullscreen:
      typeof raw.autoHideFullscreen === 'boolean'
        ? raw.autoHideFullscreen
        : DEFAULT_BEAM_SETTINGS.autoHideFullscreen,
    quietFadeSeconds: quietFade,
    restAnchor,
    blockedClipboardApps,
  };
}

export class SettingsStore {
  private readonly getStmt;
  private readonly upsertStmt;

  constructor(private readonly db: BeamDatabase) {
    this.getStmt = this.db.prepare('SELECT key, value_json FROM settings');
    this.upsertStmt = this.db.prepare(
      'INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json',
    );
  }

  getAll(): BeamSettings {
    const rows = this.getStmt.all() as Array<{ key: string; value_json: string }>;
    const merged: Record<string, unknown> = { ...DEFAULT_BEAM_SETTINGS };
    for (const row of rows) {
      try {
        merged[row.key] = JSON.parse(row.value_json);
      } catch {
        continue;
      }
    }
    return normalizeSettings(merged as Partial<BeamSettings>);
  }

  update(patch: Partial<BeamSettings>): BeamSettings {
    const next = normalizeSettings({ ...this.getAll(), ...patch });
    const write = this.db.transaction((values: BeamSettings) => {
      for (const [key, value] of Object.entries(values)) {
        this.upsertStmt.run(key, JSON.stringify(value));
      }
    });
    write(next);
    return next;
  }
}
