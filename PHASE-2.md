# Phase 2 — Data protection and navigation

Status: discussion draft; not approval to implement. See [plan](FEATURE-AUDIT-PLAN.md) for agreed direction and constraints.


- [x] Protect pinned clips during normal clearing; add separately confirmed clear-all with stale-snapshot protection and verify text/image retention across database reopen.
- [ ] Reproduce failed clipboard copy/paste and establish what was actually copied; provide accurate recovery without claiming success prematurely.
- [ ] Reproduce saved-view races, startup hydration and overlapping saves; define one owner for state before fixing.
- [ ] Reproduce panel bounds, repeated search, contextual views and tray Settings interactions; test the integrated sequences.
- [ ] Verify monitoring at startup and helper restart using controlled sample data; preserve user data and report failure states.

Acceptance: targeted regression checks cover each reproduced defect, pinned and unpinned data survive the intended paths, and navigation state and window bounds agree in tested sequences.

Grilling frontier: None identified; investigate further while detailing and verifying behavior.

