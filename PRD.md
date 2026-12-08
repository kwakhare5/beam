# PRD.md — Product Requirements Document

## 1. Executive Summary
Beam is a lightweight floating Windows 11 capsule that keeps media controls, a multi-file drop shelf, a countdown timer, and a clean month calendar one click away, without switching windows or opening full apps. It runs 100% locally and offline on Electron with TypeScript, with zero cloud dependencies and zero API costs.

---

## 2. Target User & Core Problem
- **Target User:** Everyday Windows users who listen to music, move files across applications, track short work intervals, and check dates while working.
- **Core Problem:** Desktop context switching is disruptive. Pausing music, opening a browser tab to start a timer, switching folders back and forth to attach files, or checking a calendar takes focus away from active work.
- **User Outcome:** Users manage media, stash and paste batches of files, run timers, and view the calendar in 1 click or keyboard shortcut from a permanent floating pill that never blocks their screen.

---

## 3. Core Features (v1 Scope)

### 1. Floating Pill Shell & Window Anchoring
- **User Flow:** Sits 12px above the Windows taskbar at bottom-center. Every state hugs its content and shows one fact, with the star and label centered as one unit; idle is translucent (`0.78` opacity) at rest and rises to solid on hover, files shows a count, timer and done keep an always-visible 28px ×, and music is the only state that expands — to 126×30 on hover or focus, showing Prev / Play-Pause / Next / Panel as four 24px controls. After 5s unused, idle, music (after a 5s peek on track/play change), and files fade smoothly to `0` opacity and click-through (`quiet`), waking when the cursor enters the resting pill box (`+8px` margin). Clicking anywhere on the resting pill opens the four content tabs plus Settings as a 420×284 panel inside a 452×316 window with a 150ms grow, opening to what the pill shows: Timer while it runs or is done, Music while a session exists, Files when the shelf has rows, otherwise the last-used tab. The panel opens downward in the upper half of the display and upward in the lower half. Dragging repositions and persists coordinates across app restarts. Clicking outside or pressing `Esc` closes the panel. Automatically hides when a full-screen window (game/movie) is active.
- **Acceptance Criteria:**
  - `alwaysOnTop: true` with automatic hide on fullscreen detection.
  - Draggable with position persisted across app restarts.
  - Translucent idle capsule that fades to click-through `quiet` after 5s unused and wakes on hover/near cursor (`+8px`).
  - System Tray icon (bottom-right near clock) with right-click menu: Settings, Reset Position, Hide, Quit (confirms while the shelf holds files).
  - Windows startup launch toggle in settings.
  - Light and dark themes, switchable in Settings and remembered across restarts.
  - Global configurable keyboard shortcut to toggle panel visibility (default `Alt + Space`, rebindable in settings).
  - Correct at 100%, 125%, and 150% display scaling.
  - A second launch reveals the existing pill instead of starting another one.

### 2. Music Controls (Windows SMTC Integration)
- **User Flow:** Audio plays in Spotify, Apple Music, or a browser → Beam automatically shows track title, artist, and album artwork. Hovering the playing pill expands it into Prev / Play-Pause / Next / Panel; the full Music panel carries the same transports plus a seek slider.
- **Acceptance Criteria:**
  - Integrates locally with Windows System Media Transport Controls (SMTC) with $0 API cost and no developer accounts.
  - Displays track title, artist name, and album artwork.
  - Play/Pause and Next/Previous track buttons function reliably.
  - A seek slider shows elapsed and total time and seeks through SMTC (built 2026-11-08; the helper clamps to the session timeline and a refusal repaints the last position).

### 3. File Drop Shelf (In-Memory Stash + 1-Click Clipboard Copy)
- **User Flow:** User drags files from any folder onto Beam or picks them via **Add files** → files park on the shelf with a count badge (e.g. "3 files"). User can drag them out into another app/folder, copy one row, or click "Copy all" and immediately paste with `Ctrl + V`, remove with a 5s **Undo**, or arm and confirm **Clear all?**. If an original file is deleted from disk, the shelf displays a "Missing" badge on that row and a red dot on the capsule.
- **Acceptance Criteria:**
  - In-memory file path references only (0 MB disk duplication, instant response).
  - Multi-file drop support with compact list and "Clear All" button.
  - Hybrid output: standard drag-and-drop out, plus 1-click clipboard copy to enable direct `Ctrl + V` pasting into Explorer, email, or chat apps.
  - File existence check disables dragging and badges missing files.

### 4. Countdown Timer & Presets
- **User Flow:** User selects a preset (5m, 10m, 25m) or enters custom minutes → resting pill displays live countdown with an always-visible 28px cancel. When time expires, the pill reads "Done" with a gold border and a 28px dismiss, plays one gentle built-in audio chime, and fires a native Windows notification banner.
- **Acceptance Criteria:**
  - Accurate countdown timer running in background.
  - Live countdown displayed directly on the resting pill.
  - Audio alert (1 clean, gentle chime) and Windows desktop notification banner upon completion.

### 5. Read-Only Month Calendar
- **User Flow:** User clicks Calendar tab → sees the current month grid with today's date clearly highlighted, and can move to adjacent months with the chevrons or return with Today. The calendar shows dates; it does not create or edit events.
- **Acceptance Criteria:**
  - Clean month/day grid derived from local system clock; first day of the week follows the Windows locale, Sunday as fallback.
  - Today's date highlighted only in its own month.
  - Previous/next month navigation and a Today shortcut.
  - 100% offline, zero account sign-ins, zero sync requirements.

### 6. Smart Contextual Tab Switching
- **User Flow:** User clicks the pill or the tray → Beam opens to what the pill shows: Timer while a countdown runs or is done, Music while a session exists, Files when the shelf holds rows, otherwise the last-used tab. `Alt+Space` always opens search with the field focused.
- **Acceptance Criteria:**
  - Panel automatically displays the active tab without requiring manual tab navigation.
  - The global hotkey opens search, never a tab; a pill or tray click never starts in search.

---

### 7. Search
- **User Flow:** Press `Alt+Space` anywhere in Windows and type a name. One ranked list shows installed apps plus files and folders from Desktop, Documents, Downloads, Pictures, Videos, and Music. Up/Down selects, Enter opens, Shift+Enter reveals a file in Explorer, Esc returns to the tabs and a second Esc closes the panel.
- **Acceptance Criteria:**
  - Results update while typing from an in-memory index built at launch; a file added later is found after the panel reopens.
  - One list capped at 8 rows; exact, starts-with, word-start, and contains match in that order; apps win ties.
  - Empty, no-results, indexing, and helper-down states each show their own line.
  - Names and folder paths only — file contents are never read and Windows Search is never used. Zero network.

---

## 4. What We Are NOT Building (Out of Scope for v1)
- **File Content Search:** Search indexes names and paths only; reading inside files is out of scope.
- **Clipboard History Manager:** Cut to future releases.
- **Cloud Accounts, Sync & Multi-Device Sharing:** Fully out of scope.
- **Hardware Controls (Monitor Brightness / Volume Sliders):** Hardware-dependent, cut from V1.

---

## 5. Success Metrics & Done State
- **How we know v1 works:**
  - App launches cleanly into a dimmed resting pill above the Windows taskbar.
  - Automatically picks up active Spotify or Apple Music sessions with working Play/Pause and Skip.
  - Dragging files into the shelf allows immediate drag-out or `Ctrl + V` pasting.
  - Timer completes with an audible chime and Windows banner.
  - Full verification suite passes with exit code 0.
- **Target Performance:**
  - Idle memory: Electron processes under 130 MB private bytes; the C# helper capped separately at 60 MB. Report both numbers and the total. (Raised from 100 MB on 2026-10-27 after the Electron baseline was accepted.)
  - CPU usage: < 0.5% average over 60 seconds at rest.
  - Zero external network requests; $0 operating cost.
