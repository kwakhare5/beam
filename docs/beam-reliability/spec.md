# Beam reliability spec â€” draft

## Problem Statement

Beam can miss alerts, misreport actions, retain clipboard images after a failed clear, or show stale account and monitoring state. Navigation, app controls, and the website demo have additional correctness and accessibility risks. The audit findings are static observations, not proof that every failure has been reproduced.

## Solution

Make each affected action honest, recoverable, and consistent across the app and sample-data website demo. Preserve existing data, features, and tests. Reproduce each bug before fixing it, and separately review the navigation design before implementation because previous fixes failed twice.

## User Stories

1. As a Beam user, I want clipboard clearing to report incomplete file removal, so that I know when images may remain.
2. As a Beam user, I want failed cleanup to remain retryable, so that I can finish removing history.
3. As a Beam user, I want paste to distinguish copied from actually pasted, so that I can recover from failure.
4. As a Beam user, I want unsupported clipboard images reported, so that missing history is understandable.
5. As a Beam user, I want Paste recent to choose the latest item, so that pins do not change its meaning.
6. As a Beam user, I want alerts to appear while the panel is closed, so that reminders are not missed.
7. As a Beam user, I want a missed timer completion shown once after resume, so that I know it finished.
8. As a Beam user, I want ended meeting and travel alerts removed, even if snoozed, so that stale alerts do not persist.
9. As a Beam user, I want failed meeting joins to keep the alert visible and show an error, so that I can retry.
10. As a Calendar user, I want disconnect to invalidate in-flight work, so that removed events do not return.
11. As a Calendar user, I want another account's sync to continue after one request fails, so that one failure does not hide unrelated events.
12. As a Calendar user, I want multi-day events on each covered day, so that my agenda is complete.
13. As a Calendar user, I want recognized meeting links offered as Join and other links clickable as ordinary links, so that travel events are not misclassified.
14. As a Calendar user, I want travel estimates and failures represented accurately, so that I can make a reliable leave decision.
15. As a Beam user, I want to enter custom credentials even on first setup, so that accounts can be connected without bundled credentials.
16. As a Spotify user, I want disconnect to invalidate pending refreshes, so that credentials do not reappear.
17. As a Spotify user, I want all playlists loaded, so that my library is complete.
18. As a Spotify user, I want partial playlists retained and marked incomplete after failure, so that I can use what loaded.
19. As a music user, I want playback and loading failures shown, so that refused actions are clear.
20. As a music user, I want selectable Windows media rows to perform their stated action, so that selecting them is not a no-op.
21. As a Beam user, I want failed monitoring shown and retried when possible, so that clipboard, downloads, fullscreen and music status is trustworthy.
22. As a Downloads user, I want the actual Downloads folder and recovered monitoring, so that recent files appear.
23. As a file user, I want truthful open, reveal and copy errors, so that I know whether an action worked.
24. As a Beam user, I want navigation and window bounds to follow my latest intended view, so that stale updates cannot switch or resize it incorrectly.
25. As a keyboard user, I want a row to activate once and tabs to support expected navigation, so that actions are predictable and accessible.
26. As a Beam user, I want update status to distinguish unchecked, current and failed, so that I do not mistake an unknown state for success.
27. As a demo visitor, I want choosing a preview preset to preserve the open preview, so that I can continue exploring.
28. As a demo visitor, I want timer pause, resume and completion to match the app, so that the preview is representative.
29. As a demo visitor, I want every action to remain simulated, so that no real data or account is affected.

## Implementation Decisions
- Prioritize the app UI, then website, then remaining reliability work, except serious data-loss risks and broken core actions, which take immediate priority. Fix confirmed problems affecting normal use; defer speculative edge cases until reproduced or directly blocking the UI.
- Preserve existing features and user data unless removal is explicitly agreed. If a broken action cannot be fixed promptly, leave it visible but disabled with a brief explanation and record it for rebuilding.
- Keep Paste and Copy as separate visible clipboard actions. On failed paste, leave the panel open and explain whether copying succeeded.
- Keep timer and meeting alerts; disable an unreliable alert action rather than remove the alert. Keep Calendar, Windows media controls and optional Spotify; disable only specific actions that cannot work reliably.
- Keep Shelf and Downloads. Show monitoring failures and retry where possible instead of removing Downloads.
- Keep Calendar and Spotify connections; show clear sync and disconnect errors and fix confirmed problems without requiring live-account tests.

- Cover all 26 findings and related behavior directly required by the agreed decisions; investigate static risks before treating them as reproduced bugs.
- Use explicit outcome and recovery states across the relevant service, host and UI boundaries. Failed image cleanup must retain enough information for retry without claiming success.
- Invalidate in-flight account work on disconnect. Preserve available playlist results if later pagination fails and report incompleteness.
- Identify known meeting providers for Join; retain other links as ordinary links. Remove meeting and travel alerts when their events end.
- Surface monitoring failures and retry when possible. Preserve bundled credentials while allowing first-time custom configuration.
- Navigation requires a reproduced integration failure and an independently reviewed ownership design before implementation; do not layer another speculative fix.
- Keep website actions simulated. Preserve existing schema and dependencies unless separately approved.

## Testing Decisions

- Reproduce bugs and write failing behavior tests before fixes; test through existing public interfaces and the highest useful host or service boundary, not internal implementation details.
- Exercise clipboard recovery, alerts and timers, account races, monitoring, navigation integration, calendar, music, file feedback, settings, keyboard, accessibility and demo behavior with synthetic data.
- Existing service tests, host-adapter tests and core behavior tests are prior art. Add a new seam only when an existing public boundary cannot exercise the behavior.
- Tests and builds are authorized. No live accounts, real user data, external service calls or paid calls.
- Synthetic tests and builds do not establish native end-to-end behavior, full accessibility, live provider interoperability, real clipboard behavior, layout and links, or the published website. The GitHub release and installer links returned HTTP 200 on 2026-12-21; the installer was not run.
- The last recorded synthetic checks passed: 63 Vitest tests, 10 core tests, typecheck and site build. Test cleanup is tracked in `docs/test-cleanup/issues/`.

## Out of Scope

Deployment, push, publishing, real user data, deleting existing tests or unrelated features, and unapproved dependency or schema changes.

## Further Notes

Work priority is privacy and missed alerts, account races and monitoring, navigation design, remaining app behavior, then website parity; ticket numbers are not execution order. Actual blocking edges should reflect genuine dependencies, not priority alone. The user approved the proposed test seams and ticket breakdown.
