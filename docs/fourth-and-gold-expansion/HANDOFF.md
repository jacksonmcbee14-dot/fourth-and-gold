# Handoff (spoiler-neutral)

## Last completed task
**Operations career (spec 27–37, PvE)** — `js/ops/operations.js`: fixer unlock (underground casino bar), planning at the lodge-door
operations table, approaches, hireable specialists, kit, four multi-stage jobs with complications, stealth/escape/shoves, heat with
casino-door consequences, rank and mastery. Verified by `tools/ops-playtest.cjs`; all other suites pass.
**Parallel work:** ChatGPT Work is doing a visual overhaul on its own branch — see AGENT_COORDINATION.md before touching shared styles/rendering.

## Current / exact next task
1. Safe houses & security (spec 18–26): functional rooms on top of existing homes (surveillance room → camera feeds of operations/property, kennel → trainable named dogs shared with ops/hunting, staff quarters → personnel), property incidents with recovery. Reuse existing home/decor data; no rendering rewrites.
2. Co-op operations (spec 34) on the existing presence/RPC layer (needs a migration).
3. Casino encounters (15) and ownership (13); slots tournaments; hook other games into events.js.
4. Visual follow-ups are the visual agent's; log new markup dependencies in AGENT_COORDINATION.md.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).
