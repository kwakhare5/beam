# 07: Alert join

**What to build:** Keep alerts visible and report unsuccessful meeting joins.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [x] Synthetic coverage rejects a stale alert ID without dismissal.
- [ ] Missing links or failed opening do not report success or dismiss the alert.
- [ ] A successful join dismisses the intended alert.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Alert Join can dismiss and report success without a URL or successful opening. `src/main/services/alert-service.ts:138`
