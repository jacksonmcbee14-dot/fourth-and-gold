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
