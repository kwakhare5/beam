# 04: Clipboard images

**What to build:** Report unsupported or failed clipboard image capture.

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Reproduce the reported issue and add a failing behavior test before fixing it.
- [ ] Unsupported image capture is visible without claiming it was saved.
- [ ] Supported image captures remain usable.
- [ ] Run relevant synthetic checks and review the diff; preserve user data and existing tests.

**Audit evidence** (historical source locations; recheck before fixing): The native image reader silently excludes unsupported sizes, dimensions and bitmap formats. `native/BeamBridge/ClipboardWatcher.cs:451`
