import { expect, it, vi } from 'vitest';
import type { BeamSettings } from '../../core/types.ts';
import { IPC } from '../../shared/ipc.ts';
import { openBeamDatabase } from '../db/client.ts';
import { SettingsStore } from '../settings.ts';
import { registerSettingsIpc } from '../ipc/settings-ipc.ts';

const handlers = vi.hoisted(() => new Map<string, (...args: any[]) => any>());
vi.mock('electron', () => ({ ipcMain: { handle: (name: string, fn: (...args: any[]) => any) => handlers.set(name, fn) }, shell: {}, safeStorage: undefined, app: {}, globalShortcut: {} }));

it('dismisses disclosure through IPC without losing legacy settings or changing the saved view', () => {
  const db = openBeamDatabase(':memory:');
  try {
    const store = new SettingsStore(db);
    store.saveLastView('calendar');
    db.prepare('INSERT INTO settings (key, value_json) VALUES (?, ?)').run('googleClientSecret', JSON.stringify('legacy-placeholder'));
    let current = store.getAll();
    registerSettingsIpc({
      windowManager: { browserWindow: null } as never,
      settingsStore: store,
      bridge: {} as never,
      updater: {} as never,
      getSettings: () => current,
      setSettings: (next: BeamSettings) => { current = next; },
      toggleFromHotkey: () => {},
    });
    handlers.get(IPC.settingsUpdate)!(null, { monitoringDisclosureDismissed: true, lastView: 'files' });
    expect(current.monitoringDisclosureDismissed).toBe(true);
    expect(current.lastView).toBe('calendar');
    expect(db.prepare('SELECT value_json FROM settings WHERE key = ?').get('googleClientSecret')).toEqual({ value_json: JSON.stringify('legacy-placeholder') });
  } finally { db.close(); }
});
