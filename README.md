<p align="center">
  <img src="assets/logo/beam-logo-animated.svg" alt="Beam logo" width="80" height="80">
</p>

<h1 align="center">Beam</h1>

<p align="center"><b>Lightweight Windows 11 floating utility pill and compact command panel.</b></p>

<p align="center">
  <a href="https://github.com/kwakhare5/beam/releases/latest/download/Beam-Setup.exe"><img src="https://img.shields.io/badge/Download-Beam--Setup.exe-000?style=flat-square" alt="Download"></a>
  <a href="https://beamm.vercel.app/"><img src="https://img.shields.io/badge/Website-beamm.vercel.app-26A5E4?style=flat-square" alt="Website"></a>
  <img src="https://img.shields.io/badge/Platform-Windows%2011-0078D4?style=flat-square" alt="Windows 11">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows%2011-0078D4?style=flat-square&logo=windows11&logoColor=white" alt="Windows 11">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/.NET%2010-512BD4?style=flat-square&logo=dotnet&logoColor=white" alt=".NET 10">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/Google%20Calendar-4285F4?style=flat-square&logo=googlecalendar&logoColor=white" alt="Google Calendar">
  <img src="https://img.shields.io/badge/Spotify-1DB954?style=flat-square&logo=spotify&logoColor=white" alt="Spotify">
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel">
</p>

## Architecture

```mermaid
flowchart LR
  R["Renderer UI<br/>React · sandboxed"] <-->|IPC| P["Preload Bridge<br/>src/shared/ipc.ts"]
  P <-->|events| M["Main Process<br/>Electron · src/main"]
  M --> DB["SQLite<br/>beam.db · local"]
  M --> S["Services<br/>Calendar · Spotify · Timer"]
  M <-->|stdio JSON| B["BeamBridge.exe<br/>SMTC · Clipboard · Win32"]
```

## Features

- **Today:** Next event, Focus Timer (`5m`, `15m`, `25m`), recent clip, music, and shelf.
- **Calendar:** Google Calendar sync with one-click meeting join links and reminders.
- **Files:** Drag-and-drop shelf (references only) and recent downloads grouped by source.
- **Clipboard:** Local history for text, links, images, and files with pin, paste, and ignored apps.
- **Music:** Windows system media controls and optional Spotify connection.
- **Search:** Global lookup across calendar, files, clipboard, music, and quick actions.

## Shortcuts

- `Alt+Space` — Open Beam
- `/` — Search
- `Ctrl+1`–`5` — Switch views
- `Ctrl+,` — Settings
- `Esc` — Clear search, close search, or collapse

## Build

Windows 11 (x64), Node.js 22+, .NET 10 SDK.

```powershell
npm install
npm run build:bridge
npm run build
npm start
```

## Privacy

Clipboard history, shelf items, and cached calendar data stay locally in SQLite on your PC.
