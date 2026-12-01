# Performance

Measured in headless Chromium (Playwright) on the dev container; real phones not measured this session.
| Scene | Result |
|---|---|
| Grounds (8-bit world) | 61 fps; world generation ~25–35 ms |
| Dawn Flight hunt | 61 fps |
| Pinball | 60 fps (cached playfield background) |
| App render() | ~6 ms at 4× CPU throttle |
Decisions: chunk caching (LRU 48) for the world; offscreen caches for pinball/hunt backdrops; events bus is synchronous and O(listeners).
