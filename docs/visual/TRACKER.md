# Resort-wide art tracker

Base gameplay inspected through 9e228f4 (safe house and security). “Partial” includes inherited renderer improvements. “Untouched” means the visual branch has no dedicated pass. A browser smoke test is distinct from an artistic signoff.

| Area | State | Evidence or remaining work |
|---|---|---|
| Fireside lodge court, walkable casino, lodge blackjack | Showcase complete | Portrait and desktop captures in ../fireside. Physical Safari remains untested. |
| Front Lawn, Mirror Lake, Thunder Falls, Blossom Orchard | Partial | New layered broadleaf and flowering tree crowns; entrance court. District-specific architecture pending. |
| Whispering Pines, Duck Marsh, Aurora Ridge, Hot Springs, Crystal Caverns, Lighthouse Cove, Starfall Summit, Willow Bayou | Partial | Regional trail surfaces, evergreen crowns and new landmark architecture. Individual district captures and wildlife still pending. |
| Roads, bridges, fences, water, landscaping | Partial | Entrance masonry, gravel trails, boardwalks and set-stone trails. Broader path transitions and reflective animation pending. |
| Boathouse | Partial | Regatta windows, crossed oars, bar, entry runner, felt tables and reel cabinets. Facade remains baseline. |
| Other three casino interiors | Partial | Individually painted masonry and wine racks, marble salon and chandelier, night-sky gallery. Each renders on the existing walkable floor. Exterior architecture and prop animation pending. |
| Regular blackjack, tournaments, podiums | Partial | Shared wall painter serves every room; physical hand verified at two venues. Tournament effects and alternate layouts need combined review. |
| Roulette, video poker, craps | Partial | Table-specific pixel staff scenes, wheel, cards, dice and rake above existing controls. Action and settlement animations need individual signoff. |
| Slots and pinball | Partial | Original brass-and-enamel cabinet ornaments. Machine-specific bodywork, reel animations and bonus presentations pending. |
| Golf and country club | Partial | Starter’s bench and crest on course; full club, greens, rivals and driving range pending. |
| Horse racing, riding and stables | Partial | Grounds stable and eight racetrack exteriors rebuilt. Riders, interior, practice and mounted travel pending. |
| Hunting and wilderness | Partial | Shared broadleaf silhouettes reach relevant marshes. Birds, blinds and remaining biomes pending. |
| Properties and furniture | Partial | Lake windows in applicable owned/visited rooms. Floor finishes, palace, equipment and furniture need visual QA. |
| Safe houses and security | Partial | HQ survey board, masonry and aisles. Empty-bay room and touch exit inspected; furnished HQ and CCTV pending. |
| Players, recurring NPCs, clothing | Partial | Shared shading and authentic contact portraits. Directional/sitting/sport poses, reactions and wardrobe permutations pending. |
| Pets, livestock and wildlife | Untouched | Pet coats, activities, wild birds and other species pending. |
| Shops, recreation, bar, spa, pet park, collecting | Partial | Dog park, hot spring and workshop exteriors painted. Shop counters, facilities and recreation routes pending. |
| Story scenes and cinematics | Partial | Shared actor and world art inherited. Individual scene lighting, camera transitions and spoiler-private review pending. |
| Phone, contacts, casino record, operations tab | Partial | Handset shell and contact portraits. Long lists and accessibility review pending. |
| Operations planning, task HUD and dial | Partial | Latest career integrated; scoped instrument styling. Full career playthrough pending. |
| Inventory, rewards, wardrobe, ranks and navigation | Untouched | Retain controls and themes; inspect each narrow viewport. |
| Football, sportsbook, fantasy league, multiplayer, social and shared standings | Untouched | Dedicated presentation and live multiplayer verification pending. |
| Settings, themes, onboarding, overlays and dialogs | Untouched | Need visual regression matrix including compact landscape. |

## Source inventory

The following module inventory is for tracking inspection coverage. Presence here records a source entry, not browser verification. Grouped game areas above govern artistic status.

* js — app, config, custom-bets, economy, fire, live, main, money, perks, profile, season, share, ui, update

* js/art — clubrooms, fireside

* js/casino — bjtour, blackjack, common, craps, effects, help, pinball, poker, roulette, slots-art, slots-math, slots, sound, themes, tourney

* js/core — events, helpers, interact, phone, state, ui

* js/football — data, fresh, gameday, home, models, myteam, predict, ranks, ranksfx, scores, sportsbook, today

* js/golf — golf, range, skill

* js/league — duel, prizes, send, social, sports, view

* js/lodge — bar, besthome, butler, buyall, card, catalog, extras-items, grounds, heist, home, homepanel, homeup, horses, hottub, hub, hunt, lodge, myroom, palace, petgames, pets, pixel, powers, presence, prestige, rares, shop, steal, upgrades, vibes, walks, welcome, xp

* js/ops — operations

* js/story — field, gilded, opening, stage

* js/world — casinos, regulars
