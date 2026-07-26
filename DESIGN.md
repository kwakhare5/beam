# DESIGN.md — Beam Design System & Taste

## 1. Visual Philosophy: Playful Hardware Paper
Beam is a light-mode Windows 11 floating utility pairing calm Swiss editorial clarity (`#F5F5F3` paper, `#FFFFFF` shell, `#1C1D22` graphite ink) with **purposeful, playful color** where it belongs. Each feature owns its signature accent on its icon badge, primary action button, and live signal—never overdone with decorative rainbow dot clutter.

---

## 2. Color System & Border Discipline

### 2.1 Neutrals (Warm Paper & Graphite — Zero Pure `#000000`)
- **Canvas / Soft Well:** `#F5F5F3` (`--color-paper`)
- **Raised Shell / Pill / Active Chip:** `#FFFFFF` (`--color-surface`)
- **Hover / Pressed Well:** `#ECECE7` (`--color-hover`)
- **Outer Hairline (Shell & Inputs Only):** `rgba(28, 29, 34, 0.08)` / `#E2E2DA` (`--color-hairline`)
- **Primary Ink & Graphite CTAs:** `#1C1D22` (`--color-ink`, never `#000000`)
- **Secondary Muted Ink:** `#5E616B` (`--color-muted`)

### 2.2 Consistent Hairline Borders (Zero Harsh Black Borders)
- **Never apply `border-ink` (`#1C1D22`) to cards, rows, or dropzones.**
- **Uniform 1px Hairline Border:** Every box, card, segmented switcher, and shell across the codebase uses the same subtle **`1px solid #E2E2DA`** (`border-hairline`) on `#F5F5F3` (`bg-paper`) or `#FFFFFF` (`bg-surface`), shifting gently to `#DCDCD4` (`border-bevel`) on hover.
- **Focus & Keyboard Selection:** Inputs use soft cobalt focus (`border-cobalt/50 ring-2 ring-cobalt/15`). Keyboard row selection (`↑ / ↓`) uses `#ECECE7` fill + `border-cobalt/45 ring-1 ring-cobalt/20` **only** while navigating with the keyboard (never stuck on item `0` on mount).

### 2.3 Playful Feature Accents
Color is applied purposefully to each feature's icon badge, primary button, and active status signal (`4px` status dots on the rail):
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

## 4. Strict Spacing Rhythm & Geometry (4px / 8px Scale)
All `beam-shell` views must use this exact spacing scale:
- **Panel Outer Frame:** Fixed **`620px` width × `360px` height** (`rounded-xl`), **`44px`** (`w-11`) left icon rail, **`12px`** (`p-3`) content area padding.
- **Section / Header-to-Body Gap:** `10px` (`gap-2.5` / `mb-2.5`).
- **Grid & Card Gap:** `8px` (`gap-2` / `space-y-2`).
- **Card Internal Padding:** `10px` (`p-2.5`).
- **List Row Padding:** `8px` vertical × `10px` horizontal (`py-2 px-2.5`).
- **Consistent 3-Step Radius Scale:**
  - **Outer Panel & Feature Cards:** `12px` (`rounded-xl`) for the desktop panel shell; `16px` (`rounded-2xl`) for website bento/section cards.
  - **Inner Soft Cards & Wells:** `8px` (`rounded-lg`).
  - **All Buttons, Chips, Inputs, Segmented Tabs & Keycaps:** `6px` (`rounded-md`, `28px` / `h-7` inside the panel; `24px` / `h-6` inside segmented switchers) and `8px` (`rounded-lg`) for website buttons (`36px` / `h-9` standard, `40px` / `h-10` primary hero CTA)—**NEVER `rounded-full`**.
  - **Capsule Exception:** **Only** the floating `BeamPill` itself (and `4px–6px` status dots) uses `rounded-full`.

---

## 5. Single-Module Architecture, Dynamic Overview & Motion
- **Single Source (`<BeamShell />`):** One deep self-contained UI module shared identically between the website hero and `/app`.
- **Zero Permanent Search Clutter:** Global top search bar is omitted; lightweight inline filters live only inside `Clipboard` and `Music`.
- **Dynamic, Customizable Overview:** `HomeView` uses a unified 2-column grid showing **active/working widgets only** (`Active` auto-hide when idle, `Pinned`, or `Hidden`), supports drag-and-drop reordering and `Half / Full` span customization persisted locally, plus a 1-click `Quick Start` chip row for idle tools.
- **Interactive Star Mark:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) with smooth cursor-tracking pupils + `120ms` periodic blink & reaction blink on file drop (`prefers-reduced-motion` safe).
- **Audio & Motion:** Zero-asset Web Audio two-note marimba chime (`E5 → B5`, mutable in Settings); crisp `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions.
