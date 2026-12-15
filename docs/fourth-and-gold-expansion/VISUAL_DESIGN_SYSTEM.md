# Visual Design System — Fourth & Gold (permanent, spoiler-neutral)

Governing directive: MASTER_SPEC.md **PART XI — Universal Visual Identity and Gameplay Presentation Standard**.
Every milestone must pass the **visual quality gate** (bottom of this file) with screenshots that a person actually looked at.

## 1. Identity (from the audit, 2026-12-01)
Two existing pillars, which every new system must combine rather than replace:
1. **Luxury resort casino** — walnut/ember backgrounds with a wood grain (`--grain`), gold hairlines and frames, emerald felt with
   a gold rail (`.felt`, `.bj-salon`), cream playing cards with the **4&G** back (`cardHTML`), casino chips (`.chip` with `--cc`),
   painted venue banners (The Fireside Club, The Golden Arcade…), serif display type.
2. **8-bit world** — 16 px tiles, `personSprite`/`drawPerson` characters (12 px wide, `PERSON_H` tall) wearing the player's real
   closet colours, pixel buildings (`wdBld`), `ptext` pixel lettering, weather/time-of-day tints, pets and horses (`drawPet`, `drawHorse`).
Strongest existing elements: the felt table + card set, the chip component, the Grounds pixel world and its characters.

## 2. Tokens (css/01-base.css — use these, never hard-code new fonts)
| Token | Use |
|---|---|
| `--serif` Instrument Serif | titles, venue names, results (“Champion”, “Finished 3rd”), italic table copy |
| `--sans` Inter Tight | UI labels and buttons |
| `--mono` JetBrains Mono | money, chip counts, scores, totals |
| "Press Start 2P" | pixel emotes only (`.ui-emote`) |
| `--gold #c8a45c` `--gold2 #ecd9a8` `--goldd #7d6534` | frames, highlights, secondary labels |
| `--felt #123024` `--felt2 #1a4232` `--rail #3a2617` | tables |
| `--cran #7d1f2a` `--win #4fa87a` `--loss #b8434c` | brand red, win/loss |
| `--bg`, `--panel`, `--panel2`, `--line`, `--line2`, `--grain` | backgrounds/panels |
Pixel palettes for venues live in `UI_VENUE_ART` (js/core/ui.js) and `CAS_VENUE.pal` (js/world/casinos.js).

## 3. Shared components (consume these)
| Component | Where | Notes |
|---|---|---|
| Playing cards | `cardHTML(c,{back,cls})` js/casino/common.js | Same deck/theme everywhere (tables, tournaments). Scale with `zoom`, never redraw cards. |
| Felt table | `.felt.bj-salon` | Tournament table reuses it (`.bt-felt`). |
| Chips | `.chips` + `.chip` (`--cc`,`--ct`) | Betting UIs; tournament bet chips use it with `data-bt`. |
| Buttons | `.btn`, `.btn.gold`, `.btn.ghost`, `.cactions` | Primary action is gold. Touch targets ≥ 44 px. |
| Character sprites | `personSprite`/`drawPerson`; `uiSprite(look)` → data-URL `<img class="px-spr">` | Regulars keep their `look`; patrons get a stable look from their name (`btPatronLook`); you use `lodgeLook()`. |
| Venue backdrop | `uiPaintVenue(ctx,id,w,h,t)` js/core/ui.js | One painter, five atmospheres (fire/windows/barrels+brick/marble columns+chandelier/neon+stars). Used by tournament tables and casino interiors. |
| Chip stack | `uiChipStack(amount,unit)` | Bets and the dealer tray. |
| Emote bubble | `uiEmote(el,'♪'/'★'/'✗'/'…'/'!')` | Reactions instead of text. World bubbles: `stSay` / `rgBubble` (`.st-bub`). |
| Victory/defeat event | `uiPodium(host,top3,{venue,win,title,sub,kicker})` | Real characters on a lit podium in the venue; confetti on wins. |
| Speech | `stSay` (story), `rgBubble` (regulars) — one or two short sentences |
| World interaction chips | `ixOpen` (js/core/interact.js), `.ix-menu` | Contextual actions anchored to the thing you tapped. |
| Mission/activity HUD | `.op-hud` (+ `.rg-hud`), `.opening-away` | Compact top strip; one objective line, optional meter. |
| Interiors | `.gs-safe` stage (192×320 pixel room) | Cottage, casino interiors. |
| Phone | `phoneTab`/`phoneOpen` (js/core/phone.js) | Contacts, Casinos. |

## 4. Rendering conventions
- Logical pixel canvases (192 px wide strips/rooms) scaled with `image-rendering: pixelated`; integer-ish scale ~2× on phones.
- People are always the same sprite system at the same proportions; never substitute emoji for characters or objects in gameplay.
- Light: sconces/fire flicker (`fl()` in uiPaintVenue), spotlights for events, region tints in the Grounds.
- Motion: cards fly from the shoe (WAAPI, `btDealFx`), chips slide to winners / into the rack (`btSettleFx`), characters hop on wins and slump on losses, the dealer moves while dealing, active players bob while thinking.
- Mobile first: the play area gets the space; information is attached to the thing it describes (name plates under seated players, totals beside their cards), not in separate panels. Respect `env(safe-area-inset-*)`.

## 5. Status of systems against the standard
| System | Status | Notes |
|---|---|---|
| Blackjack tournaments | **Meets standard (2026-12-01)** | Rebuilt: venue room with dealer and spectators, seated pixel opponents with plates/bets/cards around the real felt, dealing/chip/reaction animation, podium event. |
| Casino interiors | Partial | Share the venue painter; one layout for all venues; hotspot outlines are generic. |
| Ordinary casino games | Meets (baseline) | Source of the casino identity. |
| Grounds / Regulars / Campaign scenes | Meets | Same sprite system; bubbles; cinematics. |
| Golf | Partial | Opponent shown as text bubble (`opGolfBubble`) not as a character on the course. |
| Horse racing | Partial | NPC horse uses a named silk; no jockey/spectator characters yet. |
| Phone / contacts / casino record | **Inconsistent** | Rounded “cards” list (`.rg-card`) reads like an app; should become a pixel phone with portraits. |
| Mission HUD / ix-menu | Partial | Functional; could use pixel frame art. |

## 6. Outstanding inconsistencies (fix as systems are touched)
1. Phone tabs and contact cards are app-like panels — replace with a pixel phone frame, character portraits (`uiSprite`) and fewer borders.
2. Golf rivals: show the rival as a sprite on the course with a live score plate instead of a text bubble.
3. Race rivals: give the NPC horse a recognizable jockey (their `look`) and put spectators at the rail.
4. Casino interiors: per-venue furniture layouts; replace dashed hotspot boxes with in-world highlights.
5. Older Grounds HUD strings use emoji (📇/🎒/🗺️ buttons); move to pixel icons over time.

## 7. Visual quality gate (required before a milestone is “done”)
- Does it look like it belongs in Fourth & Gold (tokens, sprites, cards, felt)?
- Does it reuse the components above instead of new one-offs?
- Does it feel like a game (characters, environment, motion), not a website?
- Are characters recognizable (regulars keep their clothes; you look like you)?
- Is the phone portrait layout polished (no wasted space, ≥44 px targets, safe areas)? Landscape acceptable?
- Are wins/losses events? Are animations short and readable?
- Are themes/customization preserved?
- Screenshots captured at 390×844 (deviceScaleFactor 2) and inspected; note findings in this file.

Fireside Club visual review branch — [asset manifest, compatibility notes, visual tests and comparison captures](../fireside/HANDOFF.md).

## 2026-12-15 · Visual release candidate

Reviewed 390 × 844 entry, directory and shop plus the desktop shop. Long notifications now wrap. Contact portraits use the existing sprite renderer. Club and activity plates are cached. Rival silks and a score plate connect the player to the opponent. Inspect the phone and desktop workflow artifacts on each revision.
