# Beam — Product Requirements

Beam is a local-first Windows 11 utility with a floating Pill and compact Panel for Search, Calendar, Files (Shelf + Downloads), Clipboard, Focus Timer, and Music (Windows media + optional Spotify). Its website presents the product and an interactive sample-data preview.

## Core requirements
- Match Beam's calm, tactile visual system across both app and website using shared tokens (`src/ui/styles/tokens.css`).
- Start clipboard and Downloads monitoring automatically after launch/restart, explained clearly in Settings and a skippable first-run note (never blocking Today).
- Preserve keyboard access, visible focus, scaling, and reduced motion.
- Keep website demos clearly labeled as sample data with simulated actions.

## Features
- **Pill & Panel:** Dark resting Pill above the taskbar; opens last view (default Today) or active alert/media/file view. `Alt+Space` opens Search over the current screen.
- **Today:** Compact 2-column overview (Next Event, Focus Timer) plus recent clip/file activity.
- **Calendar:** Upcoming events from connected accounts or offline cache, meeting Join links, single-at-a-time alerts, meeting titles hidden on Pill by default.
- **Files:** Shelf stores file references only (never deletes originals); Downloads tracks recent files from the Windows Downloads folder.
- **Clipboard:** Local text/image history with clear Copy and Paste actions, pins preserved when clearing, app exclusions, and copy-fallback on paste failure.
- **Focus Timer:** Quick presets (`5m`, `15m`) and a `Start` button (25m) surviving sleep and restart.
- **Music:** Compatible Windows media controls without Spotify sign-in; optional Spotify connection with Premium requirement explained.
- **Settings:** Flat grouped sections (General, Accounts, Clipboard & Files, Updates) with shortcuts in General and custom OAuth credentials under an Advanced toggle.
