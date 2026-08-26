# 26: Demo presets

**What to build:** Preserve the open preview when choosing a preset.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Selecting any preset including the current one keeps an open preview open.
- [ ] Demo actions remain simulated.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Selecting a preset closes the open preview, including when selecting the current preset. `site/src/lib/web-host.ts:445`
