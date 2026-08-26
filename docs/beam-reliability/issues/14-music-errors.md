# 14: Music errors

**What to build:** Report failed music playback and playlist loading.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Playback and loading failures are visible without false success.
- [ ] Successful Windows and Spotify actions remain functional.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Windows media command failures, playlist failures and most Spotify playback HTTP failures are not surfaced. `src/main/services/music-service.ts:148`
