# 06: Timer completion

**What to build:** Deliver a timer completion once including after resume or deadline races.

**Blocked by:** None

**Status:** deadline races covered synthetically; sleep and resume not verified

- [x] Synthetic coverage for completion before pause, reset or replacement and across restart.
- [ ] Verify expiry through sleep and resume, including automatic monitor delivery.

**Audit evidence** (historical source locations; recheck before fixing): Timer deadline handling for pause, reset and replacement has synthetic regression coverage; actual Windows sleep and resume remain unverified. `src/main/services/timer-service.ts:91`
