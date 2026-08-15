# TASKS.md — Ordered Build Plan & Tickets

## Approved redesign — ordered work (planned / in progress)
- [ ] `R1` Audit existing behavior; record which documented features are implemented, partial, or planned using evidence.
- [ ] `R2` Evaluate labelled navigation versus the icon rail for discoverability, accessibility, and compactness; decide contextual-open precedence and fallback for remembered views. A labeled rail is implemented in the shared shell and browser-tested; Windows sizing and remembered-view behavior remain unverified.
- [ ] `R3` Apply the approved light-token palette and Inter / Plus Jakarta Sans typography, with restrained orange and functional blue; implement the selected navigation and remembered last view.
- [ ] `R4` Add independent explicit opt-ins for clipboard and downloads monitoring for new and existing users, defaulting unset choices off; preserve existing data and verify upgrades, restart, and consent changes. **Blocked:** the unintegrated attempt has consent-transition races; do not integrate it as-is.
- [ ] `R5` Complete privacy controls for monitoring, retention, explicit confirmed clearing, and clipboard exclusions; verify disabling monitoring does not silently delete stored data.
- [ ] `R6` Complete and verify the features in [PRD.md](PRD.md) in dependency order, updating their status based on evidence.
- [ ] `R7` Update website copy and demos to identify sample data and simulated behavior, and verify claims against implemented functionality. Mobile guided preview and privacy wording are in progress. GitHub release v0.1.0 and its installer were verified; live integrations and installed-release behavior remain unverified.
- [ ] `R8` Run relevant automated and manual checks, including accessibility, data preservation, and website claims.

## R4 — Consent recovery tickets (ordered)
- [ ] `R4-1` Agree and implement the single-owner consent state model in [SPEC.md](SPEC.md), separating persisted user choice from confirmed monitor state; preserve existing data and default absent choices to off.
- [ ] `R4-2` After R4-1, serialize consent and unrelated settings updates; prove delayed responses cannot restore an older consent choice.
- [ ] `R4-3` After R4-1, gate clipboard reads at the native helper; confirm stop before reporting off, preserve revocation on failure, and suppress clipboard content copied during pause.
- [ ] `R4-4` After R4-1, gate Downloads scans and queued metadata reads; confirm stop, recover from helper failures, and avoid permanently caching an incorrect Downloads path.
- [ ] `R4-5` After R4-2–R4-4, implement understandable opt-in, stopping, active and failure states; reconcile monitors safely on startup and helper restart.
- [ ] `R4-6` After R4-5, independently review and test upgrade, concurrency, timeout, restart and data preservation. Native clipboard end-to-end testing requires separate approval.
