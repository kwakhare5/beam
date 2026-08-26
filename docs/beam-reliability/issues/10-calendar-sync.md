# 10: Calendar sync

**What to build:** Isolate account and calendar failures during sync.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] A failed request reports an error without preventing unrelated accounts from syncing.
- [ ] Cached events are preserved for failed or incomplete results.
- [ ] Travel estimates and failures are represented accurately when calendar events are synced.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): A rejected event request can stop later accounts from syncing in that pass. `src/main/services/calendar-sync.ts:326`
