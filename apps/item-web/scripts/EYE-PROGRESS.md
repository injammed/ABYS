# AETIMM · 23 · Touch steering and combat handoff

Slide between directions while aiming with another finger. Cyan shows the active direction. Leaving the pad stops motion but retains contact until release so a slide cannot confirm docking. Suppress synthetic taps from arena movement and attack controls across scene changes.

## Acceptance and evidence
- Serve locally with EYE_URL and CHROMIUM_PATH. test-pad.cjs passed twice on emulated touch with a simultaneous 90° turn, release, re-entry and cancellation. Default test-flow.cjs passed desktop and touch. test-echo.cjs passed both.
- TOUCH_RUN=1 FULL_RUN=Machine,Dark,Light node test-flow.cjs runs without injected saves. Machine reached credits with its own record. At 390 × 844 APY0C reproduced a held Strike release selecting Story route after Singhul on 22. With 23 the shell remained selectable and boarding took 1.28 s.
- Revert this PR to restore the fixed-direction pad and old touch release handling. No storage changes.

## Next
Check physical devices, then give the bosses distinct movement patterns and arenas while retaining the three continuous route tests.
