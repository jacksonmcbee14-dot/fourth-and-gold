# Changelog (spoiler-neutral)

## 2026-12-01
- Fix: the stables failed to open for top-tier horses with more than 3 wins (negative medal count crashed the screen); progress now shows title wins at the top tier. No save data changed. `tools/stables-toptier-check.cjs`.
- Casino ownership: personal venue shares, control, Owner's office management (staff, decor, event nights, manager), bounded dividends; organization ventures with majority-vote proposals (update-32, applied live) (`js/business/business.js`, `tools/business-playtest.cjs`).
- Consensual safe-house raids: update-31 migration (applied live), phone Raids tab, published HQ defence snapshot, offers/acceptance with optional stakes, raids played on the operations engine with the defender's guards/dogs/cameras, once-only settlement (`js/ops/raids.js`, `tools/raid-playtest.cjs`).
- Organizations: update-30 migration (applied live), phone Org tab, shared fund with approvals, roles, weekly team points + board with house teams, trophies, HQ banner (`js/social/orgs.js`, `tools/org-playtest.cjs`).
- Multiplayer: crew sessions migration (update-29, applied live) and co-op operations with inside/overwatch roles, overwatch camera console, synchronized power lock, contribution-aware shares, rejoin and host transfer (`js/ops/crew.js`, `tools/coop-playtest.cjs`).
- Safe house & security: HQ floor, six facilities, trainable dogs, staff, incidents, cameras with live feeds, phone Security tab; ops prep integrations (intel, disguises, garage, kit slot, dogs); retriever dogs on hunts (`js/home/safehouse.js`, `tools/safehouse-playtest.cjs`).
- Operations career (PvE): planning at HQ, approaches, crew, kit, multi-stage jobs with complications, stealth/escape/shoves, heat with casino consequences, rank and mastery (`js/ops/operations.js`, `tools/ops-playtest.cjs`). `grScene()` shared scene check. AGENT_COORDINATION.md for the parallel visual overhaul.
- Visual standard (MASTER_SPEC PART XI) + VISUAL_DESIGN_SYSTEM.md. Shared UI components (`js/core/ui.js`, `css/ui.css`): sprites, venue painter, chip stacks, emotes, podium. Blackjack tournament rebuilt as a physical table scene with seated characters and animation; casino interiors share the venue painter; recent CSS moved to font tokens.
- Casino circuit: five discoverable establishments with interiors and earned access, blackjack tournaments (quick/standard/championship) with NPC opponents and regulars, casino reputation, discovery record; unified phone foundation (Contacts + Casinos). `tools/casino-playtest.cjs`.
- The Regulars: six recurring open-world NPCs with routines, multi-dimensional relationships, memory, invitations, favors, introductions, companions and a contacts list; golf/cards/race matches through the real games (`js/world/regulars.js`). Universal interaction engine (`js/core/interact.js`). Blackjack event gains `units`. `tools/regulars-playtest.cjs`.
- Added `docs/fourth-and-gold-expansion/` (master spec + tracking docs), `AGENTS.md`, `CLAUDE.md`.
- Added shared game-event bus `js/core/events.js` (blackjack, golf, race, hunt results).
- Campaign Missions 01–05 rebuilt for gameplay depth: new stage engine (`js/story/stage.js`), pursuit, stealth (vision cones, crouch, distractions, lock picking), night defence waves using owned cameras/guard dog/pet, live per-hole golf rival, checkpoints, star ratings, choices with consequences, pause menu. Added `golfHole` event, camera easing, input lock and pet chase hooks in the Grounds. Added `tools/opening-playtest.cjs` and GAMEPLAY_QUALITY.md.
- Campaign Missions 02, 03, 05 now use the real blackjack table, real golf round and real horse race; story golf rounds are free; loaner horse for players without one.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).

## 2026-12-15 · Visual release candidate

Added cached regional scenery, character poses, clubhouse silhouettes, parallax foliage, activity artwork, cabinet details and HUD elements. Restored the marsh tree call, wrapped notifications and corrected crew console letterboxing.
