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

## 4. Strict Geometry, Box Hierarchy & Square Buttons
- **Consistent 3-Step Radius Scale (Zero Mixed Radii):**
  - **Outer Panel & Feature Cards:** `12px` (`rounded-xl`) for the desktop panel shell; `16px` (`rounded-2xl`) for website bento/section cards.
  - **Inner Recessed Trays & List Cards:** `8px` (`rounded-lg`).
  - **All Buttons, Chips, Inputs, Badges & Keycaps:** `6px` (`rounded-md`) inside the app panel and `8px` (`rounded-lg`) for primary website buttons—**NEVER `rounded-full`**.
  - **Capsule Exception:** **Only** the floating `BeamPill` itself (and `6px` status dots) uses `rounded-full`.
- **Fixed Height, Tight Width Band:**
  - Open panel stays at a crisp **`272px` fixed total height** with a tight **`420px–480px` adaptive width** (`460px` Combined Home, `480px` Calendar / Paired Files, `440px` Clipboard / Music, `420px` Settings).
  - **`42px` Left Brand/Icon Rail:** `beam-mark-b.svg` at top + square `rounded-md` view icons down the side, saving vertical height by eliminating horizontal tab headers.
- **Consistent Button Metrics:**
  - Website primary/secondary buttons: `h-10 px-4 rounded-lg text-[13.5px] font-semibold` (or `h-8 px-3 rounded-lg text-[12.5px]` in header).
  - Panel action chips (`.btn-chip`): `h-6 px-2.5 rounded-md text-[11px] font-medium`, hover-revealed on list rows and inline confirmation (`Copy all (3)` → `Copied`) directly on the button cap.

---

## 5. Single-Module Architecture, Icons & Motion
- **Single Source (`<BeamShell />`):** One deep self-contained UI module shared identically between the desktop app spec, the website hero, and `/app`—zero external control chrome.
- **Interactive Star Mark:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) with smooth cursor-tracking pupils clamped inside the white sclera + `120ms` periodic blink & subtle reaction blink on file drop / Download hover (`prefers-reduced-motion` safe).
- **UI & Service Icons:** Uniform `1.75px` **Lucide** SVGs + authentic service marks (Spotify, Google Calendar, Meet, Zoom, Teams, Chrome, VS Code, Figma, GitHub, Google Drive, Discord).
- **Audio & Motion:** Zero-asset Web Audio two-note marimba chime (`E5 → B5`, mutable in Settings); crisp `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions.
