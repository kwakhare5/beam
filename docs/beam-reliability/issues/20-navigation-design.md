# 20: Navigation design

**What to build:** Reproduce navigation races and review ownership before implementation.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Integrated synthetic reproduction captures the unresolved behavior.
- [ ] An independently reviewed ownership design is accepted before repair; stop after repeated failed fixes.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Bounds messages can change the active tab, creating a stale-navigation risk. `src/main/window-manager.ts:248`

An earlier Electron reproduction reported Files width 614px instead of 648px after stale bounds; see `.scratch/window-repro-stderr.txt`. Full navigation remains unverified.
