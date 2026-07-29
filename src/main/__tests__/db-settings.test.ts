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
  it('creates all 6 spec tables in beam.db', () => {
    const db = openBeamDatabase(makeTempDbPath());
    try {
      const rows = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        .all() as Array<{ name: string }>;
      const names = rows.map((r) => r.name);
      expect(names).toEqual(
        expect.arrayContaining([
          'alert_queue',
          'calendar_accounts',
          'calendar_events',
          'clipboard_items',
          'settings',
          'shelf_items',
        ]),
      );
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
});
