# Eye of Horizons · 07 · F-49 transfer

Boarding used to close the walk and show a Moon card. Continuous runs now save the Moon checkpoint at boarding and keep one canvas and clock through a three-second camera ascent, orbital cut and rover descent. Chase view resets steering so the last strafe cannot carry into the trench. Withdraw returns to the illustrated route. Practice remains independent.

Acceptance and evidence
- test-flow.cjs covers touch release and desktop boarding. Require the original canvas, team and start time, one checkpoint increment, three armor markers, safe withdrawal and desktop sprint to fleet. Reload must restore the reached checkpoint.
- APY0C compared the previous flow with the new one. Emulated phone captures show engine rings during ascent and cyan cover guides after landing. Chromium SwiftShader is a functional check only. Measure frame pacing on real hardware.
- Serve the static directory. Set EYE_URL and CHROMIUM_PATH and run scripts/test-{flow,lunar,dc,view,cathedral}.cjs individually with Node and Playwright. FLOW_SCREEN optionally prefixes screenshots.
- Revert this PR to restore the Moon card after extraction. No save schema migration.

Next
1. Continue from the lunar depot into the fleet. Identify the carrier by its shadow, retaining the alternate route and clock.
2. Cross the megastructure and verify the irreversible miss.
3. Complete divine and machine encounters, forge, endings and separate records.
