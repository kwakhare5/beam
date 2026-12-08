# UX & Feature Upgrades Spec (v0.1.3)

Status: approved (grilling Rounds 1 & 2 complete 2026-12-08).

## Problem Statement

Beam's core pill and 5-tab panel are fast and lightweight, but several daily interactions feel rougher than they need to be:
- Search and Files rows show generic Lucide outlines instead of real Windows app and file-type icons (such as ChatGPT or `.pptx`), and Search misses redirected Downloads folders, indexes noisy dev directories, forgets frequent launches, and can only be opened via `Alt+Space`.
- Users cannot paste copied Explorer files (`Ctrl+V`) onto the Files shelf, drag the whole shelf out in one gesture, double-click a shelf row to open it, or send a found file from Search straight to the shelf.
- The floating capsule has no right-click menu or magnetic snapping while dragging, the Music tab cannot switch between multiple playing SMTC sources, the Timer cannot pause/resume or add quick minutes (`+1 min` / `+5 min`), and the Calendar requires repeated clicks to jump months or grab a date string.

## Solution

Upgrade every shipped surface in two vertical slices while preserving Beam's offline-first design, solid opaque visual system (`DESIGN.md`), and memory budgets (helper `<= 60 MB`, app `<= 130 MB`, zero TCP sockets):
1. **Search, Real Icons & Files Flow:** Lazy Windows icon extraction (`BeamBridge` + bounded main cache) rendered at `16x16` in Search and Files with Lucide fallback; `FOLDERID_Downloads`, dev-folder exclusion, and 20-item MRU ranking persisted in `settings.json`; Search match highlights, clear button, key hints, `5m`/tab quick commands, `Ctrl+Enter`/`+` send-to-shelf, and a header Search button; Files `Ctrl+V` clipboard paste, double-click open, and footer `Drag all`.
2. **Capsule, Music, Timer, Calendar & Panel Shortcuts:** Native capsule right-click menu and `8px` magnetic edge/center drag snapping (`Shift` bypass); multi-session SMTC list and `Switch player` + source badge in Music plus tab-wide `Space`/`Left`/`Right`; Timer Pause/Resume (including paused capsule look), `+1 min` / `+5 min`, `Enter` to start custom + remembered custom minutes, and `2px` bottom progress hairline on the capsule; Calendar inline month/year jumper and click-to-copy `YYYY-MM-DD`; and `Ctrl+1`–`5` / `Ctrl+Tab` panel navigation.

## User Stories

1. As a user searching with `Alt+Space`, I want to see real app and file-type icons (e.g., ChatGPT logo, PowerPoint symbol) so I can recognize results at a glance.
2. As a user searching for files, I want Beam to find my Windows Downloads folder even if moved, ignore `node_modules`/`.git` noise, and rank apps/files I open often near the top.
3. As a mouse-first user, I want a compact Search button in the panel header and a capsule right-click menu so I can reach Search without pressing `Alt+Space`.
4. As a keyboard-first user in Search, I want highlighted matches, a quick clear button, keycap hints, `5m`/`timer 10` timer shortcuts, tab jumps, and `Ctrl+Enter` to send a file straight to my Files shelf.
5. As a user collecting files on the Files shelf, I want to press `Ctrl+V` to paste copied Explorer files, double-click a row to open it, see real file icons, and drag all healthy shelf files out via a `Drag all` button while keeping the shelf ephemeral on quit.
6. As a user positioning the floating capsule, I want a right-click menu for quick actions and gentle `8px` magnetic snapping to screen edges and centers (`Shift` to place freely).
7. As a user with two media players open (e.g., Spotify and Chrome), I want to see which app owns the Music tab and switch players inside the tab without widening the capsule.
8. As a user running a countdown timer, I want to Pause/Resume, add `+1 min` while running or `+5 min` when done, press `Enter` on a remembered custom duration to start immediately, and see a `2px` progress hairline on the capsule.
9. As a user checking dates in Calendar, I want to click the month/year title for an inline month/year grid and click any day cell to copy `YYYY-MM-DD`.
10. As a user navigating the panel, I want `Ctrl+1`–`5` and `Ctrl+Tab` to switch tabs from anywhere inside the panel, and `Space` / `Left` / `Right` to control playback anywhere inside the Music tab.

## Implementation Decisions

- **Icon Seam & Caching:** `BeamBridge` adds an `icons.get` stdio command extracting Store logos (`AppListEntry.DisplayInfo.GetLogo` at `32x32` PNG) and Win32 `SHGetFileInfoW` icons (keyed by extension via `SHGFI_USEFILEATTRIBUTES` for regular files, and by path for `.lnk`/`.exe`/`.ico`/`.cur`), encoding `HICON` to transparent PNG via `GetIconInfo`/`GetDIBits`/`BitmapEncoder` with explicit `DestroyIcon` cleanup. Main caches up to 300 entries in memory and attaches `icon?: string` (`data:image/png;base64,...`) lazily only to returned Search results (`<= 8`) and active Files shelf rows; Lucide glyphs remain the instant fallback.
- **Search Index & MRU:** `SearchIndex` resolves Downloads via `SHGetKnownFolderPath(FOLDERID_Downloads)`, skips dev/build directories (`node_modules`, `.git`, `bin`, `obj`, `.venv`, `__pycache__`, `.vs`, `.next`, `dist`) before recursion, and applies a bounded 20-item `searchMru` array stored in `settings.json` passed per query.
- **Clipboard Paste & Shelf Open:** `FileClipboard` adds `CF_HDROP` reading (`files.paste`) for `Ctrl+V` into the Files tab. `Drag all` triggers `webContents.startDrag` with all non-missing shelf paths. Double-clicking a healthy Files row opens it via `shell.openPath`.
- **Multi-Session SMTC:** `MusicWatcher` tracks an explicit pinned/selected session ID (`music.pick`) and emits `sessions` metadata (app id + title + playing) in `music.changed` or via `music.sessions` so the Music tab can display a clean app name and cycle active sessions without altering the 4-control `126x30` capsule hover row.
- **Timer State Machine:** `BeamTimer` adds `phase: 'paused'` (storing `remainingMs` on pause and recomputing `deadline` on resume), `pause()`, `resume()`, `extend(minutes)` (adds minutes to running deadline or starts a fresh timer from `done`), and exposes `totalMs` (`minutes * 60_000`, updating if extended past initial length) so the capsule renders a solid `2px` `--primary` bottom progress hairline clipped inside `.pill`. `customMinutes` persists in `settings.json`.
- **Navigation, Calendar & Snap:** Panel header adds a `28px` Search button outside `[role="tablist"]` (preserving 5 `role="tab"` items). Capsule supports native `Menu.popup` on `contextmenu`, and `WindowDragController` applies an `8px` magnetic snap to work-area edges, centers, and top/bottom `12px` taskbar anchors unless `Shift` is held. Calendar swaps `.cal-grid` in-place for an inline month/year picker when `.cal-title` is clicked, and day cells copy `YYYY-MM-DD` with `1.5s` `Copied` header feedback.

## Testing Decisions

- Verify behavior through public Electron IPC/CDP seams and real `BeamBridge` stdio/Win32 calls (`npm run typecheck`, `npm run build`, `dotnet publish`, `npm run ui:check`, `npm run site:build`, and `.agents/skills/verify-beam/` live CDP journeys + `measure.ps1` memory/CPU/socket budget checks).
- Never mock Windows APIs or Electron IPC in product verification; test real Store/file icon extraction, `CF_HDROP` roundtrip, SMTC multi-session switching, timer pause/extend/completion, calendar jumper/copy, and memory budgets (`<= 60 MB` helper, `<= 130 MB` app, `0` TCP sockets).

## Out of Scope

- File content search, clipboard history, recurring calendar events/tasks, or cloud sync.
- Extracting icons for all 700+ indexed files upfront at startup.
- Persisting the Files shelf across app restarts.
