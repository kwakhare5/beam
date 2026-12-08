# Beam

Beam is an offline Windows 11 floating capsule triggered with `Alt + Space` for instant local search, media controls, a file shelf, a timer, and a calendar. No cloud, no accounts, no network.

## Get the app

Download `Beam-Setup-0.1.1.exe` from the [v0.1.1 release](https://github.com/kwakhare5/beam/releases/tag/v0.1.1) or from [beamm.vercel.app](https://beamm.vercel.app). It is a one-click installer — no admin prompt — that adds Beam to your Start Menu and desktop.

The installer is unsigned, so Windows SmartScreen shows "Windows protected your PC" on first launch — More info → Run anyway. Beam needs Windows 11; Windows 10 is untested.

Check your download: the release carries `SHA256SUMS.txt`. Run `Get-FileHash .\Beam-Setup-0.1.1.exe -Algorithm SHA256` and compare; the expected hash is `b35d680fdc85a389202f31322668ad7e8ded62b947771e1765e356d6f9d4b27f`.

To build it yourself: `npm install`, `npm run build`, publish the helper, then `npm run dist` (electron-builder, per-user one-click NSIS installer). `Beam-Setup-<version>.exe` lands in `release\` and carries `app.asar`, `BeamBridge.exe`, and the tray icon; installing creates Start Menu and desktop shortcuts and an entry in Windows Apps. On a machine where a file scanner locks the freshly unpacked Electron inside the repo, point the output elsewhere: `npx electron-builder --config.directories.output=%TEMP%\beam-release`.

To run from source instead: `npm install`, `npm run build`, then `npm start`.

## Current state (2026-11-18)

**Working**
- **Shell:** one 136×42 transparent window holding a content-hugged capsule — idle 78×30 (translucent at rest) with the star and label centered as one unit, files 80–88, music and paused 69–108, timer 122 with an always-visible 28px cancel, done 108 with `Done` and a 28px dismiss, drag 88, and error 127. After 5s unused, idle, music (after a 5s peek on track/play change), and files fade out to invisible and click-through, waking when you hover over the resting pill area (+8px margin) and hiding again 2s after leaving; timer, done, drag, and error stay visible. Music alone expands on hover or focus, snapping to 126×30 with four 24px controls: previous, play/pause, next, panel. The window is clipped with `setShape` to the pill plus a 6px halo. It uses `showInactive()`, never takes focus on show, drags with pointer capture, persists its position in `%APPDATA%\Beam\settings.json`, and hides on fullscreen. Tray: Settings, Reset Position, Hide, Quit; Quit confirms while the shelf holds files.
- **Files:** drop or Add files, per-row copy, drag-out to Explorer, missing badge, row remove with 5s Undo, armed Clear All, 50-entry in-memory cap.
- **Music:** live SMTC title, art, dot, the expanded hover row, and the Music tab with a real seek slider. Sessions are picked automatically and last-touched switching is proven by check 24; any SMTC source shows, including regular YouTube songs and videos (no source filter).
- **Timer and Calendar:** 5/10/25/custom countdown on the tab and pill with a main-owned deadline, cancel and replace, done face with one chime and one Windows notification (fires while the pill is hidden), month grid with arrows and Today. The deadline and alert path are proven by checks 28–29; the calendar locale, week-start, and midnight cases are proven by check 25.
- **Search:** `Alt+Space` opens the panel with a focused field; one ranked list shows installed apps plus files and folders from Desktop, Documents, Downloads, Pictures, Videos, and Music (names and paths only, cap 8). Up/Down selects, Enter opens, Shift+Enter reveals a file, Esc returns to the tabs and a second Esc closes. A background in-memory index rebuilds at launch and again when the panel opens; Windows Search is not used. Proven 2026-11-18 (JOURNAL 167–170).
- **Glue and access:** a rest click opens the panel to what the pill shows (Music, Timer, Files, otherwise last-used), `Alt+Space` opens search (fallback `Ctrl+Shift+Space`), keyboard pill control plus the hover row's four tab stops, one 2px focus ring, a live region, and Beam's own motion regardless of the OS reduced-motion flag.
- **Landing site:** live at `beamm.vercel.app`, running the real renderer as a browser demo.

**Proof gaps**
- R7 multi-monitor restore, 100/150% scaling, and Windows 10: hardware-blocked.

## Verification

`.agents/skills/verify-beam/` drives the real app through a small CDP helper. Read its `SKILL.md`, run the doctor, and drive only the feature you changed. The last full suite run (2026-11-15) was green at 30/30 with no skips and is recorded in JOURNAL 151; the old single-file runner is retired. The skill's feature map covers the capsule, panel and tabs, Files, Music, Search, Timer, and Settings. OS seams — Explorer drops, clipboard, tray, hotkey, fullscreen, native dialogs — use real Windows input, not CDP.

## Commands

```powershell
npm install
npm run build
dotnet publish native/BeamBridge/BeamBridge.csproj -c Release -o native/BeamBridge/dist
npm start
npm run typecheck
node .agents\skills\verify-beam\helpers\beam.mjs doctor
node .agents\skills\verify-beam\helpers\beam.mjs launch
```

`npm run dist` only runs electron-builder, so publish the helper and run `npm run build` first. `v0.1.1` was built, installed, and launched on 2026-11-16 (JOURNAL 159); its installer is published with `SHA256SUMS.txt`. The app uses software rendering to stay under the 130 MB private-byte budget; last measured 90.3 MB app, 9.8 MB helper, 0% CPU, 0 sockets.

## Preview

```powershell
npm run ui
```

Open the URL Vite prints, then `/showcase/app-preview.html`. The root `/` has no `index.html` and will 404. The preview is the canonical UI: Showcase Board (default), Compare, Capsule, Panels, Rules.

## Docs

- `PRD.md` — product scope
- `DESIGN.md` — visual system and §3–6 app UI spec
- `ARCHITECTURE.md` — parts, seams, decisions
- `TASKS.md` — ordered checklist
- `GLOSSARY.md` — UI vocabulary
- `JOURNAL.md` — work cards and verification evidence
- `docs/adr/` — decision records
- `.agents/skills/verify-beam/` — local verification skill and feature map

`AGENTS.md` holds the project rules; the global rules live at `C:\Users\kwakh\.agents\AGENTS.md`.
