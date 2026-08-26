# 04: Review comments and workarounds

**Status:** partially complete; redundant UI and test narration removed.

Decision: defer cosmetic comment cleanup until after the UI work. Retain useful existing tests and fix failing ones.

Redundant website, icon and test narration was removed. Remaining examples: the settings secret-preservation invariant has a regression test; sequential routing has a rate-limit test; clipboard thumbnail and Downloads watcher comments sit in ignored-error paths. Do not remove comments to disguise those failures: resolve the related reliability work first, and retain platform constraints where verified.
