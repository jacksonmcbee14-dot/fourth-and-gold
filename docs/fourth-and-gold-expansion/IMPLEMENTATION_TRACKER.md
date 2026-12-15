# Implementation tracker

Statuses: Not started · In progress · Implemented but unverified · Verified · Blocked · Requires developer approval.
Section numbers refer to MASTER_SPEC.md. "Verified" = functionally tested (see TEST_MATRIX.md).

| # | Task | Status | Notes |
|---|------|--------|-------|
| 2–4 | Persistent docs, AGENTS.md/CLAUDE.md, handoff procedure | Verified | This folder |
| 5 | Existing-game audit | Verified | PROJECT_STATE.md |
| 6 | Player-data preservation (no destructive migrations) | Verified (ongoing rule) | No migrations this session |
| 7 | Independent campaign progression for established players | Implemented but unverified | Story flags in `gsState()`; established-profile fixture passes `tools/gilded-progression-check.cjs` |
| 8 | Shared game-event bus for real games | Verified | `js/core/events.js`: blackjack, golf, race, hunt |
| 8 | Universal interaction engine | Verified (Grounds) | `js/core/interact.js`: providers + tap-to-walk + contextual chips anchored in-world. Used by the Regulars; doors/objects still use the older landmark taps |
| 8 | NPC simulation engine | In progress | `js/world/regulars.js`: persistent identities, traits, skills, day routines on the world clock, walking on real paths, off-screen teleport simulation, NPC↔NPC friendships/rivalries visible in-world. No weather/occupations/organizations yet |
| 8 | Relationship & reputation engine | In progress | Personal dimensions f/t/r/v + favors + memory + head-to-head (S.npc). Faction/business/operational reputation not started |
| 8 | Activity director | In progress | Regulars invite you by relationship/personality/memory with cooldowns; declining is harmless |
| 8 | Mission engine (generic) | In progress | `js/story/stage.js`: actors, paths, bubbles, cinematics, sight cones, markers, choices (generic). Mission flow still per chapter |
| 8 | Cinematic engine | Verified | `stCine` letterbox + input lock + camera easing (`GR.focus`) |
| 8 | Business, economy/inventory, world sim, relationship, activity director, progression, cinematic engines | Not started | |
| 9 | Preserve existing gambling | Verified | Regression sweeps |
| 10 | Undercover gambling (real games in story) | In progress | Campaign Mission 02 uses real blackjack; NPC chip races at the real table (Regulars) |
| 11 | Casino network | Verified (headless) | `js/world/casinos.js`: 5 establishments (public/private/underground/elite/legendary) placed on the shared map without touching world generation; walkable interiors; access by vouching regular, membership+reputation, password rumour, championship; discovery record shows only found venues |
| 12 | NPC gambling tournaments | Verified (headless) | `js/casino/bjtour.js`: blackjack Quick/Standard/Championship (heat→final), equal chips, same rules as the table, NPC betting by personality/standings, records, trophies, regulars’ h2h; buy-in refunded if interrupted. Slots/poker formats not yet |
| 13 | Casino ownership | In progress (verified) | `js/business/business.js`: fixed-price shares in 4 venues, control at 51 (Respected rep + 25% premium), bounded dividends (0.8%/day base × policy/staff/decor/event/your turnover), Owner's office in the venue (policy, staff visible dealing/on the door, decor, event nights that bring every known regular and halve tournament buy-ins, optional manager automation), NPC owner reacts. Not yet: founding your own casino property, custom game placement, cameras/surveillance into the venue (14) |
| 14–16 | Surveillance, encounters, exclusive wagering | Not started | |
| 17 | Casino progression | In progress | Casino reputation (separate from relationships) from real hands at venues + tournaments; memberships persist |
| 18–26 | Safe houses & security | In progress (verified headless) | `js/home/safehouse.js`: HQ floor at the lodge door; 6 functional facilities gated by money AND accomplishments (26); named dogs with personality/spec/level/loyalty/roles shared with operations and hunts (21); staff with posts, wages, loyalty, quitting (22); camera wall + remote phone access with live world feeds, motion, incident log, low-rate rendering of the active feed only (20/25); incidents — visitors (tourist/salesman/thief), malfunctions, deliveries, intruders — resolved physically by you/dogs/staff, never costing property (23); ops prep: intel, wardrobe disguises, garage getaway, 4th kit slot, dogs (24). Consensual raids done (update-31, `js/ops/raids.js`). Not yet: multiple safe-house properties & shared multiplayer HQ (18), custom room layout editing (19) |
| 27–37 | Operations career | In progress (verified headless) | `js/ops/operations.js` (PvE; PvP heists untouched): fixer unlock in the underground casino, planning table at HQ (approach/crew/kit), 4 jobs small→elaborate, multi-stage objectives (hold, safe dial, keycard lift), complications (power cut, shift change, guard dog, rival crew), stealth (cones, suspicion, crouch, disguises with recognition, noisemakers), alarm escape with arcade shoves and smoke, checkpoint retry, location+faction heat with decay and casino-door consequences, 5 hireable specialists (loyalty, levels), kit trade-offs, rank and mastery stars. Not yet: co-op (34), multiple crews/rosters per job type, more job variety |
| 38 | Preserve golf | Verified | |
| 39–49 | Golf social/career/clubs/builder | Not started | Campaign Mission 03 uses real golf |
| 50–63 | Horses/hunting/wilderness expansion | Not started | Campaign Mission 05 uses real racing; loaner horse persists |
| 64–79 | NPC relationships & living characters | In progress | Six regulars: 64 identity ✔, 65 dimensions ✔, 66 schedules ✔ (no weather), 67 memory ✔, 68 traits change behaviour ✔, 69 NPC network + introductions ✔, 70 invitations ✔, 71 favors via real games ✔, 72 companions (walk + guide) partial, 75 h2h + rivals improve ✔, 76 contacts list ✔ (no unified phone yet), 79 deterioration/no-show + reconciliation ✔. 73/74/78 not started |
| 80–95 | Open-world action, transport, phone, HUD, clock | In progress | Unified phone foundation `js/core/phone.js` (Contacts + Casinos tabs); NPC routines use the day clock |
| 96–111 | Underground economy | Not started | Existing market/rares |
| 112–126 | Multiplayer missions & cooperation | In progress | **Crew sessions** (supabase/update-29, applied live 2026-12-01): shared mission state, whitelisted event log, per-member contribution, host transfer, reconnect/rejoin by code, once-only contribution-aware claims. **Co-op operations** (`js/ops/crew.js`): asymmetric inside/overwatch roles (113), synchronized power-lock puzzle with NPC substitution when overwatch drops (114/117/125), quick-action comms + pings in the phone Crew tab (123), shares sum to the crew take with supporters guaranteed half an equal share (126), +1 guard and ×1.3 take for groups. **Organizations** (update-30, applied live; `js/social/orgs.js`): name/tag/pixel emblem/invite code, shared fund with deposits and approval-gated once-only withdrawals (118 financial safeguards), founder/officer/member roles with founder hand-off, weekly team points from real play with a server daily cap, weekly board incl. NPC house teams (119), trophies + log (122), banner and cups on your HQ wall (115 partial). Not yet: specialties (116), ~~shared business ownership/voting (118)~~ done (update-32: org ventures with majority votes, fund-paid, dividends into the fund), ~~consensual raids (120)~~ done (update-31 + `js/ops/raids.js`), campaign co-op replays (121), shared customizable estate (115) |
| 127–142 | Careers, rewards, endgame | Not started | |
| 143–151 | Campaign: five polished missions | Verified (headless) | M01–M05 rebuilt as playable scenes (pursuit, real blackjack + tail, real golf + stealth, defence waves, real race). Bot plays both choice branches with no errors; reading ≈10% worst case. Phone hand-play pending. See GAMEPLAY_QUALITY.md |
| 152–158 | Pixel-art overhaul | In progress | Lodge and resort art integrated for release; see Fireside handoff |
| 159–164 | Server authority, DB integrity, sync, perf, a11y, compat | In progress | Crew sessions are server-authoritative for roles, events, contribution and claims (dedupe); the rest of the economy is still client-authoritative |

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).

## 2026-12-15 · Visual release candidate

The art pass covers Grounds, lodge, properties, clubs, activity plates, sports, league, casino, race, park, training and shop views. CI covers both phone and desktop. Check current workflow results for verification.
