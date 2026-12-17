# DESIGN.md — Beam Design System & Taste

## 1. Visual Philosophy: Hardware Paper
Beam is a light-mode-first Windows 11 floating utility built with the clarity of Swiss editorial print and the tactility of physical desktop hardware (Dieter Rams / Teenage Engineering). Every surface, switch, and recessed tray has clear physical hierarchy without visual noise.

---

## 2. Color System

### 2.1 Neutrals (Warm Paper & Graphite — Zero Pure `#000000`)
- **Canvas / Recessed Tray:** `#F5F5F3` (`--color-paper`)
- **Raised Shell / Pill / Cards:** `#FFFFFF` (`--color-surface`)
- **Recessed Hover / Pressed Well:** `#ECECE7` (`--color-hover`)
- **Hairline Borders:** `#E2E2DA` (`--color-hairline`), inner dividers `#EAEAE3`
- **Primary Ink & Dark Hardware Switches:** `#1C1D22` (`--color-ink`, never `#000000` or `#0B0D12`)
- **Graphite Hover / Top Bevel:** `#2A2C34`
- **Secondary Muted Ink:** `#5E616B` (`--color-muted`)

### 2.2 Pixel-Pop Accents (One Accent Per Surface Rule)
Never mix competing accents on the same row or card. Each surface owns one primary accent:
- **Cobalt Blue `#286EF9`:** Google Calendar, active Join CTAs, focus rings (lip `#1954CC`)
- **Vivid Orange `#FB7C01`:** Time-to-Leave alerts, quick timers, leave badges (lip `#C96000`)
- **Electric Violet `#894EF0`:** Plain-English Capture preview chips & command input (lip `#6932C7`)
- **Hot Pink `#F12B93`:** Pinned clipboard items & favorites (lip `#C11B72`)
- **Emerald Green `#10A760`:** Spotify Connect playback & live sync status (lip `#0B824A`)
- **Warm Gold `#E5A915`:** File Shelf badges, missing-file warnings, snooze (lip `#B9850B`)

---

## 3. Typography & Mono Diet
- **Display Headings:** `Plus Jakarta Sans` (`600` / `700` / `800`, `-0.028em` tracking)
- **Body, UI Lists, Clipboard, Calendar & Buttons:** `Inter` (`400` / `500` / `600`, `tabular-nums` for times, counts, and file sizes)
- **Monospace (`JetBrains Mono`) — Strictly Limited:** Used **only** on physical keyboard keycaps (`Alt + Space`) and live ticking countdown numbers (`24:59`). Never use monospace for UI copy, clipboard lists, width badges, or domain labels.

---

## 4. Geometry, Elevation & Tactile Switch Craft
- **Floating Pill:** `rounded-full`, `#FFFFFF` raised shell, `1px` `#DCDCD4` border, `inset 0 1px 0 #FFFFFF`, soft grounded shadow (`0 10px 28px -8px rgba(28, 29, 34, 0.16)`).
- **Open Panel:** `rounded-[20px]`, `#FFFFFF` shell, `1px` `#E2E2DA` border, `inset 0 1px 0 #FFFFFF`, crisp natural drop shadow (`0 24px 60px -18px rgba(28, 29, 34, 0.18)`).
- **Recessed Trays:** `#F5F5F3` inner wells (`rounded-[12px]`, `1px` `#E5E5DF` border, `inset 0 1px 2px rgba(28, 29, 34, 0.05)`) holding `#FFFFFF` item cards (`rounded-[10px]`).
- **3-Tier Physical Switch Buttons:**
  1. **Graphite Primary Switch (`#1C1D22`):** Satin top-to-bottom bevel (`#2B2D36` → `#1C1D22`), subtle micro-texture, `1px` top specular highlight, `2px` `#101114` physical key lip, depresses `1.5px` on click.
  2. **Porcelain Keycap (`#FFFFFF`):** Crisp `#FFFFFF` → `#F4F4F0` cap, `1px` `#DCDCD4` border, `inset 0 1px 0 #FFFFFF`, `2px` `#D4D4CC` bottom lip.
  3. **Pixel-Pop Accent Switch:** Satin top highlight + matching darker bottom lip (`--lip` per hue) so every CTA feels tactile.
- **Website Canvas:** Warm paper `#F5F5F3` with a `2.4%` matte paper grain overlay and subtle `#DCDCD4` dot-grid framing behind interactive Beam stages.

---

## 5. Icons, Logos & Motion
- **Locked Logo Marks:** [assets/logo/beam-mark-b.svg](assets/logo/beam-mark-b.svg) (primary) and [assets/logo/beam-mark-c.svg](assets/logo/beam-mark-c.svg) (oval-eye mascot variant). Rendered from real SVG files, never approximated inline.
- **UI Icons:** Crisp uniform `1.75px` stroke **Lucide** SVGs (`14px` pill/row, `16px` tabs/buttons, `18px` cards). Zero Unicode symbol hacks (`✓`, `▶`) or emoji placeholders.
- **Service & Source Marks:** Clean vector brand SVGs for Spotify, Google Calendar, Google Meet, Zoom, Microsoft Teams, Chrome, VS Code, Figma, Terminal, GitHub, Google Drive, and Discord.
- **Motion:** Snappy `150ms–200ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions for dynamic panel resizing (`380px` / `440px` / `540px`), single-alert pill swaps, and button key travel. Zero idle pulsing or bounce; honors `prefers-reduced-motion`.
