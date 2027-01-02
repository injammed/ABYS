# AETIMM · 22 · From spawn to credits

Echo now helps during combat, mercy, fusion, inheritance and Borrowed Time. Read the current encounter and route without advancing either. Revert this PR to restore 21. No save migration.

## Acceptance and evidence
- Serve the game locally and set EYE_URL and CHROMIUM_PATH. FULL_RUN=Machine,Light,Dark node test-flow.cjs exercises each path with no injected saves. Require the spawn canvas at Borrowed Time, original clock at credits, one correct record and a stable reload. Machine passed locally with a deliberate miss.
- test-divine.cjs passed desktop Light and emulated touch Dark from saved oath to credits, with Echo at every late encounter. Opening and closing preserved the canvas and save. Forge crossings took 3.63 and 3.64 seconds. Touch ascension took 1.52 seconds.

## Next
Extend full-run coverage to touch input through the fleet and beyond. Check physical phones and improve boss movement and arena detail.
