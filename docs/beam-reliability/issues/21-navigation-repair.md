# 21: Navigation repair

**What to build:** Implement the reviewed navigation ownership design.

**Blocked by:** 20: Navigation design

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Latest deliberate navigation survives delayed bounds and state messages.
- [ ] Integrated regressions cover startup, overlapping actions and window sizing.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Bounds messages can change the active tab, creating a stale-navigation risk. `src/main/window-manager.ts:248`
