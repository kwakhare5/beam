# 23: Segmented tabs

**What to build:** Make segmented tabs accessible by keyboard.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Arrow keys and focus behavior match the tab pattern.
- [ ] Selection and panel semantics are exposed correctly.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Segmented tabs lack arrow-key navigation and a selected-tab-only tab stop. `src/ui/components/ui/SegmentedTabs.tsx:36`
