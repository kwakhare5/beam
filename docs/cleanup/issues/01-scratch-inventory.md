# 01: Inventory scratch artifacts

**Status:** top-level inventory complete; no deletion approved.

Decision: propose exact paths for clearly unused or generated files before removal; preserve uncertain files, visual evidence and user data. The latest review found no new conservative deletion candidates.

Defer uncertain scratch-file deletion until after the UI work.

`.scratch` contains browser profiles, screenshots, logs, reproduction scripts, `navigation-context.patch`, `redesign-spec.md`, and `HANDOFF.md`. With approval, removed generated `window-public-build` and `window-repro-build`; their sources and Vite configurations remain. Scripts explicitly reference several profiles; profile contents were not read. Preserve the handoff, patch and navigation reproductions; `redesign-spec.md` is uncertain. Present exact paths for further deletion approval; do not inspect or delete real user data.

Potentially reproducible screenshots (scripts identified, not rerun): `direction-real-mobile.png`, `direction-real-mobile-website.png`, `layout-calendar.png`, `layout-clipboard.png`, `layout-files.png`, `layout-music.png`, `layout-settings.png`, `layout-today.png`, `color-app.png`, `color-site.png`, `color-test.png`, `today-layout.png`, `today-alert_meeting.png`, `today-now_playing.png`, `today-timer.png`. Keep them until the parallel visual review no longer needs them; deletion requires approval. Other direction screenshots and the three logs have no verified regeneration path.
