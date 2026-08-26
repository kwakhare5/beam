# 25: Helper health

**What to build:** Expose monitoring failures and recovery for the native helper.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Clipboard, fullscreen and music failures are visible.
- [ ] Recovery retries when possible and reports restored health.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Native-helper watcher failures are logged but not exposed as app health. `native/BeamBridge/Program.cs:19`, `src/main/index.ts:118`
