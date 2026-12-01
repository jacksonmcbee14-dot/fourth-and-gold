# Decisions

| Date | Decision | Alternatives | Why | Source |
|---|---|---|---|---|
| 2026-12-01 | Keep the previous agent's Missions 01–05 (characters, beats, save flags) and replace only their stand-in minigames with the real games | Rewrite the campaign from scratch | Spec §183: continue, don't restart; §147: missions must use real mechanics | Autonomous (spec-driven) |
| 2026-12-01 | Add a shared event bus that observes real game results | Story code re-implementing games; polling state | One integration point for missions, careers, achievements; zero changes to odds | Autonomous |
| 2026-12-01 | Story golf rounds are fee-free and pay nothing | Charge green fee | New players must be able to finish the campaign without wealth (§170) | Autonomous |
| 2026-12-01 | Gambling objectives accept any fair win and advance after repeated losses | Require wins | §10 recovery path; never manipulate odds | Developer requirement |
| 2026-12-01 | A loaner horse is granted permanently if the player has none at the racing mission | Temporary rental | Solo accessibility; tangible reward; preserves existing horses (only granted when none) | Autonomous |
| 2026-12-01 | No force-pushes/hard resets from now on; sync branches with merges | Previous reset workflow | Spec §2 | Developer requirement |
- 2026-12-01: Story scenes run inside the Grounds on a generic stage engine (`js/story/stage.js`) instead of separate overlays, so missions share the open world, pet and owned security items. Chapter files own content only.
- 2026-12-01: Mission scene logic freezes while a level-up card or modal is open (fairness for stealth/defence).
- 2026-12-01: New establishments are overlays at deterministic free spots found at runtime — world generation (and chest indices stored in saves) is untouched.
- 2026-12-01: Tournament hands use their own shoe with the identical blackjack rules/payouts; player money is only the buy-in and prize. Interrupted tournaments refund the buy-in.
- 2026-12-01: Visual identity = luxury resort casino components (felt, cards, chips, serif/gold) + the 8-bit world's characters and rooms. New systems compose these via js/core/ui.js; no new per-feature styles.
- 2026-12-01: Operations are PvE and separate from server-checked PvP heists; failure never takes money or property (take + heat only). Parallel visual overhaul: mechanics reuse existing components; dependencies logged in AGENT_COORDINATION.md.
