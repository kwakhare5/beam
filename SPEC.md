# SPEC.md — Beam Architecture & Feature Specification

> **Status:** The architecture and feature descriptions below are targets or historical proposals, not an implementation audit. The approved changes in this section are planned/in progress and take precedence over conflicting text. Verify current paths, behavior, and persistence before implementation.

## Approved redesign specification (in progress)
- Use the existing `src/ui/styles/tokens.css` light tokens and the Inter / Plus Jakarta Sans type pairing. Orange is restrained; cobalt blue is functional emphasis, including focus and links.
- Evaluate labelled navigation against the icon rail, including compactness, discoverability, accessible names, keyboard access, and focus. Record the chosen layout before implementation. Persist the last selected view across launches; define precedence for contextual opens and a safe fallback for missing or invalid saved views.
- Treat clipboard monitoring and downloads monitoring as independent, explicit opt-ins. For new and existing users, an absent or unknown consent choice means off; do not infer consent from prior monitoring. Gate watcher startup and restart on the corresponding persisted choice, and allow changing it in privacy settings.
- Upgrade without deleting or overwriting existing user data. Turning a monitor off stops future collection without silently clearing stored data. Provide understandable retention and explicit, confirmed clearing controls, plus clipboard exclusion options; verify upgrade, restart, and consent transitions against preserved data.
- Audit documented functionality against the implementation, then complete and verify remaining work. Website demonstrations must identify sample data and simulated behavior, and must not claim unverified integrations are live.

### Monitoring consent recovery plan (proposed, not implemented)
- **Architecture choice:** A main-process coordinator owns consent and helper reconciliation. A renderer-only queue cannot control helper lifecycle, while filtering events only in Electron would still let the native helper read clipboard data. Restarting the helper on every toggle is a fallback, not the normal path.
- **State:** Persist the user's desired choice independently for each monitor; track confirmed runtime state separately as unknown, disabled or enabled, tied to the current helper instance. A restart invalidates prior confirmation.
- **Ordering:** Serialize changes in the coordinator, with a revision for each intent. Reconcile the latest desired value after each response; stale acknowledgments and unrelated settings edits must never restore an older consent choice. Close the Electron capture gate as soon as revocation is requested.
- **Failure:** Persist revocation without rollback. If native stop cannot be confirmed, show stopping or error rather than off; attempt to terminate the helper and only report it stopped after confirmation. Never silently re-enable on restart.
- Use one main-process module to serialize independent clipboard and downloads consent changes. Persist the user's desired choice separately from the monitor's observed state; an unset choice defaults to off, including after upgrade.
- On revocation, persist off without silently restoring consent, stop new work, and wait for the native helper or watcher to acknowledge it has stopped. Expose a stopping or error state until stopping is confirmed; never claim that monitoring is off while it may still be active. If the helper cannot be stopped, surface the failure and keep the off choice for recovery.
- On startup, reconnect, or helper restart, begin with native monitoring disabled and reconcile against the persisted choice. An unrelated settings edit must not change consent. Resume must not capture a clipboard value copied while paused.
- Drain or cancel queued Downloads metadata work before reporting stopped. Resolve the Windows Downloads location again after helper failure instead of permanently caching a fallback; report a monitor that cannot start rather than showing it as active.
- Verify consent transitions through the agreed service and IPC interfaces, including delayed or failed acknowledgments, concurrent settings edits, restart, legacy settings, preservation of existing data, and queued work. Native clipboard end-to-end testing requires separate permission before touching the user's clipboard.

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
- **Theme:** Light Hardware Paper ([DESIGN.md](DESIGN.md)): `#F5F5F7` canvas/trays, `#FFFFFF` shell/rows/active tabs, `#E5E5EA` hairlines, `#1D1D1F` ink and primary CTAs, matching `src/ui/styles/tokens.css`. Use restrained orange and functional cobalt blue.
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
