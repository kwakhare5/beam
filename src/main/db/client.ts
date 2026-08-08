import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { BEAM_SCHEMA_SQL, BEAM_SCHEMA_VERSION } from './schema.ts';

export type BeamDatabase = Database.Database;

function ensureColumn(db: BeamDatabase, table: string, column: string, definition: string): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function openBeamDatabase(dbPath: string): BeamDatabase {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);
  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }
  db.pragma('foreign_keys = ON');
  db.exec(BEAM_SCHEMA_SQL);

  ensureColumn(db, 'calendar_accounts', 'account_tag', "TEXT NOT NULL DEFAULT 'work'");
  ensureColumn(db, 'calendar_accounts', 'last_synced_at', 'INTEGER');
  ensureColumn(db, 'calendar_events', 'travel_minutes', 'INTEGER');
  ensureColumn(db, 'calendar_events', 'route_origin', 'TEXT');
  ensureColumn(db, 'calendar_events', 'route_destination', 'TEXT');

  db.pragma(`user_version = ${BEAM_SCHEMA_VERSION}`);
  return db;
}
