# DESIGN.md — Beam Design System & Taste

## 1. Visual Philosophy: Playful Hardware Paper
Beam is a light-mode Windows 11 floating utility pairing calm Swiss editorial clarity (`#F5F5F3` paper, `#FFFFFF` shell, `#1C1D22` graphite ink) with **purposeful, playful color** where it belongs. Each feature owns its signature accent on its icon badge, primary action button, and live signal—never overdone with decorative rainbow dot clutter.

---

## 2. Color System

### 2.1 Neutrals (Warm Paper & Graphite — Zero Pure `#000000`)
- **Canvas / Recessed Tray:** `#F5F5F3` (`--color-paper`)
- **Raised Shell / Pill / Cards:** `#FFFFFF` (`--color-surface`)
- **Recessed Hover / Pressed Well:** `#ECECE7` (`--color-hover`)
- **Hairline Borders:** `#E2E2DA` (`--color-hairline`), inner dividers `#EAEAE3`
- **Primary Ink & Graphite CTAs:** `#1C1D22` (`--color-ink`, never `#000000`)
- **Secondary Muted Ink:** `#5E616B` (`--color-muted`)

### 2.2 Playful Feature Accents (Relevant Color, Zero Clutter)
Color is applied purposefully to each feature's icon badge, primary button, and active status signal:
- **Cobalt `#286EF9`:** Calendar, active **Join** CTA, today highlight
- **Vivid Orange `#FB7C01`:** **Time-to-Leave** urgency, countdown timer, `Snooze`
- **Hot Pink `#F12B93`:** Clipboard History (`Pinned` state & `Paste` action)
- **Emerald `#10A760`:** Spotify Connect playback, scrubber, synced indicator
- **Warm Gold `#E5A915`:** File Shelf (`Copy all`, drop stash, `Missing` warning)

---

## 3. Typography (Zero Monospace)
- **Display Headings:** `Plus Jakarta Sans` (`600` / `700` / `800`, `-0.028em` tracking)
- **Body, UI Lists, Keycaps & Timers:** `Inter` (`400` / `500` / `600` / `700`, `tabular-nums` for countdown digits, keycaps, times, counts, and file sizes). Zero monospace fonts anywhere.

---

## 4. Strict Geometry, Box Hierarchy & Square Buttons
- **Consistent 3-Step Radius Scale (Zero Mixed Radii):**
  - **Outer Panel & Feature Cards:** `12px` (`rounded-xl`) for the desktop panel shell; `16px` (`rounded-2xl`) for website bento/section cards.
  - **Inner Recessed Trays & List Cards:** `8px` (`rounded-lg`).
  - **All Buttons, Chips, Inputs, Segmented Tabs & Keycaps:** `6px` (`rounded-md`) inside the app panel (`28px` / `h-7` height) and `8px` (`rounded-lg`) for website buttons (`36px` / `h-9` standard, `40px` / `h-10` primary hero CTA)—**NEVER `rounded-full`**.
  - **Capsule Exception:** **Only** the floating `BeamPill` itself (and `6px` status dots) uses `rounded-full`.
- **Fixed Spacious Compact Geometry (`620px × 360px`):**
  - Open panel stays at a steady **`620px` width × `360px` height** across all views (zero horizontal or vertical jump between tabs, leaving `~552px` inner width and `~286px` content height so Home, Calendar, and paired Files breathe with zero filename truncation).
  - **`44px` Left Brand/Icon Rail:** `beam-mark-b.svg` at top + square `rounded-md` view icons down the side, saving vertical height by eliminating horizontal tab headers.
- **Consistent Button & Icon Metrics:**
  - Website buttons: `h-10 px-4 rounded-lg text-[13.5px] font-semibold` (primary hero CTA), `h-9 px-3.5 rounded-lg text-[13px] font-semibold` (secondary & header buttons).
  - Panel action chips & inputs: uniform `h-7 px-2.5 rounded-md text-[11px] font-semibold` (`24px` / `h-6` for mini-calendar day cells with event dots below digits), `hidden group-hover:flex` for row actions so filenames never truncate.
  - Real SVGs scale: `16px` inside rows & badges, `20px` in view/card headers, `24px–28px` in media/album wells.

---

## 5. Single-Module Architecture, Icons & Motion
- **Single Source (`<BeamShell />`):** One deep self-contained UI module shared identically between the desktop app spec, the website hero, and `/app`—zero external control chrome.
- **Interactive Star Mark:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) with smooth cursor-tracking pupils clamped inside the white sclera + `120ms` periodic blink & subtle reaction blink on file drop / Download hover (`prefers-reduced-motion` safe).
- **UI & Service Icons:** Uniform `1.75px` **Lucide** SVGs + authentic service marks (Spotify, Google Calendar, Meet, Zoom, Teams, Chrome, VS Code, Figma, GitHub, Google Drive, Discord).
- **Audio & Motion:** Zero-asset Web Audio two-note marimba chime (`E5 → B5`, mutable in Settings); crisp `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions.
