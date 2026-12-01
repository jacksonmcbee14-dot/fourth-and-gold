# Handoff (spoiler-neutral)

## Last completed task
**Universal visual standard adopted** (MASTER_SPEC PART XI, `VISUAL_DESIGN_SYSTEM.md`) and the blackjack tournament rebuilt to meet it:
venue room with dealer + spectators (`uiPaintVenue`), opponents as seated pixel characters around the real `.felt.bj-salon` table,
same `cardHTML` cards and `.chip` chips as ordinary blackjack, dealing / chip / reaction animation, podium victory/defeat event.
Shared components in `js/core/ui.js` + `css/ui.css`; casino interiors now share the venue painter.

## Current / exact next task (apply the visual gate to each)
1. Phone redesign (VISUAL_DESIGN_SYSTEM §6.1): pixel phone frame + portraits instead of app-style cards.
2. Golf rivals as characters on the course (§6.2) and race rivals with jockeys/spectators (§6.3) — regulars matches + campaign.
3. Casino encounters (spec 15) between real hands at a venue; casino ownership (spec 13) with physical staff.
4. Slots tournaments; hook slots/poker/roulette/craps into events.js.

## Key files
`js/core/events.js`, `js/core/interact.js`, `js/core/phone.js`, `js/world/regulars.js`, `js/world/casinos.js`, `js/casino/bjtour.js`, `js/story/stage.js`, `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`. Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <dir>` (+ `--alt`), `node tools/regulars-playtest.cjs <dir>`, `node tools/casino-playtest.cjs <dir>`. Visual QA: screenshot new screens at 390×844 and inspect (see VISUAL_DESIGN_SYSTEM.md §7).
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending SQL migrations: none (S.npc is additive client state). Known regressions: none found. Merging to `main` deploys via GitHub Pages.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).
