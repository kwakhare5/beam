export const BEAM_SCHEMA_VERSION = 2;

export const BEAM_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS shelf_items (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  name TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  is_dir INTEGER NOT NULL DEFAULT 0,
  missing INTEGER NOT NULL DEFAULT 0,
  added_at INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS clipboard_items (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  text_content TEXT,
  image_path TEXT,
  file_paths_json TEXT,
  source_app TEXT,
  source_icon_b64 TEXT,
  pinned INTEGER NOT NULL DEFAULT 0,
  content_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS calendar_accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  encrypted_tokens_b64 TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  account_tag TEXT NOT NULL DEFAULT 'work',
  last_synced_at INTEGER
);

CREATE TABLE IF NOT EXISTS calendar_events (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  calendar_id TEXT NOT NULL,
  title TEXT NOT NULL,
  start_iso TEXT NOT NULL,
  end_iso TEXT NOT NULL,
  all_day INTEGER NOT NULL DEFAULT 0,
  location TEXT,
  join_url TEXT,
  join_provider TEXT,
  color_hex TEXT,
  etag TEXT,
  travel_minutes INTEGER,
  route_origin TEXT,
  route_destination TEXT
);

CREATE TABLE IF NOT EXISTS alert_queue (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  priority INTEGER NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  join_url TEXT,
  trigger_at INTEGER NOT NULL,
  snoozed_until INTEGER,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS timer_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  label TEXT NOT NULL,
  total_sec INTEGER NOT NULL,
  remaining_sec INTEGER NOT NULL,
  running INTEGER NOT NULL DEFAULT 0,
  deadline_ms INTEGER
);

CREATE TABLE IF NOT EXISTS oauth_tokens (
  provider TEXT PRIMARY KEY,
  encrypted_tokens_b64 TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shelf_sort ON shelf_items(sort_order, added_at DESC);
CREATE INDEX IF NOT EXISTS idx_clipboard_created ON clipboard_items(pinned DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start ON calendar_events(start_iso);
CREATE INDEX IF NOT EXISTS idx_alert_queue_status ON alert_queue(status, priority, trigger_at);
`;
