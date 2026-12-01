# Handoff (spoiler-neutral)

## Last completed task
Campaign Missions 01–05 rebuilt to the gameplay-depth standard (see GAMEPLAY_QUALITY.md):
- New generic stage engine `js/story/stage.js` (actors on real paths, bubbles, cinematics, sight cones, markers, choices).
- `js/story/opening.js` rewritten: pursuit, real blackjack + tailing, real golf vs. a live rival + stealth, night defence waves
  (cameras / guard dog / pet participate), real horse race + finale. Checkpoints (`opState().cp`), stars, choices, pause menu.
- Grounds hooks: `GR.focus` eased camera, `GR.lock` input lock, `GR.slow` crouch speed, `GR.pet.chase`.
- `golfHole` event in `js/core/events.js`. Headless playtest `tools/opening-playtest.cjs` (+ `--alt` for other branches).

## Current / exact next task
1. Hand-play Missions 01–05 on a phone viewport; tune pursuit speed and guard suspicion rates if too hard/easy.
2. Hook video poker / slots / roulette / craps into `js/core/events.js` (needed for later undercover missions).
3. Start Campaign Mission 06+ on the stage engine, reusing opening.js patterns (opHud, opUntil, opCp, opFinish).

## Key files
- `js/core/events.js`, `js/story/stage.js` (generic), `js/story/opening.js` (spoiler-sensitive), `js/lodge/grounds.js`.

## Run & test
- Serve: `python3 -m http.server 8765`; checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`,
  `node tools/opening-playtest.cjs <screenshotDir>` and `--alt`.
- Before committing: `python3 tools/stamp-version.py`.

## Outstanding / pending
- Pending migrations: none. Known regressions: none found. Merging to `main` deploys via GitHub Pages.
