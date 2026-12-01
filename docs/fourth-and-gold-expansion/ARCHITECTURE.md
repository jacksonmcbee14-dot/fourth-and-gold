# Architecture

## Runtime
Vanilla JS globals, loaded in order by deferred scripts in `index.html`. Systems extend each other by wrapping functions (`const _f=f; f=function(){…}`); only function declarations can be re-wrapped later. `render()` redraws the current app screen; overlays (`.golf` class: golf, range, stables, dog park, hunt) sit above the Grounds (`.grounds`, z 40) and the lodge (z 35).

## Shared game events — `js/core/events.js`
`fgOn(type, fn)` returns an unsubscribe; `fgEmit(type, data)`. Emitted by wrappers around the real games:
| event | data | source |
|---|---|---|
| `blackjack` | `{wins, losses, pushes}` | `bjSettle` (js/casino/blackjack.js) |
| `golf` | `{course, holes, total, rel, mission}` | `golfFinish` (js/golf/golf.js) |
| `race` | `{track, place, practice, field}` | `hrFinish` (js/lodge/horses.js) |
| `hunt` | `{marsh, hits, total, ratio}` | `huEnd` (js/lodge/hunt.js) |
Extension point: add a wrapper per new game here. Listeners must never change game outcomes.

## Campaign
- Progress stored in `S` via `gsState()` (deduction flags such as `openingWin0..4`), separate from level/wealth.
- Missions run inside the Grounds (`storyGroundDraw` hook draws actors; HUD lives in the Grounds overlay). When a mission sends the player to an app screen (e.g. blackjack), `S.openingAway` keeps the objective and a fixed banner (`#openingAway`) returns them.
- Story rounds of golf pass `mission:true` to `openGolf` (no green fee; payouts stay zero).

## Server/client
Client-authoritative for most state (saved `S` blob synced to Supabase). Server RPCs own multiplayer records (inbox, market, heists, presence…). See KNOWN_ISSUES for the security gap vs. spec §159.
- `js/story/stage.js` — generic stage engine for playable story scenes (loaded before chapter files). `golfHole` event added to `js/core/events.js`.
- `js/core/interact.js` — universal interaction engine (providers → in-world chip menu; wraps storyGroundTap, skipped during story scenes).
- `js/world/regulars.js` — the Regulars (NPC sim + relationships + matches). Draws via storyGroundDraw wrapper; hidden while OPEN.run/FIELD.run.
- `js/core/phone.js` — unified phone tabs (phoneTab/phoneOpen). `js/casino/bjtour.js` — blackjack tournament engine. `js/world/casinos.js` — establishments, access, interiors, reputation, discovery record (wraps wdFree, storyGroundDraw, rgPlace).
- `js/core/ui.js` + `css/ui.css` — shared visual components (uiSprite, uiPaintVenue, uiChipStack, uiEmote, uiPodium). See VISUAL_DESIGN_SYSTEM.md.
- `js/ops/operations.js` — operations career; wraps storyGroundDraw/storyGroundTap/closeGrounds; uses stage engine + `.op-hud` + heist dial classes. `grScene()` in js/core/interact.js.
- `js/home/safehouse.js` — safe house/security; wraps casDoor (adds Headquarters), storyGroundDraw (incident actors); hooks consumed by operations (`shOpsMods`, `shIntel`, `shBoardExtra`, `opsKitMax`). Stage engine draws `a.pet` actors with drawPet.
- `js/ops/crew.js` — co-op operations client (lobby in phone Crew tab, 0.7 s sync, overwatch console, power lock); hooks into operations via `cwOpsMods`, `cwTickRun`, `cwBoardExtra`, `cwEmit`, `cwFinish`.
- `js/social/orgs.js` — organizations client (phone Org tab, fund flows, points via fgOn hooks, emblem painter `orgEmblem`). Safe-house HQ wall reads `S.org`. Operation events now carry `coop`.
- `js/ops/raids.js` — consensual raids; registers a dynamic `OPS_JOBS.raid` (excluded from the board) and hooks `raidEnter`/`raidDone` into operations; cameras are hidden stationary guards (`g.cam`).
- `js/business/business.js` — personal ownership, Owner's office, org ventures client; casinos.js consults `bizEvent`, `bizControls`, `bizDraw`, `bizOffice`; bjtour halves buy-ins on event nights.
