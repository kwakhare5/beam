# PRD.md — Beam (Revamp)

## 1. Executive Summary
Beam is a lightweight, light-mode Windows 11 floating utility pill and compact panel that keeps calendar events, Spotify & universal media controls, a persistent file shelf, searchable clipboard history, and source-grouped downloads one click or shortcut away—without full-app context switching or any Beam backend server.

---

## 2. Core Principles & Shell Architecture

### 2.1 Resting Position & Pill-First Behavior
- **Default Position:** Bottom-center, `12px` above the Windows 11 taskbar (similar to Wispr Flow) so it stays close to natural cursor travel and never overlaps top browser tabs, address bars, or window title bars.
- **Pill-First Collapse & Expand:** Beam stays collapsed by default as a compact `~92×32px` resting pill (`beam-mark-b.svg` + one whisper-quiet hint: `beam` at rest, or `24:59` / `2 files` / `Now Playing` / `Alert` when active).
  - **Hover:** Wakes opacity from `0.82` to `1.0` and reveals micro-transports only when media or an alert/timer is active—never popping open the full panel just on mouse hover.
  - **Click:** Smoothly expands upward from the pill (`150ms`) into the adaptive panel, opening contextually to what the pill shows (Alert → Calendar, Media → Music, Shelf → Shelf, otherwise last-used tab).
  - **`Alt + Space`:** Expands directly into the Search, Filter, and Quick-Command bar focused for input.
  - **Drop on Collapsed Pill:** Dropping files directly onto the collapsed pill stashes them onto the Shelf silently (flashing a gold count badge) without opening the full panel.
  - **Auto-Collapse:** Clicking outside, pressing `Esc`, clicking the pill again, or firing a one-shot action (**Paste back**, **Join Meet**) collapses Beam cleanly back to the small pill.
- **Free Drag & Magnetic Snapping:** Dragging repositions the pill anywhere on any monitor with magnetic snapping to bottom-center, top-center, screen edges, and corners; coordinates persist across restarts if intersecting an active display.
- **Auto-Hide & Quiet Mode:** Automatically hides when a fullscreen app or game is active; supports translucent idle state with optional quiet fade on hover/leave, system tray menu, and right-click capsule menu.
- **Theme:** Light mode ("Hardware Paper" — crisp `#FFFFFF` shell, `#F5F5F3` recessed wells, `#E2E2DA` borders, Warm Graphite `#1C1D22` ink, and Pixel-Pop accents; full visual rules in [DESIGN.md](DESIGN.md)).

### 2.2 Fixed Panel & Adaptive Pill Geometry
- **Adaptive Pill:** The capsule hugs its live content width—compact at rest, widening cleanly to display Now Playing track info, an active countdown timer, a shelf file count badge, or a queued alert with inline action buttons (`Join` / `Snooze` / `Dismiss`).
- **Fixed Spacious Compact Panel (`620px × 360px`):** Instead of jumping horizontally or vertically between views, the open panel keeps a steady **`620px` width × `360px` height** across every view (`Home`, `Calendar`, `Files` [Shelf + Downloads], `Clipboard`, `Music`, and `Settings`), anchored to the pill and clamped inside the current display work area with a `44px` left icon rail.
- **Single Self-Contained Panel:** Everything happens inside one panel (top unified `Alt+Space` Search & Quick-Command bar, `42px` left icon rail for **Overview**, **Calendar**, **Files**, **Clipboard**, **Music**, and **Settings**)—no secondary popouts or external control bars.

### 2.3 Architecture & Security
- **Stack:** Electron + TypeScript + Vite (React + Tailwind allowed in renderer) + windowless C# .NET helper (`BeamBridge` over stdio JSON lines) for Win32 SMTC, native OLE file drag-out, `CF_HDROP` clipboard read/write, foreground source-app detection, NTFS `Zone.Identifier` reading, fullscreen detection, and focus-restored paste-back.
- **Serverless Desktop OAuth:** Google Calendar and Spotify use desktop PKCE / loopback OAuth with tokens encrypted locally via Windows DPAPI / Credential Manager—zero Beam backend servers.
- **Local Persistence:** SQLite + DPAPI-encrypted stores in `%APPDATA%\Beam\` for Shelf paths, Clipboard History, cached calendar events, and settings.

### 2.4 Visual Tone & Restraint
- **Tone:** Calm monochrome Hardware Paper (`#F5F5F3` paper, `#FFFFFF` shell, `#1C1D22` graphite ink, `#E2E2DA` hairline borders) with lightweight `1px` hairline pills and hover-revealed row actions ([DESIGN.md](DESIGN.md)). Color is reserved strictly for authentic functional signals (Spotify green, urgent Leave/Join alerts, and real app icons)—never decorative rainbow dots or swatches.
- **Logo Assets (`assets/logo/`):** Refined 5-point Beam Star (`#E5A915` → `#FB7C01`) with white sclera and dark pupils — [beam-mark-b.svg](assets/logo/beam-mark-b.svg) (primary) and [beam-mark-c.svg](assets/logo/beam-mark-c.svg) (oval-eye mascot variant).

---

## 3. Core Features

### 3.1 Real Calendar (Google Calendar + Join Links + Time-to-Leave + Alert Queue)
- **Multi-Account Sync:** Connect one or more Google Calendar accounts (e.g., personal + work) with background sync and local offline cache.
- **Calendar Surface:** Today/upcoming agenda alongside a month mini-grid, showing event time, calendar color, location, and meeting status; upcoming/live events can peek onto the resting pill.
- **1-Click Join Links:** Automatically extracts Google Meet (`hangoutLink`), Zoom, Microsoft Teams, Webex, Discord, and generic meeting URLs from event fields/descriptions to show a 1-click **Join** button on event cards and alerts.
- **Time-to-Leave Alerts:** When an event has a physical address, calculates travel time from the user's saved Home/Office/current origin using OSRM routing (with optional Google Routes API key) and fires a leave reminder in advance; falls back to a configurable lead-time buffer (default `10 min`) for online or unaddressed events.
- **Queued Alerts (No Stacking):** Displays **one active alert at a time** (pill takeover + optional chime) ordered by strict priority:
  1. Timer Done / Meeting Starting Now
  2. Time-to-Leave Alert
  3. Upcoming Reminder
  - Inline actions (**Join**, **Snooze 5m**, **Dismiss**) resolve the active alert and immediately pop the next queued item rather than stacking multiple popups.

### 3.2 Spotify Connect & Universal Now Playing
- **Universal Now Playing (Windows SMTC):** Automatically mirrors active system media (Spotify, Apple Music, browser video/audio, etc.) with album artwork, title, artist, source app badge, play/pause, next/previous, seek slider, and volume control.
- **Spotify Connect & Play Song:** Connects via Spotify Web API OAuth to search tracks, albums, playlists, and liked songs and trigger playback with one click.
  - Plays directly on the active Spotify Connect device; if no Spotify device is active, Beam automatically launches/wakes the local Spotify desktop client and starts playback.
  - *Constraint:* Spotify playback triggering requires a Spotify Premium account per Spotify Web API rules; SMTC controls work for any player with zero account requirements.

### 3.3 Persistent File Drop Shelf
- **Drag In & Pick:** Drag files/folders from anywhere on Windows onto the pill or Shelf tab, or add via file picker.
- **Survives Restart:** Stores file path references in local SQLite (`0 MB` file duplication). On startup and view open, validates each path and marks moved/deleted items with a `Missing` badge without losing valid rows.
- **Copy All in One Go:** Clicking **Copy all** writes every valid path onto the Windows clipboard as a single `CF_HDROP` batch so a single `Ctrl+V` pastes all files into Explorer, Outlook, Slack, or Discord.
- **Drag Out Into Any App:** Per-row drag and **Drag all** trigger native Windows OLE file drag-out into browsers, chat apps, email clients, or folders. Includes individual removal with Undo and Clear All confirmation.

### 3.4 Searchable Clipboard History
- **Live Monitoring:** Monitors Windows clipboard changes for text, links, images, and copied files.
- **Privacy Exclusions:** Automatically skips entries from password managers and apps using Windows clipboard exclusion hints (`ExcludeClipboardContentFromMonitorProcessing`), plus a user-configurable app blocklist.
- **Source & Age Tags:** Each entry records and displays the **source application name + icon** (via foreground HWND process lookup at copy time) and **relative age** (`2m`, `1h`, `Yesterday`).
- **Search, Pin & Retention:** Instant search across text content and source app names. Stores up to `200` unpinned items locally (auto-pruning oldest), while **Pinned** items remain permanently at the top across restarts.
- **Paste Back:** Selecting an entry closes the panel, restores focus to the previously active window, writes the item to the clipboard, and simulates `Ctrl+V` (with `Shift+Enter` or a Copy button to copy without auto-pasting).

### 3.5 Downloads Grouped by Source
- **Real-Time Watcher:** Monitors the user's Windows `Downloads` folder (plus optional custom folders) in real time.
- **Source Grouping via NTFS ADS:** C# helper reads Windows `Zone.Identifier` Alternate Data Streams (`HostUrl` / `ReferrerUrl`) to group files by originating domain or app (e.g., `github.com`, `drive.google.com`, `discord.com`, `Direct / Unknown`), with smart file-type grouping when metadata is absent.
- **Quick Actions:** Collapsible domain groups, recent/all filter, and 1-click **Open**, **Reveal in Explorer**, **Copy file**, and **Send to Shelf**.

### 3.6 Unified `Alt+Space` Search, Filter & Quick Timer
- **`Alt+Space` Bar:** Global hotkey (rebindable) opens the panel focused on the unified Search/Filter bar to filter Calendar, Files, Clipboard, and Spotify results from one input, or run `>` quick commands (`> timer 25m`, `> test alert`, `> quiet`, `> settings`, `> clear shelf`).
- **Quick Timer:** Lightweight countdown timers started via `> timer 25m`, Home, or the pill right-click menu run against a wall-clock deadline (sleep-safe), display live progress on the pill, and fire completion alerts through the priority Alert Queue.

---

## 4. Non-Functional Requirements & Guardrails
- **Platform:** Windows 11 primary; 100%, 125%, and 150%+ DPI scaling; multi-monitor aware.
- **Performance Targets:** Combined Electron + C# helper memory under `180 MB` at rest; `< 1%` average idle CPU; zero background network polling when offline.
- **Updates & Startup:** Optional Windows startup launch and automatic updates via GitHub Releases (`electron-updater`).
- **Reliability:** Helper crashes auto-recover cleanly without dropping Shelf or Clipboard state; every async action exposes clear loading, empty, and error/reconnect states.

---

## 5. Out of Scope (This Phase)
- Dark theme (light-mode Hardware Paper only for now).
- Cross-device cloud sync for Beam's own Shelf or Clipboard History.
- Non-Google calendars (Outlook, iCloud, CalDAV) — Google Calendar first.
- Apple Music or YouTube Music search APIs (covered for playback controls via Windows SMTC).
- Mobile companion apps.
