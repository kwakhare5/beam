# PRD.md — Beam (Revamp)

> **Status:** This is a product direction and historical target, not a verified feature inventory. The approved redesign requirements below are planned/in progress; existing behavior must be checked before implementation or release claims. They supersede conflicting flows below.

## Approved redesign requirements (in progress)
- Retain the existing light token palette, Inter and Plus Jakarta Sans; use orange with restraint and blue for functional emphasis ([DESIGN.md](DESIGN.md)).
- Evaluate labelled navigation against the icon rail for discoverability, accessibility, and compactness. Remember the last selected view across launches; specify how contextual entry points and an unavailable or invalid saved view behave.
- Clipboard and downloads monitoring must each require an explicit opt-in for every user, including existing users after upgrade. An unset choice must not start monitoring. Explain what each monitors and provide controls to change the choice.
- Preserve existing history, downloads-related data, settings, and other user data during the transition. Disabling monitoring must not silently erase stored data; offer explicit privacy choices for retention, clearing, and clipboard exclusions as applicable, with confirmation before destructive actions.
- Complete the documented features in dependency order and distinguish implemented, partial, and planned behavior using verification rather than assumptions. Website demos must label sample data and avoid presenting planned or simulated integrations as live.

## 1. Executive Summary
Beam is a lightweight, light-mode Windows 11 floating utility pill and compact command panel that keeps `Alt+Space` global search & commands, calendar events, Spotify & universal media controls, a persistent file shelf, searchable clipboard history, and source-grouped downloads one shortcut or click away—with zero Beam backend servers.

---

## 2. Core Principles & Shell Architecture

### 2.1 Resting Position & Pill-First Behavior
- **Default Position:** Bottom-center, `12px` above the Windows 11 taskbar so it stays close to natural cursor travel and never overlaps top title bars or browser tabs.
- **Strict Pill Priority (`34px` capsule):** Collapsed by default as a compact `~92×34px` pill (`beam-mark-b.svg` + `"beam"`). When active, renders **at most one context** by strict priority:
  1. **Alert** (`Join` / `Snooze` / `Dismiss`)
  2. **Timer** (live countdown + pause/play)
  3. **Now Playing** (track title + play/pause + next)
  4. **Transient Shelf Flash** (e.g. `2 files added`)
  5. **Idle / Quiet**
- **Hover & Click:** Hover wakes opacity cleanly (`0.9` → `1.0`) without popping open the panel. Clicking the pill expands directly into the contextual view (`Alert` → `Calendar`, `Now Playing` → `Music`, `Shelf flash` → `Files`, otherwise `Today`).
- **`Alt + Space`:** Global hotkey toggles Beam open and auto-focuses the top **Search & `>` Quick-Command bar**.
- **Drop on Collapsed Pill:** Dropping files onto the collapsed pill stashes them onto the Shelf silently without opening the panel.
- **Auto-Collapse:** Clicking outside, pressing `Esc` (after clearing any active search query), or firing a one-shot action (**Paste**, **Join**) collapses cleanly back to the pill.
- **Free Drag & Magnetic Snapping:** Dragging snaps cleanly to `bottom-center`, `bottom-right`, or `top-center`, flipping panel expansion direction appropriately.
- **Theme:** Calm monochrome Hardware Paper ([DESIGN.md](DESIGN.md)).

### 2.2 Panel Chrome (`580px`/`640px × 330px–370px`)
- **View-Aware Width, Bounded Height:** **`580px` default width** (`640px` for side-by-side `Files`) with height bounded smoothly between **`330px` and `370px`** (`350px` steady target) based on active content so empty views aren't cavernous and dense views scroll cleanly.
- **Navigation & Search:**
  1. **`40px` Left Vertical Rail:** Star home/collapse button, vertical views (`Today`, `Calendar`, `Files`, `Clipboard`, `Music`) with drag-drop onto `Files`, plus `Settings` pinned at the bottom.
  2. **Top Search & `>` Overlay:** Typing filters Calendar events, Clipboard clips, Shelf/Download files, and Music tracks in one grouped result list; prefixing with `>` runs deterministic commands (`> timer 25m`, `> 10m`, `> quiet`, `> clear shelf`, `> settings`, `> test alert`). No hidden sub-tabs inside `Files`.

### 2.3 Architecture & Security
- **Stack:** Electron + TypeScript + Vite (React + Tailwind) + windowless C# `.NET 10` helper (`BeamBridge` over stdio JSON lines) for Win32 SMTC, native OLE file drag-out, `CF_HDROP` clipboard read/write, foreground source-app detection, NTFS `Zone.Identifier` reading, fullscreen detection, and focus-restored paste-back.
- **Serverless Desktop OAuth:** Google Calendar and Spotify use desktop PKCE / loopback OAuth with tokens encrypted locally via Windows DPAPI / `safeStorage`.
- **Local Persistence:** SQLite + DPAPI-encrypted stores in `%APPDATA%\Beam\`.

---

## 3. Core Features & Flows

### 3.1 Today (Action Feed + Quick Timer)
- Non-customizable, high-signal feed showing only what matters now: active alert banner, **Quick Timer** (`5m`, `15m`, `25m`, custom input, pause/reset), next meeting with always-visible `Join` or Leave time, active Now Playing strip, and latest Shelf / Clipboard quick action.

### 3.2 Real Calendar (7-Day Strip + Agenda + Time-to-Leave + Alert Queue)
- **Multi-Account Sync:** Google Calendar personal + work accounts (`All / Work / Personal` filter) with offline SQLite cache.
- **7-Day Strip + Full-Width Agenda:** `Today` + next 6 days with `< >` week navigation and event dots—zero permanent month-grid clutter. Every video meeting displays an **always-visible `Join` button** (`Meet`, `Zoom`, `Teams`, `Webex`, `Discord`).
- **Time-to-Leave & Non-Stacking Alert Queue:** Computes route duration via Nominatim + OSRM (fallback configurable lead buffer in Settings) and queues one active alert at a time (`TimerDone / MeetingNow` > `TimeToLeave` > `UpcomingReminder`).
- **Disconnected State:** Clean inline `"Connect Google Calendar"` prompt while local Timer & alerts remain usable.

### 3.3 Files (Side-by-Side Shelf + Source-Grouped Downloads)
- **Unified Two-Column Layout:** **Shelf** on the left (dropzone, `Copy all` `CF_HDROP` batch, `Clear` with confirmation, path-only rows with `Missing` badges, Undo on removal, native drag-out) beside **Recent Downloads** on the right (real-time NTFS `Zone.Identifier` domain grouping with 1-click `+` send to Shelf, Open, Reveal, Copy, or drag directly onto Shelf/Pill).

### 3.4 Zero-Friction Clipboard History
- **Click-to-Paste:** Clicking anywhere on a clip row copies and pastes back into the previous window (`Shift+Click` copies without pasting), with always-visible secondary icons (`Copy only`, `Pin`, `Open link`) and `All | Links | Pinned` filter chips.
- **Privacy & Cap:** Excludes password managers (`ExcludeClipboardContentFromMonitorProcessing` + user blocklist), retains `200` unpinned + unlimited pinned entries locally.

### 3.5 Universal SMTC Now Playing & Spotify Connect
- **Works Immediately via SMTC:** Mirrors active Windows media (Spotify, browser, Apple Music) with art/source badge, interactive seek scrubber, prev/play/next, and stop/volume—zero login required.
- **Spotify Connect:** Optional PKCE OAuth unlocks Spotify track/playlist search & playback with automatic local Spotify wake fallback (calm inline `"Connect Spotify"` prompt when unauthenticated).

### 3.6 Settings (`General`, `Accounts`, `Location & Privacy`)
- Cleanly organized into 3 sections: **General** (Hotkey, Rest Anchor, Quiet Auto-Fade, Alert Chime, Launch at Startup), **Accounts** (Google Calendar accounts + Spotify Connect), and **Location & Privacy** (Home Origin address, Leave Buffer, Clipboard blocklist & Clear History).

---

## 4. Non-Functional Requirements & Guardrails
- **Platform:** Windows 11 primary; 100%, 125%, and 150%+ DPI scaling; multi-monitor aware.
- **Performance Targets:** Combined Electron + C# helper memory under `180 MB` at rest; `< 1%` average idle CPU; zero background network polling when offline.
- **Updates & Startup:** Optional Windows startup launch and automatic updates via GitHub Releases (`electron-updater`).

---

## 5. Out of Scope (This Phase)
- Dark theme (monochrome light-mode Hardware Paper only).
- Cross-device cloud sync for Shelf or Clipboard History.
- Non-Google calendars (Outlook, iCloud, CalDAV).
- Mobile companion apps.
