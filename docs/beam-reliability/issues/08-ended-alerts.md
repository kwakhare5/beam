# 08: Ended alerts

**What to build:** Expire meeting and travel alerts when the event ends.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Ended alerts disappear even when snoozed.
- [ ] Unrelated timer and future alerts are preserved.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Ended calendar alerts depend on a later calendar rebuild, which a failed sync can delay. `src/main/services/calendar-sync.ts:431`
