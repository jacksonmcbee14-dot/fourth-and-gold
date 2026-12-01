# Handoff (spoiler-neutral)

## Last completed task
**Co-op operations on server crew sessions** (spec 34, 113, 114, 117, 123, 126): `supabase/update-29-crew-sessions.sql` (applied live,
server-tested in a rolled-back transaction) + `js/ops/crew.js` (inside/overwatch roles, overwatch CCTV console, synchronized power lock,
NPC substitution, rejoin/host transfer, once-only contribution-aware shares). Verified by `tools/coop-playtest.cjs`; all suites pass.
Parallel visual overhaul: see AGENT_COORDINATION.md.

## Current / exact next task
1. Live two-profile smoke test of co-op (needs two signed-in devices; do not use real player accounts destructively).
2. Organizations (spec 112, 115, 119, 122): persistent crews with names, shared fund (approval for withdrawals), shared records/trophies — on the same private-schema pattern.
3. Consensual simulated safe-house raids (spec 23, 120) reusing operations against another player's HQ layout with protected assets.
4. Casino encounters (15) and ownership (13); slots tournaments; hook other games into events.js.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`, `node tools/safehouse-playtest.cjs <dir>`, `node tools/coop-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.
