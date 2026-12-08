# Search spec — v1

Status: shipped (v0.1.3).

## 1. Goal

Replace Windows search with a fast, correct one inside Beam. Press `Alt+Space` (or click the header Search button / capsule context menu `Search`), type, and the right app or file is the first row. This is part of v1, not v2.

## 2. User flow

1. `Alt+Space` opens the panel in search mode with the field focused (a second `Alt+Space` closes the panel if open). The panel header `28px` Search button (`[data-open-search]`) and capsule right-click `Search` menu item also enter search mode; a pill rest click or tray toggle opens the normal tabs.
2. Typing replaces the tab bar with one ranked list of apps, files, folders, and local quick commands (`5m`/`timer 10` or tab names). The search field (with a `22px` clear button when non-empty) and list take the panel body.
3. Arrow keys move the selection; the first row is selected by default.
4. `Enter` opens the selection: apps launch, files open in their default app, folders open in Explorer, timer commands start a countdown, and tab rows jump straight to that tab.
5. `Shift+Enter` reveals a file or folder in Explorer. On an app row it does nothing.
6. `Ctrl+Enter` (or clicking the row's `+` button) adds a file or folder directly to the Files shelf without closing Search (`Added to Files` note).
7. `Esc` leaves search mode and restores the tab you came from. `Esc` again closes the panel.
8. Closing and reopening the panel refreshes the index, so new and deleted files appear without an app restart.

## 3. Scope

In:
- Installed apps: every Start-menu entry (`.lnk` shortcuts and Store apps via `PackageManager`).
- Files and folders inside the six user folders and their subfolders: Desktop, Documents, Downloads (`SHGetKnownFolderPath(FOLDERID_Downloads)` with `%USERPROFILE%\Downloads` fallback), Pictures, Videos, Music.
- Matching by name and folder path only. All file types count.
- Real `16×16` Windows app and file/folder icons extracted lazily on demand via `icons.get` (`IconCache`, 300-entry main cache, Lucide fallback).
- Bounded 20-item MRU (`searchMru` in `settings.json`) boosting recently opened or shelved items.
- Local quick commands merged into the 8-row list: `5m` / `timer 10` (1–999 min) and tab jumps (`Open <Tab> tab`).
- One mixed result list, best match first, maximum 8 rows.
- Partial results with a small `indexing…` note while a scan is still running.

Out:
- File contents, previews, and upfront icon extraction across the whole index at startup.
- Whole-disk search, other drives, and user-added folders (later).
- Settings pages, Control Panel items, open-window switching.

## 4. Index

- The helper owns the index: it already owns Win32 and the filesystem seam, and the renderer stays untrusted.
- Built in memory at app launch, in the background, after the bridge is ready.
- Rebuilt when the panel opens, so results never go stale while open.
- Contents: one entry per app (name, launch id) and per file or folder (name, full path, kind).
- Skipped: hidden and system entries, reparse points, and noisy dev/build directories (`node_modules`, `.git`, `bin`, `obj`, `.venv`, `__pycache__`, `.vs`, `.next`, `dist`, `target`, `.turbo`) before recursion.
- No disk index file, no file watcher.

## 5. Ranking

One list, case-insensitive:

1. Exact name match (rank 0).
2. Name starts with the query (rank 1).
3. A word inside the name starts with the query (rank 2).
4. Name contains the query (rank 3).
5. Folder path contains the query (rank 4).

An item present in `searchMru` receives a 1-point bonus (`score = rank * 2 - (inMru ? 1 : 0)`), and ties break by MRU recency, then apps before files/folders, shorter name, then alphabetical. Local `5m`/`timer` commands appear first when matched, and matching tab-jump rows fill remaining slots up to the 8-row cap. No fuzzy matching in this cut.

## 6. UI

- A single 32px search field at the top of the panel, above the result list, using existing DESIGN tokens: `--control` fill, 8px radius, 14px search glyph, 13px text, and a `22px` clear button (`×`) when non-empty.
- Search mode replaces the tab bar and tab body; the field and ranked list fill the 420×284 panel.
- While the query is non-empty the result list fills the body: `16×16` real icon (`.search-icon`, Lucide fallback), 13px name with `<mark class="search-match">` highlighting in `--primary-text`, an 11px muted folder path or `App` (`Timer`/`Tab` for local commands), and a `22px` `+` shelf button on hover/selected file and folder rows. One selection highlight (`--surface-hover`), keyboard-first.
- An 11px footer note displays keycap hints (`Enter Open · Shift+Enter Reveal · Ctrl+Enter Shelf · Esc Back` when results exist, `Esc Back to tabs` otherwise), `indexing…` while scanning, or transient action feedback (`Added to Files`).
- An empty query shows a centered hint, not a stale result list.
- Loading, empty, and error states:
  - Indexing: rows stream in, `indexing…` note at the bottom.
  - No matches: "No results for <query>" inside the panel body.
  - Index unavailable (helper down): `"helper not running"` (or `"Search is offline"` if IPC/preload is unavailable) inside the panel body.

## 7. Data contract

- Renderer → main channels: `beam:search:query` (`query: string`), `beam:search:open` (`{ launch, reveal, action?: 'open' | 'reveal' | 'shelf' }`).
- Main → helper request: `search.query` `{ query, mru }`, reply `{ results: [{ kind, name, detail, launch }], indexing, count }`.
- Main → helper icon request: `icons.get` `{ items: [{ key, kind, launch }] }`, reply `{ ok, icons: Record<string, string> }`. Main attaches `icon?: string` (`data:image/png;base64,...`) via `IconCache` (300-entry bound) only for the `<= 8` returned rows.
- Main → helper request: `search.refresh` — rebuilds the index. Sent when the panel opens.
- The renderer never touches the filesystem; it renders only what main sends.

## 8. Performance and budget

- Typing latency: query to rendered results under 50 ms once the index is ready (measure and record; adjust the target only with a real number).
- Index rebuild must stay inside the helper's 60 MB private budget; measure before and after with the resources journey.
- Startup must stay quiet: the scan runs after `[bridge] pong`, in the background, with no visible CPU spike over the accepted budget.
- Zero network requests. Index stays in memory only.

## 9. Acceptance checks

1. `Alt+Space` focuses the field; typing `notepad` shows Notepad as the first row; `Enter` launches it.
2. A uniquely named test file placed in Documents appears; `Enter` opens it; `Shift+Enter` reveals it in Explorer.
3. A file created after launch appears after closing and reopening the panel; a deleted file disappears the same way.
4. Ranking holds: exact, starts-with, word-start, contains, path; apps win ties; 8-row cap.
5. `Esc` clears the query back to the previous tab; a second `Esc` closes the panel.
6. An empty query never shows a stale result list.
7. No horizontal overflow at 420×284; keyboard focus ring visible; the list scrolls with arrows only.
8. Helper memory stays under 60 MB with the index loaded; 0 TCP sockets before and after a query.
9. Indexing note appears only while the scan runs; no-matches and helper-down states render.

## 10. Verification

Add `.agents/skills/verify-beam/features/search.md`:
- Real Windows input for `Alt+Space` (global hotkey does not go through CDP).
- CDP for typing, arrows, Enter, Esc, and the rendered rows.
- Real fixture files: create two uniquely named files in Documents (and one folder), search them, open and reveal one, then delete them in cleanup.
- Paste the session rows and screenshots into JOURNAL.

## 11. Open design details (not user decisions)

- Clear button resolved: `22×22` `[data-search-clear]` inside the 32px field.
- Exact field placement and spacing inside the 420×284 body (`8px` padding and gap), decided in `DESIGN.md`.
- Long path truncation in `.search-detail` via CSS ellipsis (`direction`/overflow).
