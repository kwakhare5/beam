# 22: Keyboard rows

**What to build:** Prevent duplicate or wrong row activation from one key press.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Enter activates only the focused intended row once.
- [ ] Nested buttons and search keyboard actions remain correct.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Enter on an interactive row can also reach the global selected-row handler, risking duplicate or different actions. `src/ui/components/ui/SurfaceRow.tsx:87`, `src/ui/components/beam-shell/hooks/usePanelKeyboard.ts:164`
