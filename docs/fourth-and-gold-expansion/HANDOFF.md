# Handoff (spoiler-neutral)

## Last completed task
**Casino circuit + blackjack tournaments + phone foundation** (spec 11, 12, 17, 76):
- `js/world/casinos.js`: five establishments (public → legendary) with interiors, earned access, regulars’ evening haunts, reputation, discovery record.
- `js/casino/bjtour.js`: tournaments (quick / standard / championship heat→final) vs regulars and patrons, same rules as the real table.
- `js/core/phone.js`: phone tabs (Contacts, Casinos) behind the 📱 button in the Grounds.
- Earlier: the Regulars (`js/world/regulars.js`), interaction engine, Campaign Missions 01–05.

## Current / exact next task
1. Casino encounters (spec 15): between real hands at a venue, present regulars offer side challenges/invitations (cooldowns, never mid-hand).
2. Casino ownership (spec 13): buy shares in a venue; staff/patrons visibly working; bounded income — reuse interiors.
3. Slots tournaments (equal spins) using the real slot machine; hook slots/poker/roulette/craps into events.js.
4. Phone: add Missions and Map tabs; hand-play everything on a phone.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`.
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.
