# Handoff (spoiler-neutral)

## Last completed task
**The Regulars + universal interaction engine** (Phase 1 NPC/relationship/interaction foundations, Phase 3 integration):
- `js/core/interact.js`: tap anything registered → walk over → contextual chips in-world.
- `js/world/regulars.js`: six recurring NPCs (not campaign content) with routines, relationships (friendship/trust/respect/rivalry),
  memory, head-to-head, invitations, favors (real gameplay), services, introductions, companions, contacts list (📇 button).
  Matches use the real golf (per-hole rival scoring), blackjack (5-hand chip race) and horse racing (NPC horse in your field).
- Previous milestone: Campaign Missions 01–05 rebuilt (see GAMEPLAY_QUALITY.md).

## Current / exact next task
1. Unified phone (spec 76/89): fold Contacts, mission list and map into one phone panel.
2. Casino network (spec 11) using the interaction engine: discoverable establishments with access by relationship/invitation;
   regulars can invite you in. Then NPC blackjack tournaments with the regulars (spec 12).
3. Hook poker/slots/roulette/craps into the event bus.
4. Hand-play the campaign and the regulars on a phone; tune.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/world/regulars.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`.
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.
