# Eye of Horizons · 03
The Moon now has a third-person rover route beside the original vehicle and story routes. Cyan markers trace cover. Leaving it for 1.1 seconds costs one armor point. Steering back interrupts tracking. A direct sprint trades two of three points for speed. The initial 1.4-second threshold let a straight sprint evade every shot.

Acceptance and evidence
- Practice and withdrawal preserve saves. Losing armor costs one pilot, reaching the ring advances once to the fleet with the same clock. No save schema change.
- Serve the static export with EYE_URL pointing to the game. Run scripts/test-lunar.cjs, test-cathedral.cjs and test-dc.cjs with Node, Playwright and optional CHROMIUM_PATH. Lunar coverage includes desktop and emulated touch, practice, withdrawal, loss, fleet arrival and reload.
- Local Chromium visual comparison at 640×360 showed the old flat training track and new relief, cyan guides, rover and depot. Software rendering was slow. Check on physical phones.
- Revert this PR to restore the two original lunar routes. Fleet saves remain readable.

Next
1. Pilot through the fleet to identify the real carrier by its shadow. Preserve alternate routes and clock.
2. Cross the megastructure and test irreversible missed-shot routing.
3. Differentiate divine and machine arenas, forge and finale. Validate all endings and separate records.
