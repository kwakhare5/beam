# 02: Clipboard paste

**What to build:** Distinguish a copied item from a confirmed paste and keep the panel open on failure.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Failed or unconfirmed paste keeps the panel open, reports what happened and preserves recovery.
- [ ] Successful paste and copy retain their intended behavior.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): Paste collapses the panel before completion; the helper can report success without a target and ignores SendInput's result. `src/main/clipboard-service.ts:348`, `native/BeamBridge/ClipboardWatcher.cs:115`
