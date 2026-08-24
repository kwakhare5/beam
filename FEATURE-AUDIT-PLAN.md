# Beam feature audit and improvement plan

Status: discussion draft, not approval to implement. The redesign is in progress and the audit is partial. Requirements describe intended behavior, not proof of current behavior. Preserve the existing uncommitted work and user data. No files or features are approved for deletion by this document.

## Agreed direction

- Consider combining or removing features if evidence supports it; present each removal separately for approval.
- Prioritize data preservation and core flows, then usability and cleanup; combine cleanup with related feature work where useful.
- Ordinary clipboard clearing preserves pinned clips; a separately confirmed choice can clear everything.
- Aim for account connection without users obtaining developer credentials. Provider requirements, architecture and costs remain open and require a separate decision.
- Explain monitoring on first launch and allow optional setup to be skipped. Explain travel data sharing before optional setup; travel reminders stay off until configured.
- Explain failures and offer relevant recovery. Changing a demo preset keeps the preview open; selecting the current preset leaves it unchanged.
- Split or deduplicate code for a concrete maintainability, testability or behavior benefit, not file size alone.
- Use a defined display/scaling acceptance matrix; independently verified data-protection fixes may precede redesign qualification.
- Clear-all confirmation names pinned items and their count; monitoring failures remain visible until recovery.
- Actionable alerts take priority on Today; retain prior connected-service results with a stale label when refresh fails.
- Use one dismissible first-run explanation and show travel-sharing disclosure beside the address field before saving.
- Perform directly necessary cleanup alongside features, followed by a cross-cutting pass; review test-only exports individually.
- Check the compact panel at 100%, 125% and 150% Windows scaling, including a small display and a standard desktop.
- Show monitoring failure persistently in its relevant view and Settings, with a brief initial notification.
- Without an actionable alert, show an imminent meeting ahead of music on Today; otherwise show active music.
- Dismissing the first-run explanation opens Today; account and travel setup remain optional in Settings.
- If clipboard contents change while clear-all confirmation is open, refresh the count and require confirmation again.
- A meeting is imminent from 15 minutes before its start until it ends; actionable alerts still take priority.
- Show the first-run explanation again only after a material change to monitoring behavior, not ordinary updates.

## Phases

- [ ] [Phase 1 — Complete and qualify the redesign](PHASE-1.md)
- [ ] [Phase 2 — Data protection and navigation](PHASE-2.md)
- [ ] [Phase 3 — Feature-by-feature usability and reliability](PHASE-3.md)
- [ ] [Phase 4 — Setup, privacy and website demo](PHASE-4.md)
- [ ] [Phase 5 — Untangling and cleanup](PHASE-5.md)

## Evidence and constraints

- `npx vitest run src/main/__tests__/calendar-sync.test.ts`: 5 passed, 1 failed; network failure is reported as expired sign-in.
- Clipboard clear currently deletes pinned items; Settings discloses this. See `src/main/clipboard-service.ts` and `src/ui/components/beam-shell/views/SettingsView.tsx`.
- The demo host closes the panel on preset selection. See `site/src/lib/web-host.ts`.
- Today music visibility at actual panel size, live accounts, native startup/restart and full accessibility are not verified in this audit.
- `searchClipboardItems` has test and barrel-export references but no other references found in `src` or `site/src`; it is a review candidate, not approved for deletion.
- No live account, paid external call, deployment, data deletion, new dependency or schema change is authorized by this draft.
