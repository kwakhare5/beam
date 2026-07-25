# TASKS.md — Ordered Build Plan & Tickets

## Wave 1 — Marketing Website & Interactive `<BeamShell />` Sandbox (`site/` + `src/core/`) [In Progress]
- [x] `W1-1` Configure `site/` Next.js 16 static export, Tailwind CSS v4 tokens (monochrome Hardware Paper), and fonts (`Plus Jakarta Sans`, `Inter`).
- [x] `W1-2` Implement pure TypeScript core feature engines & formatters in `src/core/` (`calendar-logic`, `alert-queue`, `shelf-store`, `clipboard-store`, `downloads-grouping`, `formatters`) with 8/8 `node --test` tests passing.
- [x] `W1-3` Finalize cursor-tracking Star mark, modular 5-card Bento UI screens linked to `/app?view=...`, authentic multi-color brand/file SVGs, and unified `620px × 360px` modular `<BeamShell />` with Left Icon Rail, `Alt + Space` Search/Filter, and Combined Overview.
- [ ] `W1-4` Verify `node --test`, `npm --prefix site run build`, and visually inspect updated website, scrolled Bento, and expanded `/app` screenshots.

## Wave 2 — Core Desktop Shell & Native Bridge
- [ ] `W2-1` Initialize root `package.json`, `tsconfig`, Vite main/preload/renderer configs, and `vitest` test harness.
- [ ] `W2-2` Scaffold `native/BeamBridge` (`.NET 10`) stdio JSON protocol + port `FullscreenWatcher` and monitor/taskbar geometry helpers.
- [ ] `W2-3` Implement Electron main window manager: bottom-center pill (`12px` above taskbar), drag + magnetic snap, fullscreen hide, tray menu, `Alt+Space` hotkey.
- [ ] `W2-4` Implement adaptive pill + fixed `620px × 360px` React panel shell (`Home`, `Calendar`, `Files`, `Clipboard`, `Music`, `Settings`) with Hardware Paper tokens and `beam-mark-b.svg`.
- [ ] `W2-5` Initialize SQLite (`beam.db`) + `safeStorage` DPAPI secret wrapper + Settings view.

## Wave 3 — Local Superpowers (Shelf, Clipboard History, Downloads)
- [ ] `W3-1` Shelf backend + UI: path-only SQLite persistence, existence validator (`Missing` badges), `BeamBridge` `CF_HDROP` Copy All + native OLE drag-out.
- [ ] `W3-2` Clipboard History (`BeamBridge` monitor + HWND source app/icon + exclusion filter + SQLite 200-item cap + Pin + Search + focus-restored paste-back).
- [ ] `W3-3` Downloads watcher + `BeamBridge` `Zone.Identifier` ADS reader + source-domain grouping UI + Send-to-Shelf action.
- [ ] `W3-4` Write unit/integration tests for Shelf store, Clipboard store, and `Zone.Identifier` domain parser; run live Wave 3 verification.

## Wave 4 — Media (Universal SMTC + Spotify Connect)
- [ ] `W4-1` Port/upgrade `MusicWatcher` in `BeamBridge` for Windows SMTC metadata, artwork, play/pause, skip, seek, and volume.
- [ ] `W4-2` Implement Spotify PKCE loopback OAuth + DPAPI token refresh + track/album/playlist search + Play with local Spotify auto-wake fallback.
- [ ] `W4-3` Build adaptive Music/Spotify panel & Now Playing pill expansion (`440px`).

## Wave 5 — Calendar, Time-to-Leave, Alert Queue & Timer
- [ ] `W5-1` Multi-account Google Calendar PKCE OAuth + incremental sync + local SQLite event cache + Join-link extractor (`Meet`/`Zoom`/`Teams`/`Webex`).
- [ ] `W5-2` Time-to-Leave service (Nominatim + OSRM routing + configurable lead buffer fallback).
- [ ] `W5-3` Non-stacking Priority Alert Queue engine + pill alert takeover (`Join` / `Snooze 5m` / `Dismiss`) + audio chime.
- [ ] `W5-4` `Alt+Space` Search/Filter & `>` Quick Commands (`> timer 25m`, `> test alert`) + sleep-safe Quick Timer.
- [ ] `W5-5` Build Calendar Agenda + Month mini-grid tab inside the `620px × 360px` panel and run full logic test suite.

## Wave 6 — Polish, Performance & Packaging
- [ ] `W6-1` Combined Electron + `BeamBridge` memory/CPU audit (`< 180 MB` RAM, `< 1%` idle CPU) and 100%–150% DPI multi-monitor check.
- [ ] `W6-2` Configure `electron-builder` NSIS installer + `electron-updater` GitHub Releases + full end-to-end `verify-beam` suite.
