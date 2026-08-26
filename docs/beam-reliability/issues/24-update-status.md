# 24: Update status

**What to build:** Distinguish unchecked, current and failed update status.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Unchecked and failed checks are never labelled up to date.
- [ ] Successful checks and install states remain accurate.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Update status can say “Up to date” before a successful check or after a background failure. `src/main/services/updater.ts:136`, `src/ui/components/beam-shell/views/SettingsView.tsx:668`
