# Gameplay quality tracker (spoiler-neutral)

Companion to IMPLEMENTATION_TRACKER.md. A system is only "Deep" when it has real interaction, NPCs that physically
take part, decisions with consequences, links to other systems, and a reason to replay — verified by actual play.
Scale: Shallow · Basic · Solid · Deep. Evidence = how it was verified (see TEST_MATRIX.md).

## Shared foundations
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Stage engine (`js/story/stage.js`) | Solid | Actors walk real paths in the Grounds, speech bubbles (tap to skip), letterbox cinematics with input lock + eased camera, sight cones, on/off-screen markers, in-world choices | One sprite base for every actor (palette swaps); no interior scenes | Playtest bot, screenshots |
| Game event bus (`js/core/events.js`) | Solid | Missions listen to real blackjack/golf (per hole + round)/race/hunt results; odds untouched | Poker, slots, roulette, craps not yet hooked | Playtest bot |

## Campaign Missions 01–05
| Mission | Depth | Gameplay (not reading) | Decisions / consequences | Integration | Replay | Evidence |
|---|---|---|---|---|---|---|
| 01 | Solid | Joystick foot pursuit; the NPC sprints and tires (stamina), an ally physically blocks routes; misses retry with adaptive pacing; pick up an item | Stars by retries | Grounds world, pet follows | Star rating, replay from mission list | Bot: 3★, no errors |
| 02 | Deep | Real blackjack at the real table: an attention meter fills from real results and bet size; then a tailing section (keep distance) | Approach choice changes what the meter rewards (bet size vs. steady wins) | Casino blackjack, events bus | Different approach, stars | Bot: both choices completed |
| 03 | Deep | Real 3-hole golf vs. an NPC who scores each hole live; then a stealth section: two patrolling guards with vision cones, suspicion, crouch, pebble distractions, hold-to-pick lock, checkpoint resets | Winning or losing the round changes later dialogue; being seen costs stars | Real golf (no fee), events per hole | Stealth routes, stars | Bot: detection ~0.8 s in cone; lock picked; both golf outcomes |
| 04 | Deep | Night defence: 3 waves of intruders pathing to the target; you, an ally and your pet physically intercept; stolen item must be chased down | Where you keep the item changes the target (door vs. you); breaches cost stars | Owned cameras reveal every intruder; guard-dog decor shrinks waves; pet companion fights | Both choices, stars | Bot: both choices completed after fixes below |
| 05 | Solid | Travel to the track, real horse race (top 3 needed, 3 tries), finale beat | Final choice recorded for later chapters | Real racing; loaner horse persists if you own none | Stars, replay | Bot: both choices; reward granted once |

Measured talk time (every bubble left to expire, worst case) vs. mission time is in `opState().log` as `[mission, seconds, talkSeconds]`.
Talk per mission ≈ 18 / 7 / 22 / 15 / 22 s. Against real play (blackjack hands, a 3-hole round, a race, stealth, defence ≈ 10–14 min)
that is roughly 88–90% gameplay if nothing is skipped, more with tap-to-skip.

## Fixed during playtest (2026-12-01)
- Intruders could spawn where no path reaches the lodge and stand still forever → spawns now require a reachable path; a stuck intruder slips away after 6 s.
- An intruder escaping with the item could drop and re-grab it in the same frame (softlock) → fixed.
- A dropped item left somewhere unreachable is recovered by the ally after 14 s.
- Scene logic kept running under the level-up card / pause menu → the scene now freezes while either is open.

## Next depth targets
1. Hook poker/slots/roulette/craps into the event bus so later undercover missions can use them.
2. NPC schedules + memory (relationship values exist per mission but do not yet change the world outside missions).
3. Hand-play on a real phone; tune the pursuit and stealth difficulty.

## The Regulars (open-world NPCs, not campaign content)
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Interaction engine | Solid | Tap a person → you walk over → contextual chips anchored above them (talk, matches, favors, intros, companion) | Only the Regulars use it so far | regulars-playtest: tap from 6 tiles walks over and opens the menu |
| Routines & world presence | Solid | Six regulars follow day-cycle routines between courses, tracks, marshes, stables and the lodge; walk real paths near you, jump when off-screen; friends chat (♪) and rivals bristle (!) when routines cross | No weather influence | Screenshots, positions per phase |
| Relationships & memory | Deep | Friendship, trust, respect, rivalry tracked separately; status label + optional detail bars; memory of results drives their next line (rematch demands, grudges, “you never showed”) | Client-side only | Playtest: stand-up drops trust 24→14 and changes greeting |
| Real-game matches | Deep | Golf: they card a score every hole live; Cards: 5 real hands vs their own fair simulated hands (units); Race: their horse joins your real race field. Optional equal stakes (explicit button; cautious/low-trust NPCs refuse); generous friends pay your green fee; competitive NPCs improve after losing | NPC hands use an infinite-deck sim | Playtest: all three settle h2h, memory and relationships |
| Invitations | Solid | NPCs walk up to you with an invite chosen by personality, skill and memory (rematch after a loss); cooldowns; ignoring or declining is harmless | Ten-minute day cycle means routines change quickly | Director forced in playtest |
| Favors | Deep | Each regular asks for real gameplay (beat their rival at golf/cards, 3 high-stake blackjack wins, top-3 at a track, 8 birds in a hunt, level-par round); paid back with services: free round, horse training (+2 stat), cash dividend, introductions, a guide who marks hidden chests | One favor type per regular | Playtest: blackjack favor → owed → intro service |
| Social network | Solid | Unmet regulars show as “?”; cautious ones refuse strangers and need an introduction; introductions carry the introducer’s relationship (rivals start with rivalry) | No NPC-initiated events yet | Playtest |

## Casino circuit & tournaments
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Establishments | Solid | Five venues of rising tier; buildings are solid in the world; walkable interiors with patrons, bartender, tournament host and regulars who spend their evenings there (their routines physically walk them to the door) | Interiors share one layout with per-venue palettes | casino-playtest + screenshots |
| Access & discovery | Deep | Vouching through a regular’s friendship (or arriving with them as companion), memberships gated by reputation, a hatch you only spot at dusk/night and a knock you learn from a bartender, a legendary room unlocked only by an elite championship win; the record never lists undiscovered venues | — | casino-playtest |
| Blackjack tournaments | Deep (visual standard met 2026-12-01) | Equal stacks, fixed hands, everyone plays against the same dealer hand with the table’s rules; opponents bet by personality and standings (press when trailing late, protect leads); heat → final table; prizes from the pool (50/30/20); interrupted buy-ins refunded; ranking of busted players by elimination order | No splits in tournament hands; only blackjack formats | casino-playtest: quick win, championship heat→final |
| Casino reputation | Solid | Separate meter from real hands at venues (daily cap) and tournament placings; gates memberships | No decay | casino-playtest |

## Operations career
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Planning & approaches | Deep | Quiet (crouch, tamper alarm), Social (disguise slows suspicion unless you're known there; misses draw a guard), Loud (alarm on arrival, bigger dial zones, more shoves, smaller take, more heat) | Crew must be hired first | ops-playtest |
| Infiltration | Deep | Patrolling guards with sight cones and suspicion, investigating noises; lookout reveals sight lines, scanner marks guards; complications change each run | Outdoors at the target's door (no interiors) | ops-playtest + screenshot |
| Objectives | Solid | Hold-to-work unseen, the lodge-heist safe dial (technician widens zones, token removes dials), lift a keycard from a moving courier by approaching from behind | Four jobs | ops-playtest |
| Escape & confrontation | Solid | Alarm clock, guards converge, grabs you can shove free of (stamina), smoke breaks pursuit, driver moves the getaway closer | — | ops-playtest grab/shove |
| Consequences | Deep | Location + faction heat (decays hourly; fixer can cool), recognition voids disguises, hot casinos refuse entry, more guards where you're hot; failure costs only the take + heat; one checkpoint retry; crew loyalty/levels | Heat isn't yet read by regulars | ops-playtest denied/busted/cp |

## Safe house & security
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Facilities | Solid | Each changes play: cameras/feeds, kennel, staff, ops intel + kit slot, tailored disguises, getaway car; each needs money plus an accomplishment | One HQ (your home); fixed bay layout | safehouse-playtest |
| Dogs | Deep | Named, breed sprites, personality changes drill pace and XP; guard/tracker/retriever change operations (tackle, mark guards, +take) and hunts (retrieve birds); patrol dogs chase intruders; level/loyalty from drills and use; never lost | No dog-only tracking mission yet | safehouse-playtest drill/tackle/hunt |
| Staff | Solid | Physical posts at HQ and your door; guards intercept, technician repairs and boosts safe zones, concierge signs for deliveries and screens visitors, operator identifies visitors, driver improves getaways, chief boosts all; wages and loyalty; unpaid staff quit | — | safehouse-playtest |
| Incidents | Deep | Visitors walk to your door (talk: tourist / salesman offer / thief who bolts), camera malfunctions you rewire at the post, deliveries, intruder runs; outcomes adjust security standing; nothing owned is ever lost | Single-player only | safehouse-playtest |
| Surveillance | Solid | Live CCTV render of the world around your home, camera switching, motion flag, incident log, remote via phone | Feeds limited to your home area | screenshot h2 |

## Co-op operations
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Asymmetric roles | Deep | Inside plays the real operation; overwatch runs a live CCTV console of the site with every guard's sight cone and acts on the real simulation: jam a guard's radio (cone off 6 s), lure guards with a noise, hold the power bypass, reset tamper, ping spots, quick calls | Max 4 members, one inside | coop-playtest (two browsers) |
| Synchronized puzzle | Solid | Co-op safes have a power lock that opens only while inside is at the door AND overwatch holds the bypass; NPC operator covers if overwatch drops | One puzzle type | coop-playtest |
| Sessions | Solid | Join/rejoin by 6-character code, host transfer to whoever keeps the sim alive, checkpoint resume from shared stage | Polling (~0.7 s), no realtime channel | server test (rolled back) + coop-playtest |
| Rewards | Solid | Server-side once-only claim; share = half equal split + half contribution; shares sum to the crew take; personal ops XP | — | coop-playtest |

## Organizations
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Shared fund | Solid | Deposits from anyone; withdrawals need a different founder/officer (instant only for a solo org); amounts reserved; claimed once | Client applies bank changes (server keeps the fund ledger) | server test (rolled back) + org-playtest |
| Team competition | Solid | Points from operations, crew jobs, tournaments, par rounds, race wins, good hunts, card wins; 400/day cap per member on the server; weekly board always has NPC house teams | Points are client-reported (capped) | org-playtest |
| Legacy | Basic | Trophies (first crew op, tournament champions, 100 / 1,000 points), activity log, banner + cups on the HQ wall | No photo/snapshot memorabilia yet | screenshot org2 |

## Consensual raids
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Consent & stakes | Solid | Defender opts in and must accept each raid; optional equal stake held from both and paid to the winner once; declined/expired offers refund; 3 offers/day, no repeat raids within ~a day | Stakes escrowed client-side, settled server-side once | server test (rolled back) + raid-playtest |
| The defence is theirs | Deep | Their snapshot (frozen at acceptance) becomes the field: guard staff + standing set the guards, patrol dogs keep name/breed/level/speed, chief speeds guards, cameras sweep and raise alarms but never chase, facilities/standing add safe dials | Async: the defender doesn't play live | raid-playtest + screenshot raid0 |
| Consequences | Solid | Held defences train the defender's dogs and guards (+XP) and raise security standing; raiders earn ops XP; nothing owned is touched | — | raid-playtest |

## Casino ownership & shared ventures
| System | Depth | What makes it work | Known limits | Evidence |
|---|---|---|---|---|
| Personal stakes | Solid | Fixed prices, control gate (rep + premium), bounded dividends shaped by management and by your own real hands at the venue; selling returns 90% | Personal and organization stakes are separate registries | business-playtest |
| Management in the world | Solid | Owner's office inside the venue; staff appear dealing at both tables / on the door / as a floor host; decor plants; event nights fill the room with your regulars and halve tournament buy-ins; manager automation | One office layout | business-playtest + screenshot biz1 |
| Org ventures (118) | Deep | Every buy/sell/policy/hire/decor/event is a proposal; executes only on a member majority inside one transaction, paid from the server-side fund; control needed for management; dividends collected once a day into the fund | — | server test (rolled back) + business-playtest |
