# TASKS.md — Ordered Build Plan & Tickets

## Approved execution phases
- [ ] `P1` Baseline the current worktree and retain regression repros; preserve existing user data and uncommitted work.
- [ ] `P2` Fix navigation as one coordinated flow: order native commands, snapshots and bounds; reliably deliver startup/reload search; verify contextual and remembered views, rapid switches and restart.
- [ ] `P3` Complete shell and screen redesigns, including applicable empty, loading, offline and error states.
- [ ] `P4` Complete website and demo redesign; check responsive layouts, simulated-action labels and claims.
- [ ] `P5` Inventory obsolete flows and callers; present additional specific deletion candidates before removing them.
- [ ] `P6` Review the full diff; run applicable tests and builds; check Windows startup, restart, keyboard, scaling and data preservation; document unverified behavior, then commit and push approved work.

### Navigation tickets — execute in order
- [ ] `N1` Convert existing startup, delayed-snapshot, contextual-search and stale-bounds repros into repeatable combined-flow checks, including valid renderer-driven view changes. A real Electron BrowserWindow repro confirms stale bounds; full renderer-to-main coverage remains open.
- [ ] `N2` Define authoritative navigation state and ordering across native commands, renderer snapshots and bounds; ensure stale updates cannot override newer commands.
- [ ] `N3` Deliver search requests across startup, reload and StrictMode without losing or replaying dismissed requests.
- [ ] `N4` Preserve contextual views, remembered views and Settings/search behavior under concurrent navigation and settings saves.
- [ ] `N5` Independently review the integrated protocol and run regression, build and applicable Windows restart checks; record remaining limits.

## Approved work — in order
- [ ] `R1` Reconcile uncommitted work; resolve remaining shortcut navigation findings and verify restart and data preservation. Sample checks pass for idle-pill startup, search preserving the open view, and Settings dismissing search. Native startup search loss, a delayed snapshot overwriting a newer command, and stale bounds overwriting a newer view remain reproduced and unfixed; Windows restart and data preservation remain unverified.
- [ ] `R2` Complete the feature inventory and cleanup audit. Removed the approved unused clipboard helper, 15 unused React imports, and two unused prepared statements; present further deletion candidates before removing them.
- [x] `R3` Show a clickable visual direction using sample data: app shell, representative screens, website landing page and mobile layout.
- [ ] `R4` Redesign the app foundation: pill, panel, navigation, search and shared controls, preserving behavior and data. Shell styling started; Windows fit remains unverified.
## App screens — cover applicable normal, empty, loading, offline and error states; run relevant checks for each
- [ ] `R5-1` Today and timer. Active meeting, music or alert now has the main area, with timer controls at the side and quick actions below. The meeting-alert update loop was reproduced and fixed; sample repro passes. Offline and real Windows behavior remain unverified.
- [ ] `R5-2` Calendar. Next-event and agenda styling updated; normal sample layout inspected. Calendar and Today now show sync failures in cached and empty sample repros; layout and independent review remain open.
- [ ] `R5-3` Files, Shelf and Downloads. Guidance updated; normal sample layout inspected. Review found loading and read failures may appear as empty lists; reproduce and address.
- [ ] `R5-4` Clipboard. Paste/Copy controls and guidance updated; normal sample layout inspected. False and rejected Copy/Paste results now show failure in sample repros. Native bridge can still report success without a paste target; loading failures may appear empty. Both remain open.
- [ ] `R5-5` Music. Session and optional-connection labels updated, including the Premium requirement in the empty state; normal sample layout inspected. Review found playlist failures may appear as an empty library; reproduce and address.
- [ ] `R5-6` Settings. Labels and monitoring explanation updated; normal sample layout inspected, behavior unverified.

## Website — verify sample-data and simulated-action labels where applicable
- [ ] `R6-1` Landing page. Hero and mobile sample preview updated; page overflow checks pass at 390px, 640px and 1024px, and the Files walkthrough fits at 1024px. Privacy claim corrected; quick commands now use the same breakpoint as the interactive panel. Visual review and remaining claims need verification.
- [ ] `R6-2` Demo and mobile guided preview. Sample-data labels, mobile controls and example cards added; responsive keyboard and width repros pass, and demo copy/open actions no longer access browser APIs. Spotify Settings sample status and actions are labeled; visual layout and remaining action review remain open.
- [ ] `R6-3` About. Visual refresh started; mobile layout needs verification.
- [ ] `R6-4` Privacy. Visual refresh started and website analytics disclosed; 390px page overflow check passed, other layout and claims need verification.
- [ ] `R6-5` Changelog. Visual refresh started; mobile layout and claims need verification.

## Integrated verification — record anything not verified
- [ ] `R7-1` App and website builds, tests and review. Typecheck, 40 tests, both builds and diff check passed for the local working tree; review findings remain open.
- [ ] `R7-2` Windows behavior and restart.
- [ ] `R7-3` Keyboard focus, scaling, smaller displays and reduced motion.
- [ ] `R7-4` Data preservation.
- [ ] `R7-5` Website claims. Removed an unverified perpetual-pricing claim; release availability and remaining claims still need checking.

## Feature improvement
- [ ] `R8` Audit each documented feature as working, partial or planned, including monitoring, privacy, calendar, search, files, clipboard, music and timers. Known gap: clearing clipboard history currently removes pinned clips despite the PRD's preserve-by-default requirement. Review also flagged a possible clipboard Enter double-action; the first sample-data reproduction did not reproduce it.
- [ ] `R9` Propose ordered feature and UX improvements from the audit; implement the approved scope and verify installed-release behavior, integrations and website claims where permitted.
