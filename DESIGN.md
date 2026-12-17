# DESIGN.md — Beam Design System & Taste

## 1. Visual Philosophy: Calm Monochrome Hardware Paper
Beam is a light-mode Windows 11 floating utility built with the clarity of Swiss editorial print and calm desktop hardware. The interface stays overwhelmingly monochrome (`#F5F5F3` paper, `#FFFFFF` shell, `#1C1D22` graphite ink); color appears **only** as authentic functional signals (Spotify's green mark, a single warm urgency tint on live Leave/Meeting alerts, and real app icons)—never decorative rainbow dots or color swatches.

---

## 2. Color System

### 2.1 Neutrals (Warm Paper & Graphite — Zero Pure `#000000`)
- **Canvas / Recessed Tray:** `#F5F5F3` (`--color-paper`)
- **Raised Shell / Pill / Cards:** `#FFFFFF` (`--color-surface`)
- **Recessed Hover / Pressed Well:** `#ECECE7` (`--color-hover`)
- **Hairline Borders:** `#E2E2DA` (`--color-hairline`), inner dividers `#EAEAE3`
- **Primary Ink & Graphite CTAs:** `#1C1D22` (`--color-ink`, never `#000000`)
- **Secondary Muted Ink:** `#5E616B` (`--color-muted`)

### 2.2 Functional Signal Accents (Strict Restraint)
Color is never used for decorative borders, category dots, or rainbow tags. It is reserved strictly for real status signals and authentic service icons:
- **Cobalt `#286EF9`:** Active **Join** meeting action & today highlight
- **Amber/Orange `#FB7C01`:** **Time-to-Leave** urgency & active timer signal
- **Emerald `#10A760`:** Spotify Connect playback & synced indicator
- **Warm Gold `#E5A915`:** Beam Star mark (`beam-mark-b.svg` / `beam-mark-c.svg`) & missing-file warning

---

## 3. Typography & Mono Diet
- **Display Headings:** `Plus Jakarta Sans` (`600` / `700` / `800`, `-0.028em` tracking)
- **Body, UI Lists, Clipboard, Calendar & Controls:** `Inter` (`400` / `500` / `600`, `tabular-nums` for times, counts, and file sizes)
- **Monospace (`JetBrains Mono`) — Strictly Limited:** Used **only** on physical keyboard keycaps (`Alt + Space`) and live countdown timer digits (`24:59`). Never use monospace for UI copy, clipboard lists, width labels, or dates.

---

## 4. Geometry, Elevation & Lightweight Craft
- **Fixed-Height, Dynamic-Width Panel:** The open panel maintains a steady **fixed height (`340px` body)** so switching tabs never causes vertical jumpiness, while smoothly animating width per active tab:
  - **Compact (`380px`):** Shelf, Settings
  - **Medium (`440px`):** Music / Spotify, Clipboard History
  - **Wide (`540px`):** Calendar (Agenda + Month), Source-Grouped Downloads
- **Floating Pill (Collapsed Default):** Compact `~88×32px` `#FFFFFF` capsule (`1px solid #DCDCD4`) showing `beam-mark-b.svg` + `"beam"` at rest (`0.85` opacity → `1.0` on hover). Text morphs quietly inside the pill for active media, countdown, shelf drop count, or a single queued alert.
- **Sliding Segmented Tabs:** Tabs sit inside a flush `#F5F5F3` segmented bar with a crisp `#FFFFFF` active pill (`1px solid #E2E2DA`)—zero colored tab dots.
- **Lightweight Hairline & Capsule Buttons (No Heavy 3D Lips):**
  - Primary Graphite Capsule (`#1C1D22` + `scale(0.985)` press)
  - Hairline Capsule (`#FFFFFF`, `1px solid #DCDCD4`, subtle warm sheen + `scale(0.985)` press)
  - Hover-Revealed Row Chips (list rows stay calm at rest and reveal lightweight hairline actions on hover/focus)

---

## 5. Single-Module Architecture, Icons & Motion
- **Single Source (`<BeamShell />`):** One deep self-contained UI module shared identically between the desktop app spec, the website hero demo, and the `/app` sandbox—no external control toolbars or divergent mockups.
- **Locked Logo Marks:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) and [assets/logo/beam-mark-c.svg](assets/logo/beam-mark-c.svg), rendered from real SVG files.
- **UI & Service Icons:** Uniform `1.75px` **Lucide** SVGs + authentic service marks (Spotify, Google Calendar, Meet, Zoom, Teams, Chrome, VS Code, Figma, GitHub, Google Drive, Discord).
- **Motion:** Snappy `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` width transitions and upward pill expansion; honors `prefers-reduced-motion`.
