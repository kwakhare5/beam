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
  - Clipboard / Paste (Graphite in app): `#1D1D1F` · tint `#F5F5F7` (website uses Indigo `#4338CA` · tint `#EEF2FF`)

## Controls & backdrop
- **Normal chrome (flat):** Both the floating panel shell and navigation rail are pure white (`#FFFFFF`), separated by a single `#E5E5EA` hairline. All cards, lists (`SurfaceList`), empty states (`EmptyState`), and quick tiles share one consistent `16px` radius and crisp `1px` `#E5E5EA` border (`#D2D2D7` on the outer panel shell) — never faint `ring-black/[0.04]`. All tab switchers reuse `<SegmentedTabs />`: `#F5F5F7` track with `1px #E5E5EA` border, `#FFFFFF` active chip (`#D2D2D7` border, `#1D1D1F` text), `h-[26px]`, left-aligned. Lists, inputs, secondary buttons, and Settings `On/Off` switches use crisp flat Apple styling.
- **Tactile 3D gradient (reserved):** Primary action buttons (`Open Calendar`, `Join`, `Paste`, `Go`, `Add files`, website `Download`) and the floating resting `beam` pill use tactile gradients (`#323339 → #111216` for dark; matching feature color gradients for `blue`, `green`, `amber`, `rose`).
- **Website palette (Pure White + Sky Slate, flat — zero section gradients):** Pure white `#FFFFFF` main canvas across all sections, with subtle `#F4F7FB` tint reserved for inner chips/keycaps/secondary controls, track `#EAF0F7`, hairlines `#DCE5F0`, strong ink `#0B1220`, body `#334155`, muted `#64748B`. Layout alternates structural shapes instead of repeated card grids: connected 3-column hairline timeline (How It Works), 12-column asymmetrical Bento grid (`5/7` top row + `4/4/4` bottom row) with flat tinted preview wells (Features), light 50/50 split with hairline proof list (Privacy), and sticky left rail accordion (FAQ).
- Website showcase backdrop: `site/public/showcase-bg-clouds.webp` (**`2560×1707`**, soft light blue sky with white clouds + subtle analog film grain overlay, fallback `showcase-bg-clouds.jpg`).

## Type scale & spacing
- **Website hero:** `clamp(2.5rem, 4.6vw, 3.75rem)` headline (40–60px), `17–18px` subtext, `44px` buttons, `pt-16 pb-12 sm:pt-24 sm:pb-16`.
- **Website sections:** `32–38px` headings, `15–16px` body, `py-20 sm:py-24`.
- **App:** `11px` floor for labels/badges, `12.5–13px` body/rows, `17px` view titles, `24–26px` timer digits.
