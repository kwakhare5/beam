# 16: Spotify disconnect

**What to build:** Prevent in-flight refresh from restoring credentials after disconnect.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] A late refresh cannot recreate a disconnected session.
- [ ] Reconnecting explicitly still works.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Disconnect can race an in-flight Spotify token refresh, which may save credentials again. `src/main/services/music-service.ts:229`, `src/main/services/music-service.ts:317`
