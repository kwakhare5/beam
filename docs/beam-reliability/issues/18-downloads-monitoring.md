# 18: Downloads monitoring

**What to build:** Handle monitoring failures and recover the correct Downloads folder.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Watcher and scan failures surface and retry when possible.
- [ ] A recovered helper can resolve a redirected Downloads folder.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Downloads watchers lack error listeners; scheduled scans lack rejection handling; failed initial folder resolution caches the fallback. `src/main/downloads-service.ts:51`, `src/main/downloads-service.ts:150`
