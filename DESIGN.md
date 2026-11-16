# Beam Design Guide

Beam pairs Apple's crisp light neutrals with five distinct, balanced feature colors.

## Palette
- **Canvas / paper:** `#F5F5F7`
- **Cards / surface:** `#FFFFFF`
- **Hover / recessed:** `#E8E8ED`
- **Hairlines:** `#E5E5EA` / bevel `#D2D2D7`
- **Text:** `#1D1D1F` ink, `#424245` body, `#6E6E73` muted.
- **Urgent / destructive (reserved):** `#DC2626` (red).
- **Feature colors:**
  - Calendar / Join (Blue): `#2563EB` · tint `#EFF6FF`
  - Music / Spotify (Green): `#16A34A` · tint `#F0FDF4`
  - Focus Timer (Amber): `#D97706` · tint `#FFFBEB`
  - Files / Shelf (Rose): `#E11D48` · tint `#FFF1F2`
  - Clipboard / Paste (Graphite): `#1D1D1F` · tint `#F5F5F7`

## Controls & backdrop
- **Normal chrome (flat):** All cards (`#FFFFFF` on `#F5F5F7` with single `#E5E5EA` hairline), lists, inputs, segmented tab tracks (`#E8E8ED` track, only active tab `#FFFFFF`), secondary buttons, and Settings `On/Off` switches use crisp flat Apple styling.
- **Tactile 3D gradient (reserved):** Primary action buttons (`Open Calendar`, `Join`, `Paste`, `Go`, `Add files`, website `Download`) and the floating resting `beam` pill use tactile gradients (`#323339 → #111216` for dark; matching feature color gradients for `blue`, `green`, `amber`, `rose`).
- Website showcase backdrop: `site/public/showcase-bg.jpg` (golden-hour alpine ridge).

## Type scale & spacing
- **Website hero:** `clamp(2.5rem, 4.6vw, 3.75rem)` headline (40–60px), `17–18px` subtext, `44px` buttons, `pt-16 pb-12 sm:pt-24 sm:pb-16`.
- **Website sections:** `32–38px` headings, `15–16px` body, `py-20 sm:py-24`.
- **App:** `11px` floor for labels/badges, `12.5–13px` body/rows, `17px` view titles, `24–26px` timer digits.
