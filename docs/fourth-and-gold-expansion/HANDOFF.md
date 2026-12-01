# Handoff (spoiler-neutral)

## Last completed task
**Consensual safe-house raids** (spec 23, 120): `supabase/update-31-raids.sql` (applied live, rolled-back server test) + `js/ops/raids.js`
(phone Raids tab, published defence snapshot, offers/acceptance with optional equal stakes, raids on the operations engine against the
defender's guards, dogs and cameras, once-only settlement, defender XP). Earlier: organizations (update-30), co-op operations (update-29).
Parallel visual overhaul: see AGENT_COORDINATION.md.

## Current / exact next task
1. Shared business ownership (spec 13, 118): an organization buys shares in a casino venue; votes on major actions; bounded income into the org fund; staff visibly at work in the venue interior.
2. Casino encounters (spec 15): side challenges from regulars present at a venue between real hands (cooldowns, never mid-hand).
3. Live two-profile smoke test of co-op, organizations and raids.
4. Slots tournaments; hook slots/poker/roulette/craps into events.js.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`, `node tools/safehouse-playtest.cjs <dir>`, `node tools/coop-playtest.cjs <dir>`, `node tools/org-playtest.cjs <dir>`, `node tools/raid-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.
