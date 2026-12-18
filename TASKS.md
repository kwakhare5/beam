# TASKS.md — Ordered Build Plan & Tickets

## Wave 1 — Design System, Core Engines & `<BeamShell />` Prototype (`site/` + `src/core/`) [Done]
- [x] `W1-1` Configure `site/` Next.js 16 static export, Tailwind CSS v4 tokens, and fonts (`Plus Jakarta Sans`, `Inter`).
- [x] `W1-2` Implement pure TypeScript core engines (`calendar-logic`, `alert-queue`, `shelf-store`, `clipboard-store`, `downloads-grouping`, `formatters`) with `node --test`.
- [x] `W1-R1` Lock revamped [DESIGN.md](DESIGN.md), [PRD.md](PRD.md), and [SPEC.md](SPEC.md): strict monochrome Hardware Paper, `580px`/`640px × 330px–370px` panel (`580px` default, `640px` Files), `40px` left rail, top Search/`>` overlay, and zero-friction flows.
- [x] `W1-R2` Rebuild `site/src/app/globals.css` and shared UI primitives (`site/src/components/ui/`: `Button`, `SegmentedTabs`, `SurfaceTray`, `RowItem`, `SearchInput`, `EmptyState`).
- [x] `W1-R3` Implement pure `search-commands` engine (`src/core/search-commands.ts`) for cross-feature search and `>` commands with `node --test` TDD coverage.
- [x] `W1-R4` Rebuild `<BeamShell />` (`BeamPill`, `BeamHeader`, `GlobalSearchResults`, `useBeamController`) with `34px` priority pill, `580px`/`640px × 330px–370px` bounded panel, and seamless `↑/↓/Enter/Esc` ergonomics.
- [x] `W1-R5` Rebuild all 6 views (`Today`, `Calendar`, `Files` [side-by-side Shelf + Downloads], `Clipboard`, `Music`, `Settings`) with calm inline empty/disconnected states.
- [x] `W1-R6` Delete diverging `site/src/components/bento/` mocks and rebuild `/`, `/app`, `/about`, `/privacy`, and `/changelog` around the real `<BeamShell />` and plain-benefit copy.
- [x] `W1-R7` Verify `node --test`, `npm --prefix site run build`, and visually inspect updated website and `/app` screenshots.

## Wave 2 — Core Desktop Shell & Native Bridge [Done]
- [x] `W2-1` Initialize root `package.json`, `tsconfig`, Vite main/preload/renderer configs, and `vitest` test harness.
- [x] `W2-2` Scaffold `native/BeamBridge` (`.NET 10`) stdio JSON protocol + port `FullscreenWatcher` and monitor/taskbar geometry helpers.
- [x] `W2-3` Implement Electron main window manager: bottom-center pill (`12px` above taskbar), drag + magnetic snap, fullscreen hide, tray menu, `Alt+Space` hotkey.
- [x] `W2-4` Port the approved `<BeamShell />` + `ui/` primitives into `src/renderer/` with `580px`/`640px × 330px–370px` bounds.
- [x] `W2-5` Initialize SQLite (`beam.db`) + `safeStorage` DPAPI secret wrapper + Settings persistence.
- [x] `W2R-1`–`W2R-5` Pixel-pop accents, zero unnecessary dots, frameless web demos, and YC-minimal `#features` + `#privacy` redesign (synced across `DESIGN.md`, `site/`, and `src/renderer/`).
- [x] `UIR-1`–`UIR-5` Semantic button/tab tones (`cobalt`, `emerald`, `orange`, `gold`), contextual header + on-demand `Quick >` overlay, 2-zone vertical Overview stack, flat Calendar strip, and redesigned `#faq` + `#download` launchpad.

## Wave 3 — Local Superpowers (Shelf, Clipboard History, Downloads)
- [x] `W3-1` Shelf backend + UI: path-only SQLite persistence, existence validator (`Missing` badges), `BeamBridge` `CF_HDROP` Copy All + native OLE drag-out.
- [x] `W3-2` Clipboard History (`BeamBridge` monitor + HWND source app/icon + exclusion filter + SQLite 200-item cap + Pin + Search + focus-restored paste-back).
- [x] `W3-3` Downloads watcher + `BeamBridge` `Zone.Identifier` ADS reader + source-domain grouping UI + Send-to-Shelf action.
- [x] `W3-4` Write unit/integration tests for Shelf store, Clipboard store, and `Zone.Identifier` domain parser; run live Wave 3 verification.

## Wave 4 — Media (Universal SMTC + Spotify Connect)
- [ ] `W4-1` Port/upgrade `MusicWatcher` in `BeamBridge` for Windows SMTC metadata, artwork, play/pause, skip, seek, and volume.
- [ ] `W4-2` Implement Spotify PKCE loopback OAuth + DPAPI token refresh + track/album/playlist search + Play with local Spotify auto-wake fallback.
- [ ] `W4-3` Wire Music/Spotify panel & Now Playing pill expansion (`34px` capsule).

## Wave 5 — Calendar, Time-to-Leave, Alert Queue & Timer
- [ ] `W5-1` Multi-account Google Calendar PKCE OAuth + incremental sync + local SQLite event cache + Join-link extractor (`Meet`/`Zoom`/`Teams`/`Webex`).
- [ ] `W5-2` Time-to-Leave service (Nominatim + OSRM routing + configurable lead buffer fallback).
- [ ] `W5-3` Non-stacking Priority Alert Queue engine + pill alert takeover (`Join` / `Snooze 5m` / `Dismiss`) + audio chime.
- [ ] `W5-4` Wire `Alt+Space` global search & `>` Quick Commands + sleep-safe Quick Timer.
- [ ] `W5-5` Wire Calendar 7-day strip + Agenda view inside the desktop panel and run full logic test suite.

## Wave 6 — Polish, Performance & Packaging
- [ ] `W6-1` Combined Electron + `BeamBridge` memory/CPU audit (`< 180 MB` RAM, `< 1%` idle CPU) and 100%–150% DPI multi-monitor check.
- [ ] `W6-2` Configure `electron-builder` NSIS installer + `electron-updater` GitHub Releases + full end-to-end `verify-beam` suite.
