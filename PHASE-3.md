# Phase 3 — Feature-by-feature usability and reliability

Status: discussion draft; not approval to implement. See [plan](FEATURE-AUDIT-PLAN.md) for agreed direction and constraints.


- [ ] Calendar: distinguish network failure from expired authorization; retain cached events and explain recovery.
  - Refresh network and provider failures no longer report expired sign-in; a rejected refresh grant does. Synthetic service tests cover these cases and cached-event retention. Live accounts and recovery after reconnect are not verified; this ticket remains open.
- [ ] Calendar: examine multiple accounts, upcoming/all-day ordering, Join, stale events and ended-alert expiry.
- [ ] Today: inspect active-item priority, timer and music controls in constrained and error states.
  - Synthetic renderer repro at 11:40 shows playing music as the hero despite an 11:45 meeting. This hides the agreed imminent-meeting priority; adjust priority and check the renderer again. Constrained native layout remains unverified. No deletion candidate identified.
- [ ] Timers and alerts: check sleep, restart, one-time completion, priority, snooze and dismissal.
- [ ] Shelf: check missing references, clear safety, undo, copy and drag; verify originals remain untouched.
- [ ] Downloads: check automatic monitoring, incomplete files, source labels, failures and narrow layouts.
- [ ] Clipboard: check exclusions, pinning, search, keyboard actions and empty states.
- [ ] Music: check Windows sessions, optional Spotify setup, search, playback and failure feedback.
- [ ] Search: check grouping, clear actions, keyboard navigation, temporary filters and query privacy.
- [ ] For each feature, record current behavior and evidence, gaps, user impact, proposed change, tests and any deletion candidate before implementation.

## Investigation notes

- Calendar: `src/main/services/calendar-sync.ts` retains cached events for failed refreshes; list and event pagination need incomplete-result checks to avoid erasing unseen events. Service tests use synthetic accounts. Live reconnect and ended-alert expiry are unverified. No deletion candidate.
- Today: `src/ui/components/beam-shell/views/TodayView.tsx` gives alerts priority; the synthetic renderer repro checks meeting/music boundaries. Native constrained layouts and error states remain unverified. No deletion candidate.
- Timers and alerts: `src/main/__tests__/timer-alert-service.test.ts` covers persistence, completion and queue actions. `AlertService.join` opens the supplied URL before confirming the alert exists and may dismiss another alert; a stale click can affect the wrong meeting. Reproduce at the service boundary and use the stored alert. Actual sleep/wake and end-of-event expiry are unverified. No deletion candidate.
- Shelf: `src/main/__tests__/shelf-service.test.ts` covers missing items, copying, removal, restore and clear. Native drag and preservation of originals across interactive actions remain unverified. No deletion candidate.
- Downloads: `src/main/__tests__/downloads-service.test.ts` covers filtering, source grouping and debounce. A missing directory at startup may never gain a watcher; reproduce before changing recovery. Native monitoring and narrow layouts remain unverified. No deletion candidate.
- Clipboard: `src/main/__tests__/clipboard-service.test.ts` covers capture exclusions and pin/clear paths. Native copy/paste failure recovery remains open in Phase 2; interactive search and keyboard coverage is incomplete. No deletion candidate.
- Music: The unused Spotify search path has been removed; Spotify connection, playlists and playback remain. Live Spotify and Windows media sessions remain unverified.
- Search: `src/core/__tests__/core.test.ts` covers grouped results. The `> clear shelf` command calls `clearShelf()` directly, bypassing the Shelf view's confirmation; reproduce with demo-only data and route it through confirmation. Interactive filters and query privacy remain unverified. No deletion candidate.

Acceptance: each feature has targeted behavior checks and an explicit record of live or offline scenarios not verified. Existing tests are not weakened or deleted.

Grilling frontier: None identified; investigate further while detailing and verifying behavior.

