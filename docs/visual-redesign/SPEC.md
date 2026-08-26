# Beam visual redesign specification

## Problem Statement
Beam's app and website need a more coherent, polished visual experience while staying recognizable, practical, and faithful to their existing behavior.

## Solution
Use Notara as a reference for hierarchy, spacing, and product storytelling, not as a design to copy. Make the app calm and compact; make the website more expressive while preserving its existing fonts and pixel-pop colors.

## User Stories
1. As a user, I want clear navigation so that I can reach a view quickly.
2. As a user, I want a compact panel so that Beam supports quick tasks.
3. As a user, I want readable controls and consistent states so that I know what to do.
4. As a user, I want Today, Calendar, Files, Clipboard, Music, and Settings to feel coherent so that moving between them is easy.
5. As a keyboard user, I want accessible navigation and focus so that I can use Beam without a mouse.
6. As a visitor, I want to understand Beam at a glance so that I can decide whether it is useful.
7. As a visitor, I want focused feature visuals so that I understand what each tool does.
8. As a visitor, I want an interactive demo with sample data so that I can try Beam without connecting accounts.
9. As a mobile visitor, I want a touch-friendly demo and readable layout so that I can explore Beam on my phone.
10. As a user sensitive to motion, I want reduced motion respected so that the experience is comfortable.
11. As a returning user, I want existing features and data preserved so that a visual redesign does not disrupt my work.

## Implementation Decisions
- Work in visible batches: app shell and Today first, then remaining app views, then the website. Give a brief progress update after each batch.
- Keep the labeled navigation rail and improve its clarity and spacing unless testing establishes that another option is necessary. The separate navigation reliability design gate still applies to race repairs.
- Preserve every current feature and user data unless removal is explicitly agreed. If a broken action cannot be fixed promptly, keep it visible but disabled with a short explanation, and record it for rebuilding.
- Fix serious data-loss risks and broken core actions immediately. Address other confirmed normal-use problems; defer speculative edge cases until reproduced or directly blocking the UI.
- Refine existing website pages and the sample demo rather than rebuilding them from scratch.
- Keep the demo interactive with sample data. Fix actions that do not match the app, or disable the affected action with an explanation.
- Make local commits as work progresses; pushing and deployment still require separate approval.
- Audit the running native app, all views, and the website at desktop and mobile sizes before choosing exact changes; distinguish findings from assumptions.
- Refine or replace the navigation rail based on clarity and compactness; do not replace it merely for novelty.
- Retain the website's existing fonts and pixel-pop colors. Keep the app primarily calm and neutral with purposeful accents.
- Preserve features, behavior, data, keyboard access, visible focus, and meaningful error and empty states. No backend, schema, or dependency changes are in scope.
- Keep the website demo interactive with clearly labeled sample data and simulated actions; provide a touch-friendly mobile experience.
- Use existing shared app and demo UI where appropriate. Any behavior defect discovered is reported separately, not silently folded into the visual redesign.
- Use subtle, quick motion and respect reduced-motion preferences. Do not imply unfinished features work.

## Testing Decisions
- Check each finished screen's main actions, keyboard access and layout using sample data. Real accounts and system data require separate approval.
- A screen is done only when its sample-data layout, main actions and keyboard access work, not merely when its appearance is refined.
- Prefer observable behavior through the native app and website demo, including navigation, keyboard access, states, responsive fit and demo labeling; avoid tests of internal styling details.
- Preserve existing behavior tests and add targeted regression tests only where necessary. Existing service and demo-host tests are prior art; run applicable project checks.
- Check real native window behavior separately from the simulated website demo. Record what was and was not tested.

## Out of Scope
New features, behavior changes, data deletion, schema changes, new dependencies, deployment, and copying Notara's branding or design. Website font and pixel-pop palette changes are excluded.

## Further Notes
The earlier visual inspection covered portions of the website and its embedded preview; the running native app and mobile layouts require the audit. App work precedes website work where the latter depends on app visuals. Each ticket is independently reviewable; implementation requires approval of the spec and ticket breakdown.
