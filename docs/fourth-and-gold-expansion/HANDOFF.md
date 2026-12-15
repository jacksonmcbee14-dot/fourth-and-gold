# Handoff (spoiler-neutral)

## Last completed task
**Casino ownership + shared ventures** (spec 13, 118): `js/business/business.js` (personal stakes, control, Owner's office with visible
staff/decor/event nights/manager, bounded dividends) and `supabase/update-32-org-ventures.sql` (applied live; majority-vote proposals
paid from the org fund, dividends into the fund). Earlier: raids (31), organizations (30), co-op (29). See AGENT_COORDINATION.md.

## Current / exact next task
1. Casino encounters (spec 15): regulars present at a venue offer side challenges/invitations between real hands (cooldowns, never mid-hand).
2. Casino surveillance (spec 14): owners/controlling orgs get a camera feed of their venue floor (reuse the HQ CCTV renderer) with incident alerts.
3. Slots tournaments (equal spins) on the real slot machine; hook slots/poker/roulette/craps into events.js.
4. Live two-profile smoke test of co-op, organizations, raids and ventures.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`, `node tools/ops-playtest.cjs <dir>`, `node tools/safehouse-playtest.cjs <dir>`, `node tools/coop-playtest.cjs <dir>`, `node tools/org-playtest.cjs <dir>`, `node tools/raid-playtest.cjs <dir>`, `node tools/business-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).

## 2026-12-15 · Visual release candidate

Work on work/atelier-finish is isolated from the existing visual branch. Check the Resort browser tests for the exact revision before deployment. Physical-device and hosted-service checks remain separate.
