# DESIGN.md — Beam Design System & Taste

> **Status:** The approved redesign direction below is planned, not completed. The remaining sections describe a prior design baseline and targets, not verified current behavior; where they conflict, this direction takes precedence.

## Approved redesign direction (in progress)
- Keep the existing light palette in `src/ui/styles/tokens.css`: paper/hover `#F5F5F7`, surface `#FFFFFF`, ink `#1D1D1F`, muted `#6E6E73`, hairline `#E5E5EA`, bevel `#D2D2D7`, cobalt `#0071E3`, orange `#FB7C01`, emerald `#10A760`, and gold `#E5A915`.
- Keep Inter for UI and Plus Jakarta Sans for display. Use orange sparingly; reserve blue for functional emphasis such as links, focus, and actions. Do not introduce decorative color proliferation.
- Evaluate labelled navigation against the current icon-rail proposal for clarity, space, and keyboard accessibility before selecting the layout. Preserve clear labels or accessible names and visible focus regardless of the outcome.
- Design a remembered last view, with intentional contextual entry points and a clear fallback; the interaction and persistence are planned.
- Design explicit opt-in controls for clipboard and downloads monitoring, including existing users, with understandable privacy options and no loss of previously stored data.
- The website must distinguish sample data and demonstrations from live integrations; do not imply unfinished features work.

## 1. Visual Philosophy: 2-Surface Apple Minimal + Tactile Controls
Beam is a light-mode Windows 11 floating utility and website built on **two surface colors** (`#FFFFFF` primary canvas, panel shell, rows, buttons, and active tabs; `#F5F5F7` secondary trays, rail, tab wells, and hover fills) with `#1D1D1F` near-black ink, `#E5E5EA` hairlines, `#D2D2D7` tactile bevels, and **clean hardware bevels** (no full-page paper grain noise). Website chrome stays monochrome + Apple Blue (`#0071E3`), while inside `<BeamShell />` restrained **semantic accents** (`Cobalt #0071E3`, `Orange #FB7C01`, `Emerald #10A760`, `Gold #E5A915`) signal active tools and live states without rainbow button clutter:
- **View & Signal Accents (inside `<BeamShell />`):**
  - **Apple Blue / Cobalt `#0071E3`:** Calendar, global search focus, active meeting alert, website links/tabs
  - **Orange `#FB7C01`:** Today / Quick Timer, Time-to-Leave urgency
  - **Emerald `#10A760`:** Music / live playback, active connected state
  - **Gold `#E5A915`:** Files / Shelf stash, drag-over target
  - **Graphite `#1D1D1F`:** Clipboard, Settings, primary CTAs (`Download`, `Paste`)
- **Pixel-Pop Grammar:** Active rail tabs tint their icon (`text-cobalt`, `text-orange`, `text-emerald`, `text-gold`) cleanly on a `#FFFFFF` surface tile, and micro-tint chips (`bg-<accent>/10 text-<accent>`) highlight active badges (`Playing`, `Pinned`, `On Shelf`, `>` commands, active pill chips) without extra edge bars. `Emerald`, `Orange`, and `Gold` appear strictly on tiny live status chips and rail icons—never on buttons, links, or card body text.
- **Zero Unnecessary Dots:** Never render status dots on the pill, rail, Today, Music, or Settings, nor dot-grid backgrounds or static bullet dots. Dots (`4px`) appear **strictly** under Calendar week-strip dates that have scheduled events.
- **Authentic brand & file-type SVG marks:** Google Calendar, Meet, Zoom, Teams, Spotify, app icons, file extensions.

---

## 2. Color System & Surface Polarity

### 2.1 Neutrals (2-Surface Apple White & Light Gray — Zero Pure `#000000`)
- **Primary Surface / Panel Shell / Interactive Row / Active Tab:** `#FFFFFF` (`--color-surface`)
- **Secondary Surface / Tray / Left Rail / Hover Well:** `#F5F5F7` (`--color-paper`, `--color-hover`)
- **Uniform Hairline Border:** `#E5E5EA` (`--color-hairline`), shifting to `#D2D2D7` (`--color-bevel`) on tactile controls and hover
- **Primary Ink & Primary CTAs:** `#1D1D1F` (`--color-ink`, never `#000000`)
- **Secondary Muted Ink:** `#6E6E73` (`--color-muted`)

### 2.2 Strict 3-Tier Surface Rule (Never Inverted)
Every screen across both the desktop panel and marketing website follows one invariant polarity:
1. **Panel / Card Shell:** `#FFFFFF` (`bg-surface`) with `1px solid #E5E5EA` (or `#D2D2D7` on floating shells)
2. **Group / Tray / Rail:** `#F5F5F7` (`bg-paper` / `bg-hover`) with `1px solid #E5E5EA`
3. **Interactive Row / Active Switcher Chip / Input:** `#FFFFFF` (`bg-surface`, or `.tab-tactile-active` on tabs) inside `#F5F5F7` trays, shifting to `#F5F5F7` on hover/keyboard selection. Never invert active tabs or rows inside a tray.

### 2.3 Focus & Keyboard Selection
- Inputs use soft cobalt focus (`border-cobalt/50 ring-2 ring-cobalt/15`).
- Keyboard navigation (`↑ / ↓`) highlights the active row with `#F5F5F7` fill + `border-bevel` + left `#1D1D1F` indicator (only while keyboard-navigating; resets on pointer move).

---

## 3. Unified Button & Control Grammar
All buttons, inputs, and segmented chips use a 3-variant system with strictly neutral/cobalt primary actions—zero orange, gold, or emerald button variants:
- **Primary (`Button variant="primary"`):** Hardware-beveled action CTA (`1px` border + subtle vertical gradient + `inset 0 1px 0` highlight) with `tone` strictly limited to:
  - `ink` (`#1D1D1F`, `.btn-graphite` default primary): Clipboard `Paste`, Music `Play / Pause`, Timer `Go / Resume`, Shelf `Copy all`, `Download`
  - `cobalt` (`#0071E3`, `.btn-cobalt`): Meeting `Join`, `Connect`, `Install update`
- **Secondary (`Button variant="secondary"`):** Tactile White `#FFFFFF` (`.btn-hairline`), `1px solid #D2D2D7`, `#1D1D1F` text with a translucent ink hover wash. Used for secondary actions (`Snooze`, `Add`, `Clear`, `Presets`).
- **Ghost Icon (`Button variant="ghost"`):** Transparent → `rgba(29,29,31,0.06)` hover wash, `28×28px`, `#424245` → `#1D1D1F` text on hover. Used for `Pin`, `Copy`, `Open`, `Dismiss`, `Settings`.
- **Action Visibility:** Primary row actions are **never hidden behind `opacity-0` hover**. Row click triggers the primary action directly (`Paste` on Clipboard, `Play` on Music, `Open` on Shelf/Download), with secondary icons visibly aligned on the right.

---

## 4. Typography (Zero Monospace)
- **Display Headings:** `Plus Jakarta Sans` (`600` / `700` / `800`, `-0.028em` tracking)
- **Body, UI Lists, Keycaps & Timers:** `Inter` (`400` / `500` / `600` / `700`, `tabular-nums` for countdown digits, keycaps, times, counts, and file sizes). Zero monospace fonts anywhere.

---

## 5. Geometry & Spacing Scale (4px / 8px)
- **Panel Frame:** **`540px` default (`576px` Files) × `346px` steady height (`310px–366px` bounds)** (`rounded-xl`, `10px` padding, `12px` edge gap, `8px` pill-to-panel gap).
- **Resting Pill (`BeamPill`):** **`34px` height**, `rounded-full` (`#FFFFFF` + `1px solid #D2D2D7`), morphing width smoothly (`150ms`) for one active priority state at a time.
- **Radius Scale (Strict 3 Steps):**
  - `12px` (`rounded-xl`): Open desktop panel outer shell (`16px` `rounded-2xl` for website sections).
  - `8px` (`rounded-lg`): Inner trays, section cards, and group wells.
  - `6px` (`rounded-md`): Every panel button, input, segmented control, tab chip, and keycap (`28px` / `h-7` uniform height; `24px` / `h-6` inside `p-0.5` segmented trays). Website CTAs use `36px` (`h-9`) or `40px` (`h-10`) with `8px` (`rounded-lg`) radius.
  - `rounded-full`: **Strictly** the collapsed `BeamPill` and `4px–6px` status dots.
- **Prior navigation proposal (under evaluation):** `40px` (`w-10`) left vertical icon rail (`Today`, `Calendar`, `Files`, `Clipboard`, `Music`, bottom `Settings`) with top Search & `>` Command bar + Collapse button in the content header. Zero nested sub-tabs hiding Shelf vs Downloads.

---

## 6. Shared Module, Star Mark & Motion
- **Single Source (`<BeamShell />`):** One self-contained UI module built on shared primitives (`src/components/ui/`) powering the frameless website demos and the Electron desktop shell.
- **Interactive Star Mark:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) with smooth cursor-tracking pupils + `120ms` periodic/drop blink (`prefers-reduced-motion` safe).
- **Audio & Motion:** Zero-asset Web Audio two-note chime (`E5 → B5`, mutable in Settings); crisp `150ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions.
