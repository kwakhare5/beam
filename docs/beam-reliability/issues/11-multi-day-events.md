# 11: Multi-day events

**What to build:** Show events on every calendar day they cover.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Multi-day and all-day events appear on each covered day.
- [ ] Exclusive end dates and local date boundaries are handled correctly.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Multi-day events appear only on their start date in the agenda. `src/ui/components/beam-shell/views/CalendarView.tsx:147`
