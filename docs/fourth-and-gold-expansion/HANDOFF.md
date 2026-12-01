# Handoff (spoiler-neutral)

## Last completed task
**Safe house & security (spec 18–26)** — `js/home/safehouse.js`: HQ floor (lodge door → Headquarters), six facilities gated by money +
accomplishments, trainable named dogs shared with operations and hunts, staff with wages/loyalty/posts, incidents at your door,
CCTV feeds + phone Security tab, operations prep integrations. Verified by `tools/safehouse-playtest.cjs`; all suites pass.
Parallel visual overhaul: see AGENT_COORDINATION.md.

## Current / exact next task
1. Multiplayer foundations (spec 112–126, 34): shared mission state over Supabase (migration) → co-op operations (one player infiltrates, one runs cameras) and consensual simulated raids on safe houses (23).
2. Additional safe-house properties (18) placed like the casinos (deterministic overlay), each with its own heat-free lay-low bonus.
3. Casino encounters (15) and ownership (13); slots tournaments; hook other games into events.js.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`, `node tools/safehouse-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).
