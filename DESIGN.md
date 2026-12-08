# DESIGN.md — Visual System & Design Specifications

This document defines the two visual systems of Beam:
1. **Primary: Desktop App UI System (v1 target surface)** — The offline Windows 11 floating capsule and panel. Music, Files, Timer, Calendar, and Settings are all live.
2. **Reference: Marketing Website (Post-v1 / Reference Only)** — The showcase and landing page aesthetic.

---

# PART 1: DESKTOP APP UI SYSTEM (v1 target surface)

## 1. Aesthetic Direction & Craft
- **Design Theme:** Solid desktop system in the macOS style: opaque shell (`#151517` dark / `#eceae6` light), brand gold (`#ffaa00`), neutral text (`#ededed` dark / `#1b1b19` light), 1px hairline border, standard filled buttons, keycap shortcuts, status dots, and one static mascot.
- **No Glass:** Surfaces are opaque. No backdrop blur, no translucent shell, no reflections, no inner rims, no glow, no gradients. A soft shadow is allowed only to lift the floating window off the desktop.
- **Canonical App Preview:** `showcase/app-preview.html` is the single file used to review every app UI state. It loads the app's real stylesheet and shared view functions (`src/renderer/ui/`), so it must be opened with `npm run ui`, never from disk. Every phase extends that file; no other preview or mock file is ever created.
- **Copy Tone:** Clear, calm, and understated. Standard sentence and title casing (`No music playing`, `Drop files here`, `Done`, `Missing`). No forced lowercase rule.

## 2. Desktop App Tokens (CSS Variables)

### Dark Theme (Primary Default)
Defined in [`src/renderer/styles/tokens.css`](file:///d:/Beam/src/renderer/styles/tokens.css):

| Token | Value | Purpose |
|---|---|---|
| `--border` | `rgba(255, 255, 255, 0.08)` | 1px border on capsule and panel |
| `--card` | `#151517` | Solid dark surface |
| `--control` | `#252527` | Solid control fill: buttons, chips, switches, inputs |
| `--control-hover` | `#303032` | Solid control hover |
| `--surface-hover` | `#1d1d1f` | Solid row and tab hover |
| `--foreground` | `#ededed` | Primary text |
| `--muted-foreground` | `#8a8a8a` | Subtitles, metadata, inactive tabs |
| `--track` | `#636368` | Unfilled seek rail (3.05:1 on the shell) |
| `--primary` | `#ffaa00` | Brand gold: primary action, selected tab text |
| `--primary-text` | `#ffaa00` | Gold text and thin strokes: timer digits, done check, today, position bar fill |
| `--destructive` | `#ff453a` | Missing files, cancel text (5:1 on the shell) |
| `--pip-green` | `#22c55e` | Playing/present status dot |
| `--pip-amber` | `#f59e0b` | Paused status dot |
| `--shadow-pill` | `0 1px 2px rgba(0,0,0,.24), 0 2px 4px rgba(0,0,0,.18)` | Capsule lift inside the window margin |
| `--shadow-panel` | `0 4px 16px -2px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.3)` | Panel shadow inside the 16px open margin |
| `--space-1` … `--space-4` | `4 / 8 / 12 / 16px` | The only spacing steps |
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Standard easing |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Press easing |
| `--font-sans` | `Inter, 'Segoe UI Variable Text', 'Segoe UI', sans-serif` | Type stack |

### Light Theme (User Toggle)
Light overrides every color token in the `[data-theme='light']` block of `tokens.css`. The key differences:

| Token | Value | Purpose |
|---|---|---|
| `--card` | `#eceae6` | Solid warm-greige light shell |
| `--border` | `rgba(0, 0, 0, 0.10)` | Hairline border |
| `--control` | `#dfddd8` | Solid light control fill |
| `--control-hover` | `#d4d1cb` | Solid light control hover |
| `--surface-hover` | `#e4e1dc` | Solid light row and tab hover |
| `--foreground` | `#1b1b19` | Primary text |
| `--muted-foreground` | `#5f5d59` | Secondary text (5.5:1) |
| `--track` | `#8a847a` | Unfilled seek rail (3.1:1 on the light shell) |
| `--primary-text` | `#7a4e00` | High-contrast gold text (6.0:1) |
| `--destructive` | `#a61b12` | Missing files, cancel text (6.3:1 on the light shell) |

## 3. Window & Surface Geometry

| | Rest | Hover | Open |
|---|---|---|---|
| **Window** | 136×42 | 136×42 | 452×316 |
| **Visible Surface** | 78×30 idle (translucent) · 80–88×30 files · music/paused 69–108 · timer 122 · done 108 · quiet 0 opacity (click-through) · drag 88 · error 127 | 126×30 music · 78×30 idle (solid) | 420×284 panel |

- **Rest & Hover:** every state hugs its content with equal 8px padding: idle 78, files 80–88, music and paused 69–108, timer 122, done 108, drag 88, error 127. The star and label center as one unit, with no spacer on either side. Timer and done always show their 28px ×. Music is the only state that changes size on hover or focus: it expands once to 126 and swaps the art and title for four 24px controls. Every other state brightens and keeps its size. There is one `136×42` window for all states, so the window never resizes.
- **Zero-Flicker Hover:** the music expansion snaps in one step and then holds, so no target moves while a cursor is reaching for it; the row's padding and gaps still open the panel, so no click is dead. Every other state changes color only.
- **Smooth Panel Expansion:** On click, the window expands to `452×316` with a 150ms ease-out; Beam animates even when Windows has window animations off, because the OS toggle made the open read as a hard snap. The OS window resizes immediately while compositor-driven CSS transforms handle the 150ms scale/fade expansion internally; on collapse, CSS animates out over 150ms before the window snaps back to `136×42`.
- **Screen-Aware Vertical Anchoring:** The panel anchors bottom-center and grows upward when the capsule is in the lower half of the display, and anchors top-center and grows downward when in the upper half.
- **Edge Clamping:** Horizontal coordinates clamp to keep at least 8px margin from display boundaries.
- **Pointer Drag:** Press and move anywhere on the capsule body to move the window; 4px of movement separates a drag from a click, so a plain click still opens the panel. Dragging applies an `8px` magnetic snap to work-area edges, horizontal center, and top/bottom `12px` taskbar anchors (`Shift` bypasses snapping). The window stays at its pinned size, clamps inside a display's work area, and saves its position to `%APPDATA%\Beam\settings.json`; Reset Position re-anchors it above the primary taskbar. The 28px × never starts a drag. Right-clicking the capsule opens a native context menu (`Search`, tabs, `Reset Position`, `Hide`, `Quit`).
- **One Click Rule:** a click anywhere on the resting capsule opens the panel, and the panel opens to what the pill shows: timer running or done → Timer, music playing → Music, files on the shelf → Files, otherwise the last-used tab. While music is hovered or focused, the pill expands to prev / play / next / panel; the panel button, the padding, and the gaps all open the panel, and the three transports drive SMTC.
- **Lightweight Dismissal:** `Esc`, tray toggle, or clicking outside collapses the window. Opening focuses Beam so `Esc` and outside-click have a target; closing does not reactivate another app.
- **Quiet Auto-Hide:** after 5s unused with no hover, no focus, no drag, no active timer/done/error, and the panel closed, idle, music (after a 5s peek on track or play/pause change), and files fade smoothly to `0` opacity and become click-through (`setIgnoreMouseEvents(true)`), leaving zero visual obstruction. Moving the cursor into the resting pill's area (`+8px` margin, polled by main) fades it back in cleanly; leaving that area returns it to quiet after 2s. An active timer, done alert, drag, error, or open panel stays visible.
- **Shaped Hit Area:** the window clips to the visible pill plus a 6px halo (the full 452×316 when open), so clicks in the old margins reach the desktop instead of opening the panel.
- **Shadow Margins:** the `136×42` window leaves 29px on each side of the 78px idle capsule and 6px above and below it; the expanded music pill (126) leaves 5px, the widest state (127) leaves about 4px, and the open window leaves 16px on all sides, so the panel shadow has room and the margin still counts as an outside click.

## 4. Radii & Component Hierarchy
- **One Fill Level:** every surface is flat by default. Never put a filled or bordered box inside another one: no tab pill inside a track, no icon box inside a row, no chip around row metadata. State comes from color, spacing, and 1px dividers. A control may carry one fill or one border, never both a parent fill and its own.
- **Solid Fills (except resting idle):** active states and the panel use opaque fills (`--control`, `--control-hover`, `--surface-hover`, `--card`, or `--primary`). Only the resting `idle` capsule uses a translucent shell (`--idle-bg` at 78% opacity) so the desktop shows through before auto-hiding; hovering brings it to solid `--card`. No gradients, no inner rims.
- **Panel Shell:** `16px` (`--r-panel`)
- **Cards & Album Art:** `12px` (`--r-card`)
- **Controls, Buttons & Chips:** `8px` (`--r-control`)
- **Micro Badges & Date Cells:** `6px` (`--r-micro`)
- **Pills, Capsules & Switches:** `999px` (`--r-pill`)

## 5. Capsule Specifications
- **Geometry:** every visible state hugs its content with `0 8px` padding and a `max-width: 108px` for music. Idle 78 (translucent at rest, solid on hover), files 80–88, timer 122, done 108, drag 88, error 127; music and paused 69–108. Quiet fades the capsule in place to `0` opacity and click-through. On music hover or focus the pill expands once to 126: `4 × 24px + 3 × 4px + 2 × 8px padding + 2 × 1px border`. Timer and done always reserve 28px for their ×. Radius 999, 1px hairline border, shell `#151517`. One `136×42` window for every state.
- **Mascot Mark:** 20px master mark followed by an 8px gap. Music states swap it for the 20px album thumbnail (6px radius) when artwork exists; the star is the fallback. At idle rest the star dims to 70% and returns to full on hover. The art fades out while the music controls are expanded. Static otherwise; no hover transform.
- **Keyboard:** the capsule body is one tab stop; Enter or Space opens the panel, and keyboard focus draws a 2px `--ring` outline with a 2px offset. Focus on the music pill expands the controls, and Tab moves through prev / play / next / panel. In timer and done the 28px × is the only other tab stop. Closing the panel returns focus to the capsule; opening it moves focus into the panel.
- **Hover:** music expands to the 126 control row; every other state only brightens its border. The music expansion snaps in one step, the art and title fade over 120ms, and the four 24px controls (prev, play/pause, next, panel) sit in one row with 4px gaps.
- **Timer & Paused Timer:** 122px capsule with tabular countdown digits, an always-visible `28px` cancel `×`, and a `2px` bottom progress hairline (`.pill-progress`, `--primary-text`, clipped inside `.pill` via `overflow: hidden`). When paused (`data-paused="true"`), digits and the progress hairline mute to `--muted-foreground`.
- **Done:** the capsule shows the star, `Done`, a gold 1px border, and an always-visible 28px dismiss. No check glyph, no digits, no hover swap, no glow.
- **Paused:** no glyph. Paused shows the album thumbnail (or the star) with a 6px amber dot, a title-hugged slot, and the muted title; the artwork stays crisp. Its hover row is the same four controls with Play.
- **Shelf Count:** a non-empty shelf shows its count (`5 files`, `1 file`), capped at 50 entries. Dragging files over the capsule shows the drag state with the incoming count (`+3 files`). A drop that would pass the cap keeps 50 and the capsule reads `Max 50` for 2.4s before settling on `50 files`. A missing file turns the mascot dot red; the row carries the name and red `Missing` text. An empty shelf falls back to idle, so there is no `0 files` state.
- **Status Dots:** 6px green while playing, amber when paused, red when a shelf file is missing. A timer carries the background music's dot. Gold stays brand and primary.
- **Dual-State Collision (Timer + Music):** Countdown takes capsule prominence (digits only) with a 6px green dot on the mascot while audio plays, amber when paused.
- **Precedence:** drag, then timer/done, then quiet (over idle, music, and files after 5s), then music, then files, then idle.

| State | Width | Line | Right slot | Extra |
|---|---|---|---|---|
| Quiet | in-place (`opacity: 0`) | — | — | Fades out + click-through after 5s on idle, music, and files; wakes on hover over resting box (+8px margin); returns 2s after leaving |
| Idle | 78px | `Beam` | — | Translucent `--idle-bg` at 78% opacity; star + label centered as one unit; hover snaps to solid `--card` and 100% |
| Playing | 69–108 → 126 | track title, hugged, 108 max | — | 20px thumbnail + green dot; hover: art and title fade, then prev / play / next / panel at 24px |
| Paused | 69–108 → 126 | track title, hugged, muted | — | 20px thumbnail + amber dot; same hover row with Play |
| Timer | 122px | digits only | 28px cancel, always | tabular digits + 2px bottom progress hairline (muted when paused); green dot when music plays, amber when paused |
| Done | 108px | `Done` | 28px dismiss, always | gold 1px border; the star stays |
| Files | 80–88px | `5 files` | — | star + label centered as one unit; cap 50 with a `Max 50` notice; red dot when a file is missing |
| Drag | 88px | `+3 files` | — | dashed gold border |

## 6. Panel Specifications
- **Panel Dimensions:** `420×284` body inside a `452×316` open window. Radius 16px, 1px border, no footer, 8px body padding. One fixed height for every tab — switching tabs never resizes the window — and each tab body centers its content, so leftover space splits top and bottom instead of pooling under the content. A long file list scrolls inside the fixed height.
- **Tab Bar (40px):** Four equal content tabs — Music, Files, Timer, Calendar — plus a compact `28px` icon-only Search button (outside the 5 `role="tab"` items) and a compact `28px` icon-only Settings tab on the right. Flat: no track background, no padding box, no selected fill. The four content tabs carry a 14px Lucide icon and a 12px label; Search is the magnifying-glass icon (`data-open-search`) and Settings is the sliders icon with `aria-label` and title. The selected tab is gold icon + gold label at weight 500 plus a 2px gold underline inset 8px (6px on the compact Settings button). Hover is a solid `--surface-hover` fill on the tab itself. Tabs are keyboard-navigable (arrows, Home, End, plus `Ctrl+1`–`5` and `Ctrl+Tab`/`Ctrl+Shift+Tab` anywhere in the open panel). The panel opens to what the pill shows — Timer while running, paused, or done, Music while a session exists, Files when the shelf holds rows — and otherwise falls back to the last feature used this session (a drop or picker, a Files action, a transport, the timer, the calendar, a tab visit, or the tray's Settings item).
- **Music Tab:** 148×148 square art on the left with a `12px` radius and no border. The right column (242px at the default width) stacks the title (15/600, up to two lines), the artist with the source app badge (`.music-app`, e.g. `· Spotify`), the 6px status dot, and a `22px` `Switch player` cycle button (`.music-cycle`) when `sessionCount > 1` on the same line, a seek slider with elapsed/total in 11px tabular digits, and the three transports, 16px apart and vertically centered against the art. Inside the Music tab (outside buttons, inputs, tabs, or slider), `Space` toggles play/pause and `←`/`→` seek ±5s. The seek slider is a 14px hit strip around a 4px rail with a 10px gold knob; it is a focusable `role="slider"`: drag, click, ←/→ (5s), Home/End, and each commit goes through `music.seek` to the helper, with a silent repaint of the last known position when the player refuses. The transport is a solid 38px circular primary play/pause with 16px gap to 30px flanking controls. No artwork shows the 48px star on the panel background — no gray tile. Nothing playing uses the designed empty state — mascot, `No music playing`, `Start playback in any app` — with no transport row, so the panel never shows dead controls. Loading uses skeleton lines.
- **Files Shelf:** `30px` top utility bar (`N files · Clears on quit` or `Removed · Undo` on the left; `Clear` → `Clear all?` on the right), `36px` flush rows separated by `1px` dividers, real `16×16` Windows file/folder icons extracted lazily with Lucide fallback (`16px` alert icon on missing rows), `34`-character middle-truncated filenames, flush-right `11px` size or `Folder` or soft `Missing` chip (readable muted filename with subtle strikethrough instead of all-red row text), and `24px` copy/remove buttons that replace the right-hand size slot on hover or focus with zero dead gap at rest. A missing row keeps only Remove; copy would fail. Double-clicking a healthy row opens it in its default app (`shell.openPath`). `Ctrl+V` pastes copied Explorer files (`CF_HDROP`) onto the shelf. Existing rows drag out with their real path; missing rows cannot be dragged, and the capsule itself still moves the window. Row hover is a solid `--surface-hover` fill. Pinned `30px` bottom footer with `Add files` (secondary) on the left and `Drag all` (secondary, starts a multi-file `startDrag` for all healthy rows) beside `Copy all` (primary gold) on the right, separated by a `1px` top border. Add files (and the empty state) opens the Windows file picker. A visible status line reports Added / Pasted / Removed / Copied / `Max 50`, a remove offers Undo for 5s, and quitting with rows asks before clearing them. `Drag all` and `Copy all` disable when every row is missing; Clear arms on first click (`Clear` → `Clear all?`). The empty state is a dashed drop well with an Add files button.
- **Timer Tab:** 28px preset chips, always visible when idle/custom, with 25 min selected by default; the custom mode shows a 1–999 minute inline field (persisted in `settings.json` as `customMinutes`, where `Enter` saves and starts immediately) with a `Set` chip below the chips; 40px digits; 12px note. The countdown face is fixed at the panel centre in every mode, presets sit at the top, and actions stay pinned to the bottom (`Start` when idle; `Pause` / `+1 min` / `Cancel` when running; `Resume` [primary] / `+1 min` / `Cancel` when paused, with muted digits and `Paused` note; `Start again` [primary] / `+5 min` / `Dismiss` when done), so starting, pausing, or cancelling never moves the digits. Done shows a 40px gold check plus `Time’s up`.
- **Calendar Tab:** Header with 28px left/right chevrons, clickable month/year title (`.cal-title`), transient `Copied` badge, and Today. Clicking the title toggles an inline 4×3 month grid (`.cal-months`, `44px` cells, current month `--primary`, selected border `--primary-text`) where the header chevrons step years (`Esc` or selecting a month returns to the day grid). Today is an active 28px control with foreground text, not a muted disabled-looking chip. The day view is a real table with seven columns, full weekday names as column headers, and a full date label on every current-month cell; clicking any current-month day copies `YYYY-MM-DD` and flashes `Copied` for `1.5s`. The first day of the week follows the Windows locale (Sunday fallback); two-letter locale weekday headers at 11px; only the weeks the month needs (five, or six when the month spills), padded with adjacent-month days, so days get a taller, calmer cell; today is gold.
- **Settings Tab:** Five 44px rows separated by 1px dividers, no row gap: Start with Windows switch, Shortcut as keycaps without an outer box (`Click the keys to change it`), chime volume as plain 12px text with −/+ and a test button, theme row naming the current `Dark` / `Light` mode beside the dark-mode switch, Reset position. 36×20 switch, 20px keycaps, 28px steppers with 8px radii.
- **Search:** `Alt+Space`, the header Search button, or the capsule right-click `Search` item opens the panel in search mode; a pill rest click or tray toggle opens the normal tabs. Search mode replaces the tab bar with a 32px field (`--control` fill, 8px radius, 14px search glyph, 13px text, `22px` clear button when non-empty, 2px `--ring` on focus) and one ranked list below: 32px flat rows with real `16×16` extracted app/file icons (`.search-icon`, Lucide fallback), 13px name with `<mark class="search-match">` highlighting in `--primary-text`, 11px muted folder path or `App` (or `Timer`/`Tab` for local `5m` and tab-jump commands), a `22px` hover/selected `+` shelf button on file/folder rows, the selected row in `--surface-hover`, and a cap of 8 rows (about seven visible; the arrows scroll). No motion: rows update in place on each keypress. An 11px muted note carries `indexing…`, keycap hints (`Enter Open · Shift+Enter Reveal · Ctrl+Enter Shelf · Esc Back`), or transient action feedback (`Added to Files`); empty, no-results, and helper-down states centre 13px muted text. `↑/↓` move, `Enter` opens, `Shift+Enter` reveals a file, `Ctrl+Enter` sends a file/folder to the Files shelf, `Esc` leaves search and restores the tab you came from; a second `Esc` closes the panel. Names and folder paths only, never file contents.

## 7. Motion, Typography & Code Architecture
- **Font Stack:** Inter variable vendored in `assets/fonts/` (fallback `Segoe UI Variable Text`, `Segoe UI`, `sans-serif`). Tabular numerals for timer and position digits.
- **Type Scale:** `11 / 12 / 13 / 15 / 40px` only. Capsule title 12/600, capsule digits 15/600, panel title 15/600, settings rows and calendar title 13, hints and row metadata 11, timer digits 40. No 10px text.
- **Spacing Scale:** `4 / 8 / 12 / 16px` (`--space-1`…`--space-4`). One 8px gap between panel body blocks; list internals use 4px.
- **Motion Scale:** 120ms capsule hover color and art/title fade, the music expansion snaps with no width animation, a 1.4s-delayed title marquee that pauses on hover, 150ms panel grow, 100ms press (`scale(0.96)`). Beam always runs its own motion and ignores `prefers-reduced-motion`, because this machine has Windows animations off and honoring it made the panel open read as a hard snap (decision 2026-10-29).
- **Public API:** `src/renderer/ui/index.ts` exports the pure HTML component functions (`pill`, `transportControls`, `panel`, `iconSprite`) and the bind helpers (`bindMarquee`, `bindPanelTabs`, `bindMusicSeek`, and the Files bindings). `middleTruncate` lives in `ui/shared/format.ts` and is not re-exported.
- **Code Architecture:** `ui/capsule/` owns the capsule, `ui/panel/` owns the shell and tab navigation, `ui/panel/tabs/` owns one module per tab, and `ui/shared/` owns escaping, formatting, icons, and the mascot path. `src/shared/ipc.ts` owns the 44 IPC channel names and the payload types shared by main, preload, and renderer.
- **Styles Architecture:** One file per component under `src/renderer/styles/`: `tokens.css`, `base.css`, `capsule.css`, `panel/shell.css`, `panel/body.css`, `panel/search.css`, `controls/buttons.css`, `controls/fields.css`, `controls/indicators.css`, and one file per tab under `tabs/`.

---

# PART 2: MARKETING WEBSITE (Post-v1 / Reference Only)

> [!NOTE]
> The marketing website is post-v1 and not part of the desktop app runtime or build. Never ship assets from `showcase/`.

## 8. Marketing Website Direction & Brand Identity
- **Design Theme:** Notion-like warm paper canvas (`#f7f7f5`) with white surfaces (`#ffffff`), 1px hairline dividers (`#e9e9e7`), and a `max-w-5xl` layout grid.
- **Type:** Inter (self-hosted variable, `site/public/fonts/InterVariable.woff2`) for all UI and body text, including numerals. Caveat (self-hosted, `site/public/fonts/Caveat.woff2`) for the two hand-drawn accents on the landing page: the hero aside and the demo hint. No system display faces and no mono.
- **Editorial Tone:** Calm lowercase copy punctuated with periods; short lines, clear voice: lowercase nav/footer links and section heads, sentence-case body, "bar" in visible copy (never "pill"), "See it live" on desktop, "Download" / "Download v0.1.1" linking the GitHub release asset, Windows 11 only. No claim the build does not prove.
- **Hero & Demo Stage:** Split hero on desktop (`lg:grid-cols-12`, pitch + single `Download for Windows 11` CTA on the left; live pill `<LiveDemo />` inside a `min-h-[364px]` stage on the right so opening to `452×316` causes zero layout shift), keeping `"go on, click the star."`, an instant-paint pill placeholder, and a soft radial glow (`site/demo/main.ts` `136×42` → `452×316`). Stacks cleanly below the centered pitch on mobile/tablet; on mobile (`< 640px`), the interactive iframe is omitted in favor of a cropped static panel preview (`?showcase=music`) and a Windows desktop notice with a copy-link action.
- **Feature Showcases & Proof Strip:** `what's inside.` leads with `Alt + Space search` (`?showcase=search&interactive=1` at native `1x` `420×284`), followed by a 2×2 grid of un-boxed real Beam UI frames (`music`, `files`, `timer`, `calendar` at native `1x` `420×284`, cropped cleanly with zero nested card boxes) directly on `#f7f7f5` paper, a borderless `quiet mode` row (`?showcase=quiet`), and a 3-column typographic proof row (`0` network requests, `~100 MB` memory, `Alt + Space`).
- **Demo audio:** two free-licensed local MP3s — Ovo (Arulo, Mixkit Free Licence) and Carti Bih (Arulo, Mixkit Free Licence) — played by a real `HTMLAudioElement` driving the pill and panel progress. Covers are generated 512px WebP demo art. No YouTube, no streaming, no external requests; credits live in `site/demo/public/CREDITS.txt`.
- **Hero lockup:** the star sits inside `meet [star] beam.` as an inline animated SVG (`site/src/components/brand.tsx`): the wink chevron and open eye blink on separate loops while the whole star bobs on a 4.6s loop and spring-spins on hover. Both motion loops respect reduced motion. The full-width sticky header (`bg-paper border-b border-hairline`) keeps `features`, `faq`, `changelog`, and `Download` accessible.
- **FAQ & Download:** `#faq` uses a 2-column desktop split (sticky intro left, 10 questions grouped into *Using Beam*, *Privacy & Offline*, and *Install & Trust* inside one `bg-surface` card on the right). `#download` uses a 2-column `bg-surface` card pairing the SmartScreen guidance and primary Download CTA with a 6-item spec grid and SHA-256 verification summary.
- **Small pages:** a branded `app/not-found.tsx` (`nothing here.`) exports as `404.html`. `/changelog` lists the dated preview work and links the journal. `sitemap.xml` and `robots.txt` are static exports, muted text measures 6.21:1 on paper, and internal `Link`s set `prefetch={false}` to avoid static-export RSC 404s.

### Marketing Web Tokens
| Token | Hex / Value | Purpose |
|---|---|---|
| `--paper` | `#f7f7f5` | Page background canvas |
| `--surface` | `#ffffff` | Buttons, inputs, raised controls |
| `--ink` | `#191918` | Primary text and headings |
| `--muted` | `#5f5c56` | Body copy, captions, secondary links |
| `--hairline` | `#e9e9e7` | 1px dividers and control borders |
| `--hover` | `#f1f1ef` | Hover fill for ghost controls |
| `--gold` | `#ffaa00` | Brand accent (matches the app's `--primary`) |
| `--blue` | `#2383e2` (tint `#d3e5ef`) | Music icon only |
| `--orange` | `#d9730d` (tint `#fadec9`) | Files icon |
| `--green` | `#448361` (tint `#dbeddb`) | Timer icon |
| `--purple` | `#9065b0` (tint `#e8deee`) | Calendar icon |
| `--red` | `#d44c47` | Error text only |

Notion tag colours are limited to the four tinted feature icon chips, never body text. Primary buttons are ink with white text; blue is not a primary colour. Text selection is a soft gold. The star bobs and tilts on a 4.6s loop and spins on hover; both are disabled under `prefers-reduced-motion`.

## 9. Mascot Suite & Vector Assets
Governed by installed skills [`svg-logo-designer`](file:///d:/Beam/.agents/skills/svg-logo-designer/SKILL.md) and [`illustration-style`](file:///d:/Beam/.agents/skills/illustration-style/SKILL.md):
- **Character:** **Puffy Chubby Star** — Honey Gold (`#FFAA00`) 5-point polar harmonic cubic Bézier spline with 10 perpendicular tangent handles ($C^2$ smooth curvature).
- **Format:** Pure vector SVG in `assets/mascot/` (`beam-mascot.svg`). Single canonical brand mascot across all views; the five retired `star-*` variants were deleted 2026-10-28.
- **Brand Lab:** retired 2026-11-15; the frozen `showcase/index.html` was deleted. `assets/mascot/beam-mascot.svg` is the only mascot source and `showcase/app-preview.html` is the canonical app preview.
