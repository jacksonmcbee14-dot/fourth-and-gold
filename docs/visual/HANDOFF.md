# Casino circuit and resort art integration

[Boathouse before and after](boathouse.webp) · [Resort-wide tracker](TRACKER.md)

Clubrooms.js supplies four distinct 192×320 native-pixel plates, shared wall extracts, table staff scenes, cabinet ornaments and environment details. The plates are generated on demand and cached (about 240 KiB of raw pixels per visited venue). Static props align with the original casino table, bar, host and exit targets. Javascript consumers are the shared venue painter, walkable casinos, six ordinary casino games, property renderer, and Grounds and marsh canopy. Race and pet artwork remain pending. Phone styling wraps registered tabs including operations. The HTML loads visual helpers before the shared UI. Changes are additive to Claude’s operations branch hooks.

Browser review used isolated Chromium with external requests blocked. Paired mobile captures use the same Boathouse interior at 390×844 with a 2× device scale. Other private rooms were opened; their screenshots are omitted. The six ordinary game views, mounted artwork, operations phone and a hand at the Boathouse are exercised by the smoke pass. The repository regression and progression checks were run. Dedicated sport, shop, cinematic, multiplayer and real-device playtests remain open. Rebuild version stamps when reconciling future main updates.

## Grounds architecture and headquarters

Base gameplay includes PR #91. The Grounds atlas paints the eight non-lodge landmark types, three regional trail surfaces, and layered evergreens in the shared Grounds and marsh renderer. Buildings use the map's native footprint and doorway. The headquarters wall, survey board, lighting fixtures and aisle guides are painted into the cached backdrop before Claude's installed facilities and live actors. No facility or station control was moved.

Mobile Chromium comparisons at 390×844, 2× scale: [stables](stables.webp), [racetrack](track.webp), [headquarters](hq.webp). Six landmarks were visited in an isolated browser; HQ opened with all six station targets and its exit, and touch exit returned to the Grounds. Both repository regression checks passed. Hot springs, hunting blinds, installed HQ facilities, and individual locked district variants still need visual hand-play.
