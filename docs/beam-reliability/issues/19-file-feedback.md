# 19: File feedback

**What to build:** Report open, reveal and copy outcomes accurately.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Failures do not claim success or incorrectly assert a file is missing.
- [ ] Successful actions retain clear confirmation.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Copy-path feedback ignores its result; an open failure is reported as missing even for an existing file. `src/ui/components/beam-shell/useBeamShellController.ts:527`
