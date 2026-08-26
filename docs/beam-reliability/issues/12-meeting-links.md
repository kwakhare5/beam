# 12: Meeting links

**What to build:** Distinguish recognized meeting links from ordinary event links.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Recognized providers offer Join; other links remain clickable without a misleading Join action.
- [ ] Physical events retain travel routing when appropriate.
- [ ] Replace the generic-HTTPS meeting expectation with tests for recognized providers and ordinary links as part of the behavior fix; do not remove coverage first.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Generic HTTPS links can be classified as meeting links and prevent travel routing. `src/core/calendar-logic.ts:52`, `src/main/services/calendar-sync.ts:373`
