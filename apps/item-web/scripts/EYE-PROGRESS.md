# Eye of Horizons · 08 · FPS start and cathedral arcade

The previous title mixed eight actions. Start FPS speedrun now launches directly as Seraphine, Aldric and Parallax. Custom squads retain the story fallback under More options. The unranked cabinet groups four training routes and six arena entries. Enter from the title or approach the machine on the right of the cathedral entrance. E or touch opens practice. The speedrun clock continues during visits and returning starts at the cathedral entrance.

Acceptance and evidence
- APY0C compared the old title and cabinet on Chromium. Desktop keyboard and emulated touch opened the cabinet, verified ten choices, exited lunar training without rewriting the save and started in first person with a valid clock. Physical GPU performance is unverified.
- Serve the static directory, set EYE_URL and CHROMIUM_PATH and run scripts/test-{arcade,flow,lunar,dc,view,cathedral}.cjs individually with Node and Playwright. Check that returning from the machine retains the team and original start time.
- APY0C passed test-flow and test-arcade on both input paths. Fixed the desktop proximity test to step 250 ms diagonally before E so slow software rendering cannot carry the player past the prompt. Resuming preserved the run. Legacy cathedral touch recorded 64 animation callbacks over 6.38 s on SwiftShader.
- Revert this PR for the previous launcher. No save migration.

Next
1. Carry first-person speedrunning from lunar depot into fleet shadow identification. Preserve alternate routes.
2. Cross the megastructure and test the irreversible miss.
3. Finish the three branches through fusion, endings and separate records.
