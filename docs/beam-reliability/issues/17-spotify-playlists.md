# 17: Spotify playlists

**What to build:** Load all playlists and preserve partial results on failure.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Pagination loads all available playlists.
- [ ] A partial failure retains loaded playlists and marks the list incomplete.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Only the first ten Spotify playlists are requested. `src/main/services/music-service.ts:238`
