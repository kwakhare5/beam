# AGENTS.md - Beam

Global rules: follow `C:\Users\kwakh\.agents\AGENTS.md` first. This file adds Beam-specific facts and constraints only.

## What this is
- Local-first Windows 11 Electron utility: dark floating Pill above the taskbar + compact Panel (`Today`, `Search`, `Calendar`, `Files`, `Clipboard`, `Music`, `Settings`), plus a static Next.js marketing/demo website (`site/`) sharing `src/ui`.
- Out of scope: Tauri/Rust rewrites, replacing Next.js on `site/`, deleting user files or external accounts.

## Stack and commands
- Stack: Electron `45`, React `19`, TypeScript, Tailwind CSS v4, Vite `8`, `better-sqlite3`, .NET 10 helper (`native/BeamBridge`), Next.js `16` static export (`site/`).
- Install: `npm install` (and `npm --prefix site install` for website).
- Run desktop app: `npm start` (build first).
- Build desktop app: `npm run build` (main + preload minified, no prod `.map` files).
- Build native helper: `npm run build:bridge`.
- Build/dev website: `npm run site:build` / `npm run site:dev`.
- Typecheck: `npm run typecheck`.
- Tests: `npm test` (Vitest) and `npm run test:core` (Node test runner).
- Env var names (no secrets): `BEAM_DB_PATH` (isolated DB override), `BEAM_GOOGLE_CLIENT_ID`, `BEAM_GOOGLE_CLIENT_SECRET`, `BEAM_SPOTIFY_CLIENT_ID`.

## Specialist skills
- Load from `C:\Users\kwakh\.agents\docs\skill-index.md` -> `C:\Users\kwakh\.agents\library\` when needed:
  - UI / styling: `frontend-ui-engineering`, `design-taste-frontend`, `accessibility-engineering`
  - React / Next.js: `vercel-react-best-practices`
  - Cleanup / audits: `prune-tests`, `no-comments`, `dont-repeat-yourself`, `performance-optimization`

## Project rules and invariants
- Keep styling aligned with `src/ui/styles/tokens.css` and `DESIGN.md`.
- Keep `app.disableHardwareAcceleration()` enabled unless measured idle RAM stays `<= 130 MB` (GPU on measured `155.5 MB` with zero idle CPU gain).
- Keep `BeamBridge` on standard .NET publish (NativeAOT needs VS C++ Build Tools and emits `IL2026`/`IL3050` warnings).
- Shelf stores file references only; clearing Shelf never deletes originals. Store OAuth tokens encrypted locally with Windows DPAPI.
- Keep `site/` demos clearly labeled as sample data with simulated actions.
- Leave `native/BeamBridge/ClipboardWatcher.cs` Win32 clipboard logic untouched unless reproducing a real defect or bottleneck.
- Do not commit `.scratch/`, `.worktrees/`, `.agents/`, `dist/`, `site/out/`, or `release/`.

## Verification
- Automated checks: `npm run typecheck`, `npm test`, `npm run test:core`, `npm run build`, `npm run site:build`, and `npm run build:bridge` when `native/` changes.
- Idle resource budgets (`measure.ps1`, isolated `BEAM_DB_PATH`, no `--remote-debugging-port`): `electron.exe` tree `<= 130 MB` private, `BeamBridge.exe` `<= 60 MB` private, 5s CPU `< 5%`, `0` TCP sockets.
- Project verification skill: `.agents/skills/verify-beam/` (`helpers/beam.mjs`, `helpers/measure.ps1`, `features/`).

## Project stops
- Never push, open a PR, merge to `main`, run `electron-builder` installers, or install OS toolchains (e.g., VS C++ Build Tools) without explicit user approval.

## Folder map and doc map
- `src/main/`: Electron main process, SQLite DB, IPC handlers, services (`calendar-sync`, `downloads-service`, `clipboard-service`, `timer-service`, `alert-service`, `music-service`).
- `src/preload/`: Typed preload bridge (`contextBridge`).
- `src/core/`: Pure domain logic, types, formatters, quick commands, global search.
- `src/shared/`: Shared IPC channel names and preload API types.
- `src/ui/` & `src/renderer/`: Shared React shell/components/tokens (`BeamPill`, `BeamShell`, views) and Electron renderer entry.
- `native/BeamBridge/`: .NET 10 Windows helper (clipboard, SMTC media, fullscreen watcher, file drop clipboard).
- `site/`: Statically exported Next.js marketing site + `/app` interactive demo.
- `ui-tests/`: Renderer/UI unit tests.
- Docs present: `PRD.md`, `SPEC.md`, `DESIGN.md`, `GLOSSARY.md`, `README.md`, `site/AGENTS.md`.
