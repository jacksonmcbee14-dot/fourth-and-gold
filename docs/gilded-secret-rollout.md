# The Gilded Secret — release tracker (spoiler-free)

## First playable vertical slice
- Implemented optional story state within existing save, journal, leads, evidence, pinning, notes, NPC portraits and dialogue.
- First arc: physical letter, all seven casino-room interactions, evidence deduction, service compartment, open-world golf clues, coordinate reconstruction, physical caretaker's cottage, and initial racing clues.
- Implemented casino options consolidation, current-table-first chooser, locked-table disclosure, theme search, pack disclosures, ambient visual effects and room entrances.
- Existing sound unchanged. No economy payouts, item ownership, or world seed changes.

## Verification
- Automated progression checks: duplicate filing, out-of-order gates, invalid deduction/lock, valid progression, same-profile story merge, unchanged bankroll/property/terrain.
- Deterministic world test: all five story sites reachable from lodge, survey destination matches exact recorded offset.
- Local browser: letter, all casino clues, deduction/lock, table options, world groundskeeper and plate, survey puzzle, cottage and physical evidence board. Guest-only test; no actual wagers or real account writes.
- Remaining verification: complete racing clue walk-through, signed-in cross-device synchronization, all device sizes, long-lived multiplayer. 

## Planned / not released
- Full 30–50-hour season, complete NPC schedules and branching dialogue, faction headquarters and choices, full cooperative investigations, expanded safe-house upgrades, underground region, scripted endings, server-gated future chapters. Private canon is intentionally not in the public repository.

## Independent investigation progression (v2)
- Fresh and established-profile fixtures traverse all 14 released evidence gates with identical results. Non-story profile data remains byte-equivalent in the fixture test.
- Invitation fallback in casino options; contact standing and four entitlements derived from evidence only. Home stations are additive overlays, not replacements for owned furniture. Nearby player presence permits meeting and comparing observations; synchronized collaborative quests are future work.
- Run `node tools/gilded-progression-check.cjs` for the deterministic regression. Real signed-in two-device QA and unreleased chapters remain pending.
