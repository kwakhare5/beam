# ARCHITECTURE.md — Technical Blueprint

**Load when:** starting a task that touches the helper, the window, or IPC. Not every session.
**Update when:** a seam changes, a new part appears, or a decision is reversed.

---

## 1. System Overview

```
                    ┌─────────────────────────────────────┐
                    │        Electron Main Process        │
                    │  window · tray · hotkey · settings  │
                    └───────┬─────────────────────┬───────┘
                            │ IPC (typed, preload)│ stdio: 1 JSON line each way
                            │                     │
                    ┌───────▼────────┐   ┌────────▼─────────────┐
                    │  Renderer (UI) │   │  BeamBridge.exe      │
                    │  pill + 5 tabs │   │  C# .NET, no window  │
                    └────────────────┘   └────────┬─────────────┘
                                                  │ Win32 / WinRT
                                        ┌─────────▼──────────┐
                                        │ Windows: SMTC,     │
                                        │ clipboard, WinEvent│
                                        └────────────────────┘
```

All features run offline with no database and no local server; packaged builds check GitHub Releases via `electron-updater`. Four parts, three seams.

### Current vs target (2026-12-08)

Implemented: the Electron shell and single-instance lock; the shaped pill window anchored above the taskbar (`136×44` content / `136×45` settled outer at 125% scaling); the content-hugged capsule (idle `78×30` translucent at rest, files `80–88`, music/paused `69–108`, timer `122` with `2px` bottom progress hairline and paused look, done `108`, drag `88`, error `127`, quiet `0` opacity click-through; music expands once to `126×30` with prev / play-pause / next / panel at `24px`); native capsule right-click menu; tray; the `452×316` panel with a ~150ms transform, header `28px` Search button, and `Ctrl+1`–`5` / `Ctrl+Tab` navigation; pointer-captured window drag (`WindowDragController`) with `8px` magnetic edge/center/12px-anchor snapping (`Shift` bypass) and a saved position; the 150ms resting-box (`+8px` margin) cursor wake poll; hide-on-fullscreen with tray restore; the paths-only file shelf (`Shelf` + shared `FilesStatus`: drop, picker, `Ctrl+V` clipboard paste, real `16×16` cached icons, double-click open, keyboard-accessible copy, `Drag all` + row drag-out, missing badge, 5s Undo, Clear all? with Escape disarm, 50 cap); the Music tab with `148px` art, source app badge, multi-session `Switch player` cycle button, real seek slider, and `Space`/`←`/`→` shortcuts; the main-owned timer with Pause/Resume, `+1 min` / `+5 min`, `Enter` custom start + remembered `customMinutes`, one chime, and a Windows notification; the live Calendar (inline month/year jumper + click-to-copy `YYYY-MM-DD`) and Settings tabs; startup, hotkey rebinding, volume, and theme; Search (`Alt+Space`, header Search button, or capsule context menu) with real `16×16` icons, `FOLDERID_Downloads`, dev-folder exclusions, 20-item MRU (`searchMru`), match highlights, clear button, key hints, quick `5m`/tab commands, and `Ctrl+Enter`/`+` send-to-shelf; the canonical showcase preview; and the 10-feature local verification skill (`.agents/skills/verify-beam/`) with `beam.mjs` and `measure.ps1`.

Built in the helper: stdio client, SMTC read with PNG artwork and multi-session cycling (`music.cycle`), `CF_HDROP` clipboard copy/paste (`files.copy`/`files.paste`), lazy Store/Win32 icon extraction (`icons.get`), fullscreen detection, ping, and in-memory app/file search index (`FOLDERID_Downloads`, dev-folder exclusions, MRU ranking).

Retired test hooks: `src/main/dev/harness.ts`, `BEAM_*` test flags (except `BEAM_SETTINGS_PATH` for isolated settings during verification runs), `scaleMs`, and the old `music.sessions` / `music.pick` test commands were removed on 2026-12-08 (later replaced cleanly in v0.1.3 by `music.cycle` + `sessionCount` + `app` badge). `WindowDragController` (`window-drag.ts`), `PillView` (`pill-view.ts`), and `core/shortcut.ts` hold the extracted drag, capsule, and shortcut logic. `v0.1.2` ships as a per-user installer on GitHub with `electron-updater` support, and a push to `main` auto-deploys `site/`.

---

## 2. Parts & Responsibilities

| Part | Runs as | Owns | Never does |
|---|---|---|---|
| Electron main | Node process | Window geometry, tray, global hotkey, settings file, helper lifecycle, the shelf | Draw UI, touch Win32 directly |
| Renderer | Chromium window | Pill, 5 tabs, all visuals | Read files from disk, call Win32, keep the shelf |
| Shelf (main memory) | Array in the main process | Dropped paths, deduped case-insensitively, capped at 50 | Copy or move files, touch disk, survive a restart |
| BeamBridge.exe | Windowless C# child | SMTC read/cycle + commands, clipboard copy/paste, fullscreen detection, icon extraction, search index | Draw anything, own state long-term, run drag-out (app-owned) |
| settings.json | File in `%APPDATA%\Beam\` | Position, hotkey, startup flag, chime volume, theme, `customMinutes`, `searchMru` (cap 20), schema `version` | Store temp data |

Renderer is untrusted by design: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. It gets one narrow preload API and nothing else.

---

## 3. Target File Tree

```
D:\Beam
├── package.json              exact-pinned deps
├── tsconfig.json
├── tsconfig.renderer.json
├── vite.config.mts
├── vite.preview.mts
├── electron-builder.yml
├── .agents/skills/verify-beam/  local verification skill, CDP helper, feature map
├── README.md
├── GLOSSARY.md               UI vocabulary
├── docs/adr/                 0001–0012 UI decisions
├── PRD.md  DESIGN.md  ARCHITECTURE.md  TASKS.md  AGENTS.md  JOURNAL.md
├── scripts/generate-icons.mjs
├── src/
│   ├── main/
│   │   ├── index.ts          app lifecycle, single-instance lock, wiring
│   │   ├── geometry.ts       pill/panel sizes, anchoring, 8px magnetic snap, saved-bounds restore, clamping
│   │   ├── window-drag.ts    pointer-captured window drag + magnetic snap (Shift bypass) + clamp + save position
│   │   ├── shelf.ts          MAX_SHELF + Shelf (add, canonical, remove, clear, rows)
│   │   ├── panel.ts          PanelController (show/hide/collapse/blur + shape)
│   │   ├── music.ts          MusicService (formatAppName, current payload, sessionCount forwarding)
│   │   ├── icons.ts          IconCache (300-entry bounded PNG cache + lazy search/shelf enrichment)
│   │   ├── tray.ts           tray icon + menu (Settings, Reset Position, Hide, Quit)
│   │   ├── hotkey.ts         default/fallback registration, chord validation, rebind with rollback
│   │   ├── settings.ts       read/write settings.json, defaults (`customMinutes`, `searchMru`), versioned shape (`BEAM_SETTINGS_PATH` override)
│   │   ├── settings-ipc.ts   snapshot, validation, settings IPC handlers
│   │   ├── app-ipc.ts        drag, files (add/pick/paste/open/copy/drag/remove/clear), music, timer, search, pill-size/menu and panel IPC handlers
│   │   ├── startup.ts        HKCU Run value read/write for Start with Windows
│   │   ├── timer.ts          deadline, 200ms ticker, pause/resume/extend, totalMs, one-shot completion
│   │   ├── updater.ts        packaged-only GitHub Releases auto-updater + restart install
│   │   └── bridge.ts         spawn helper + JSON-lines client (8s request timeout, 3/60s restart policy, 16M buffer cap)
│   ├── preload/index.ts      contextBridge surface (the only door)
│   ├── renderer/
│   │   ├── core/             tabs, timer view, calendar shift, shortcut parser, undo slot (shared with site demo)
│   │   ├── ui/
│   │   │   ├── index.ts      public view API
│   │   │   ├── capsule/
│   │   │   │   └── pill.ts   one capsule, state data
│   │   │   ├── panel/
│   │   │   │   ├── panel.ts  shell + tab host
│   │   │   │   ├── tab-nav.ts    tab click + keyboard behavior
│   │   │   │   ├── tab-meta.ts   Tab type + tab registry
│   │   │   │   ├── search.ts    search layer, ranked rows, empty states
│   │   │   │   └── tabs/     music, files, timer, calendar, settings
│   │   │   ├── shared/
│   │   │   │   ├── icons.ts  Lucide sprite + icon()
│   │   │   │   ├── icons.generated.ts
│   │   │   │   ├── mascots.ts
│   │   │   │   ├── html.ts  escaping + tabpanel wrapper
│   │   │   │   └── format.ts
│   │   │   └── index.ts      public component API
│   │   ├── styles.css        CSS entry (@import)
│   │   ├── styles/           tokens, base, capsule
│   │   │   ├── panel/        shell, body, search
│   │   │   ├── controls/     buttons, fields, indicators
│   │   │   └── tabs/         music, files, timer, calendar, settings
│   │   ├── renderer.ts       renderer entrypoint, global keys, IPC wiring
│   │   ├── pill-view.ts      capsule DOM patching, quiet state, pointer drag
│   │   ├── panel-view.ts     panel state, tab actions, open/dismiss timing
│   │   ├── timer-view.ts     timer state, chime, start/cancel/dismiss
│   │   ├── api.ts            BeamApi type + window.beam declaration
│   │   ├── files.ts          shelf rows, undo, status, drop target
│   │   ├── music.ts          music view, null hold, local tick, seek
│   │   ├── search.ts         search mode: query, arrows, open, exit
│   │   ├── quiet.ts          quiet timer
│   │   ├── settings.ts       settings state and rebind controller
│   │   └── assets.d.ts       .svg/.woff2 module declarations
│   └── shared/
│       └── ipc.ts            channel names + payload types
├── native/BeamBridge/        .NET 10 console, stdio JSON lines, ping, SMTC music events + PNG art, CF_HDROP clipboard, fullscreen detection, in-memory app/file search index; 13.4 MB private idle (2026-12-08)
├── assets/
│   ├── mascot/*.svg          shipped
│   ├── fonts/                InterVariable.woff2 + OFL.txt
│   └── tray.ico              shipped (16/20/24/32 PNG entries)
└── showcase/                 canonical app preview, never shipped
```

---

## 4. Seam A — Main ⇄ Helper (stdio)

Main spawns `BeamBridge.exe` once at startup and keeps it alive. One JSON object per line.

**Why stdio and not a local port:** a listening TCP port looks like an open network surface and would fail the "zero external network" check. stdio cannot be reached from outside the process tree.

Requests (main → helper), each with an `id`:

| cmd | payload | returns |
|---|---|---|
| `music.toggle` | — | ok / error |
| `music.next` / `music.prev` | — | ok / error |
| `music.cycle` | — | ok / error; cycles active SMTC session across `GetSessions()` |
| `music.seek` | `positionMs: number` | ok / error |
| `files.copy` | `paths: string[]` | ok / error |
| `files.paste` | — | `{ ok, paths: string[] }` (reads `CF_HDROP` paths) |
| `fullscreen.get` | — | `{ active, rect }` |
| `search.query` | `query: string, mru?: string[]` | `{ results: [{ kind, name, detail, launch }], indexing, count }`; cap 8 |
| `search.refresh` | — | ok / error; rebuilds the index in the background |
| `icons.get` | `items: [{ key, kind, launch }]` | `{ ok, icons: Record<string, string> }` (base64 PNG data URLs) |
| `ping` | — | `{ pong, version }` |

Events (helper → main), unsolicited, no `id`:

| evt | payload |
|---|---|
| `music.changed` | `{ app, title, artist, art, playing, positionMs, durationMs, sessionCount }` or `null`; `art` is a base64 PNG or null; players that publish no timeline may report `0` |
| `fullscreen.changed` | `{ active }` |

Rules: helper never prints anything else to stdout (stderr is for logs). Any malformed line is dropped and logged. A request without a reply rejects after 8s; the stdout buffer is capped at 16M chars. Main restarts the helper after an unexpected exit, max 3 times in 60s with a 500ms delay, then logs and stops (no tray warning yet); the restarted helper is pinged, and a spawn error resets the child before the next attempt. The helper exits on stdin EOF, so a killed main cannot orphan it; on quit, main closes stdin and waits up to 1.5s for that exit before killing. Settings are written to a temp file and renamed, so a crash cannot leave a half-written JSON file. Music commands (built 2026-11-02) ask the manager for the live session, call `TryTogglePlayPauseAsync` / `TrySkipNextAsync` / `TrySkipPreviousAsync`, and reply `{ ok, error }`; a missing session or a refusal is an error, never a crash. Session picking resolves one session per read through `Resolve()` — pinned `selectedAppId`/`selectedTitle` (set by `music.cycle` and cleared on `CurrentSessionChanged`), else Windows' current session, else the newest playing session by timeline `LastUpdatedTime` — subscribes `SessionsChanged`, and re-resolves on every publish and every command, so a player that vanishes cannot leave a stale handle. No source filter exists (restored 2026-11-18): any SMTC session, including a browser video, can own the pill.

**Drag-out never goes through the helper.** 0.4c tried `DoDragDrop` on a dedicated STA thread: Windows kept the mouse capture with Chromium's window, so the drag loop spun at 100% CPU and never dropped. The code was deleted 2026-10-29. The renderer starts the drag from its own `dragstart` gesture and main calls `webContents.startDrag({ file, files, icon })`, which uses Chromium's native drag source and accepts multiple paths. Built 2026-10-31 for Files rows only: a row is draggable when its path is on the shelf and still exists; `beam:files:drag` re-checks both in main and ignores anything else. The capsule keeps moving the window (DESIGN Pointer Drag) — one pointer gesture cannot do both. The old `BEAM_DRAG_TEST` hook was removed.

**Artwork:** the helper sends the thumbnail as a base64 PNG inside `music.changed`; main wraps it as a `data:` URL for the renderer, so the app writes no temp art file. The file shelf stays paths-only in memory.

**Clipboard:** Windows keeps `CF_HDROP` alive only while the owning process lives. The helper owns the clipboard, so a helper crash breaks paste until it restarts. Accepted; covered by a restart test in task 8.1. Built at 0.4b: `DROPFILES` + double-null UTF-16 paths in moveable global memory, five clipboard-open retries; data is rendered immediately, so it survives the helper exiting.

**Fullscreen:** detection listens to foreground changes, `EVENT_OBJECT_LOCATIONCHANGE` on the foreground window, and a 1s fallback poll. Foreground events alone miss a video that goes fullscreen inside an already-focused window. Built at 0.5 in `native/BeamBridge/FullscreenWatcher.cs` on its own message-loop thread: both hooks are out-of-context, the foreground window's DWM frame bounds are compared to its monitor with a 2px tolerance, and maximized, cloaked, shell, and own-process windows are ignored so a maximized window never counts. It emits `fullscreen.changed { active }` on a flip only, and answers `fullscreen.get` from a live probe. Proved 2026-10-31 with a real borderless window grown from 600×400 to 1920×1080 and back: `active:true` then `false` with the same foreground handle throughout (verify check 14).

**Search & Icons:** `native/BeamBridge/SearchIndex.cs` builds an in-memory list at helper start in the background: Store apps through `PackageManager` app-list entries, Start-menu shortcuts from both Programs folders, and every file and folder under Desktop, Documents, Downloads (`SHGetKnownFolderPath(FOLDERID_Downloads)`), Pictures, Videos, and Music (hidden, system, reparse entries, and dev/build directories such as `node_modules`, `.git`, `bin`, `obj`, `.venv`, `__pycache__`, `.vs`, `.next`, `dist` skipped before recursion). Matching is by name: exact, starts-with, word-start, contains, then folder path, boosted by the 20-item `searchMru` list from `settings.json` (`rank * 2 - (inMru ? 1 : 0)`); apps win remaining ties; the reply caps at 8. `search.refresh` rebuilds the list, and main fires it when the panel goes from closed to open so a new download is findable. Main keeps the latest launches and rejects a `beam:search:open` for any row it did not just show; apps launch through `explorer.exe shell:AppsFolder\<AUMID>` (or `shell.openPath` for `.lnk`), files and folders through `shell.openPath`, `Shift+Enter` reveals a file with `shell.showItemInFolder`, and `Ctrl+Enter` / `+` (`action: 'shelf'`) adds a file/folder directly to the shelf. `IconExtractor.cs` (`icons.get`) extracts Store `32×32` PNG logos and Win32 `SHGetFileInfoW` icons on an STA thread with `DestroyIcon` cleanup, and `IconCache` (`src/main/icons.ts`, 300-entry bound) lazily attaches `icon?: string` (`data:image/png;base64,...`) only to returned Search results (`<= 8`) and active Files shelf rows. Names and paths only; contents are never read. Spec: `docs/search-spec.md`.

---

## 5. Seam B — Main ⇄ Renderer (IPC)

All channels prefixed `beam:`. Renderer can call, main can push. The 44 channel names and payload types (`ShelfFile`, `AddResult`, `CopyResult`, `FileChange`, `MusicState`, `HelperState`, `TimerSnapshot`, `SettingsSnapshot`, `SettingsPatch`, `SettingsResult`, `UpdateSnapshot`, `SearchResult`, `SearchOpenAction`, `SearchOpenResult`, `SearchReply`) live in `src/shared/ipc.ts`; `main/index.ts`, `preload/index.ts`, and the renderer import them, so a channel rename fails the typecheck instead of drifting.

| Direction | Channel | Purpose | State |
|---|---|---|---|
| renderer → main | `beam:panel:request-open` | open the panel from a pill click | built |
| renderer → main | `beam:panel:collapsed` | panel finished closing; window returns to 136×42 | built |
| renderer → main | `beam:panel:timing` | measured open duration + reduced-motion flag | built |
| renderer → main | `beam:window:drag-start` / `drag-move` / `drag-end` | pointer-captured window drag; main moves the window with `setBounds`, applies 8px magnetic snap (`Shift` bypass), clamps to work area, and saves position | built |
| main → renderer | `beam:panel:open` | start the open animation, carrying the shelf rows, optional target tab, and search flag | built |
| main → renderer | `beam:panel:dismiss` | close on blur or tray toggle | built |
| renderer → main | `beam:music:command` | toggle / next / prev; main validates the sender and command, calls the helper, and replies `{ ok, error }` | built |
| renderer → main | `beam:music:cycle` | cycle active SMTC player session through the helper (`music.cycle`) | built |
| renderer → main | `beam:music:seek` | seek target in ms; main clamps it to the live duration and the helper changes the SMTC position | built |
| renderer → main | `beam:files:add` | paths from a drop; main dedupes, caps at 50, enriches icons, replies `AddResult` | built |
| renderer → main | `beam:files:pick` | native Add files dialog; picked paths join the same shelf with dedupe, cap, and icon enrichment | built |
| renderer → main | `beam:files:paste` | paste `CF_HDROP` paths from Windows clipboard via `files.paste`, stat and add to shelf | built |
| renderer → main | `beam:files:open` | open a canonical shelf file/folder via `shell.openPath` | built |
| renderer → main | `beam:files:copy` | copy one or all; payload `{ paths, source }`, main accepts only paths already on the shelf and calls `files.copy` | built |
| renderer → main | `beam:files:drag` | start drag-out (`row` or `Drag all`); payload `string[]`, main accepts only existing shelf paths and calls `startDrag` | built |
| renderer → main | `beam:files:remove` | remove one shelf path; replies `{ ok, files }` with fresh enriched rows | built |
| renderer → main | `beam:files:clear` | wipe the shelf; replies `{ ok, files: [] }` | built |
| main → renderer | `beam:files:state` | pushed when lazy shelf row icons finish enriching on panel open | built |
| renderer → main | `beam:pill:size` | the pill's measured width and height; main clips the window to it plus the 6px halo and sizes the quiet wake box | built |
| renderer → main | `beam:pill:quiet` | tells main whether the capsule faded to quiet, toggling `setIgnoreMouseEvents` click-through | built |
| renderer → main | `beam:pill:menu` | open native capsule right-click context menu (`Menu.popup`) | built |
| main → renderer | `beam:helper:state` | helper health changes after a restart or loss, so the pill can show `Connection lost` | built |
| main → renderer | `beam:pill:near` | the cursor entered or left the resting pill box + 8px margin; main polls the cursor and clears click-through on entry | built |
| renderer → main | `beam:timer:start` / `pause` / `resume` / `extend` / `cancel` / `dismiss` | start (1–999 min), pause/resume, extend (+1/+5 min), cancel, or dismiss; main owns deadline/remainingMs and replies `TimerSnapshot` | built |
| main → renderer | `beam:timer:state` | pushed on state changes, on `did-finish-load`, and when displayed second changes; `{ phase, minutes, totalMs, remainingMs, id, alert }` | built |
| renderer → main | `beam:timer:chimed` | audio ack after the chime `play()` settles; `{ id, ok }`, logged by main | built |
| renderer → main | `beam:settings:get` / `set` | read/update snapshot (`startup`, `shortcut`, `volume`, `theme`, `customMinutes`, optional `error`) with validation and HKCU/hotkey side effects | built |
| renderer → main | `beam:settings:reset-position` | clear the saved position, re-anchor above the taskbar, close the panel first if open | built |
| main → renderer | `beam:settings:state` | pushed after every accepted or rejected patch and on `did-finish-load`, so the rows re-render from main's truth | built |
| renderer → main | `beam:update:get` / `check` / `install` | query, check GitHub Releases (packaged builds), or quit-and-install via `BeamUpdater` | built |
| main → renderer | `beam:update:state` | pushed on updater phase changes (`idle`, `checking`, `downloading`, `ready`, `error`) and `did-finish-load` | built |
| main → renderer | `beam:music:state` | pushed on `music.changed` and again on `did-finish-load`; `{ title, artist, app, playing, positionMs, durationMs, art, sessionCount }` | built |
| renderer → main | `beam:search:query` | search query for local apps and files; main attaches `searchMru`, forwards `search.query`, and enriches returned icons | built |
| renderer → main | `beam:search:open` | launch an app, open/reveal a file, or send a file/folder to the shelf (`action?: 'open' \| 'reveal' \| 'shelf'`), updating `searchMru` | built |

Fullscreen hide is main-only: main calls `win.hide()` / `win.showInactive()` itself and never messages the renderer for it.

**Drops, Paste & Open:** the renderer accepts file drops on the window (reading real paths with `webUtils.getPathForFile`) and `Ctrl+V` paste in the Files tab (`beam:files:paste` → `files.paste` `CF_HDROP`). Main owns the shelf as an in-memory string array: duplicates are skipped case-insensitively, the 50th entry is the cap, and the reply carries `{ count, accepted, truncated, limit, files }` enriched with cached `16×16` icons. Double-clicking a healthy shelf row invokes `beam:files:open` (`shell.openPath`). Nothing is copied or cached on disk, and the shelf dies with the process.

**Copy & Drag all:** every panel open stats each shelf path in main (name, byte size, folder/file, missing after a failed stat) and sends the rows with `beam:panel:open` (pushing `beam:files:state` if uncached icons resolve asynchronously); the renderer re-renders the Files tab from that payload and formats sizes. A row's 24px copy button or Copy all sends `{ paths, source }` over `beam:files:copy`; main maps each path back to its exact shelf entry, rejecting anything else, and calls `files.copy`. Row drag-out and footer `Drag all` call `beam:files:drag` with one or all non-missing paths (`webContents.startDrag`). Shared `FilesStatus` owns `[data-files-status]` timing (`Copied to clipboard`, `Copy failed`, `1 file pasted`, `Removed`, `Restored`, `2500ms`) and keeps timed status messages intact across re-renders. A missing row keeps the `Missing` badge and `File moved or deleted` tooltip, loses copy and drag, and toggles `.media-pip.danger` on the pill; this refreshes on the next panel open. A row's × sends `beam:files:remove` (leaving a 5s Undo button), and the armed `Clear` → `Clear all?` (disarmed by `Escape` or outside click) sends `beam:files:clear`.

---

## 6. Key Data Flows

**Music**
```
Spotify changes track
→ Windows raises SMTC event
→ helper fires music.changed {title, artist, art: base64 PNG}
→ main wraps the art as a data URL and sends beam:music:state { title, artist, playing, positionMs, durationMs, art: data URL }
→ renderer swaps pill title + 20px art + green/amber dot, and feeds the panel's Music tab
```

The sandboxed renderer cannot read `%TEMP%\Beam\art\`, so main converts the helper's PNG to a `data:image/png;base64` URL per change; a changed track drops any in-flight read. A null session is held for 500ms before the pill leaves the track, because Spotify publishes a null gap between songs. A missing shelf file's danger dot outranks the music dot.

The pill follows whichever player Windows marks current or pinned: `Resolve()` checks any session pinned by `music.cycle` (`selectedAppId`/`selectedTitle`, cleared when Windows fires `CurrentSessionChanged`), else `GetCurrentSession()`, else the newest playing session. When `sessionCount > 1`, the Music tab renders a `Switch player` cycle button alongside the formatted source app badge (`formatAppName`). Verify check 24 lists the live sessions, sends a real play/pause into a chosen player (which promotes it) or exercises `Switch player`, and asserts the pill reaches that player's title and returns, with no idle frame between and under 3s each way; with one live session it prints SKIP and names the reason.

The Music tab (built 2026-11-02, re-laid 2026-11-08) renders 148×148 art on the left and a 242px right column holding the title, the artist with the source app badge, status dot, and `Switch player` button (when >1 session), a seek slider with elapsed/total, and the same three transports (`Space` toggles play/pause and `←`/`→` seek ±5s anywhere in the Music tab outside interactive controls). The slider is a focusable `role="slider"` (14px hit strip, 4px rail, 10px knob): pointer drag/click calls `beam:music:seek`, arrows step 5s, Home/End jump, and main validates the value, clamps it to the current duration, and forwards `music.seek` to the helper, which calls `TryChangePlaybackPositionAsync` clamped to the session's timeline. A refusal repaints the last known position silently; a success rebases the local 1s tick from the accepted target. The tab makes no network requests because the art is already a data URL. Verify check 23 proves the 148px art, the slider role/tab stop, a real click at 70% moving the player to 420s of 600s, all three controls changing and restoring real playback, and zero http(s) requests under CDP `Network.enable`.

**Copy, Paste & Open files**
```
drop / picker / Ctrl+V (CF_HDROP via files.paste) → beam:files:add / files:paste
→ main stores paths in memory only + enriches 16×16 icons → shelf renders rows
→ double-click row → beam:files:open → shell.openPath
→ Copy all / Drag all → files.copy (CF_HDROP) / webContents.startDrag
```

**Drag and restore**
```
pointerdown on the capsule → 4px movement threshold → renderer sends screen coordinates + shiftKey
→ main applies 8px magnetic snap (unless Shift) and clamps to display work area via setBounds
→ drag-end writes { x, y } to %APPDATA%\Beam\settings.json
→ next launch restores it when the rect still intersects a current display, else the primary anchor
→ capsule menu / tray Reset Position clears the saved position and re-anchors above the primary taskbar
```

**Timer**
```
renderer sends beam:timer:start {minutes} → beam:timer:start sets deadline = now + minutes * 60000 and totalMs
→ pause freezes remainingMs (phase: 'paused'); resume recomputes deadline; extend (+1/+5 min) updates deadline or starts fresh from done
→ a 200ms ticker reads the deadline and pushes beam:timer:state only when ceil(seconds left) changes
→ renderer patches the pill digits, 2px bottom progress hairline, and the open Timer tab; it never owns a clock
→ custom minutes persist in settings.json (`customMinutes`) and start immediately on Enter
→ at 0: the ticker clears itself, sets phase done, pushes one alert:true snapshot
→ the renderer plays src/renderer/assets/beam-chime.wav once per timer id and acks beam:timer:chimed
→ main logs the completion and fires an Electron Notification (tray balloon fallback)
→ Hidden or fullscreen: same path, because the window does not own the clock
```

**Fullscreen hide**
```
helper's WinEventHook sees a foreground change or the foreground window resize/move
→ compares window rect against monitor bounds → fullscreen.changed
→ a 1s poll catches fullscreen entries that fire no event
→ main hides the window (built 1.9); the tray click shows the pill again without
  opening the panel or taking focus; the hotkey (1.8) is live and rebindable
→ if Beam hid the window it shows it again on active:false, but not after a user show
```

---

## 7. Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-10-27 | Native C# helper process, not a pure-TS app | Electron has no SMTC access, no CF_HDROP, no foreign-window fullscreen detection |
| 2026-10-27 | Helper over stdio JSON lines | A local port would read as a network surface |
| 2026-10-27 | Hotkey is `Alt+Space`, rebindable | User choice; 2 keys, matches PRD |
| 2026-10-27 | Fallback `Ctrl+Shift+Space` if registration fails | `Alt+Space` is the Windows window-menu key and another app may own it |
| 2026-10-27 | Fixed-size window; the capsule grows 104→128 on hover (superseded 2026-10-28) | Visible growth inside the window; an OS resize flickers on Windows |
| 2026-10-28 | Capsule width is fixed per content state; no hover growth (superseded by the 176 row, then the two-width row) | User found the 104→128 hover growth inconsistent; hover now only brightens the shell and reveals controls inside the existing width |
| 2026-10-28 | One 176×32 capsule for every state; music hover swaps the title for transport (superseded by the two-width row below) | User rejected the five-width system and clipped titles; 176 is the maximum inside the 184 window, and swapping avoids squeezing the title |
| 2026-10-28 | Two capsule widths: 136×32 compact, 216×32 for music; window 144×44 or 224×44; width snaps on state change (superseded by the 100/136 row below) | A single 176 wasted space in five short states and still clipped long titles; music is the only state that needs room, and hover never resizes |
| 2026-10-28 | Music capsule rests at 100×32 and grows to 136×32 on hover/focus over 120ms; one 144×44 window for every state | User picked a compact resting pill and accepted hover growth; growing inside a fixed window avoids a Win32 resize during pointer movement |
| 2026-10-28 | (superseded 2026-10-29 by the 94×30 row) Every capsule state rests at 100×32 and shows one fact; music, timer, and done grow to 136×32 on hover/focus and reveal their actions; idle dims its star to 70%; files and idle never grow | User wants a quiet single-fact rest and full actions on hover; growing only where content exists avoids empty width and keeps the 144 window |
| 2026-10-29 | UI split into capsule, panel, per-tab, and shared modules; styles split one file per component; every fill is solid (`--control`, `--control-hover`, `--surface-hover`); file badges and status pips are gone | The 437-line tab stylesheet and 313-line controls stylesheet mixed unrelated components, and translucent chips and pips read as glass; solid opaque fills match the Apple-style shell |
| 2026-10-29 | Capsule is 94×30 at rest and 128×30 on hover inside a 136×42 window | Karan found 100×32 too heavy at 125% display scale; a 6% cut keeps the layout, type scale, and 8px edge padding while shrinking the surface and its margins |
| 2026-10-27 | Last-touched media session wins | Windows can expose Spotify and a browser at once |
| 2026-10-27 | Timer beats music when both are active (superseded 2026-11-07 by ADR-0012) | PRD's contextual rule needs one winner; the last-used tab now wins instead |
| 2026-10-27 | One timer at a time, no pause, cancel allowed, max 999 min (pause & extend added 2026-12-08) | Smallest thing that satisfies the PRD; v0.1.3 adds Pause/Resume and +1/+5 min extend |
| 2026-10-27 | Shelf cap 50 entries, folders allowed, wiped on quit | In-memory by design, matches PRD |
| 2026-10-27 | Multi-file drag-out is owned by the app, not the helper (revised 2026-10-29) | Electron's `startDrag` handles a `files` list, and Chromium owns the mouse gesture that starts it. A cross-process `DoDragDrop` inside the helper spun at 100% CPU without dropping |
| 2026-10-27 | Fonts: bundled Inter variable (decision changed 2026-10-28) | Segoe UI was the placeholder; Inter is vendored in `assets/fonts/` |
| 2026-10-27 | Chime is a generated 0.9s WAV (built 2026-11-07) | No network fetch, no license question |
| 2026-10-27 | Perf budget read as: under 0.5% avg CPU over 60s idle, under 130 MB private bytes summed across processes | "0% CPU" is not measurable as written |
| 2026-10-27 | RAM ceiling raised 100 → 130 MB, PRD amended | User accepted the Electron baseline; 100 MB was not realistic |
| 2026-10-27 | RAM gate runs immediately after scaffolding (task 0.2), before the helper | Failing the budget after the native spike would waste the hardest work; cheapest point to swap stacks is at the empty window |
| 2026-10-27 | Electron is confirmed, WinUI is the fallback if the gate fails | User chose Electron; no rewrite until the 60s measurement says otherwise |
| 2026-10-27 | Hardware acceleration is disabled at startup | GPU on measured 139.2 MB private, over the 130 MB gate; off measured 81.8 MB steady / 84 MB peak / 0.011% CPU at the 184×44 idle window (earlier 86.4–86.5 MB runs were on the 800×60 window). Re-measured 2026-10-28 at 144×44: 90 MB steady / 90.7 MB peak / 0.035% CPU, and 2026-10-29 at 136×42 with the panel and tray: 99 MB private / 0.2% CPU. Still off, still under the gate. |
| 2026-10-27 | Renderer UI is vanilla shadcn-style, not React shadcn/ui | Avoids React/Tailwind/Radix in a small always-on-top utility; keeps the Electron/TS stack. ADR-0004. |
| 2026-10-27 | `Alt+Space` stays the default despite stealing the system window menu | Explicit user choice |
| 2026-10-27 | Helper ships self-contained, no .NET prerequisite | Must run on a fresh Windows install |
| 2026-10-27 | Pill starts on the primary monitor, follows across monitors when dragged, snaps back to primary if that monitor disappears | Prevents an offscreen window |
| 2026-10-27 | Shelf stays in-memory; quitting drops contents; shelf shows a warning while non-empty | Matches PRD; silent loss would be worse |
| 2026-10-27 | Timer deadline is owned by main, not the renderer | Chromium throttles hidden windows; the alarm must fire while the pill is hidden. Implemented 2026-11-07 by R3 (`src/main/timer.ts`); the 2026-11-15 run proved it. |
| 2026-10-27 | (superseded 2026-10-29: helper drag deleted) `files.drag` runs on a dedicated STA thread in the helper | A blocking `DoDragDrop` on the stdio loop would freeze SMTC reads for the whole drag |
| 2026-10-27 | Budget split: Electron ≤130 MB, helper ≤60 MB, total always reported | One combined number hides which side regressed |
| 2026-10-27 | Single instance: a second launch wakes the existing pill and exits | Two pills would fight over the hotkey, tray icon, and settings file |
| 2026-10-27 | settings.json carries `version: 1`; unknown keys are preserved | Migration needs something to compare against, and a downgrade must not wipe settings |
| 2026-10-27 | `verify.ps1` is created at task 0.1 and grows every phase (superseded 2026-11-15 by `.agents/skills/verify-beam/`) | A single 2,500-line runner became its own maintenance problem; the local skill drives the real app feature by feature |
| 2026-10-27 | One window size in scaled units; Chromium handles DPI | Separate layouts per scale are work with no gain; verify at 100/125/150 instead |
| 2026-10-27 | Fullscreen detection = foreground change + `EVENT_OBJECT_LOCATIONCHANGE` + 1s poll | A video going fullscreen in an already-focused window fires no foreground event |
| 2026-10-27 | Artwork lives in `%TEMP%\Beam\art\`, overwritten per track, wiped on quit | The shelf rule bans file copies, not a thumbnail cache; leaving it unbounded is worse. **Superseded 2026-11-04: the PNG rides inside `music.changed` as base64 (ADR-0012).** |
| 2026-10-27 | Clipboard stays helper-owned; helper crash breaks paste until restart | Moving `CF_HDROP` ownership to main means reimplementing the same thing; test the restart instead. **Built 2026-11-07: the helper restarts (3/60s) and a new pid plus a second pong were verified; paste-after-restart was proved 2026-11-15 (JOURNAL 151).** |
| 2026-10-27 | Renderer picks the contextual tab; `beam:tab:force` removed | The renderer already holds music and timer state; a second decider causes flicker |
| 2026-10-27 | App ships light and dark themes, toggled in settings | User request 2026-10-27; light palette is the Notion set, dark palette is the solid dark set |
| 2026-10-27 | Pill is a transparent CSS capsule, not Windows acrylic | Tested 2026-10-27: acrylic paints the window rectangle and ignores the CSS pill radius; at 32px tall the capsule shape matters more than blur |
| 2026-10-27 | Marketing website out of v1 | DESIGN.md specs one; PRD does not ask for one |
| 2026-10-28 | (superseded 2026-10-29 by the 316 row) Open window is 452×332; panel stays 420×300 with a 16px shadow margin | The old 428×308 left 4px, so the panel shadow clipped into a hard band |
| 2026-10-29 | Open window is 452×316 (420×284 panel) and every tab body centers its content | Karan saw too much empty space at the panel's bottom. Per-tab sizing was built and rejected as too variable; one fixed height that still fits playing music (284) removes 16px and centering splits the remaining slack instead of pooling it at the bottom |
| 2026-10-28 | Capsule state identity: done shows a gold check and gold border; paused shows a play glyph; shelf shows a count with a red pip when a file is missing | Running and done looked identical, paused was invisible at rest, and one missing filename could not represent several files (ADR-0009) |
| 2026-10-29 | Music states show the 24px album thumbnail (star fallback) and a green/amber dot; paused drops the play glyph. The music track and transport span the panel width, selected content tabs get a 2px gold underline, missing rows drop copy, the timer says Set, and done shows a check + Time’s up | The paused glyph stole 20px from the title, the gold pip read as brand, and the narrow music column squeezed the transport (ADR-0010) |
| 2026-10-28 | Capsule precedence is drag > timer > music > files > idle | Direct manipulation feedback wins for the moment it lasts; timer still beats music |
| 2026-10-28 | Music panel shows a read-only position bar, no seeking (superseded 2026-11-08 by U2: real seek slider) | Square art plus a position readout fills the panel; SMTC seeking stayed out of scope until the helper seek path landed |
| 2026-11-02 | The Music tab advances its read-only bar from the last SMTC position plus a local 1s tick; no helper poll, no network | SMTC publishes position only on session events, so a helper poll would add wakeups; local ticking matches the no-seek scope. Verified at check 23 (bar 1s/228s, +3s in 3s, 0 http(s) requests) |
| 2026-10-28 | Files rows expose copy and remove on hover; the empty state is a dashed drop well | Task 3.3 already promised per-row copy, and the core action needs a visible target |
| 2026-10-28 | Settings has five rows including Reset position, with real controls and dividers instead of a row gap | Read-only badges looked interactive; five 44px rows only fit 242px without the gap |
| 2026-10-28 | Type scale 11/12/13/15/40 and spacing 4/8/12/16 | Five label sizes and three body rhythms made the panel look assembled from different screens |
| 2026-10-31 | Window drag is renderer pointer capture plus main `setBounds` with the window size pinned | `setPosition` let Windows re-round the transparent window's height on every pointer move (42 grew to 141 in the first test); the renderer's 4px threshold keeps a plain click opening the panel |
| 2026-10-31 | The saved position is the outer top-left, restored only when that rect still intersects a current display | A monitor that was unplugged must not leave the pill offscreen; the primary taskbar anchor is the fallback, and Reset Position clears the value |
| 2026-10-31 | Drag-out starts from Files rows only; the capsule keeps its window-move gesture | The capsule's pointer drag was locked to moving the window (ADR-0005), and one gesture cannot also hand files to Explorer; rows give drag-out a clear surface |
| 2026-10-31 | Pointer-down is ignored for 200ms after a panel starts closing | In the 160ms before the window shrinks, the capsule sits centered in the panel-sized window, so a click there could drag the window instead of landing on the panel |
| 2026-11-01 | Music art crosses the IPC seam as a base64 PNG data URL; a null session is held 500ms; a missing-file danger dot outranks the music dot | The sandbox cannot read the helper's temp PNG, Spotify emits a null gap between tracks that would blink the pill, and a deleted shelf file needs its warning even while music plays. Verified at check 21 (9–29ms) and by a real track change (15ms) |
| 2026-11-02 | Pill transports call `music.toggle` / `next` / `prev` through the helper; the renderer only sends the action; a refusal is logged, not shown | WinRT stays behind the helper seam like every other Win32 call, and a 94px pill has no room for an error surface. The helper asks the manager for the live session on every command so a stale handle cannot wedge playback |
| 2026-11-04 | Idle goes quiet (30×30 star, superseded 2026-11-08 by the 26×26 U1 row) after 20s; the hover row gains a chevron; the window clips to the pill plus a 6px halo with `setShape`; the app renders only Music and Files | Idle distracted on an empty desktop, music hover hid every open target, and the 21px margins swallowed clicks meant for the window underneath. `setShape` is experimental, so one failure logs once and the window falls back to the full rect |
| 2026-11-04 | The app hides Timer, Calendar, and Settings until they work; the panel auto-picks Music, then Files, then the last tab; Add files uses the native picker and file actions report a status plus Undo | Dead tabs and dead buttons read as broken, and a silent remove or failed add left the user guessing |
| 2026-11-04 | The preload is bundled by Vite (`vite.preload.mts`) and imports the shared channel constants at build time | A sandboxed preload can only require `electron` and builtins, so the shared-IPC import failed at runtime and `window.beam` never loaded; bundling keeps one channel source without weakening the sandbox |
| 2026-11-04 | The panel opens to the last feature used this session — drop/picker, Files action, transport, timer, calendar, or tab visit — falling back to music → files → music | A state-based pick ignored what the user actually touched; session-only because the shelf and the live track do not survive quit |
| 2026-11-04 | The timer counts down from a deadline in the renderer and the calendar keeps a month offset; both tabs are live, and the preview shows the same four tabs (Settings deferred) | Neither needs the helper or a network, and dead tabs broke the app/preview sync rule. Timer half superseded 2026-11-07 by R3: the deadline moved to main; the calendar half stands |
| 2026-11-07 | The timer deadline, tick push, and completion move to main; the renderer only displays snapshots, plays the bundled chime once per timer id, and acks it over `beam:timer:chimed`; main fires an Electron Notification with a tray balloon fallback | Hidden windows throttle renderer timers and a completion must fire exactly once regardless of visibility. The 2026-11-15 run held start/cancel/replace, the done face, one chime, one banner, and completion behind a fullscreen window |
| 2026-11-08 | The capsule mark/art shrink to 20px, music and paused rest at 108×30, quiet shrinks to a 26×26 nub; main polls the cursor at 4Hz and wakes quiet within 37px, returning it 2s after the cursor leaves; Settings becomes a labeled fifth tab (superseded 2026-11-10 by the compact-button row) | The 24px mark squeezed a 44px title slot into two characters, the 30px quiet nub still read as a surface, and moving the cursor to the nub only woke it on a true hover. Settings as a lone icon broke the tab bar's five-column rhythm. Near wakes the label but never reveals actions, so a passing cursor cannot trigger a transport. Check 25 moves the real cursor and measures the 2s return |
| 2026-11-08 | The Music tab becomes a right-column player (148px art left; title, artist+dot, seek slider, and transports right) and the bar becomes a real slider: pointer drag/click, ←/→ 5s, Home/End, `beam:music:seek` → `music.seek` → `TryChangePlaybackPositionAsync`; a refusal silently repaints the last position | The 148px meta column clipped most song names and the full-width read-only bar could not be used. Keeping the helper as the only WinRT caller preserves the seam, and updating the tick only after the helper accepts keeps the bar honest. Check 23 clicks 70% and proves both the bar and the real player land at 420s of 600s |
| 2026-11-10 | Settings moves out of the five-column track into a 28px icon-only button; the four content tabs share the remaining width. The light theme becomes warm greige (`#eceae6` card, `#dfddd8` control, `#5f5d59` muted, `#7a4e00` gold text, `#a61b12` red). | The full “Settings” label spent a whole column on a utility action, and `#f4f4f2` read as white against a dark desktop. Four ~90px content tabs fit better, and the darker greige keeps muted text at 5.5:1 and gold at 6.0:1 without glare. |
| 2026-11-11 | The capsule is content-hugged at rest (idle 78, files 80–88, music 69–108, timer 122, done 108, drag 88, error 127, quiet 26×26) with the star and label centered as one unit; only music expands, snapping to 126 on hover or focus with four 24px controls (prev, play/pause, next, panel); a rest click opens the panel to the shown feature | Fixed widths left dead space and off-centre labels, the 0-wide action slot hid the panel target until hover, and a 120ms growth moved controls while a cursor was reaching for them. Four 24px peers give every pixel an action; the row is centered so each control holds the same coordinates before and after expansion; panel routing follows what the pill shows |
| 2026-11-18 | A browser counts as a music source only when its session reports both artist and album; social/video apps are always ignored (reverted the same day — see the next row) | Windows labels a live YouTube stream `type:"Music"` and Instagram publishes no session at all, so the media type cannot separate music from video. Real rows: Spotify Web and YouTube Music carried albums and owned the pill; a regular YouTube song and the stream had an empty album and left it quiet |
| 2026-11-18 | No music source filtering: any SMTC session can own the pill, including regular YouTube songs and videos | The artist+album rule hid real music on regular YouTube, and Karan preferred the original behavior. Windows' `type` flag says `Music` for live streams and Instagram publishes nothing, so browser sessions cannot be split into music and video without hiding songs; the probe evidence stays in JOURNAL 165 |
| 2026-11-18 | Search joins v1: `Alt+Space` focuses a search field in the panel, a query replaces the tabs with one ranked list of installed apps and files/folders from six user folders, matched by name against an in-memory index rebuilt at launch and refreshed on open; Windows Search is not used | Windows search is slow and returns wrong results; the user wants Spotlight-style speed. The six user folders hold 534 files on the reference machine, so an in-memory index is trivial and needs no disk file or watcher. Names and paths only keep the scan cheap and avoid reading contents. Spec: `docs/search-spec.md` |
| 2026-12-08 | Quiet replaces the 26×26 star nub with full fade-out (`opacity: 0` + `setIgnoreMouseEvents(true)` click-through) after 5s across idle, music (after a 5s track/play peek), and files; resting `idle` becomes translucent (`--idle-bg` at 78% opacity); hovering the resting pill box (+8px margin) wakes it and returns 2s after leaving | An opaque 26×26 circle still hid content and blocked clicks underneath it, and opaque idle felt heavy. Fading in place with click-through clears the screen completely while still letting mouse hover or file drag over the resting area wake the pill; timer, done, drag, and error stay visible |
| 2026-12-08 | v0.1.3 UX upgrades: lazy `16×16` Store/Win32 icon cache (`icons.get`, 300-entry bound), `FOLDERID_Downloads` + dev exclusions + 20-item `searchMru`, header Search button + capsule context menu + `8px` magnetic snap, `music.cycle` + source badge + Music shortcuts, Timer Pause/Resume/+1m/+5m/`customMinutes`/2px progress hairline, Calendar month/year jumper + ISO copy, Files `Ctrl+V` paste + double-click open + `Drag all`, and `Ctrl+1`–`5` / `Ctrl+Tab` navigation | Rounds out daily workflows without adding background polling, network requests, or upfront full-index icon extraction; keeps helper and app well within RAM budgets |

UI decisions: ADR-0001 (component boundaries), ADR-0002 (original mascot), ADR-0003 (window, capsule, and panel sizes), ADR-0004 (vanilla shadcn-style), ADR-0005 (capsule interaction), ADR-0006 (landscape panel), ADR-0007 (capsule-to-panel interaction), ADR-0008 (content dynamics), ADR-0009 (state identity, panel completeness, and scale), ADR-0010 (capsule artwork, dot language, and panel clarity), ADR-0011 (trust pass: quiet idle, chevron, shaped hit area, live tabs only), ADR-0012 (last-used tab, timer, calendar, and artwork).

## 8. Status

Last status audit: 2026-12-08.

**Built and proven:** shell/capsule (idle, `.media-pip.danger`, unfocused `quiet`), panel + Calendar, Files shelf (`Add files` picker, keyboard `Tab`+`Enter` copy & `Copy all` `CF_HDROP`, `Remove`+`Undo`, missing state, `Clear all?` + `Escape` disarm), Settings (theme, volume/chime test, shortcut rebind, HKCU startup toggle, reset, restart persistence), Timer (cancel + 1m countdown → chime + notification → dismiss), and idle Resources (`93.8 MB` app, `13.4 MB` helper, `0.08%` CPU, `0` sockets) verified live in `.scratch/verify/`. Interactive desktop OS paths (live SMTC `music`, OS `Alt+Space` `search`, `tray`/`quit`, Explorer DnD, OS cursor wake/drag) require an unlocked interactive desktop session.

**Blocked:** R7 multi-monitor restore, 100/150% scaling, and Windows 10 (single display attached: `AllScreens.Count = 1`).

**Verification:** `.agents/skills/verify-beam/` is the active verification skill (`SKILL.md`, 10-feature map in `features/`, `beam.mjs`, and `measure.ps1`).

**Packaging:** `extraResources` lists `BeamBridge.exe` and `tray.ico`, and `src/main/paths.ts` resolves them when packaged. `npm run dist` only calls electron-builder, so the helper publish and `npm run build` must run first. `v0.1.2` (`141,151,100` B ≈ 141 MB) is published at https://github.com/kwakhare5/beam/releases/tag/v0.1.2 with `SHA256SUMS.txt`, `latest.yml`, and `.blockmap`, and is linked from the site. `.github/workflows/release.yml` prepares SignPath Foundation CI signing ([CODE_SIGNING.md](CODE_SIGNING.md)).

## 9. Known Risks

| Risk | Honest read | Mitigation |
|---|---|---|
| RAM budget | Electron ≤130 MB, helper ≤60 MB. Measured 2026-12-08: app `93.8 MB`, helper `13.4 MB`, `0.08%` CPU, `0` TCP sockets (`measure.ps1`). | Run `.agents/skills/verify-beam/` `resources` journey before every release; over either cap → stop and report. |
| Rest margins | Fixed 2026-11-04: `setShape` clips the window to the visible pill plus a 6px halo, so margin clicks reach the desktop. | Keep the shape in sync with pill width/height whenever a state changes. |
| DOM churn during drag | Replacing the pill title node on every drag event turned each `dragover` into a fresh `dragenter`; real OS drops never fired. Fixed 2026-11-07 by updating the title in place. | The Files journey uses a real Explorer drop; never replace the node under the cursor during a drag. |
| `Alt+Space` steal | Registering it kills the system window menu for every app while Beam runs | Accepted by user 2026-10-27 |
| Multi-file drag-out | Solved 2026-10-29: helper OLE drag spun at 100% CPU; Electron's `webContents.startDrag` with a `files` array is the path | Re-test with Explorer DnD in interactive desktop runs |
| SMTC on some players | Some apps publish partial metadata, no artwork | Show text without art, never crash |
| Helper death | Fixed 2026-11-07: requests reject after 8s, a dead helper is restarted up to 3 times in 60s, and a spawn error resets the child. | Keep the restart and timeout logic; re-prove after touching the helper. |
| Timer ownership | Fixed 2026-11-07 (R3): the deadline, tick push, and one-shot completion live in `src/main/timer.ts`; the renderer only displays snapshots. | Keep every new alert path behind that engine; never reintroduce a renderer clock. |
| Packaging | `npm run dist` skips prerequisite builds; rebuild helper + `npm run build` before packing. | Build main, renderer, preload, and helper first, verify `app.asar` + `extraResources`, then publish. |
| Doc drift | README/TASKS/ARCHITECTURE previously held obsolete checks and retired harness hooks. | Update docs alongside code changes and verify via `.agents/skills/verify-beam/`. |
