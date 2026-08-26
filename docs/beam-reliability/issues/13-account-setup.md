# 13: Account setup

**What to build:** Allow first-time custom credentials while preserving bundled credentials.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] A user can enter and clear custom credentials on a fresh setup.
- [ ] Bundled credentials continue to work when no override is supplied.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): First-time custom credentials cannot be entered through Settings unless a custom credential already exists. `src/ui/components/beam-shell/views/SettingsView.tsx:358`
