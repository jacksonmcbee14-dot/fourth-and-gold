# Fireside Club visual handoff

Review branch based on dbe43cf (PR #88). The public Lodge Casino in the Grounds is the playable showcase. Enter its existing door, tap the left blackjack table, place a chip and deal. The right table still opens tournament registration.

## Asset manifest and integration

| Source | Contents and contract |
|---|---|
| js/art/fireside.js | Original 192×120 lake-window gallery, 192×320 casino room, 112×80 lodge facade, hearth animation and 16 px court surface. The three static canvases are generated once per page, about 366 KiB of raw RGBA in total. |
| js/core/ui.js | Lodge-only venue wall adapter for physical tournaments and podiums. Other venues retain their painter. |
| js/world/casinos.js | Composites the lodge room into its existing static background. Hearth pixels animate in the existing room loop. Tables, people and exit use the original coordinates. |
| js/lodge/grounds.js | Facade and entry-court art in the existing chunk cache. Tile IDs, dimensions and passability still come from world generation. |
| js/lodge/pixel.js | Light on hair, cheeks and jacket pixels in the cached paper doll before the purchased gear layer. |
| js/casino/blackjack.js, css/22-fireside.css | Gallery strip and bartender on the ordinary lodge table. Original hands, controls and settlement path. Venue-scoped hotspot styling. |
| index.html, css/resort.bundle.css | New deferred art script and generated cache stamps / stylesheet bundle. Regenerate these after integrating parallel edits. |

## Visual QA

Each paired capture places the baseline on the left and the review branch on the right. Recorded in isolated Chromium sessions at 390×844, 2× device scale and downsampled for review. External requests were blocked. Day and night lighting were selected in the test page. Hands are independently dealt. Desktop capture uses an 1100×780 viewport.

[Entrance court](grounds.webp) · [Night](night.webp) · [Walkable room](room.webp) · [Active blackjack hand](blackjack.webp) · [Desktop room](desktop.webp)

Touch emulation exercised walking to the left table, adding a chip, dealing and finishing a hand. Both repository checks passed (resort checks and gilded progression). Browser testing covered the main showcase, not the full casino circuit or physical iPhone Safari. No device frame-time measurements were taken.

## Integration and remaining work

Reconcile overlapping renderer call sites and shared documents against Claude's latest branch. Regenerate the bundle and cache stamps on the combined branch. Recheck the lodge door, seated tournament view, themed blackjack tables, wardrobe overlays, return-to-room control and mobile Safari before deployment. The current character pass retains existing silhouettes and motion frames. Bespoke seated/sporting poses, animals, other casino locations and the wider terrain overhaul remain open. Desktop keeps the existing portrait playfield.
