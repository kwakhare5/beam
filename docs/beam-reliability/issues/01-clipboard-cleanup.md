# 01: Clipboard cleanup

**What to build:** Report failed image removal and retain enough information for retry.

**Blocked by:** None

**Status:** implemented with synthetic coverage; native recovery not verified

- [x] Synthetic coverage for failed deletion, retry and pinned history.
- [x] Clearing reports incomplete deletion and retains retry metadata.
- [ ] Verify recovery in a native app with synthetic data.

**Audit evidence** (historical source locations; recheck before fixing): Clipboard image cleanup now reports failures and keeps retry metadata; native recovery and real data remain unverified. `src/main/clipboard-service.ts`
