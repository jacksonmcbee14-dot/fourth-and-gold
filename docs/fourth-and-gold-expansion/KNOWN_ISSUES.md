# Known issues and limitations

- **Client-authoritative state.** Balances, items and story progress live in the saved state blob; a determined player can edit them. Spec §159/§160 (server authority) is not implemented.
- **Spoilers are inspectable.** The game is a public static site; all campaign text ships in `js/story/*.js`. Truly secret content would need server-gated delivery (not built).
- **Reading-heavy legacy arc.** `js/story/gilded.js` (journal/evidence) predates the spec's 90% play rule.
- **Mission co-op** exists only as a presence-based assist in Campaign Mission 04; no shared mission state.
- **Multiplayer tests** need two signed-in devices; not run this session.

- Regulars only simulate while the Grounds are open; relationship state is client-authoritative like the rest of S.
- NPC chip-race hands are a fair infinite-deck simulation, not dealt from the player's shoe (player odds untouched).
