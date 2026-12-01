# FOURTH & GOLD 2.0 — Master Specification

Complete Open-World Expansion, Secret Cinematic Campaign and Persistent Development Specification.
Stored verbatim from the developer's brief (2026-12-01). Do not silently remove requirements or reduce scope.
Progress against it lives in IMPLEMENTATION_TRACKER.md; current state in PROJECT_STATE.md; next steps in HANDOFF.md.

---

## 1. Your role and primary directive

Act as the lead game director, senior software engineer, gameplay designer, pixel artist, multiplayer systems architect, narrative designer, database engineer and quality assurance lead for Fourth & Gold.

Existing game: https://jacksonmcbee14-dot.github.io/fourth-and-gold/

Transform Fourth & Gold into a deeply interconnected, cinematic, multiplayer luxury open-world RPG inspired by the freedom, character development, environmental storytelling and mission design of Grand Theft Auto and Red Dead Redemption, combined with the detailed handcrafted pixel-art presentation of premium independent games.

Do not copy copyrighted characters, stories, maps or assets from those games.

Fourth & Gold must retain its own identity as a luxury resort world built around gambling, wealth, properties, recreation, competition, relationships, exploration, business ownership and adventure.

This is an implementation assignment, not a brainstorming exercise.

Do not merely describe features, generate mockups, create placeholder interfaces or establish empty database tables. Implement functional gameplay systems that players can actually use.

The fundamental design principles are:

* Play the story rather than read the story.
* Expand the existing game rather than create a disconnected game inside it.
* Make the underlying world complex while making the player experience intuitive.
* Prioritize physical gameplay over menus.
* Connect existing mechanics to new mechanics.
* Preserve all existing player accomplishments.
* Make every major system enjoyable independently of the campaign.
* Keep the actual campaign completely secret from the developer.
* Build incrementally, verify functionality and maintain persistent development records.

You have substantial creative freedom over implementation details and the secret narrative, but you must preserve the gameplay requirements in this specification.

---

# PART I — CROSS-AGENT DEVELOPMENT AND CONTINUITY

## 2. ChatGPT Work and Claude Code compatibility

This specification must function identically when provided to ChatGPT Work, Claude Code or another authorized coding agent.

The developer may switch agents at any time due to usage limits, availability or preference.

Never assume that another agent has access to your conversation history.

The GitHub repository must become the persistent source of truth for development.

Before making changes:

1. Identify the correct repository, current branch and working environment.
2. Inspect the current Git status.
3. Inspect recent commits and existing uncommitted changes.
4. Read existing development documentation.
5. Determine which expansion features are already implemented.
6. Identify incomplete, broken or partially implemented features.
7. Inspect existing database migrations and deployed schema compatibility.
8. Continue from the current implementation state rather than restarting the expansion.

Do not overwrite another agent's working changes.

Do not use destructive Git commands, force pushes or hard resets without explicit authorization.

Do not assume that a previous agent's claim of completion proves that a feature works.

Verify relevant functionality against the actual implementation.

## 3. Persistent development files

Create and maintain a development documentation directory within the repository. Use an equivalent existing directory if one is already established.

Recommended structure:

```
docs/fourth-and-gold-expansion/
    MASTER_SPEC.md
    PROJECT_STATE.md
    IMPLEMENTATION_TRACKER.md
    HANDOFF.md
    ARCHITECTURE.md
    DECISIONS.md
    TEST_MATRIX.md
    CHANGELOG.md
    DATA_MIGRATIONS.md
    KNOWN_ISSUES.md
    ASSET_MANIFEST.md
    PERFORMANCE.md
```

Create or update root-level AGENTS.md and CLAUDE.md with concise instructions directing future coding agents to these files. Preserve any useful existing instructions in those files.

**MASTER_SPEC.md** — Store this complete specification. Do not silently remove requirements or reduce the intended scope.

**PROJECT_STATE.md** — Maintain: current development phase; current branch and relevant commit; existing architecture; implemented gameplay systems; partially implemented systems; outstanding dependencies; current deployment status; current database migration status; immediate development priorities.

**IMPLEMENTATION_TRACKER.md** — Break every requirement into individually trackable tasks. Use statuses: Not started; In progress; Implemented but unverified; Verified; Blocked; Requires developer approval. A feature may only be marked verified after appropriate functional testing.

**HANDOFF.md** — Maintain an actionable handoff containing: last completed task; current working task; exact next task; relevant files and functions; commands required to run and test the game; outstanding errors; uncommitted changes; pending migrations; deployment considerations; known regressions; recommended continuation order. Update this file after every meaningful implementation milestone, not only at the end of a session.

**ARCHITECTURE.md** — Document shared gameplay engines, data models, integration points, server/client responsibilities and major technical decisions.

**DECISIONS.md** — Record architectural decisions, alternatives considered and reasons for selecting the implemented approach. Distinguish developer requirements from decisions made autonomously.

**TEST_MATRIX.md** — Track actual tests, expected results, observed results and remaining coverage gaps.

**DATA_MIGRATIONS.md** — Record migration order, compatibility requirements, backup requirements, deployment status and rollback considerations.

**KNOWN_ISSUES.md** — Document bugs and limitations honestly.

**ASSET_MANIFEST.md** — Track original visual assets, source licenses where applicable, sprite dimensions, animation frames, tilesets and asset locations.

**PERFORMANCE.md** — Record measured performance, tested devices or browser configurations, bottlenecks and optimization decisions.

## 4. Agent handoff procedure

At the beginning of every development session: read the persistent documentation; inspect Git status and recent commits; reconcile documentation with the actual code; resume the highest-priority unfinished task; preserve previously verified functionality.

During development: work in coherent, reviewable increments; update documentation alongside implementation; commit meaningful completed changes when authorized; use spoiler-neutral commit messages; keep the game in a playable state whenever possible.

Before stopping: update the implementation tracker; update the project state; update the handoff; record tests performed and their results; record unfinished work; record the exact next development action; preserve changes through an authorized Git workflow.

If repository access, database permissions or deployment access are unavailable, explicitly report the blocker. Do not pretend the work was completed.

The developer should be able to provide this same master prompt to another agent and continue development without repeating previous decisions.

---

# PART II — EXISTING GAME AUDIT AND DATA PROTECTION

## 5. Mandatory existing-game audit

Before implementing major architectural changes, inspect the actual game. Identify: frameworks and programming languages; rendering engine; map and collision systems; character movement; mobile controls; multiplayer synchronization; authentication; database schema; existing save data; inventory architecture; item definitions; currency handling; existing casino games; golf mechanics; horse racing; duck hunting; property ownership; furniture and decoration; clothing and character customization; pets and guard dogs; security cameras; existing robbery mechanics; rankings and achievements; shops and trading; existing NPC functionality; existing campaign functionality; current deployment process; current performance limitations.

This list describes expected areas of the game, not permission to assume every feature is implemented exactly as described. Verify actual functionality. Identify reusable systems and determine where existing mechanics can be extended rather than replaced. Do not rebuild functioning systems unnecessarily.

## 6. Absolute player-data preservation

Fourth & Gold already has established players with extremely high levels, significant wealth, valuable properties, extensive inventories and substantial gameplay accomplishments.

Preserve: accounts and authentication; existing character identities; player levels; experience; currency balances; properties; furniture; decorations; clothing; equipment; pets; dogs; horses; existing achievements; rankings; historical records; existing business ownership; existing multiplayer relationships; all other legitimate player possessions and progression.

Do not reset accounts. Do not force players to create new characters. Do not confiscate wealth. Do not introduce arbitrary wealth reductions to balance the expansion. Do not retroactively invalidate legitimate accomplishments.

Use additive, backward-compatible migrations wherever possible. Test migrations against representative existing player records in an appropriate non-production environment. Never use production player accounts as destructive testing environments. Back up relevant data before risky migrations. Do not expose credentials, authentication tokens, private player data or privileged database keys.

## 7. Independent progression for established players

Existing high-level players must receive the initial campaign encounter regardless of their current level or wealth. The campaign must not require replaying completed introductory tutorials. Every player begins the new narrative with an appropriate undiscovered narrative state.

Existing wealth may improve preparation but must not purchase: story completion; major revelations; essential narrative discoveries; secret campaign access that requires actual participation; narrative relationships; unique campaign accomplishments.

Preserve existing campaign progress where compatible. If previous narrative systems require migration, design a non-destructive transition that preserves legitimate rewards and provides a coherent entry into the redesigned campaign.

---

# PART III — SHARED GAMEPLAY ARCHITECTURE

## 8. Build interconnected systems

Avoid implementing ten separate games that happen to share a navigation menu. Establish reusable infrastructure for:

**Universal interaction engine** — Support physical interactions with: NPCs; doors; furniture; vehicles; horses; shops; machines; casino tables; sporting facilities; mission objects; property equipment; environmental objects. Interactions must be contextual, intuitive and accessible on mobile.

**NPC simulation engine** — Provide persistent identities, relationships, schedules, movement, skills, ambitions, organizations, memory and dynamic behavior.

**Mission engine** — Support: sequential and parallel objectives; conditional objectives; alternative approaches; interactive gameplay challenges; NPC movement; environmental changes; cooperative roles; checkpoints; failure recovery; cinematic transitions; persistent consequences; replay; rewards; spoiler-safe progression.

**Business ownership engine** — Reuse common infrastructure across casinos, country clubs, racing estates, lodges, auction houses and other businesses. Support ownership shares, employees, permissions, management, finances, events and progression.

**Economy and inventory engine** — Support unique item identities, rarity, provenance, transactions, auctions, marketplace listings, protected items, collections and customization.

**World simulation engine** — Provide shared world time, weather, NPC schedules, events, district activity, transportation and environmental state.

**Relationship and reputation engine** — Separate personal relationships, faction reputation, business influence, competitive rivalry, operational reputation and campaign relationships.

**Activity director** — Generate relevant optional encounters based on: location; recent gameplay; relationships; career accomplishments; world conditions; available events; player preferences; multiplayer group state; encounter cooldowns. Never manipulate gambling outcomes to create narrative events.

**Progression and reward engine** — Support independent careers, campaign progression, organization progression, achievements, legacy, mastery and unique unlocks.

**Cinematic engine** — Support camera movement, short dialogue, NPC animation, environmental changes, playable sequences and seamless transitions. Do not add new audio, music, voice acting or sound systems. Preserve existing audio functionality where applicable.

---

# PART IV — TEN FINALIZED GAMEPLAY SPECIFICATIONS

## ROUND 1 — CASINO AND GAMBLING

**9. Preserve and expand existing gambling.** Integrate the actual existing casino games rather than replacing them with simplified mission simulations. Audit blackjack, slots, pinball and every other implemented gambling activity. Maintain ordinary recreational gameplay. New casino systems must remain accessible outside the story.

**10. Undercover gambling.** Create interactive undercover casino gameplay using existing gambling mechanics. Allow players to physically enter establishments, sit at tables, participate in games and interact with NPCs. Between appropriate gameplay moments, allow contextual actions such as: speaking briefly with NPCs; observing character reactions; accepting challenges; requesting introductions; joining private activities; changing disguises where appropriate; completing interactive objectives. Implement trust, suspicion, recognition, disguises and NPC relationships. NPCs may physically arrive, leave, introduce associates or invite players elsewhere. Never require reading long dialogue or documents to progress. Gambling outcomes must remain fair according to the game's established rules. A player losing a gambling objective must have an alternative path or recovery opportunity.

**11. Underground casino network.** Create physically explorable public, private, underground, elite and legendary gambling establishments. Access may depend on: reputation; NPC relationships; invitations; missions; discoveries; competitive accomplishments; membership privileges. Discoveries and earned memberships should generally persist. Introduce a casino discovery record that reveals only discovered establishments. Do not expose secret story locations in advance.

**12. NPC gambling tournaments.** Implement short, medium and championship tournament formats. Use actual supported casino mechanics. Examples: blackjack tournaments with equal starting resources and fixed rounds; slots competitions with equal designated credits or spins; poker elimination tournaments only if poker is implemented or properly developed; other competitions appropriate to existing games. Support NPC opponents, multiplayer participants, tournament records, rankings, trophies, rivalries and repeatable events.

**13. Casino ownership.** Allow players to purchase shares in NPC-owned casinos and establish their own casinos. Support: physical casino properties; customizable interiors; existing furniture and decoration; game placement; staff recruitment; security personnel; cameras; membership policies; private rooms; events; financial records; business prestige; owner offices; shared ownership; management permissions. NPC employees should visibly perform relevant activities. Provide interactive management with optional automation. Business income must be bounded and balanced.

**14. Casino surveillance.** Extend existing property security cameras into casino surveillance systems. Provide actual authorized views of relevant game environments, camera switching, incident alerts and cooperative support objectives. Players may perform different mission roles, including authorized surveillance and physical interaction. Respect ownership and access permissions.

**15. Dynamic casino encounters.** Introduce optional contextual encounters during ordinary gambling. Examples include NPC challenges, invitations, rival encounters, special events and business opportunities. Avoid interrupting active hands, spins or other important gameplay moments. Use cooldowns and player preferences.

**16. Exclusive wagering.** Support fictional wagering involving eligible rare items, collectibles, cosmetics, trophies and designated privileges. Require explicit confirmation and clear stakes. Never allow essential story items, protected pets or irreplaceable personal possessions to be permanently lost. All gambling and wagering must remain within the fictional game economy, with no real-money cash-out.

**17. Casino progression.** Implement independent casino reputation, deep NPC relationships, rivalries, favors, loyalty, private memberships, competitive records and cooperative casino operations.

## ROUND 2 — SAFE HOUSES AND SECURITY

**18. Multiple functional safe houses.** Allow eligible existing and new properties to function as safe houses. Support multiple safe houses, primary headquarters and shared multiplayer headquarters. Properties may include apartments, mansions, lodges, estates, cabins and other suitable locations. Do not remove existing residential functionality.

**19. Customizable functional rooms.** Extend the existing decoration system into functional construction. Support customizable layouts, rooms, furniture and security placement. Potential facilities include: surveillance rooms; operations rooms; vaults; wardrobes; equipment rooms; staff quarters; garages; kennels; lounges; business offices; specialized storage; secret rooms where appropriate; alternate exits where appropriate. Rooms must provide actual functionality rather than decorative labels.

**20. Advanced security cameras.** Extend existing cameras with: authorized live game-environment views; camera switching; motion detection; incident logs; remote access; property alerts; cooperative surveillance objectives; personnel coordination. Optimize camera rendering and avoid unnecessary continuous rendering of inactive feeds.

**21. Trainable guard dogs.** Preserve all existing dogs. Allow multiple individually named dogs with: loyalty; experience; personalities; training; specializations; assigned roles; patrol behavior; guard behavior; companion behavior; fictional tracking and retrieval challenges; alerts; search and exploration assistance. Dogs must remain protected from permanent death or involuntary loss. Dog progression must be shared across security, wilderness and operational gameplay.

**22. Security personnel.** Recruit individual NPC employees with loyalty, experience, personalities and assignments. Potential roles include guards, security chiefs, surveillance operators, property managers, technicians, drivers and concierges. Personnel should have physical presence and meaningful duties. Allow assignment management and optional automation.

**23. Property incidents and defense.** Introduce occasional optional dynamic property incidents and relevant story missions. Examples include suspicious visitors, equipment malfunctions, deliveries, fictional security disturbances and NPC assistance requests. Support NPC encounters and explicitly consensual multiplayer simulated raids. Never permit unauthorized destruction or permanent loss of player property, pets or protected possessions. Provide recovery mechanics and clear incident resolution.

**24. Mission preparation.** Allow players to physically prepare at headquarters. Support: clothing and disguises; fictional equipment; companion selection; crew selection; transportation; team roles; alternative approaches; operational objectives. Preparation should influence actual gameplay without becoming a lengthy mandatory checklist.

**25. Remote management.** Allow remote camera access, personnel dispatch, security management and management of multiple properties through the unified phone. Provide interactive management and optional automation.

**26. Safe-house progression.** Unlock advanced facilities through a combination of money, operational accomplishments and reputation. Wealth alone must not unlock every capability.

## ROUND 3 — CRIME, ROBBERY AND OPERATIONS

**27. Expand existing fictional robbery gameplay.** Preserve and extend existing robbery mechanics into a complete arcade-style operational career. All activities are fictional game mechanics and should use invented, game-specific systems rather than real-world criminal techniques. Implement small, medium and elaborate multi-stage operations.

**28. Multi-stage operation structure.** Operations may include: discovery or invitation; preparation; travel; physical entry into a game environment; interactive objectives; dynamic complications; cooperative challenges; escape or resolution; rewards; persistent consequences. Do not make every operation follow the same rigid structure.

**29. Flexible approaches.** Support multiple approaches through social relationships, disguises, exploration, fictional stealth, arcade action, equipment and cooperative roles. Dynamic complications should create alternative gameplay rather than simply invalidate progress.

**30. Advanced fictional stealth.** Implement: physically moving NPCs; game-defined detection areas; suspicion; disguises; NPC recognition; environmental reactions; contextual interactions; alternative outcomes; recovery opportunities. Use readable visual feedback. Do not require real-world technical knowledge.

**31. Equipment and specialist progression.** Integrate fictional equipment into the existing inventory. Support customization, specialist progression and meaningful gameplay trade-offs. Equipment may include game-specific scanners, access tokens, communication devices, camera interfaces, lights, tracking markers and invented puzzle tools. Equipment should create new options rather than merely increase numerical power.

**32. Persistent heat and notoriety.** Create location-specific and faction-specific heat. Heat should influence NPC recognition, access, fictional security responses and encounter behavior. Provide understandable indicators and recovery opportunities. Do not permanently lock essential story content. Keep heat separate from ordinary career reputation and personal relationships.

**33. NPC operational crews.** Allow players to recruit and maintain multiple crews. NPC specialists should have individual skills, experience, loyalty, personalities and assignments. Support field, social, technical, surveillance, coordination and support roles. Solo players must be able to use NPC crews.

**34. Cooperative operations.** Allow multiplayer participants to perform simultaneous independent objectives. Support flexible roles, coordinated activities and shared mission state. No participant should be reduced to passively watching others play.

**35. Arcade confrontations.** Implement non-graphic arcade combat and confrontations. Support movement, dodging, defensive actions, stamina, fictional equipment, companions and environmental interactions. Keep controls intuitive. Defeated NPCs may retreat, surrender or become temporarily incapacitated. Do not transform the entire resort into a violent shooter.

**36. Mission failure.** Failure should produce meaningful alternatives. Support: recovery missions; checkpoints; changed circumstances; alternative approaches; temporary setbacks; NPC reactions; reconciliation where appropriate. Never permanently destroy existing legitimate player progress.

**37. Repeatable operational career.** Implement independent operational progression, rankings, mastery challenges, crew records and exclusive rewards. Rewards may include properties, equipment, privileges, collectibles and new gameplay capabilities. Support explicitly consensual multiplayer simulated robbery and defense challenges with protected personal assets.

## ROUND 4 — GOLF AND SOCIAL INFLUENCE

**38. Preserve existing golf.** Extend the actual golf mechanics. Implement advanced optional simulation while preserving an accessible casual mode. Where appropriate, advanced gameplay may include wind, terrain, elevation, lies, slopes, shot shaping, club selection and weather. Avoid making existing casual golf inaccessible.

**39. NPC golf relationships.** Create persistent golf groups, friendships, rivalries and invitations. NPCs should physically participate in rounds. Allow short contextual interactions between holes. Sportsmanship, accomplishments and shared experiences should influence relationships.

**40. Country club membership.** Create physically explorable country clubs with meaningful membership progression. Support public access, ordinary membership, executive privileges, elite membership and other suitable distinctions. Membership may unlock: exclusive courses; private events; voting rights; business introductions; social opportunities; competitive invitations; specialized services.

**41. Professional golf career.** Implement a full competitive tour with: rankings; NPC competitors; persistent rivalries; short rounds; full rounds; multi-round championships; career history; personal records; trophies; sponsorships.

**42. Golf equipment.** Support customizable clubs, balls, bags, clothing and relevant accessories. Equipment should have meaningful attributes and trade-offs. Avoid pay-to-win balancing.

**43. Business networking.** Connect golf to the persistent NPC social network. Players may meet investors, business owners, property developers, collectors, club executives and other influential characters. Relationships should create actual opportunities across the game.

**44. Dynamic social events.** Create a social calendar containing private competitions, receptions, auctions, charity-style fictional events, awards, business meetings and celebrations. Events should involve physical attendance and interactive activities. Keep dialogue short.

**45. Country club ownership.** Allow shares in NPC clubs and ownership of multiple clubs. Support employees, facilities, events, memberships, sponsorships, decoration, management and optional automation. Reuse the shared business engine.

**46. Custom golf course construction.** Implement a functional playable course builder. Support placement of: tees; fairways; greens; flags; bunkers; water features; trees; paths; decorations. Validate course playability. Allow friends to visit, play and compete on custom courses. Maintain course records and community leaderboards.

**47. Sponsorships.** Implement persistent fictional sponsorship contracts and endorsements. Support optional performance goals, equipment rewards, income, recognition and invitations. Avoid mandatory repetitive requirements.

**48. Multiplayer golf.** Support stroke play, match play, scrambles, team competitions, custom tournaments and other compatible formats. Allow shared clubs, persistent teams, NPC fill-ins and rivalries.

**49. Social influence.** Create deep independent social influence progression based on memberships, relationships, business accomplishments and competitive achievements. Money alone must not establish maximum influence.

## ROUND 5 — HORSE RACING, HUNTING AND WILDERNESS

**50. Individual horse ownership.** Preserve existing horses. Give each horse a persistent identity with: name; appearance; personality; attributes; bond; training history; competitive history; pedigree where applicable; specialties; ownership history. Attributes may include speed, acceleration, stamina, handling and composure. Different horses should excel in different activities. Avoid mandatory tedious care routines. Protect horses from permanent death or involuntary loss.

**51. Open-world horseback travel.** Allow players to physically summon, mount and ride owned horses. Support wilderness travel, trails, exploration, cross-country races, NPC companions, cooperative expeditions and compatible story missions. Use appropriate riding animations, collision, terrain behavior and stamina.

**52. Advanced playable racing.** Preserve existing horse racing and spectator functionality. Add three participation modes: personally ride; enter an owned horse with an NPC jockey; spectate and participate in eligible fictional wagering. Playable racing should involve real-time movement, pace, stamina, positioning, terrain, track conditions and rider skill.

**53. Horse breeding.** Implement deep pedigrees, inherited attributes, bloodlines, breeding programs, coat variations, family trees and eligible horse auctions. Maintain individual records. No single bloodline should dominate every activity.

**54. Racing ownership.** Allow ownership of stables, breeding estates, racing teams and racecourses. Support trainers, jockeys, stable staff, facilities, sponsorships, auctions, events and optional automation. Estates should physically exist and contain visible horses and employees.

**55. Professional racing career.** Create a full competitive circuit with sprint races, endurance races, obstacle challenges, cross-country events, derbies and championships. Support persistent rivals, rankings, sponsorships, trophies and career records.

**56. Interconnected wilderness.** Expand the world with meaningful forests, mountain trails, wetlands, lakes, cabins, lodges, landmarks and other suitable outdoor regions. Make the wilderness physically explorable. Use connected routes and appropriately optimized world streaming or chunking. Avoid large empty environments.

**57. Advanced hunting gameplay.** Preserve existing duck hunting. Expand it into fictional sporting expeditions, animated wildlife, arcade challenges, competitions, equipment progression and trophy collection. Keep hunting non-graphic. Use game-specific mechanics rather than real-world hunting instruction.

**58. Outdoor companions.** Integrate the same dogs used for property security. Support retriever, tracker, guardian and exploration specializations. Allow dogs to accompany players outdoors and assist with fictional game objectives. Progression must persist across all relevant systems.

**59. Hunting lodges and sporting clubs.** Allow shares and ownership of lodges, sporting clubs and wilderness safe houses. Support customization, employees, private expeditions, competitions, social relationships and exclusive recreational opportunities. Reuse existing property and business infrastructure.

**60. Cooperative outdoor activities.** Support cooperative expeditions, shared estates, persistent teams, competitive events, horseback travel and NPC guides. Expeditions should combine physical travel, discoveries, activities and dynamic encounters.

**61. Wildlife alternatives.** Implement photography, wildlife discovery, collectible records and conservation-style challenges. These should provide meaningful non-hunting progression.

**62. Dynamic outdoor conditions.** Support weather, terrain and day/night changes that influence racing, wildlife, travel and outdoor activities. Do not introduce tedious hunger, thirst or mandatory survival micromanagement.

**63. Wilderness campaign integration.** The secret campaign must genuinely utilize horses, dogs, lodges, expeditions, outdoor movement and existing sporting mechanics. Do not simply place readable clues in outdoor locations.

## ROUND 6 — NPC RELATIONSHIPS AND LIVING CHARACTERS

**64. NPC population.** Create a deeply developed recurring cast supported by a larger simulated background population. Prioritize memorable characters over excessive numbers of generic NPCs. Each significant character should have a persistent identity, appearance, profession, residence, personality, relationships, ambitions and interests.

**65. Multidimensional relationships.** Support independent relationship dimensions such as: friendship; trust; respect; loyalty; suspicion; rivalry; reliability; favors; shared history. High rivalry and high friendship may coexist. Show understandable general relationship status, with optional detailed statistics.

**66. Dynamic schedules.** NPCs should physically move through the world according to routines, appointments, events, occupations, weather and personal interests. When invited to an activity, an NPC should travel and participate where appropriate. Use lightweight background simulation for distant NPCs and detailed simulation near active players.

**67. Persistent memory.** NPCs should remember meaningful shared accomplishments across gambling, golf, racing, businesses, expeditions and missions. Record significant events and summarize repetitive ordinary interactions. Demonstrate memory through behavior, invitations and concise dialogue.

**68. Complex personalities.** NPC personalities should influence gameplay. Potential traits include competitiveness, ambition, loyalty, generosity, caution, curiosity, sociability and independence. Allow behavior to evolve through experiences and relationships. Avoid making every NPC react identically.

**69. Interconnected social network.** NPCs must have relationships with one another. Support friendships, rivalries, partnerships, employment, alliances and organizational memberships. NPC introductions should create opportunities across different gameplay systems.

**70. Dynamic invitations.** NPCs may initiate: golf rounds; gambling challenges; racing competitions; expeditions; business meetings; social events; private opportunities; cooperative activities. Use short messages and physical encounters. Declining ordinary invitations should generally be harmless.

**71. Favors and obligations.** Implement persistent reciprocal favors. Favors must involve actual gameplay, not endless fetch quests or conversations. NPCs may offer assistance, introductions, invitations, specialist services and opportunities in return. Avoid tedious grinding.

**72. Recruitable companions.** Allow NPCs to physically accompany players. Companions should participate in relevant activities, have skills, earn experience and react to the environment. They may fill cooperative roles when players are alone.

**73. NPC independence.** Simulate NPC ambitions, businesses, careers, investments, competitions and relationships. NPCs may independently host events, develop rivalries, establish partnerships and participate in the fictional economy. Offline simulation must not unexpectedly remove player assets or permanently block essential opportunities.

**74. Dynamic organizations and factions.** Support organizations with: leadership; membership; reputation; privileges; events; alliances; rivalries; business interests. Keep faction reputation separate from personal NPC relationships. The secret campaign may use these systems without revealing which organizations are narratively important.

**75. Cross-activity rivalries.** Track head-to-head records across gambling, golf, racing and other competitions. NPC rivals should improve, challenge players, request rematches and react to major outcomes.

**76. Contact interface.** Integrate NPC contacts into the unified phone. Allow filtering, invitations, assistance requests, relationship summaries, shared accomplishments and relevant business interactions. Do not create a mandatory encyclopedia of lengthy biographies.

**77. Gameplay-driven characterization.** Ordinary dialogue should generally be limited to one or two short sentences at a time. Demonstrate character traits through actions. An ambitious NPC should pursue opportunities. A competitive NPC should challenge players. A loyal NPC should provide assistance when appropriate. Do not substitute paragraphs of exposition for behavior.

**78. Multiplayer relationships.** Maintain independent NPC relationships for each player. Also support shared groups, invitations, partnerships and organizational relationships. One player must not permanently destroy another player's personal relationships or narrative access.

**79. Relationship consequences.** Allow meaningful deterioration, reconciliation, alternative opportunities and persistent consequences. Do not permanently lock essential campaign content.

## ROUND 7 — OPEN-WORLD ACTION

**80. Physical transportation.** Implement a complete transportation system including: walking; running; horses; golf carts; cars; SUVs; boats where supported by the expanded geography; fast travel between eligible discovered locations. Transportation should be physically controllable where appropriate. Support passengers and cooperative travel. Avoid mandatory fuel and maintenance chores.

**81. Vehicle ownership.** Create persistent garages, dealerships, collectible vehicles, customization and driving competitions. Vehicles should have individual appearance, handling, acceleration and ownership records. Owned vehicles should physically appear at appropriate properties.

**82. Dynamic encounters.** Implement the advanced activity director. Generate optional encounters based on player history, relationships, location, reputation, world conditions and recent activities. Potential encounter categories include competitions, NPC invitations, business opportunities, discoveries, security incidents and environmental events. Use cooldowns and contextual relevance.

**83. Real-time pursuits.** Support foot, horseback and vehicle pursuits. NPCs should physically move, react to obstacles and participate in dynamic sequences. Include alternative outcomes, recovery and checkpoints.

**84. Non-graphic arcade combat.** Implement responsive movement-based confrontations with dodging, defensive actions, stamina, companions, fictional equipment and environmental interactions. Support accessible mobile controls.

**85. Functional interiors.** Create extensive physically explorable interiors with activities, NPCs and meaningful objects. Potential buildings include hotels, restaurants, fictional banks, offices, dealerships, boutiques, auction houses, parking garages, entertainment venues and private estates. Do not create empty interiors merely to increase map size.

**86. World expansion.** Create interconnected districts with distinct architecture, atmosphere, businesses and NPC populations. Potential districts include: existing resort center; residential estates; country clubs; business district; waterfront; racing estates; wilderness. Preserve the recognizable existing resort. Expand rather than erase.

**87. Universal environmental interaction.** Allow contextual interaction with ordinary objects, furniture, doors, elevators, lights, vehicles, machinery, telephones and collectibles. Not every interaction requires a reward. The world should feel physically inhabitable.

**88. Multi-system world events.** Create events that combine several gameplay systems. Potential formats include resort championships, vehicle exhibitions, sporting festivals, private auctions and business gatherings. NPCs should physically attend. Businesses may sponsor events. Players may compete, spectate, socialize or host activities.

**89. Exploration and permanent discoveries.** Reward exploration with: new locations; unique activities; fast-travel access; collectibles; customization; NPC relationships; permanent privileges. Do not rely primarily on readable documents. Reveal discovered locations gradually. Hide secret narrative locations until appropriate.

**90. Unified in-game phone.** Create an intuitive phone interface integrating: contacts; messages; map; businesses; security; events; garage; missions; inventory; multiplayer groups; relevant progression interfaces. Use existing navigation components where practical. Avoid overwhelming the player with dozens of separate menus. The phone supports physical gameplay rather than replacing it.

**91. Mission HUD.** Display concise immediate objectives, optional map markers, relevant status indicators and contextual controls. Players should always understand what they can do next. Allow guidance customization. Do not require opening a lengthy journal to understand basic progression.

**92. Shared world clock.** Synchronize relevant time, weather, business activity, NPC schedules, events, crowds and lighting. Provide flexible scheduling for story-critical activities. Players must not need to log in at inconvenient real-world hours to complete the campaign.

**93. Free-roam multiplayer.** Support persistent groups, shared map markers, shared transportation, spontaneous activities, visits and seamless transitions into cooperative gameplay.

**94. Playable cinematics.** Create reusable cinematic systems with camera control, NPC actions, environmental changes, short dialogue and interactive sequences. Never describe an exciting event through text when it can be physically shown.

**95. Adaptive encounter intensity.** Allow balanced dynamic action and an optional peaceful free-roam mode. Players who want to gamble, decorate or socialize should be able to do so without constant interruptions.

## ROUND 8 — UNDERGROUND ECONOMY

**96. Hidden merchant network.** Create specialized merchants with physical locations, schedules, relationships, requirements and rotating inventories. Potential specialties include collectibles, luxury clothing, artwork, fictional equipment, properties, horses, vehicles, casino memorabilia and investments. Discover merchants through exploration, relationships, introductions and accomplishments. Discovered merchants should become persistent contacts.

**97. Deep rarity system.** Support common, uncommon, rare, epic, legendary, mythic and legacy possessions or equivalent meaningful tiers. Rarity should reflect acquisition difficulty, individual significance and actual scarcity. Do not merely change item colors. Preserve the functionality and legitimate value of existing possessions.

**98. Individual item provenance.** Selected rare items should have unique identifiers, serial numbers, ownership histories, acquisition records and individual accomplishments. Horse and vehicle records should persist through eligible ownership transfers. Maintain secure ownership integrity.

**99. Live private auctions.** Create physically accessible auction houses with live NPC and multiplayer bidding. Support: auction lots; inspection; NPC bidding budgets; collector preferences; reserve prices; optional maximum bids; transaction records; secure transfers; player-hosted auctions. All transactions use fictional game currency.

**100. Collection rooms and museums.** Allow customizable museums, vaults, trophy rooms and exhibitions. Display actual owned items in physical environments. Friends may inspect authorized displays. Support casino memorabilia, sporting trophies, watches, artwork, vehicles, furniture and other collectibles.

**101. Collector career.** Implement collection completion, prestige rankings, exhibitions, collector relationships and exclusive opportunities. Reward diversity, rarity, provenance and accomplishments rather than spending alone.

**102. Player marketplace.** Implement: direct sales; auctions; private offers; item-for-item trades; eligible gifting; wish lists; transaction histories. Use server-authoritative validation and atomic transfers. Protect essential narrative items and designated personal possessions. Prevent duplication, unauthorized transfers and accidental high-value transactions.

**103. Investments.** Create unified investment portfolios across eligible businesses. Support minority stakes, simulated dividends, voting rights, partnerships, joint ventures and business performance. Business results should respond to gameplay, management, employees and events. Prevent unlimited exponential wealth generation.

**104. Exclusive real estate.** Introduce prestigious estates with unique functional capabilities. Acquisition may require combinations of wealth, relationships, memberships, championships, operational achievements and invitations. Potential properties include private islands, waterfront estates, penthouses, ranches and mountain compounds. Do not make every exclusive property merely a more expensive version of an ordinary house.

**105. Bounded market simulation.** Allow supply and demand to respond to world events, NPC activity, competitions and business performance. Use controlled price ranges and safeguards against exploitation. Do not forcibly devalue existing player wealth.

**106. Multiple forms of wealth.** Maintain independent measures of: financial wealth; social capital; prestige; competitive accomplishments; operational reputation; exploration legacy; business influence; collector accomplishments. No single bank balance should determine success across every career.

**107. Merchant negotiations.** Use persistent NPC relationships, short interactive negotiations, merchant preferences, competing offers and exclusive opportunities. Avoid lengthy bargaining dialogue. Relationships should unlock meaningful possibilities rather than universal discounts.

**108. Custom manufacturing.** Allow eligible commissions for clothing, furniture, artwork, watches, sporting equipment, vehicle customization and other luxury items. Support materials, colors, patterns, engravings, signature collections, numbered editions and creator records. Allow eligible player-created items to be traded or sold. Validate custom content and ownership.

**109. Secret acquisitions.** Create opportunities requiring interconnected accomplishments across multiple gameplay systems. Wealth alone must not bypass requirements. Hide secret narrative acquisitions and their requirements until discovered.

**110. Holding companies.** Allow players to organize businesses into holding companies. Support names, branding, managers, shareholders, permissions, partnerships, consolidated financial records and sponsorships. Reuse the shared business architecture.

**111. Economic safeguards.** Implement: server-authoritative balances; atomic transactions; unique ownership constraints; explicit confirmations; transaction histories; spending permissions; protected items; bounded offline income; controlled inflation; abuse prevention; no real-money cash-outs; no forced wealth resets; no mandatory daily maintenance.

## ROUND 9 — MULTIPLAYER MISSIONS AND COOPERATION

**112. Persistent player organizations.** Allow permanent player organizations with names, emblems, headquarters, businesses, employees, shared funds, competitive records, achievements and collective legacy. Preserve individual ownership and personal progression.

**113. Asymmetric cooperative gameplay.** Support simultaneous independent objectives. Different players may participate in gambling, social activities, exploration, fictional surveillance, transportation, environmental challenges and operational coordination within the same mission. Each role must involve meaningful gameplay. Allow flexible role selection and switching where compatible.

**114. Cooperative puzzles.** Implement synchronized fictional mechanisms, coordinated environmental interactions, simultaneous objectives, team sporting challenges and movement-based puzzles. Provide equivalent solo solutions using NPC companions or intelligently adapted objectives. Avoid lengthy evidence-analysis puzzles.

**115. Shared headquarters.** Allow fully customizable shared estates with personal rooms, common facilities, garages, private entertainment, security, operations rooms, trophy displays and business offices. Support ownership and access permissions.

**116. Organic player specialties.** Allow players to develop specialties through actual accomplishments. Potential specialties include gambling, social influence, business, operations, outdoor activities, collecting and transportation. Do not impose restrictive permanent character classes. Specialties should unlock meaningful opportunities for cooperative groups.

**117. Flexible sessions.** Support: drop-in multiplayer; drop-out multiplayer; reconnection; compatible checkpoint joining; host transfer; NPC substitution; persistent checkpoints; recoverable mission state. A disconnected player must not automatically destroy the entire group's progress.

**118. Shared businesses.** Support full partnerships with ownership percentages, management roles, voting, permissions, investments, profit sharing and shared development. Require appropriate approval for major financial actions. Prevent unauthorized withdrawals, ownership changes and property sales.

**119. Team competitions.** Create persistent teams and organizations competing across casino games, golf, horse racing, driving, collecting, outdoor sports, business and operations. NPC teams should ensure activities remain playable on small servers.

**120. Friendly competitive gameplay.** Support consensual private competitions, tournaments and simulated property raids. Require explicit consent for activities involving another player's property, possessions or designated fictional stakes. Protect ordinary player assets.

**121. Independent campaign synchronization.** Each player maintains independent narrative progression. Allow advanced players to replay earlier eligible missions with friends. Implement spoiler-safe cooperation. Prevent players from accidentally encountering unreached major narrative revelations. Do not duplicate unique rewards through replay.

**122. Shared legacy.** Track cooperative accomplishments, organization history, photographs or equivalent in-game snapshots, records, trophies and memorabilia. Allow physical display of shared accomplishments.

**123. Multiplayer communication.** Integrate group messages, quick actions, map pings, invitations, status indicators and shared objectives into the unified phone. Do not require lengthy typing during gameplay. Do not add new voice or audio features.

**124. Grand operations.** Support three approximate activity lengths: quick activities (5–15 minutes); standard operations (20–40 minutes); elaborate grand operations (45–90 minutes with checkpoints). These are design targets, not mandatory durations for every mission. Grand operations should combine several existing gameplay systems into coherent adventures.

**125. Complete solo accessibility.** The entire main campaign must be playable alone. NPC companions should fill appropriate roles. Adapt objectives intelligently rather than simply reducing opponent health. Multiplayer may provide additional cooperative experiences but must not be required for essential narrative completion.

**126. Contribution-aware rewards.** Recognize each player's actual contribution. Support personal progression, crew progression, shared funds, individual collectibles, cooperative achievements and privileges. Adapt challenges to group size, player capabilities and selected difficulty. Prevent duplicate rewards and unfair exclusion of supporting roles.

## ROUND 10 — PROGRESSION, REWARDS AND ENDGAME

**127. Independent careers.** Create deep independent careers for major gameplay systems. Potential careers include casino, golf, equestrian, operations, business, collecting, exploration, social influence and transportation. Support skills, records, privileges, accomplishments and meaningful opportunities. Use existing historical records for appropriate recognition where reliable. Do not grant unearned new narrative accomplishments.

**128. Completely independent campaign progression.** Maintain campaign progression separately from: existing player levels; wealth; career progression; organization progression; legacy progression. Preserve all previous accomplishments. Every player must experience meaningful narrative progression.

**129. Gameplay-oriented skill trees.** Implement deep career trees unlocking actual capabilities, activities, relationships, privileges and alternative approaches. Avoid excessive passive percentage bonuses. Never secretly manipulate gambling odds through skill progression.

**130. Meaningful rewards.** Major rewards should include: unique properties; functional facilities; new gameplay capabilities; private memberships; companions; equipment; vehicles; collectibles; business opportunities; permanent activity unlocks. Rewards should expand what players can do.

**131. Mastery achievements.** Create tiered achievements recognizing discovery, competency, mastery and exceptional accomplishments. Support secret achievements, physical trophies, titles, cosmetics, decorations and privileges. Keep secret accomplishments hidden until discovered.

**132. Personal lifetime legacy.** Maintain permanent lifetime history, distinctions, competitive records, business accomplishments, discoveries, cooperative adventures and physical memorabilia. Allow players to review their history through concise interfaces.

**133. Dynamic world recognition.** NPCs should recognize relevant accomplishments. Recognition may produce invitations, rival challenges, partnerships, exhibitions, leadership opportunities and new relationships. Use contextual cooldowns to avoid repetitive interruptions.

**134. Expanded leaderboards.** Preserve existing rankings. Add lifetime, seasonal, friends-only, NPC and organization rankings across relevant careers. Support personal bests and competitive records. Do not allow wealth to dominate unrelated rankings.

**135. Prestige without resets.** Implement permanent multi-career legacy distinctions. Never require players to sacrifice money, properties, possessions, skills or existing progress to prestige.

**136. Interconnected endgame.** After the campaign, maintain meaningful long-term gameplay through: elite operations; grand championships; business expansion; rare collections; exploration; organization progression; social leadership; custom creation; dynamic encounters; new cooperative opportunities. Players should be able to enjoy ordinary recreational gameplay indefinitely.

**137. Adaptive difficulty.** Support selectable difficulty and meaningful mastery objectives. Increase challenge through NPC behavior, objective complexity, dynamic complications and gameplay skill. Avoid relying exclusively on inflated health or numerical advantages. Essential narrative rewards must remain obtainable on accessible difficulty settings.

**138. Mission replay.** Allow appropriate completed missions to be replayed using alternative approaches, equipment, companions, teammates and difficulty settings. Support mastery ratings and personal records. Replay must not alter canonical story decisions or duplicate protected unique rewards.

**139. Dynamic seasons.** Create themed recurring seasons and events. Potential themes include sporting seasons, luxury festivals, racing championships, casino competitions and collector exhibitions. Do not introduce mandatory battle passes, login streaks or permanent loss of essential content due to missed events. Avoid manipulative fear-of-missing-out systems.

**140. Persistent story consequences.** Allow meaningful gameplay-driven decisions with understandable immediate stakes. Consequences may influence relationships, organizations, business opportunities, available activities and world behavior. Demonstrate consequences physically. Provide alternative opportunities rather than permanent essential-content lockouts.

**141. Cinematic playable ending.** The campaign must conclude with an actual playable climax. Resolve the central conflict, bring recurring characters together, demonstrate consequences and provide meaningful rewards. The resort should visibly reflect the narrative outcome. Do not conclude the campaign with only a congratulatory message or exposition.

**142. Future expansion architecture.** Build modular infrastructure supporting future campaigns, districts, activities, NPCs, businesses and missions. Avoid hardcoding every new activity independently. Document extension points for future coding agents.

---

# PART V — SECRET CINEMATIC CAMPAIGN

**143. Complete narrative redesign.** The existing story has repeatedly suffered from excessive reading, unclear progression, complicated clues and insufficient actual gameplay. Do not preserve those problems. Create a coherent, cinematic open-world crime thriller taking place primarily in the present. The player must be the central participant in an unfolding conflict. Preserve useful existing lore where it improves the experience. You have permission to restructure or rewrite narrative material when necessary, subject to player-data preservation. The story must contain: one understandable central conflict; recognizable recurring characters; understandable motivations; escalating stakes; meaningful character relationships; unexpected developments; clear mission progression; playable action; meaningful decisions; persistent consequences; a satisfying playable conclusion. Create the actual narrative independently. Do not reveal it to the developer.

**144. Mandatory gameplay-to-reading ratio.** At least 90% of active campaign time should involve actual player interaction rather than reading. Actual interaction includes: physical movement; exploration; existing gambling games; golf; horse racing; hunting-related arcade activities; transportation; NPC participation; environmental interactions; interactive puzzles; property management; mission preparation; arcade action; cooperative gameplay; business activities; meaningful interactive choices. Mandatory dialogue, reading and passive exposition should remain below approximately 10% of active campaign time. Measure representative playthroughs. Do not count clicking through dialogue, opening journals or reading clues as meaningful action gameplay.

**145. Short dialogue.** Ordinary dialogue should generally contain one or two short sentences at a time. Use dialogue to establish immediate motivation, stakes or objectives. Show important events through: NPC movement; character reactions; animation; environmental changes; playable encounters; cinematic transitions; changes in the world. Do not require reading lengthy historical documents or complicated evidence analyses. Optional lore may exist for interested players, but it must never replace actual gameplay.

**146. First five minutes.** The initial narrative encounter must be compelling within the first five minutes. The player should: encounter a recognizable character or meaningful event; understand an immediate objective; physically participate in gameplay; experience an interesting development; have a clear reason to continue. Do not begin with a lengthy tutorial, historical explanation or mandatory reading sequence. Existing high-level players must receive this encounter.

**147. Existing mechanics must drive the story.** This is one of the most important requirements. Previous attempts introduced story mechanics that were disconnected from the actual game. Do not repeat that mistake. Major campaign missions must utilize the real existing gameplay systems wherever appropriate. For example, when a mission involves blackjack, the player must actually play the implemented blackjack game. When a mission involves golf, use the actual golf gameplay. When a mission involves a safe house, use actual property systems, rooms, personnel, cameras or companions. When a mission involves horse racing, use the actual racing mechanics. When a mission involves hunting or wilderness exploration, use actual outdoor gameplay. When a mission involves wealth or business relationships, use the real fictional economy and NPC systems. Do not substitute generic progress bars, fake minigames, dialogue choices or button presses for these mechanics. Create a campaign integration matrix mapping missions to actual gameplay systems. Keep this matrix spoiler-protected where necessary. The campaign as a whole should meaningfully utilize all ten finalized gameplay categories. Do not force every individual mission to use every system.

**148. Mission variety.** Create varied missions involving combinations of: gambling competitions; social encounters; physical exploration; NPC companionship; pursuits; property defense; cooperative operations; sporting events; transportation; interactive environmental puzzles; business opportunities; exclusive locations; arcade confrontations; dynamic complications; meaningful choices. Avoid repeating the same sequence of finding a clue, reading a document and unlocking another clue.

**149. Clear progression.** Every mission should communicate: what the player is doing; why it matters in the immediate context; where to go; what can be interacted with; what constitutes completion. Use concise objectives and optional map guidance. Allow exploration without making ordinary progression confusing.

**150. Five exceptional missions before expansion.** Before producing a large quantity of campaign content, implement and test an initial sequence of at least five genuinely interconnected, polished missions. These missions should demonstrate: existing gameplay integration; recurring characters; narrative momentum; physical objectives; cinematic presentation; meaningful consequences; solo functionality; multiplayer functionality where appropriate; tangible rewards. Do not expand the campaign merely because five mission definitions exist. Expand only after the initial missions are actually playable and tested. The long-term ambition is a substantial campaign and extensive replayable gameplay, potentially supporting dozens of hours of meaningful activity. Do not inflate playtime through grinding, travel padding or excessive reading.

**151. Spoiler protection.** Never reveal to the developer: major plot twists; secret antagonists; hidden character motivations; major betrayals; secret faction roles; unexpected revelations; secret locations; final decisions; ending details; unique secret rewards. Use neutral development labels in reports, task trackers, commit messages and ordinary handoffs (e.g. Campaign Mission 04; Narrative Encounter B; Cinematic Sequence 07; Secret Reward Group C). The coding agents must still have access to the narrative implementation information necessary to continue development. Keep spoiler-sensitive design materials separate from ordinary progress documentation. Do not include spoiler-sensitive documents in public deployment assets. Where feasible, store unrevealed narrative content behind appropriate server-side access controls. Recognize that client-delivered game content and accessible repository source may be inspectable. Do not falsely claim that browser-based game secrets are impossible to discover. Do not publish secret planning documents to a public repository merely for convenience. If private storage is unavailable, establish a practical spoiler-neutral handoff and report the limitation without revealing the narrative.

---

# PART VI — PREMIUM PIXEL-ART VISUAL OVERHAUL

**152. Visual direction.** Transform the existing simple presentation into a detailed, cohesive, handcrafted luxury pixel-art world. Take broad visual inspiration from premium pixel-art games such as Eastward, Octopath Traveler and other richly detailed independent games, while maintaining an original art direction. Fourth & Gold should feel: luxurious; atmospheric; cinematic; detailed; warm where appropriate; mysterious where appropriate; visually coherent; physically inhabited. Do not simply apply gradients, larger icons or generic UI cards and call it a visual overhaul.

**153. Asset pipeline.** Establish a reusable original pixel-art asset pipeline. Support: tilesets; character sprites; directional movement; NPC animations; furniture; buildings; interior objects; vehicles; horses; dogs; environmental decorations; water; vegetation; lighting effects; weather effects; collectible icons. Maintain consistent pixel density, perspective, proportions and palette. Use original or appropriately licensed assets. Document assets and licenses.

**154. Environmental detail.** Improve environments through layered floors, walls, furniture, architectural details, windows, decorative objects, signage, vegetation and environmental storytelling. Create appropriate visual depth using foreground layers, occlusion, shadows and lighting. Preserve existing furniture placement and decoration functionality.

**155. Animation.** Implement meaningful animation for: character movement; NPC interactions; doors; vehicles; horses; dogs; water; weather; environmental objects; sporting activities; mission sequences. Avoid excessive animation that reduces mobile performance.

**156. Lighting and atmosphere.** Introduce optimized lighting, ambient shadows, day/night transitions, weather, reflections or appropriate stylized equivalents, and atmospheric effects. Use effects to establish visual hierarchy and mood. Maintain pixel-art clarity.

**157. Visual implementation order.** Begin with a polished visual showcase of the existing casino and its immediate exterior. Then expand to: 1. existing resort streets; 2. character and NPC sprites; 3. properties and interiors; 4. golf facilities; 5. racing estates; 6. wilderness; 7. additional districts; 8. story environments. Preserve a consistent art direction throughout. Do not delay functional gameplay indefinitely in pursuit of visual perfection.

**158. Mobile interface.** Prioritize intuitive mobile controls, readable text, accessible interaction targets, safe-area compatibility and responsive layouts. Reduce unnecessary HUD clutter. Use contextual controls. Support appropriate desktop controls without compromising mobile usability. Do not introduce new audio systems.

---

# PART VII — TECHNICAL IMPLEMENTATION AND SECURITY

**159. Server-authoritative multiplayer.** Treat the server as authoritative for important persistent state. This includes: currency; inventory; unique item ownership; properties; business shares; marketplace transactions; auction results; rewards; achievements; mission completion; organization permissions; protected narrative progression. Do not trust arbitrary client-submitted balances or reward claims.

**160. Database integrity.** Use appropriate constraints, transactional operations, idempotency and authorization. Prevent: duplicate rewards; double spending; item duplication; unauthorized ownership transfers; unauthorized camera access; unauthorized property access; unauthorized organization spending; inconsistent cooperative mission state. If the project uses Supabase, inspect and preserve appropriate row-level security, database functions, authentication and migration practices. Never expose service-role credentials to clients.

**161. Multiplayer synchronization.** Design appropriate synchronization for player movement, NPC activity, vehicles, missions, shared interactions and persistent world state. Use interpolation, prediction or reconciliation where appropriate to the existing architecture. Avoid broadcasting unnecessary state. Support reconnection and recoverable checkpoints.

**162. Performance.** Optimize for mobile devices and ordinary desktop browsers. Use appropriate techniques such as: viewport culling; spatial partitioning; chunked environments; asset atlases; lazy loading; efficient rendering; reduced offscreen simulation; bounded event processing; efficient network updates; cached static assets; appropriate database indexes. Do not assume that the developer's powerful phone represents every player's hardware. Measure actual performance. Establish realistic performance budgets after auditing the existing game.

**163. Accessibility and usability.** Support readable objectives, clear interaction feedback, understandable failure states, adjustable guidance and accessible controls. Avoid relying exclusively on color to communicate important information. Ensure essential activities remain accessible to casual players.

**164. Backward compatibility.** Maintain compatibility with existing player saves, inventory definitions, property layouts and established gameplay. Where migrations are required, use documented, tested transitions. Do not silently discard unsupported legacy records.

---

# PART VIII — IMPLEMENTATION ROADMAP

**165. Dependency-aware staged development.** This is a substantial expansion. Do not attempt to implement every requirement simultaneously through superficial interfaces. Use a dependency-aware roadmap. Adjust the order based on the actual audit while preserving the full specification.

- **Phase 0 — Audit and protection:** inspect the existing codebase; inspect existing gameplay; inspect the database and deployment; establish persistent development documentation; establish migration safeguards; establish regression tests; identify reusable mechanics; record the current playable baseline.
- **Phase 1 — Shared foundations:** universal interaction engine; persistent NPC identities; relationship engine; mission engine; independent narrative progression; shared progression infrastructure; necessary database and multiplayer foundations; concise mission HUD; unified navigation foundations.
- **Phase 2 — First polished vertical slice:** create an interconnected playable experience using actual existing mechanics. Prioritize: existing casino gameplay; physical NPC interaction; relationships; property or safe-house functionality; clear objectives; cinematic transitions; meaningful rewards; solo functionality; cooperative functionality where practical. Establish the casino visual showcase. Test the entire experience from entry to reward.
- **Phase 3 — Existing gameplay integration:** expand and connect: casino; safe houses; operations; golf; horse racing; duck hunting; properties; dogs; security; existing inventory; existing multiplayer. Do not introduce replacement simulations where existing mechanics can be reused.
- **Phase 4 — Living world and transportation:** dynamic NPC schedules; world simulation; activity director; transportation; functional interiors; environmental interaction; district expansion; wilderness; dynamic events.
- **Phase 5 — Business and economy:** shared business ownership; casino ownership; country clubs; racing estates; lodges; investments; merchants; auctions; marketplace; item provenance; collection systems; holding companies.
- **Phase 6 — Advanced multiplayer:** persistent organizations; shared headquarters; asymmetric missions; flexible sessions; cooperative puzzles; shared businesses; team competitions; contribution-aware rewards; campaign synchronization.
- **Phase 7 — Campaign expansion:** expand the secretly designed campaign after the initial five missions are verified. Use the established mechanics rather than building isolated narrative substitutes. Implement escalating conflict, meaningful decisions, recurring characters and a playable climax.
- **Phase 8 — Careers and endgame:** complete independent careers, mastery, achievements, legacy, leaderboards, seasons, elite operations and persistent endgame opportunities.
- **Phase 9 — Final polish and verification:** complete visual consistency, performance optimization, regression testing, multiplayer testing, accessibility improvements, economic balancing and deployment verification.

**166. Vertical-slice requirement.** Each major implementation milestone must produce a functional end-to-end gameplay loop. For example, implementing casino ownership requires more than an ownership button. A verified ownership loop should include: acquiring eligible ownership; persisting ownership; accessing the physical establishment; performing meaningful management actions; observing appropriate world changes; receiving correctly calculated results; reloading and confirming persistence; testing permissions; testing multiplayer behavior where applicable. Apply equivalent standards to every major system.

---

# PART IX — ACCEPTANCE TESTING

**167. Definition of done.** A feature is not complete merely because: a button exists; a menu exists; a database table exists; a mockup exists; a placeholder animation exists; a task is listed in documentation; code compiles; an agent says it is finished. A feature is complete when its intended gameplay loop functions, persists correctly, integrates with relevant systems and passes appropriate tests.

**168. Existing-game regression tests.** Verify that existing players can still: authenticate; load their characters; access existing balances; access existing inventories; play existing casino games; use existing golf; use existing horse racing; use existing hunting; access properties; decorate properties; customize characters; access pets and dogs; use existing security functionality; access rankings; participate in existing multiplayer activities. Test all other discovered existing functionality.

**169. Established-player campaign test.** Use a representative test account with substantial existing wealth, levels, properties and inventory. Verify: initial narrative encounter appears; no tutorial reset is required; existing accomplishments remain intact; wealth cannot skip essential narrative milestones; campaign progression is independent; actual existing gameplay is utilized; rewards persist correctly.

**170. New-player test.** Verify that a new player can understand the game, access appropriate activities and progress through the campaign without requiring established wealth. Avoid overwhelming new players with every advanced system simultaneously.

**171. Solo campaign test.** Verify that every essential narrative mission is completable alone. Test NPC companions, adapted cooperative objectives, recovery and checkpoints.

**172. Multiplayer tests.** Use multiple authorized test clients where available. Test: joining; leaving; reconnecting; shared movement; NPC synchronization; simultaneous objectives; role changes; shared interactions; host transfer; checkpoints; NPC substitution; contribution rewards; independent story progression; spoiler-safe replay; organization permissions; shared business permissions. If multi-client testing is unavailable, report the limitation. Do not mark untested multiplayer behavior as verified.

**173. Economy tests.** Test concurrent purchases, auction bids, trades, gifting, business transactions and reward claims. Verify: no double spending; no duplicate items; no duplicate unique rewards; no unauthorized ownership changes; correct transaction histories; correct balance calculations; protected item restrictions; appropriate permission enforcement.

**174. Persistence tests.** Verify relevant state after reload, logout, reconnect and compatible session changes. Test NPC relationships, item histories, properties, vehicles, horses, dogs, businesses, careers, achievements and mission checkpoints.

**175. Campaign quality tests.** Test representative missions for: clear objectives; actual gameplay; existing-system integration; character participation; narrative momentum; meaningful rewards; failure recovery; minimal mandatory reading; appropriate difficulty; functional cinematic transitions. Measure the approximate gameplay-to-reading ratio. Do not count passive dialogue progression as action.

**176. Visual and mobile tests.** Inspect actual rendered game screens. Test representative mobile and desktop viewport sizes. Verify: readability; touch controls; interaction targets; pixel-art consistency; camera behavior; interior navigation; sprite layering; animation; performance; loading behavior; HUD clarity. Screenshots may be used for verification but must not expose secret story content to the developer.

**177. Deployment verification.** Before claiming deployment success: verify the build; verify migration compatibility; verify authorized deployment; open the actual deployed game; test representative gameplay; confirm existing functionality remains available; record the deployed version or commit. Do not deploy destructive or unverified changes merely to demonstrate progress.

---

# PART X — AUTONOMOUS CREATIVE DIRECTION

**178. Creative freedom.** Act as a genuine creative co-director. You may introduce additional compatible mechanics, environmental details, NPC behaviors, activities, quality-of-life improvements and narrative innovations. Do not ask the developer to approve every minor design decision. Make reasonable reversible decisions autonomously and document them. Request approval when necessary for destructive changes, significant external costs, sensitive access, irreversible migrations or major departures from this specification.

**179. Avoid superficial complexity.** The developer wants an extremely deep game, but does not want complexity expressed through endless menus or reading. Prioritize: actual physical gameplay; meaningful interactions; intuitive controls; shared infrastructure; persistent consequences; character behavior; functional rewards; discoverable opportunities. If a feature requires extensive explanation before it becomes entertaining, improve its presentation and gameplay design.

**180. Preserve recreational freedom.** Fourth & Gold must remain enjoyable for players who simply want to: gamble; play golf; race horses; explore; decorate houses; collect possessions; customize characters; manage businesses; spend time with friends. The campaign must enhance the resort rather than dominate every activity.

**181. No mandatory grinding.** Do not create progression based primarily on repetitive tasks, artificial waiting, mandatory daily chores or manipulative scarcity. Use mastery, meaningful accomplishments, relationships and exploration. Provide optional automation for routine management.

**182. Spoiler-free development reporting.** Report progress using neutral language. For each development update, include: systems implemented; existing systems integrated; tests performed; verified results; remaining work; blockers; technical limitations; decisions made autonomously; next development milestone. Do not reveal the actual narrative. Distinguish clearly between implemented, tested, deployed and planned functionality. Never describe unfinished functionality as complete.

**183. Final directive.** Begin by inspecting the existing repository and current development state. Create or update the persistent development documentation. Identify the highest-priority unfinished task. Continue implementation from the current state. Do not restart work already completed by ChatGPT Work, Claude Code or another agent. Do not spend the entire session generating another plan. After the necessary audit and planning, implement the next coherent playable milestone. Test it. Document it. Preserve it. Continue through the roadmap as available time, permissions and resources allow.

The finished experience should feel like a living luxury resort where players can develop careers, build empires, establish relationships, collect extraordinary possessions, compete in meaningful activities, explore a beautiful world and participate in a cinematic secret adventure together.

The campaign should be something the developer experiences by playing the game, not something they learn by reading development reports.

Protect everything the players have already earned. Make the world complex. Make playing it simple. Make the story unforgettable. Keep the surprises secret. Build the game.

---

# PART XI — UNIVERSAL VISUAL IDENTITY AND GAMEPLAY PRESENTATION STANDARD (permanent)

_Added 2026-12-01 at the developer's direction. Governs all current and future development. Working reference: `VISUAL_DESIGN_SYSTEM.md`._

**1. One cohesive game.** Fourth & Gold must feel like one professionally designed, interconnected video game, not a collection of independently developed browser games, dashboards, menus and applications. Every existing and future gameplay system must share a recognizable artistic identity, visual language and interaction philosophy. Use the artistic ambition of premium pixel-art games such as Stardew Valley, Eastward and Octopath Traveler as inspiration, while maintaining Fourth & Gold's original luxury resort identity.

**2. Audit the existing visual identity.** Before designing additional interfaces: inspect the original casino games and their visual presentation; inspect the existing open world, characters, properties, furniture, clothing and environments; identify the strongest existing visual elements; establish a consistent design system that preserves the game's identity while improving its overall quality; reuse existing high-quality assets and components rather than unnecessarily creating incompatible alternatives. Do not independently invent a new visual style every time a gameplay mechanic is introduced.

**3. Universal design system.** Establish reusable standards and components for: typography and text hierarchy; color palettes and theme compatibility; buttons, icons and navigation; playing cards, chips, currency and equipment; character sprites and portraits; dialogue bubbles; gameplay HUDs; progress indicators and scoreboards; inventory interfaces; menus and overlays; transitions and animations; lighting, shadows and environmental effects; pixel-art textures and decorative elements; victory, defeat and reward presentations. All gameplay systems must consume these shared components wherever appropriate. Avoid duplicated implementations that gradually cause visual inconsistency.

**4. Gameplay must feel physical and immersive.** Whenever possible, present gameplay as something happening inside the world rather than inside an abstract application interface.
- *Casino games and tournaments:* display recognizable casino tables and detailed environments; show opponents as actual characters seated around the table; preserve their recognizable clothing, appearances and personalities; animate dealing, card reveals, chip movements and character reactions; make tournament blackjack visually consistent with ordinary blackjack; show tournament standings without overwhelming the playing area; create distinct venue atmospheres without abandoning the shared visual identity; make victories and defeats feel like events rather than static notifications.
- *Golf:* maintain consistent character sprites, equipment, terrain and environmental artwork; physically represent opponents and companions wherever practical; animate swings, ball movement and character reactions; integrate competitive standings naturally into gameplay.
- *Horse racing:* use consistent horse sprites across ownership, riding, racing and stables; show recognizable jockeys, spectators and opponents; give racecourses distinct environmental identities; present competitions as physical sporting events.
- *Properties and safe houses:* represent furniture, equipment, personnel, pets and security systems physically; preserve customization and existing player-owned assets; avoid replacing interactive environments with management dashboards.
- *Story missions and open-world activities:* use the same characters, sprites, environments and interaction components found throughout ordinary gameplay; maintain consistent cinematic presentation; show events through movement, animations and environmental changes instead of excessive text.
Apply this philosophy to every other existing and future gameplay system.

**5. Correct the current tournament presentation.** The blackjack tournament had excessive unused space, opponents shown as rectangular panels, limited environmental detail, a static presentation, weak connection to the venue and an app-like interface. Improve it substantially so the player feels physically present at a blackjack tournament inside a recognizable Fourth & Gold casino, preserving all tournament mechanics, fair rules, progression, relationships and rewards.

**6. Consistency without visual repetition.** Different places (underground casino, country club, private estate, wilderness lodge, championship racecourse) each get their own atmosphere, architecture, lighting, furnishings and personality, while unmistakably belonging to the same artistic universe: consistent proportions, pixel density, character design, interface behavior and rendering quality.

**7. Mobile-first presentation.** Avoid excessive empty space and oversized panels; keep comfortable touch targets; prioritize the gameplay area; respect safe areas; keep important information immediately visible; use compact contextual information; make portrait and landscape behave appropriately where supported; keep performance smooth. Do not simply shrink desktop interfaces.

**8. Avoid generic AI-generated interface aesthetics.** Fourth & Gold is a video game, not a SaaS dashboard. Avoid excessive generic rounded cards, repetitive information panels, large empty gradients, unnecessary borders, oversized headings, excessive text, static emoji substitutes for artwork, inconsistent icon libraries and generic mobile app layouts. Prioritize handcrafted-looking pixel art, environmental detail, meaningful animation and immersive presentation.

**9. Permanent visual quality gate.** Before any gameplay milestone is complete, verify: does it belong in Fourth & Gold; does it share assets/components; does it feel like a video game; does the environment contribute; are characters recognizable; is the mobile layout polished; are animations/transitions appropriate; does presentation enhance gameplay; are themes and customization preserved. Capture screenshots and visually inspect them. Passing automated functional tests alone is insufficient.

**10. Implementation and persistence.** Maintain `VISUAL_DESIGN_SYSTEM.md` (shared components, asset standards, rendering conventions, outstanding inconsistencies), referenced from this spec, AGENTS.md, CLAUDE.md and the handoff docs. Integrate visual improvements into ongoing development rather than postponing them. Do not abandon, replace or reduce the scope of this master specification; do not reset player data, remove functionality, introduce new audio or reveal campaign spoilers.
