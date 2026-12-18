import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { BEAM_SCHEMA_SQL, BEAM_SCHEMA_VERSION } from './schema.ts';

export type BeamDatabase = Database.Database;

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
  db.pragma(`user_version = ${BEAM_SCHEMA_VERSION}`);
  return db;
}
