# Phase 1 — Complete and qualify the redesign

Status: in progress; Phase 1 authorized. See [plan](FEATURE-AUDIT-PLAN.md) for agreed direction and constraints.


- [ ] Review pill and panel fit, navigation, focus and reduced motion; document specific defects.
- [ ] Check every app screen with normal, empty, error and crowded sample states, including small displays.
- [ ] Review website pages, mobile layouts, demo labels and claims against current behavior.
- [ ] Fix reproduced redesign defects within approved scope; review the integrated diff and record unverified native states.

Acceptance: applicable app and website checks pass; sample and native evidence are distinguished, with gaps recorded.

Verification so far: app and site builds, typecheck, core tests and diff check pass. Vitest reports 40 passes and one Calendar network-refresh failure. Sample-data screenshots for six views and Today active states were inspected; website overflow checks passed at 390, 640 and 1024 CSS pixels. An isolated native run opened all six views and navigated from Settings to Music with Arrow Up. Windows scaling at 100%, 125% and 150%, small-display native fit, reduced motion and complete keyboard/focus coverage remain unverified.

Additional checks: native navigation passed Arrow Down across all tabs, wraparound, Home, End and Escape. Sample harness confirmed focus reaches each navigation tab with reduced-motion preference and emulated device pixel ratios 1, 1.25 and 1.5; this does not establish native Windows scaling or visible focus. Sample Calendar retry, clipboard failure and Today update-loop checks passed.

Grilling frontier: Select representative display resolutions during qualification based on supported Windows displays; record the actual resolutions tested.

