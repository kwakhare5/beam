# DESIGN.md — Beam Design System & Taste

## 1. Visual Philosophy: Hardware Paper + Crisp Pixel Pops
Beam is a light-mode Windows 11 floating utility built on **calm Hardware Paper** (`#F5F5F3` canvas & recessed trays, `#FFFFFF` shell & interactive rows, `#1C1D22` warm graphite ink, `#E2E2DA` hairlines). Primary surfaces stay neutral paper while **pixel-pop accents** (`Cobalt #286EF9`, `Orange #FB7C01`, `Emerald #10A760`, `Gold #E5A915`) give crisp visual hierarchy to active tools and live states without rainbow button clutter:
- **View & Signal Accents:**
  - **Cobalt `#286EF9`:** Calendar, global search focus, active meeting alert
  - **Orange `#FB7C01`:** Today / Quick Timer, Time-to-Leave urgency
  - **Emerald `#10A760`:** Music / live playback, active connected state
  - **Gold `#E5A915`:** Files / Shelf stash, drag-over target
  - **Graphite `#1C1D22`:** Clipboard, Settings, primary CTAs
- **Pixel-Pop Grammar:** Active rail tabs tint their icon (`text-cobalt`, `text-orange`, `text-emerald`, `text-gold`) cleanly on a `#FFFFFF` surface tile, and micro-tint chips (`bg-<accent>/10 text-<accent>`) highlight active badges (`Playing`, `Pinned`, `On Shelf`, `>` commands, active pill chips) without extra edge bars.
- **Zero Unnecessary Dots:** Never render status dots on the pill, rail, Today, Music, or Settings, nor dot-grid backgrounds or static bullet dots. Dots (`4px`) appear **strictly** under Calendar week-strip dates that have scheduled events.
- **Authentic brand & file-type SVG marks:** Google Calendar, Meet, Zoom, Teams, Spotify, app icons, file extensions.

---

## 2. Color System & Surface Polarity

### 2.1 Neutrals (Warm Paper & Graphite — Zero Pure `#000000`)
- **Canvas / Recessed Tray:** `#F5F5F3` (`--color-paper`)
- **Panel Shell / Interactive Row / Active Tab:** `#FFFFFF` (`--color-surface`)
- **Hover / Keyboard Focus Well:** `#ECECE7` (`--color-hover`)
- **Uniform Hairline Border:** `#E2E2DA` (`--color-hairline`), shifting to `#DCDCD4` (`--color-bevel`) on hover
- **Primary Ink & Primary CTAs:** `#1C1D22` (`--color-ink`, never `#000000`)
- **Secondary Muted Ink:** `#5E616B` (`--color-muted`)

### 2.2 Strict 3-Tier Surface Rule (Never Inverted)
Every screen across both the desktop panel and marketing website follows one invariant polarity:
1. **Panel / Card Shell:** `#FFFFFF` (`bg-surface`) with `1px solid #E2E2DA`
2. **Group / Tray / Track:** `#F5F5F3` (`bg-paper`) with `1px solid #E2E2DA`
3. **Interactive Row / Active Switcher Chip / Input:** `#FFFFFF` (`bg-surface`) inside `#F5F5F3` trays (or subtle `#F5F5F3` → `#ECECE7` row hover when directly on `#FFFFFF` panel), shifting to `#ECECE7` on hover/keyboard selection. Never invert active tabs or rows inside a tray.

### 2.3 Focus & Keyboard Selection
- Inputs use soft cobalt focus (`border-cobalt/50 ring-2 ring-cobalt/15`).
- Keyboard navigation (`↑ / ↓`) highlights the active row with `#ECECE7` fill + `border-bevel` + left `#1C1D22` indicator (only while keyboard-navigating; resets on pointer move).

---

## 3. Unified Button & Control Grammar
All buttons, inputs, and segmented chips use a 3-variant system with restrained semantic tones for primary actions—no arbitrary rainbow styling:
- **Primary (`Button variant="primary"`):** Hardware-beveled action CTA with `tone`:
  - `ink` (default `#1C1D22`): Clipboard `Paste`, `Download`
  - `cobalt` (`#286EF9`): Meeting `Join`, `Connect`
  - `emerald` (`#10A760`): Music `Play / Pause`
  - `orange` (`#FB7C01`): Timer `Go / Resume`, urgent Leave actions
  - `gold` (`#D99B08`): Shelf `Copy all`, File stash actions
- **Secondary (`Button variant="secondary"`):** Crisp White `#FFFFFF` (`btn-hairline`), `1px solid #DCDCD4`, `#1C1D22` text. Used for secondary actions (`Snooze`, `Add`, `Clear`, `Presets`).
- **Ghost Icon (`Button variant="ghost"`):** Transparent → `#ECECE7` on hover, `28×28px`, `#5E616B` → `#1C1D22` on hover. Used for `Pin`, `Copy`, `Open`, `Dismiss`, `Settings`.
- **Action Visibility:** Primary row actions are **never hidden behind `opacity-0` hover**. Row click triggers the primary action directly (`Paste` on Clipboard, `Play` on Music, `Open` on Shelf/Download), with secondary icons visibly aligned on the right.

---

## 4. Typography (Zero Monospace)
- **Display Headings:** `Plus Jakarta Sans` (`600` / `700` / `800`, `-0.028em` tracking)
- **Body, UI Lists, Keycaps & Timers:** `Inter` (`400` / `500` / `600` / `700`, `tabular-nums` for countdown digits, keycaps, times, counts, and file sizes). Zero monospace fonts anywhere.

---

## 5. Geometry & Spacing Scale (4px / 8px)
- **Panel Frame:** **`560px–640px` dynamic width (`580px` single-column / `640px` Files) × `350px` steady height (`330px–370px` bounds)** (`rounded-xl`, `10px` padding).
- **Resting Pill (`BeamPill`):** **`34px` height**, `rounded-full` (`#FFFFFF` + `1px solid #E2E2DA`), morphing width smoothly (`150ms`) for one active priority state at a time.
- **Radius Scale (Strict 3 Steps):**
  - `12px` (`rounded-xl`): Open desktop panel outer shell (`16px` `rounded-2xl` for website sections).
  - `8px` (`rounded-lg`): Inner trays, section cards, and group wells.
  - `6px` (`rounded-md`): Every panel button, input, segmented control, tab chip, and keycap (`28px` / `h-7` uniform height; `24px` / `h-6` inside `p-0.5` segmented trays). Website CTAs use `36px` (`h-9`) or `40px` (`h-10`) with `8px` (`rounded-lg`) radius.
  - `rounded-full`: **Strictly** the collapsed `BeamPill` and `4px–6px` status dots.
- **Navigation:** `40px` (`w-10`) left vertical icon rail (`Today`, `Calendar`, `Files`, `Clipboard`, `Music`, bottom `Settings`) with status dots + top Search & `>` Command bar + Collapse button in the content header. Zero nested sub-tabs hiding Shelf vs Downloads.

---

## 6. Shared Module, Star Mark & Motion
- **Single Source (`<BeamShell />`):** One self-contained UI module built on shared primitives (`src/components/ui/`) powering the frameless website demos and the Electron desktop shell.
- **Interactive Star Mark:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) with smooth cursor-tracking pupils + `120ms` periodic/drop blink (`prefers-reduced-motion` safe).
- **Audio & Motion:** Zero-asset Web Audio two-note chime (`E5 → B5`, mutable in Settings); crisp `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions.
