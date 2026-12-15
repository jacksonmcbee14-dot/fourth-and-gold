# Project state (spoiler-neutral)

_Last updated: 2026-12-01 · branch `claude/drink-powers-borrowing-oifjlx` → PR into `main` · deployed by GitHub Pages from `main`._

## Phase
- **Phase 0 (audit & protection): done** — docs folder created, audit below, regression scripts listed in TEST_MATRIX.md.
- **Phase 1 (shared foundations): started** — shared game-event bus (`js/core/events.js`) hooking the real games. Mission engine, NPC registry and relationship engine are still per-campaign code (see `js/story/*`), not yet generalized.
- **Phase 2 (first vertical slice): playable** — Campaign Missions 01–05 rebuilt as real-time scenes on a new stage engine (`js/story/stage.js`) and driven through the *real* blackjack, golf and racing games. Headless bot completes both choice branches; quality per mission in GAMEPLAY_QUALITY.md. Phone hand-play pending.

## Architecture (audited)
- Static site, vanilla JavaScript, no build step. ~88 deferred `<script>` files in `index.html` (order matters), 24 CSS files. Hosted on GitHub Pages.
- State: one global `S` object saved to `localStorage` (`js/core/state.js`, with rolling local backups) and synced to Supabase (`fg_players.state` jsonb) through `js/profile.js` RPCs. Client-authoritative today (see KNOWN_ISSUES).
- Rendering: DOM for menus; canvas pixel engine (`js/lodge/pixel.js`, 192×320 lodge rooms); 8-bit tile world (`js/lodge/grounds.js`, 220×164 tiles, cached 16×16-tile chunks); separate canvases for golf, pinball, hunting, horse racing.
- Multiplayer: asynchronous via Supabase RPCs (leagues, challenges, heists, inbox, sends, market, rares, tourney, walks, pet shows) plus opt-in nearby presence in the Grounds (`js/lodge/presence.js`, migration 28).
- Story/campaign: `js/story/gilded.js` (journal/evidence investigation), `js/story/field.js` (field assignments in the Grounds), `js/story/opening.js` (Campaign Missions 01–05). Progress lives in `S` (`gsState()`), independent of level and wealth.

## Implemented & verified systems (high level)
Casino (slots, roulette, blackjack, video poker, craps, pinball; themes/decks; tournaments), sportsbook & football, golf (11 courses, range, levels, pay-to-play), horses (stables, training, tiers, 12 tracks), Dawn Flight hunting (21 marshes, 31 guns), the Grounds open world (12 regions by prestige, chests, lookouts, joystick, pet companion), lodge/homes/rooms/decor/closet/upgrades, pets, butlers, heists, security cameras, vault safe, leagues/social/market/rares, prestige & lodge tiers.

## Partially implemented
- Campaign: Missions 01–05 playable; later chapters not built. Journal-heavy `gilded.js` arc still exists (reading-heavy; candidate for redesign).
- NPCs: recurring cast exists only inside story files; no schedules, memory or relationship dimensions yet.

## Database / migrations
- 30 SQL files in `supabase/` (latest: `update-28-presence.sql`). This session added **no** migrations.

## Immediate priorities
1. Hand-play Missions 01–05 on mobile; tune pursuit/stealth difficulty.
2. Generalize the mission/NPC/relationship engines out of `js/story/opening.js` (Phase 1).
3. Server-side validation for story rewards (Phase 1/7 security).

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).

## 2026-12-15 · Visual release candidate

The renderer uses cached scenery and pixel portraits. js/art/activities.js loads before startup. Gameplay still owns positions, wagers and persistent state. The co-op console maps input to the contained image.
