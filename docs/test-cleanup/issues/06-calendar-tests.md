# 06: Clarify calendar and routing tests

**Status:** complete; full test suite passed and timing reviewed.

Routing and cached-event assertions use observable service state where equivalent; distinct failure cases remain. The rate-limit test uses a controlled clock and retains the 350 ms spacing and HTTP 429 retry requirements. Calendar identity and color database assertions remain because the service state does not expose those fields.
