<p align="center">
  <img src="assets/mascot/beam-mascot.svg" alt="Beam mascot" width="64" height="64" />
</p>

<h1 align="center">Beam</h1>

<p align="center">
  A lightweight Windows 11 floating capsule for instant local search, media controls, a temporary file shelf, a countdown timer, and a calendar.<br/>
  No accounts, no cloud sync, and no tracking.
</p>

---

## Features

- **Floating capsule** — Sits 12px above the Windows taskbar and hugs the active state (idle, music, files, countdown timer, or done). Fades to invisible (`0` opacity + click-through) after 5s unused across idle, music (after a 5s track/state peek), and files, waking back up when your cursor enters the resting area (`+8px` margin). Automatically hides behind fullscreen apps and restores from the tray.
- **Instant local search (`Alt + Space`)** — Opens straight to a focused search box backed by a fast in-memory index of Start-menu apps and files/folders in Desktop, Documents, Downloads, Pictures, Videos, and Music. Searches names and folder paths only—never file contents.
- **Media controls** — Reads the active Windows SMTC player (Spotify, browsers, YouTube, etc.). Hover or focus the music capsule for `Prev / Play-Pause / Next / Panel`, or open the Music tab for album art and a live seek bar.
- **File shelf** — Drag files from Explorer onto the pill or pick them with **Add files**. Copy individual items or **Copy all** (`Ctrl + V` ready via `CF_HDROP`), drag rows back out to other apps, spot deleted files with a **Missing** badge, remove with a 5s **Undo**, or clear the shelf (`50`-entry in-memory cap; paths only, cleared on quit).
- **Timer & Calendar** — Run 5 / 10 / 25-minute presets or a custom 1–999 minute countdown owned by the main process (stays accurate even when hidden behind fullscreen) with a gentle chime and Windows notification. Switch tabs for a locale-aware month calendar with **Today** jump.
- **Settings & Auto-updates** — Dark and warm-light themes, chime volume stepper & preview, startup toggle (`HKCU\...\Run`), global hotkey rebinding with fallback (`Ctrl + Shift + Space`), position reset, and automatic GitHub Releases updates (`electron-updater` with `.blockmap` deltas and SHA-512 verification).

## Download & Install (Windows 11)

Download `Beam-Setup-0.1.2.exe` from the [v0.1.2 release](https://github.com/kwakhare5/beam/releases/tag/v0.1.2) or [beamm.vercel.app](https://beamm.vercel.app).

- One-click per-user NSIS installer (no admin prompt), creating Start Menu and Desktop shortcuts. Installed builds check GitHub Releases automatically for future updates.
- **SmartScreen note:** Unsigned until SignPath Foundation CI signing is connected ([CODE_SIGNING.md](CODE_SIGNING.md)), so Windows SmartScreen may prompt once on first run (**More info → Run anyway**).
- **Verify your download:** Compare the PowerShell SHA-256 hash against `SHA256SUMS.txt` on the [v0.1.2 release](https://github.com/kwakhare5/beam/releases/tag/v0.1.2):
  ```powershell
  Get-FileHash .\Beam-Setup-0.1.2.exe -Algorithm SHA256
  # v0.1.2 expected: 087c2890e7049d4b702b7d7c71daa16e8a3a3e086c1b02ca967c99b5a2a44837
  ```
- **Platform status:** Built and tested on Windows 11 at 125% display scaling (single display). Multi-monitor restore, 100%/150% scaling, and Windows 10 remain hardware-blocked ([TASKS.md](TASKS.md)).

## Measured Footprint

Measured on Windows 11 with [measure.ps1](.agents/skills/verify-beam/helpers/measure.ps1) (idle non-CDP launch):
- **App (Electron):** `93.8 MB` private bytes (budget `≤ 130 MB`)
- **Native helper (`BeamBridge.exe`, .NET 10):** `13.4 MB` private bytes (budget `≤ 60 MB`)
- **CPU / Network:** `0.08%` idle CPU, `0` TCP sockets

## Build & Run from Source

Prerequisites: Node.js 22+, `.NET 10 SDK` (to build `native/BeamBridge/`).

```powershell
npm install
dotnet publish native/BeamBridge/BeamBridge.csproj -c Release -o native/BeamBridge/dist
npm run build
npm start
```

### Useful scripts

```powershell
npm run typecheck     # Type-check main + preload + renderer
npm run ui            # Start Vite canonical UI preview (/showcase/app-preview.html)
npm run ui:check      # Verify shared UI snapshot matches app & showcase
npm run site:build    # Build the static marketing + live browser demo site (site/)
npm run dist          # Package release\Beam-Setup-<version>.exe (build + publish helper first)
```

> **Tip:** If Windows Defender or another scanner locks `release\win-unpacked` during `npm run dist`, output outside the workspace:
> `npx electron-builder --config.directories.output=%TEMP%\beam-release`

### Verification

End-to-end app verification lives in [.agents/skills/verify-beam/](.agents/skills/verify-beam/SKILL.md) (Node CDP helper + native Windows checks across capsule, panel, files, music, search, timer, settings, quit, displays, and resources):

```powershell
node .agents\skills\verify-beam\helpers\beam.mjs doctor
node .agents\skills\verify-beam\helpers\beam.mjs launch
```

## Documentation

| File | Purpose |
|---|---|
| [PRD.md](PRD.md) | Product scope and v1 requirements |
| [DESIGN.md](DESIGN.md) | Visual tokens, geometry, and component spec |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Process topology, IPC/stdio seams, and decisions |
| [GLOSSARY.md](GLOSSARY.md) | Shared UI terminology |
| [TASKS.md](TASKS.md) | Implementation checklist and open status (`R7`) |
| [JOURNAL.md](JOURNAL.md) | Engineering work cards and verification logs |
| [docs/release-notes.md](docs/release-notes.md) | Published release notes |
| [CODE_SIGNING.md](CODE_SIGNING.md) | Free Open Source code signing policy (SignPath Foundation) |
| [docs/adr/](docs/adr/) | Historical architecture decision records |
