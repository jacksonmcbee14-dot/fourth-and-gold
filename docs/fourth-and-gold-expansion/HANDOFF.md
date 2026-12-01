# Handoff (spoiler-neutral)

## Last completed task
Campaign Missions 02, 03 and 05 now run on the real games instead of stand-in minigames:
- M02 → real lodge blackjack table (`openingToTable`, `fgOn('blackjack')`), fair odds; 4 losses still advance (recovery path).
- M03 → real 3-hole golf round on the Links (`openGolf({mission:true})`, no green fee), `fgOn('golf')`.
- M05 → real Clover Downs race (`hrStart('meadow',true)`), loaner horse if none, `fgOn('race')`; 3 tries then advance.
- New shared event bus `js/core/events.js`.

## Current / exact next task
1. Hand-play Missions 01–05 on a phone-size viewport; time reading vs. play (TEST_MATRIX "reading ratio").
2. Extract a generic mission runner + NPC registry from `js/story/opening.js` into `js/core/` so later chapters reuse it.

## Key files
- `js/core/events.js` — fgOn/fgEmit and wrappers (bjSettle, golfFinish, hrFinish, huEnd).
- `js/story/opening.js` — Missions 01–05 (spoiler-sensitive content; read only if you are continuing the campaign).
- `js/lodge/grounds.js` — world, `storyGroundDraw` hook, `grPause/grResume`.
- `js/golf/golf.js` (`openGolf` `mission` flag), `js/lodge/horses.js` (`hrStart`, `hrFinish`).

## Run & test
- Serve: `python3 -m http.server 8765` (or `python3 tools/serve.py`), open http://localhost:8765/.
- Checks: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`.
- Before committing: `python3 tools/stamp-version.py` (cache-busting `?v=` stamps).

## Outstanding / pending
- Uncommitted changes: none after this session's PR.
- Pending migrations: none.
- Known regressions: none found.
- Deployment: merging to `main` deploys via GitHub Pages.

## Recommended continuation order
Phase 1 generic engines → hand-tested vertical slice → Phase 3 integrations (safe house/cameras/dogs into missions) → server-side reward validation.
