import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openBeamDatabase } from '../db/client.ts';
import { decryptSecret, encryptSecret, type SafeStorageLike } from '../security/secrets.ts';
import { DEFAULT_BEAM_SETTINGS, SettingsStore } from '../settings.ts';

const tempDirs: string[] = [];

function makeTempDbPath(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-db-test-'));
  tempDirs.push(dir);
  return join(dir, 'beam.db');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('db schema & settings persistence', () => {
  it('remembers dismissal of the monitoring disclosure across restarts', () => {
    const path = makeTempDbPath();
    const db = openBeamDatabase(path);
    const store = new SettingsStore(db);
    expect(store.getAll().monitoringDisclosureDismissed).toBe(false);
    db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)').run('googleClientSecret', JSON.stringify('legacy-placeholder'));
    store.update({ monitoringDisclosureDismissed: true });
    expect(db.prepare('SELECT count(*) AS count FROM settings WHERE key = ?').get('googleClientSecret')).toEqual({ count: 1 });
    db.close();
    const reopened = openBeamDatabase(path);
    try {
      expect(new SettingsStore(reopened).getAll().monitoringDisclosureDismissed).toBe(true);
    } finally {
      reopened.close();
    }
  });
  it('remembers the selected view across database reopen without changing other settings', () => {
    const dbPath = makeTempDbPath();
    const db1 = openBeamDatabase(dbPath);
    const store1 = new SettingsStore(db1);
    store1.update({ hotkey: 'Ctrl+Shift+Space' });
    store1.saveLastView('calendar');
    db1.close();

    const db2 = openBeamDatabase(dbPath);
    try {
      const settings = new SettingsStore(db2).getAll();
      expect(settings.lastView).toBe('calendar');
      expect(settings.hotkey).toBe('Ctrl+Shift+Space');
    } finally {
      db2.close();
    }
  });

  it('falls back to Today when a saved view is unavailable', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)').run(
        'lastView',
        JSON.stringify('unavailable-view'),
      );
      expect(new SettingsStore(db).getAll().lastView).toBe('today');
    } finally {
      db.close();
    }
  });

  it('saves a view without changing existing settings or legacy rows', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      const store = new SettingsStore(db);
      store.update({ hotkey: 'Ctrl+Shift+Space' });
      db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)').run(
        'googleClientSecret',
        JSON.stringify('legacy-placeholder'),
      );
      store.saveLastView('files');
      expect(store.getAll().lastView).toBe('files');
      expect(store.getAll().hotkey).toBe('Ctrl+Shift+Space');
      expect(db.prepare('SELECT count(*) AS count FROM settings WHERE key = ?').get('googleClientSecret'))
        .toEqual({ count: 1 });
    } finally {
      db.close();
    }
  });

  it('persists and reloads BeamSettings across database reopen', () => {
    const dbPath = makeTempDbPath();
    const db1 = openBeamDatabase(dbPath);
    const store1 = new SettingsStore(db1);

    expect(store1.getAll()).toEqual(DEFAULT_BEAM_SETTINGS);

    const updated = store1.update({
      restAnchor: 'bottom-right',
      defaultLeadBufferMin: 15,
      hotkey: 'Ctrl+Shift+Space',
      blockedClipboardApps: ['1Password.exe', 'Bitwarden.exe'],
    });
    expect(updated.restAnchor).toBe('bottom-right');
    expect(updated.defaultLeadBufferMin).toBe(15);
    db1.close();

    const db2 = openBeamDatabase(dbPath);
    const store2 = new SettingsStore(db2);
    expect(store2.getAll()).toEqual({
      ...DEFAULT_BEAM_SETTINGS,
      restAnchor: 'bottom-right',
      defaultLeadBufferMin: 15,
      hotkey: 'Ctrl+Shift+Space',
      blockedClipboardApps: ['1Password.exe', 'Bitwarden.exe'],
    });
    db2.close();
  });

  it('encrypts and decrypts secrets via safeStorage boundary and rejects unavailable encryption', () => {
    const fakeStorage: SafeStorageLike = {
      isEncryptionAvailable: () => true,
      encryptString: (plain) => Buffer.from(`dpapi:${plain}`, 'utf8'),
      decryptString: (buf) => buf.toString('utf8').replace(/^dpapi:/, ''),
    };

    const blob = encryptSecret('secret-refresh-token', fakeStorage);
    expect(blob).not.toContain('secret-refresh-token');
    expect(decryptSecret(blob, fakeStorage)).toBe('secret-refresh-token');

    const disabledStorage: SafeStorageLike = {
      isEncryptionAvailable: () => false,
      encryptString: () => Buffer.alloc(0),
      decryptString: () => '',
    };
    expect(() => encryptSecret('secret', disabledStorage)).toThrow(/encryption unavailable/i);
  });

  it('encrypts googleClientSecret and deletes cleared OAuth keys from settings table', () => {
    const db = openBeamDatabase(makeTempDbPath());
    const fakeStorage: SafeStorageLike = {
      isEncryptionAvailable: () => true,
      encryptString: (plain) => Buffer.from(`enc:${plain}`, 'utf8'),
      decryptString: (buf) => buf.toString('utf8').replace(/^enc:/, ''),
    };
    const store = new SettingsStore(db, fakeStorage);

    store.update({
      googleClientId: 'gid-123',
      googleClientSecret: 'gsec-456',
      spotifyClientId: 'sid-789',
    });

    const rawSecretRow = db
      .prepare("SELECT key, value_json FROM settings WHERE key LIKE 'googleClientSecret%'")
      .all() as Array<{ key: string; value_json: string }>;
    expect(rawSecretRow.map((r) => r.key)).toEqual(['googleClientSecretEnc']);
    expect(rawSecretRow[0].value_json).not.toContain('gsec-456');
    expect(store.getAll().googleClientSecret).toBe('gsec-456');

    const cleared = store.update({
      googleClientId: '',
      googleClientSecret: '',
      spotifyClientId: '',
    });
    expect(cleared.googleClientId).toBeUndefined();
    expect(cleared.googleClientSecret).toBeUndefined();
    expect(cleared.spotifyClientId).toBeUndefined();
    expect(store.getAll().googleClientId).toBeUndefined();
    expect(store.getAll().googleClientSecret).toBeUndefined();
    expect(store.getAll().spotifyClientId).toBeUndefined();
    db.close();
  });

  it('fails closed when encryption is unavailable and never writes plaintext googleClientSecret', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      const disabledStorage: SafeStorageLike = {
        isEncryptionAvailable: () => false,
        encryptString: () => Buffer.alloc(0),
        decryptString: () => '',
      };
      const store = new SettingsStore(db, disabledStorage);

      expect(() =>
        store.update({
          googleClientId: 'gid-123',
          googleClientSecret: 'gsec-plaintext',
        }),
      ).toThrow('Windows encryption unavailable on this device');

      const rows = db
        .prepare('SELECT key, value_json FROM settings')
        .all() as Array<{ key: string; value_json: string }>;
      expect(rows).toEqual([]);
      expect(store.getAll().googleClientSecret).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('ignores legacy plaintext googleClientSecret rows in settings when reading', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)').run(
        'googleClientSecret',
        JSON.stringify('legacy-plaintext-secret'),
      );
      const fakeStorage: SafeStorageLike = {
        isEncryptionAvailable: () => true,
        encryptString: (plain) => Buffer.from(`enc:${plain}`, 'utf8'),
        decryptString: (buf) => buf.toString('utf8').replace(/^enc:/, ''),
      };
      const store = new SettingsStore(db, fakeStorage);

      expect(store.getAll().googleClientSecret).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('preserves existing googleClientSecretEnc on unrelated updates when DPAPI is unavailable', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      const enabledStorage: SafeStorageLike = {
        isEncryptionAvailable: () => true,
        encryptString: (plain) => Buffer.from(`enc:${plain}`, 'utf8'),
        decryptString: (buf) => buf.toString('utf8').replace(/^enc:/, ''),
      };
      const store1 = new SettingsStore(db, enabledStorage);
      store1.update({ googleClientId: 'gid-123', googleClientSecret: 'gsec-keep' });

      const disabledStorage: SafeStorageLike = {
        isEncryptionAvailable: () => false,
        encryptString: () => Buffer.alloc(0),
        decryptString: () => '',
      };
      const store2 = new SettingsStore(db, disabledStorage);
      store2.update({ soundEnabled: false });

      const store3 = new SettingsStore(db, enabledStorage);
      expect(store3.getAll().soundEnabled).toBe(false);
      expect(store3.getAll().googleClientSecret).toBe('gsec-keep');
    } finally {
      db.close();
    }
  });
});
