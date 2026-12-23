<p align="center">
  <img src="assets/logo/beam-logo-animated.svg" alt="Beam logo" width="64" height="64" />
</p>

<h1 align="center">Beam</h1>

<p align="center">
  Lightweight Windows 11 floating utility pill and compact command panel.
</p>

<p align="center">
  <a href="https://github.com/kwakhare5/beam/releases/latest/download/Beam-Setup.exe">Download</a> ·
  <a href="https://beamm.vercel.app/">Website</a>
</p>

## Features
- **Today** — Next event, focus timer (`5m`, `15m`, `25m`), recent clip, music, and shelf.
- **Calendar** — Google Calendar sync with one-click meeting join links and reminders.
- **Files** — Drag-and-drop shelf (references only) and recent downloads grouped by source.
- **Clipboard** — Local history for text, links, images, and files with pin, paste, and ignored apps.
- **Music** — Windows system media controls and optional Spotify connection.
- **Search** — Global lookup across calendar, files, clipboard, music, and quick actions.

## Shortcuts
- `Alt+Space` — Open Beam
- `/` — Search
- `Ctrl+1`–`5` — Switch views
- `Ctrl+,` — Settings
- `Esc` — Clear search, close search, or collapse

## Architecture
<p align="center">
  <img src="assets/architecture.svg" alt="Beam architecture diagram" width="100%" />
</p>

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
