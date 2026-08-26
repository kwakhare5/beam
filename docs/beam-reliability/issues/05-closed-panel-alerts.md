# 05: Closed-panel alerts

**What to build:** Show due alerts even when the panel is closed.

**Blocked by:** None

**Status:** partially implemented; verification and review findings remain open

The renderer clock is refreshed on alert updates and initial load, ignores an older initial list after a newer update, and ticks while alerts are pending. Synthetic Electron probes showed the alert and fake chime for delayed-list, late-list and snooze-expiry cases; the scratch runner is not a durable regression test and its exit rule does not catch every silent failure. Queued order, a collapsed panel, muted and real audio remain unverified. Review also identified a pre-existing risk that Snooze or Dismiss can act on a different alert if priority changes before the click; reproduce and address separately.

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] A future alert appears and sounds as configured while the panel is closed.
- [ ] Snoozed and queued alerts activate at the right time.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Alerts can remain invisible while Beam is closed because the renderer clock can stop before an alert becomes due. `src/ui/components/beam-shell/useBeamShellController.ts:262`, `src/ui/components/beam-shell/hooks/useAlertQueue.ts:34`
