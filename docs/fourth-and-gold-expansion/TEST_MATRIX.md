# Test matrix

| Test | How | Expected | Observed (2026-12-01) |
|---|---|---|---|
| JS syntax + prestige floor + save checkpoint | `node tools/resort-checks.cjs` | pass | pass |
| Story progression (fresh & veteran fixtures) | `node tools/gilded-progression-check.cjs` | 14 evidence, 4 awards each | pass |
| Campaign M02 uses real blackjack | Headless Playwright: start M02, walk to seat, go to table, play real hands | casino blackjack opens; first win advances; back button resumes at next beat | pass (won on hand 1; resumed at next beat) |
| Campaign M03 uses real golf | Headless: start M03, tee off, finish round | real golf overlay, fee $0, `mission` flag; story advances after card | pass |
| Campaign M05 uses real racing | Headless: no horse → loaner; mount up; finish race | real race at Clover Downs; loaner persists; story advances to final cinematic | pass |
| Casino/theme tab sweep | Headless sweep across 7 tabs × themes | no errors | pass |
| Old-fashioned multipliers per game | Forced outcomes | slots ×10, roulette ×3, craps ×3, poker ×2.5, blackjack ×1.75, pinball ×3 | pass |
| Campaign M01–M05 full play | `node tools/opening-playtest.cjs <dir>` and `--alt` (server on :8765) | all five complete, no page errors, reward once | pass both branches |
| Stealth detection | Stand in a guard's cone | caught within ~1 s, checkpoint reset | pass (~0.8 s) |
| Scene freezes under level-up / pause | Code review + bot | no guard/intruder movement while a card is open | implemented |
| Regulars: matches, favors, intros, invites, stand-up | `node tools/regulars-playtest.cjs <dir>` | real golf/blackjack/race settle h2h + memory + relationships; no errors | pass |
| Casino circuit + tournaments | `node tools/casino-playtest.cjs <dir>` | discovery, solid walls, vouch/membership/knock access, quick + championship tournaments settle prizes/records/rep, real-table rep, refund on reload | pass |
| Tournament visual QA | 390×844 @2x screenshots per venue (boathouse/gilt/cellar/midnight): mid-hand, settle, podium | seated characters, venue atmosphere, no overlaps/clipping | pass after fixes (plates, badges, card clipping) |
| Operations career | `node tools/ops-playtest.cjs <dir>` | unlock, hire, kit, all approaches/objectives, grab+shove, bust, checkpoint retry, heat door refusal, phone tab | pass |
| Safe house & security | `node tools/safehouse-playtest.cjs <dir>` | gates, build, staff wages, drill, 4 incident types, cameras, ops intel/dog tackle/garage/kit slot, hunt retriever, phone | pass |
| Crew sessions (server) | SQL test inside a DO block that raises to roll back (two throwaway players) | roles, host-only events, whitelist, host transfer, finish, once-only claims, closed join | pass; 0 test rows remain |
| Co-op operation (client) | `node tools/coop-playtest.cjs <dir>` — two browser contexts + in-memory fake of the crew RPCs | create/join/start, jam reaches inside sim, power lock needs bypass, escape, both claim, shares sum to take | pass |
| Organizations (server) | SQL test in a DO block that raises to roll back (three throwaway players) | duplicate names/tags refused, solo auto-approve, once-only claim, no overdraw, members/requesters can't approve, officer deny, founder-only roles, daily point cap, bad kinds, trophies, founder hand-off | pass; 0 rows remain |
| Organizations (client) | `node tools/org-playtest.cjs <dir>` (two clients, fake RPCs) | found (fee), join by code, deposit, request → approve by other → claim once, points + trophy, board with house teams, HQ banner | pass |
| Raids (server) | SQL in a DO block that raises to roll back (three throwaway players) | opt-in required, self/unknown/duplicate refused, layout frozen at accept, only attacker finishes, winner paid once, declined/expired refunds | pass; 0 rows remain |
| Raids (client) | `node tools/raid-playtest.cjs <dir>` (two clients, fake RPCs) | publish, staked offer+accept escrow, raid vs their guards/dog/cameras, win → 2× once; bust → defender XP + standing | pass |
| Org ventures (server) | SQL in a DO block that raises to roll back | proposals wait for majority, outsider can't vote, fund-paid buy, staff vote with a no, control required, fund-too-low fails, dividends once/day, sale 90%, solo passes | pass; 0 rows remain |
| Casino ownership (client) | `node tools/business-playtest.cjs <dir>` | buy, control gate + premium, owner reaction, dividends/turnover, office, staff, event night (regulars present, half buy-in), org proposals/collect | pass |
| Stables, top-tier horse | `node tools/stables-toptier-check.cjs http://localhost:8765/ <dir>` | opens every tab, trains, races, wins at tier 6 with 4+ wins | pass |

## Gaps
- No hand-played mobile run of Missions 01–05 (bot only); reading ratio measured from bubble time.
- Co-op tested with two clients against a faithful fake of the crew RPCs; not yet against the live server with two real profiles.
- No signed-in cross-device persistence test of story flags this session.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

Casino circuit and resort art expansion — [coverage tracker](../visual/TRACKER.md) and [visual handoff](../visual/HANDOFF.md).

## 2026-12-15 · Visual release candidate

Run Resort browser tests on the branch. Phone uses 390 × 844 with touch and 2x density. Desktop uses 1440 × 900. Crew tests apply update 29 to temporary PGlite players and verify two claims and replay rejection. Other social RPC tests use in-memory doubles. No hosted credentials are needed.

The phone and desktop matrix passed on 8f3641e, including the SQL crew test and actual touch or mouse selection. The next capture pass uses a returning guest so profile and daily dialogs cannot cover the tested view. The runner also checks all five campaign completion flags and samples 60 frames in the Grounds. Browser timing measures the hosted runner, not physical hardware.
