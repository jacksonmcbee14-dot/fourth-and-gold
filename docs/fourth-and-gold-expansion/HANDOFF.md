# Handoff (spoiler-neutral)

## Last completed task
**Organizations** (spec 112, 115 partial, 118 safeguards, 119, 122): `supabase/update-30-organizations.sql` (applied live, rolled-back
server test) + `js/social/orgs.js` (phone Org tab, shared fund with approvals, roles, team points with house teams, trophies, HQ banner).
Earlier this session: co-op operations on crew sessions (update-29). Parallel visual overhaul: see AGENT_COORDINATION.md.

## Current / exact next task
1. Consensual simulated safe-house raids (spec 23, 120): challenge an org-mate or friend; raid their HQ layout (their facilities/dogs/staff become the defence) with protected assets and agreed fictional stakes only.
2. Shared business ownership (spec 13, 118): org-owned casino shares with voting on major actions, bounded income into the fund.
3. Live two-profile smoke test of co-op and organizations.
4. Casino encounters (15); slots tournaments; hook other games into events.js.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`, `node tools/safehouse-playtest.cjs <dir>`, `node tools/coop-playtest.cjs <dir>`, `node tools/org-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.
