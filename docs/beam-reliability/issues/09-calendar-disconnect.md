# 09: Calendar disconnect

**What to build:** Prevent in-flight sync from restoring disconnected account events.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Disconnect prevents pending work from recreating account data.
- [ ] Other accounts and their cached events remain intact.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Disconnect can race an in-flight sync, allowing deleted account events to be inserted again. `src/main/services/calendar-sync.ts:246`, `src/main/services/calendar-sync.ts:282`
