# 27: Demo timer

**What to build:** Match app timer pause, resume and completion in the demo.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Pause and resume preserve elapsed time and completion occurs once.
- [ ] All demo actions use sample data and remain simulated.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): The demo timer can restore elapsed time on resume and has no timer-completion monitor. `site/src/lib/web-host.ts:176`
