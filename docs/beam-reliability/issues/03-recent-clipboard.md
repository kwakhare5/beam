# 03: Recent clipboard

**What to build:** Make Paste recent choose the newest clipboard item regardless of pin ordering.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] An older pin does not override the newest item.
- [ ] Copy and paste actions use the same correctly selected item.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Today chooses the first pinned-first clipboard item as “recent”, which can be older than an unpinned item. `src/ui/components/beam-shell/views/TodayView.tsx:104`, `src/main/clipboard-service.ts:129`
