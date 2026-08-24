# Phase 5 — Untangling and cleanup

Status: cleanup and audit complete; navigation race remains open in Phase 2. See [plan](FEATURE-AUDIT-PLAN.md) for direction and constraints.


- [x] Map navigation, window and renderer state ownership; identify a concrete seam for any split and test through its interface.
- [x] Examine Settings and feature modules for duplication and mixed responsibilities; split only when a clear change or testing benefit is demonstrated.
- [x] Trace shared app and demo behavior and distinguish deliberate adapters from duplicated logic.
- [x] Inventory possible unused exports, components, files and UI; check callers, tests and build entry points. Present each candidate with reason and impact before deletion.
- [x] Review the integrated changes, run relevant checks and record remaining gaps.

Acceptance: each structural change has a stated benefit and passing relevant checks; every deletion is individually approved; no unrelated data or files are removed.

Navigation: window state is owned by `WindowManager`, translated through shell IPC, and reflected in the renderer controller and measured bounds. The renderer-to-main shell interface is the seam for future navigation work. The isolated real-window bounds repro still fails when stale Music bounds replace the Files view; no navigation split or race fix was made.

Settings was not split because no concrete testing or maintenance benefit was established. App and demo retain separate host adapters; clipboard confirmation snapshot logic is shared and tested. Static inventory found no confirmed unused production files; `searchClipboardItems` remains used by tests and the core export and was not removed. Dynamic usage and native app behavior were not audited.

