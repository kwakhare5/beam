# 01: Audit native app and website

**What to build:** Inspect every native view and the website at desktop and mobile sizes; record visual issues and compare navigation options.

**Blocked by:** None (can start immediately)

**Status:** partial sample audit; native sizing, keyboard and website audit remain open

An isolated sample-host Electron harness captured all six views from current source and blocked network requests. Its window was wider than the production panel, so it does not establish native fit; keyboard navigation and website desktop/mobile layouts were not checked. Keep the labeled rail unless testing shows a better option is necessary.

- [ ] Findings distinguish observed issues from unverified behavior
- [ ] Navigation recommendation accounts for clarity and compactness
