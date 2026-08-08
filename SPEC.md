# SPEC.md — Beam Architecture & Feature Specification

## 1. System Architecture Overview
Beam is a local-first Windows 11 Electron desktop utility paired with a static Next.js marketing website (`site/`). Zero Beam backend servers exist; external integrations (Google Calendar, Spotify, OSRM routing) run directly from the desktop client.

### 1.1 Desktop Process Boundaries
- **Electron Main Process (`src/main/`):** Window lifecycle, bottom-center taskbar anchoring & magnetic snap geometry, fullscreen auto-hide orchestration, global `Alt+Space` hotkey, system tray, SQLite persistence (`%APPDATA%\Beam\beam.db`), DPAPI token encryption (`safeStorage`), serverless PKCE loopback OAuth listener, Google Calendar sync, Spotify Connect API client, OSRM routing client, Downloads directory watcher, Alert Queue scheduler, and `BeamBridge` supervisor.
- **Preload Bridge (`src/preload/`):** Strict `contextIsolation: true`, `nodeIntegration: false`, typed `window.beam` IPC surface.
- **Renderer (`src/renderer/`):** Shared monochrome Hardware Paper UI (`<BeamShell />` + `src/components/ui/` primitives) with `34px` adaptive `BeamPill` and `560px–640px × 350px` (`330px–370px` bounds) proportional panel featuring:
  - `40px` left vertical navigation rail (`Today`, `Calendar`, `Files`, `Clipboard`, `Music`, bottom `Settings`)
  - Top **Global Search & `>` Quick-Command Bar** (`Alt+Space` auto-focused) + Collapse button
- **Native Helper (`native/BeamBridge/`):** Windowless `.NET 10` (`net10.0-windows10.0.19041.0`) executable communicating over newline-delimited JSON on stdin/stdout (`MusicWatcher`, `FileClipboard`, `ClipboardWatcher`, `ZoneReader`, `FullscreenWatcher`).

---

## 2. Visual System, Geometry & Keyboard Ergonomics
- **Theme:** Strict monochrome Hardware Paper ([DESIGN.md](DESIGN.md)): `#F5F5F3` canvas/trays, `#FFFFFF` shell/rows/active tabs, `#E2E2DA` hairlines, `#1C1D22` graphite ink & primary CTAs. Color strictly for live status signals, alert urgency, and authentic brand/file SVGs.
- **Logo Marks:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) (primary) and [assets/logo/beam-mark-c.svg](assets/logo/beam-mark-c.svg) (footer/mascot variant).
- **Resting Pill (`34px` height, `rounded-full`):** Anchored `12px` above Windows 11 taskbar bottom-center by default, draggable to `bottom-center`, `bottom-right`, or `top-center`. Shows at most one context by priority (`Alert` > `Timer` > `Now Playing` > `Shelf flash` > `Idle "beam"`), `1.5px` bottom progress line during Timer/Playback, right-click menu, and `"Drop to stash"` on file drag-over.
- **Open Panel (`560px–640px` dynamic width × `350px` steady height [`330px–370px` bounds], `rounded-xl`):**
  - `Alt+Space` toggles open (focusing Search/Command) or closed.
  - Typing plain text searches across Calendar, Clipboard, Files (Shelf + Downloads), and Music in one grouped list; `>` runs commands (`> timer 25m`, `> 10m`, `> quiet`, `> clear shelf`, `> settings`, `> test alert`).
  - `↑ / ↓` navigates rows directly from the Search input; `Enter` executes the primary action (`Paste`, `Join`, `Play`, `Open`); `Shift+Enter` runs the safe secondary action (`Copy only`); `Esc` clears search text first if non-empty, then collapses to the pill; `Ctrl+1..5` switches views, `Ctrl+,` opens `Settings`.

---

## 3. Data Models & Persistence (SQLite + DPAPI)
Stored in `%APPDATA%\Beam\beam.db` (SQLite) and DPAPI-encrypted token blobs (`safeStorage`):
- `shelf_items(id, path, name, size_bytes, is_dir, missing, added_at, sort_order)`
- `clipboard_items(id, kind, text_content, image_path, file_paths_json, source_app, source_icon_b64, pinned, content_hash, created_at)` — `200` unpinned + unlimited pinned items.
- `calendar_accounts(id, email, display_name, encrypted_tokens_b64, enabled)`
- `calendar_events(id, account_id, calendar_id, title, start_iso, end_iso, all_day, location, join_url, join_provider, color_hex, etag)`
- `alert_queue(id, kind, priority, title, subtitle, join_url, trigger_at, snoozed_until, status)` — `1 = TimerDone / MeetingNow`, `2 = TimeToLeave`, `3 = UpcomingReminder`.
- `settings(key, value_json)` — hotkey, rest anchor, quiet auto-fade, alert chime, startup launch, origin address, lead-time buffer (`10m`), blocked clipboard apps.

---

## 4. Core Pure Logic (`src/core/`) & Website (`site/`)
- **`src/core/`:** Pure TypeScript modules (`alert-queue`, `calendar-logic`, `shelf-store`, `clipboard-store`, `downloads-grouping`, `search-commands`, `formatters`) covered by `node --test`.
- **`site/`:** Single-source `<BeamShell />` shared across Hero stage and `/app`, plus plain-benefit editorial pages (`/`, `/app`, `/about`, `/privacy`, `/changelog`) built from the identical Hardware Paper primitives—zero separate mock Bento cards.
