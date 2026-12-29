# Eye of Horizons · 04 · Cathedral camera

First-person traversal needs independent sight and movement before linking districts. Switch with First person, drag to look, use camera-relative WASD, arrows or touch. Third person restores the original heading. Practice and story entry share the camera. Arcade routes and record formats remain unchanged.

Acceptance and evidence
- Serve the static game. Set EYE_URL to its directory and CHROMIUM_PATH to Chromium. Run node apps/item-web/scripts/test-view.cjs and the sibling test-cathedral.cjs, test-dc.cjs and test-lunar.cjs.
- APY0C passed v4 test-view and the cathedral regression passed locally. A quarter turn moves the compass left, switching back resets it, forward reaches the terminal, touch waits for release and practice leaves eyeRun4 intact. Before and after inspection showed the pilot clear of the eye-level aisle.
- Chromium 138 SwiftShader recorded 39 animation callbacks in 5.93 s desktop and 57 in 5.22 s emulated touch during traversal. Slow software rendering, missing menu image 10.webp in the local fixture. Verify on device and check the full export before release.
- Revert this PR to restore the fixed chase camera. No save migration.

Next
1. Connect the cathedral terminal to DC in one scene with continuous clock, heading, collision and touch input. Keep independent arcade entries.
2. Carry the view through Mara’s F-49, lunar cover and fleet shadow identification.
3. Cross the megastructure, verify the irreversible miss and finish the three routes through distinct endings and records.
