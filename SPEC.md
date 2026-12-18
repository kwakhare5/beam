# SPEC.md — Beam Architecture & Feature Specification

## 1. System Architecture Overview
Beam is a local-first Windows 11 Electron desktop utility paired with a static Next.js marketing website (`site/`). Zero Beam backend servers exist; external integrations (Google Calendar, Spotify, OSRM routing) run directly from the desktop client.

### 1.1 Desktop Process Boundaries
- **Electron Main Process (`src/main/`):** Window lifecycle, bottom-center taskbar anchoring & magnetic snap geometry, fullscreen auto-hide orchestration, global `Alt+Space` hotkey, system tray, SQLite persistence (`%APPDATA%\Beam\beam.db`), DPAPI token encryption (`safeStorage`), serverless PKCE loopback OAuth listener, Google Calendar sync, Spotify Connect API client, OSRM routing client, Downloads directory watcher, Alert Queue scheduler, and `BeamBridge` supervisor.
- **Preload Bridge (`src/preload/`):** Strict `contextIsolation: true`, `nodeIntegration: false`, typed `window.beam` IPC surface.
- **Renderer (`src/renderer/`):** React + Tailwind CSS light-mode Hardware Paper UI (`#FFFFFF` raised shell, `#F5F5F3` recessed trays, `#1C1D22` warm graphite ink, `Plus Jakarta Sans` + `Inter` with `tabular-nums` on keycaps/timers and zero monospace; full spec in [DESIGN.md](DESIGN.md)) with adaptive pill (`CapsuleView`) and fixed `620px × 360px` panel (`PanelView`) featuring a `44px` left icon rail across 6 views (`Home` Combined Overview, `Calendar`, `Files` [Shelf + Downloads], `Clipboard`, `Music`, `Settings`) plus top `Alt+Space` Search & Quick-Command Bar.
- **Native Helper (`native/BeamBridge/`):** Windowless `.NET 10` (`net10.0-windows10.0.19041.0`) executable communicating over newline-delimited JSON on stdin/stdout:
  - **SMTC (`MusicWatcher`):** Track metadata, album artwork, playback state, play/pause/next/prev/seek/volume.
  - **File Transfer (`FileClipboard`):** `CF_HDROP` multi-file clipboard write + native OLE `DoDragDrop` file drag-out.
  - **Clipboard & Focus (`ClipboardWatcher`):** Real-time clipboard monitor, foreground HWND process name/icon extraction, Windows exclusion-hint filtering, focus restore + `SendInput` `Ctrl+V` paste-back.
  - **NTFS Source Reader (`ZoneReader`):** Reads `Zone.Identifier` Alternate Data Stream (`HostUrl` / `ReferrerUrl`) on downloaded files.
  - **Shell Hooks (`FullscreenWatcher`, `SearchIndex`):** Active fullscreen window detection, taskbar/monitor bounds, and fast app/file index.

---

## 2. Visual System & Dynamic Geometry
- **Theme:** Calm monochrome Light-Mode Hardware Paper (`#FFFFFF` shell, `#F5F5F3` recessed wells, `#E2E2DA` borders, Warm Graphite `#1C1D22` ink) across both the Windows desktop app and the marketing website (`site/`), with color reserved strictly for functional status signals and real service icons. Full tokens, lightweight hairline button craft, mono-diet rules, and icon standards live in [DESIGN.md](DESIGN.md).
- **Logo Marks:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) (primary) and [assets/logo/beam-mark-c.svg](assets/logo/beam-mark-c.svg) (mascot variant).
- **Dynamic Window Sizing & Pill-First Expansion:**
  - **Resting Pill (Collapsed by Default):** Compact `~88×32px` idle capsule (`beam-mark-b.svg` + `"beam"`), anchored `12px` above Windows 11 taskbar bottom-center by default, draggable with magnetic snap points (`bottom-center`, `bottom-right`, `top-center`—flipping panel direction upward or downward). Keeps stable width on hover; shows a `1.5px` bottom hairline progress line for active timers/playback, right-click capsule context menu, `"Drop to stash"` on file drag-over, and quiet `1 of N` queue counter on single-alert takeovers. `rounded-full` is reserved strictly for the outer collapsed pill shell; inner alert action buttons (`Join` / `Snooze` / `Dismiss`) use `rounded-md`.
  - **Open Panel (Fixed `620px × 360px` Spacious Compact Frame):** Steady `620px` width × `360px` height (`rounded-xl`) across all views (`Home`, `Calendar`, `Files`, `Clipboard`, `Music`, `Settings`) with a `44px` left brand/icon rail and a clean `40px` top `Alt+Space` Search & Quick-Command Bar (no inline shortcut badge inside the input). Clicking the resting pill opens on `Home` (Combined Overview); `Alt+Space` opens focused on Search; `Ctrl+1..6` switches views, `Up/Down` navigates rows, `Enter` executes primary action, `Esc` / outside-click / **Paste** (`Shift` for copy-only) / **Join** collapses back to the pill with brief `"Pasted"` confirmation.
- **Single-Panel Ergonomics:** Square-cornered (`rounded-md` / `rounded-lg`) `h-7` (`28px`) controls and rail switches inside `#F5F5F3` trays with zero horizontal tab row; Shelf & Source-Grouped Downloads sit side by side in `Files` (newest domain group expanded by default while older groups fold into 1-line headers); `hidden group-hover:flex` row actions so filenames never truncate; `24px` (`h-6`) calendar day cells with event dots below digits; single gentle completion chime (mutable in Settings) and quiet `1 of N` alert queue counter.

---

## 3. Data Models & Persistence (SQLite + DPAPI)
Stored in `%APPDATA%\Beam\beam.db` (SQLite) and DPAPI-encrypted token blobs (`safeStorage`):
- `shelf_items(id, path, name, size_bytes, is_dir, missing, added_at, sort_order)`
- `clipboard_items(id, kind, text_content, image_path, file_paths_json, source_app, source_icon_b64, pinned, content_hash, created_at)` — retains up to `200` unpinned items + unlimited pinned items.
- `calendar_accounts(id, email, display_name, encrypted_tokens_b64, enabled)`
- `calendar_events(id, account_id, calendar_id, title, start_iso, end_iso, all_day, location, join_url, join_provider, color_hex, etag)`
- `alert_queue(id, kind, priority, title, subtitle, join_url, trigger_at, snoozed_until, status)` — priority order: `1 = TimerDone / MeetingNow`, `2 = TimeToLeave`, `3 = UpcomingReminder`.
- `settings(key, value_json)` — origin address, lead-time buffer (`10m`), hotkey (`Alt+Space`), startup launch, resting position, quiet auto-fade, blocked clipboard apps.

---

## 4. Feature Contracts

### 4.1 Real Calendar, Time-to-Leave & Alert Queue
- **Google Calendar PKCE OAuth:** Loopback redirect (`http://127.0.0.1:<port>/callback`), multi-account refresh tokens stored via `safeStorage`.
- **Join Link Extractor:** Parses `hangoutLink`, `conferenceData`, `location`, and `description` for Google Meet, Zoom, Microsoft Teams, Webex, Discord, and generic video URLs.
- **Time-to-Leave:** Geocodes saved Home/Work origin + event `location` via Nominatim and fetches driving duration via OSRM (`router.project-osrm.org`, or optional user-supplied Google Routes API key), adding configurable buffer (`10m`). Falls back cleanly to fixed buffer when offline or addressless.
- **Non-Stacking Alert Queue:** Strictly renders **one** active alert in the pill with `Join` (if URL), `Snooze 5m`, and `Dismiss`. Resolving pops the next highest-priority alert immediately.

### 4.2 Search / Filter, `>` Quick Commands & Quick Timer
- **`Alt + Space` Search & Filter:** Plain typing filters Calendar events, Shelf/Downloads files, Clipboard snippets, and Music tracks & playlists live across the active view without NLP capture parsing.
- **Quick Commands (`>`):** Prefixing with `>` runs deterministic commands such as `> timer 25m`, `> test alert`, `> quiet`, `> settings`, and `> clear shelf`. `> timer` creates a wall-clock countdown timer whose completion pushes a priority-1 alert into the Alert Queue.

### 4.3 Spotify Connect & Universal Now Playing
- **SMTC:** Real-time playback state, track info, art, seek, and volume across any Windows media session.
- **Spotify PKCE OAuth:** Search tracks/albums/playlists/liked songs and trigger `PUT /v1/me/player/play` on active device; if `404 NO_ACTIVE_DEVICE`, launches local `spotify:` URI / client, polls briefly for device readiness, and starts playback. Surfaces clear message if account is non-Premium.

### 4.4 Persistent File Drop Shelf
- Path-only entries (`0 MB` file duplication), existence re-verified on launch and panel open (`Missing` badge on moved/deleted paths).
- **Copy all** passes all existing paths to `BeamBridge` for a single `CF_HDROP` clipboard batch; **Drag all** / row drag invokes native OLE `DoDragDrop`.

### 4.5 Searchable Clipboard History
- Deduplicates consecutive identical copies; skips Windows exclusion-flagged or user-blocked password apps.
- Selecting an entry hides panel, calls `BeamBridge` to restore previous foreground HWND, writes content to clipboard, and sends `Ctrl+V` (`Shift+Enter` copies without auto-paste).

### 4.6 Downloads Grouped by Source
- `chokidar` / `fs.watch` on Windows `Downloads` calls `BeamBridge` `ZoneReader` for `Zone.Identifier` (`HostUrl` / `ReferrerUrl`) → normalizes domain (`github.com`, `drive.google.com`, `discord.com`, fallback `Direct / Local`), with 1-click Open, Reveal, Copy, and Send to Shelf.

---

## 5. Verification Strategy
- **Unit & Integration Tests (`node --test` / `vitest`):** Pure tests for Alert Queue priority/snooze state machine, Join-link extractor, calendar month grid & leave-time calculation, `Zone.Identifier` parser, Shelf store, and Clipboard store.
- **Live Verification (`verify-beam` + Next.js checks):** Static build & visual inspection for `site/`, and live Electron + `BeamBridge` verification after each desktop wave.
