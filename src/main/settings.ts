import { safeStorage } from 'electron';
import { DEFAULT_BEAM_SETTINGS, type BeamSettings } from '@core/index.ts';
import type { BeamDatabase } from './db/client.ts';
import { decryptSecret, encryptSecret, type SafeStorageLike } from './security/secrets.ts';

export { DEFAULT_BEAM_SETTINGS };

const VALID_ANCHORS = new Set<BeamSettings['restAnchor']>([
  'bottom-center',
  'top-center',
  'bottom-right',
]);

const OPTIONAL_STRING_KEYS = ['googleClientId', 'googleClientSecret', 'spotifyClientId'] as const;
const SECRET_KEY = 'googleClientSecret';
const SECRET_ENC_KEY = 'googleClientSecretEnc';
const VALID_VIEWS = new Set<BeamSettings['lastView']>([
  'today', 'calendar', 'files', 'clipboard', 'music', 'settings',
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
    ? raw.blockedClipboardApps.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      )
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
    lastView: raw.lastView && VALID_VIEWS.has(raw.lastView) ? raw.lastView : 'today',
    blockedClipboardApps,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean'
        ? raw.soundEnabled
        : DEFAULT_BEAM_SETTINGS.soundEnabled,
    quietMode:
      typeof raw.quietMode === 'boolean' ? raw.quietMode : DEFAULT_BEAM_SETTINGS.quietMode,
    monitoringDisclosureDismissed: raw.monitoringDisclosureDismissed === true,
    ...(typeof raw.googleClientId === 'string' && raw.googleClientId.trim()
      ? { googleClientId: raw.googleClientId.trim() }
      : {}),
    ...(typeof raw.googleClientSecret === 'string' && raw.googleClientSecret.trim()
      ? { googleClientSecret: raw.googleClientSecret.trim() }
      : {}),
    ...(typeof raw.spotifyClientId === 'string' && raw.spotifyClientId.trim()
      ? { spotifyClientId: raw.spotifyClientId.trim() }
      : {}),
  };
}

export class SettingsStore {
  private readonly getStmt;
  private readonly upsertStmt;
  private readonly deleteStmt;

  constructor(
    private readonly db: BeamDatabase,
    private readonly secretBackend: SafeStorageLike | undefined = safeStorage,
  ) {
    this.getStmt = this.db.prepare('SELECT key, value_json FROM settings');
    this.upsertStmt = this.db.prepare(
      'INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json',
    );
    this.deleteStmt = this.db.prepare('DELETE FROM settings WHERE key = ?');
  }

  getAll(): BeamSettings {
    const rows = this.getStmt.all() as Array<{ key: string; value_json: string }>;
    const merged: Record<string, unknown> = { ...DEFAULT_BEAM_SETTINGS };
    for (const row of rows) {
      try {
        if (row.key === SECRET_KEY) {
          continue;
        }
        if (row.key === SECRET_ENC_KEY) {
          const enc = JSON.parse(row.value_json) as unknown;
          if (
            typeof enc === 'string' &&
            enc &&
            this.secretBackend?.isEncryptionAvailable()
          ) {
            merged[SECRET_KEY] = decryptSecret(enc, this.secretBackend);
          }
          continue;
        }
        merged[row.key] = JSON.parse(row.value_json);
      } catch {
        continue;
      }
    }
    return normalizeSettings(merged as Partial<BeamSettings>);
  }

  saveLastView(view: BeamSettings['lastView']): void {
    if (!VALID_VIEWS.has(view)) throw new Error('Invalid view');
    this.upsertStmt.run('lastView', JSON.stringify(view));
  }

  update(patch: Partial<BeamSettings>): BeamSettings {
    if (Object.keys(patch).length === 1 && typeof patch.monitoringDisclosureDismissed === 'boolean') {
      this.upsertStmt.run('monitoringDisclosureDismissed', JSON.stringify(patch.monitoringDisclosureDismissed));
      return this.getAll();
    }
    const next = normalizeSettings({ ...this.getAll(), ...patch });
    const write = this.db.transaction((values: BeamSettings) => {
      for (const [key, value] of Object.entries(values)) {
        if (key === SECRET_KEY) continue;
        this.upsertStmt.run(key, JSON.stringify(value));
      }
      for (const optKey of OPTIONAL_STRING_KEYS) {
        if (optKey === SECRET_KEY) continue;
        if (!values[optKey]) {
          this.deleteStmt.run(optKey);
        }
      }

      // Only modify encrypted secret when googleClientSecret is explicitly in patch,
      // so unrelated updates while DPAPI is unavailable never wipe stored secrets.
      this.deleteStmt.run(SECRET_KEY);
      if (Object.prototype.hasOwnProperty.call(patch, SECRET_KEY)) {
        if (values.googleClientSecret) {
          this.upsertStmt.run(
            SECRET_ENC_KEY,
            JSON.stringify(encryptSecret(values.googleClientSecret, this.secretBackend)),
          );
        } else {
          this.deleteStmt.run(SECRET_ENC_KEY);
        }
      }
    });
    write(next);
    return next;
  }
}
