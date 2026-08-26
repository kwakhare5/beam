# 15: Windows track selection

**What to build:** Make selectable Windows media rows perform a meaningful action.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Selecting a Windows media row is not a silent no-op.
- [ ] Search and Music view agree on the action.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Selecting a Windows media track row does nothing because selection accepts only Spotify URIs. `src/ui/components/beam-shell/views/MusicView.tsx:68`, `src/main/services/music-service.ts:179`
