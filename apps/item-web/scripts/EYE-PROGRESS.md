# Eye of Horizons · 02
The service tunnel previously jumped straight to the lunar choice. It now opens a third-person extraction through two barricades to Mara’s F-49. Follow either cyan lane and turn back toward the boarding ring. This teaches strafing before lunar combat. The cathedral and DC share bounded movement substeps to limit slowdown and prevent tunneling at low frame rates.

Acceptance and evidence
- Practice must leave saves unchanged. Campaign keeps node 1 until boarding or Skip walk, then advances once to node 2 with the same squad and clock. Reload mid-walk retries the choice. No schema or record changes.
- Serve the static export and point EYE_URL at its eye-of-horizons/ URL. Run node scripts/test-cathedral.cjs and node scripts/test-dc.cjs with Playwright and optional CHROMIUM_PATH. Chromium desktop and emulated touch cover traversal, barrier collision, skip, all terminal choices, loss, and reload. Local visual inspection confirmed cyan lanes, jet and ring. Physical phones remain untested.
- Revert the extraction PR to restore the illustrated DC transition. Existing saves remain readable.

Next
1. Extend the lunar crossing into a 3D trench and crater route with turret warnings, preserving vehicle and story fallback paths.
2. Connect the fleet and megastructure. Preserve irreversible missed-shot routing.
3. Differentiate divine and machine arenas, forge and finale. Validate all endings and separate records.
