# Agent instructions — Fourth & Gold

Start every session by reading `docs/fourth-and-gold-expansion/`:
1. `HANDOFF.md` (exact next task), 2. `PROJECT_STATE.md`, 3. `IMPLEMENTATION_TRACKER.md`, then `MASTER_SPEC.md` for requirements and `VISUAL_DESIGN_SYSTEM.md` for the mandatory visual standard (MASTER_SPEC PART XI).
Update HANDOFF/PROJECT_STATE/TRACKER/TEST_MATRIX/CHANGELOG with every milestone.

Rules:
- A parallel visual overhaul runs on a separate branch (ChatGPT Work): read `docs/fourth-and-gold-expansion/AGENT_COORDINATION.md`; never overwrite/delete/merge that branch; log markup dependencies there.
- Static vanilla-JS site, no build. Script order in `index.html` matters; run `python3 tools/stamp-version.py` before committing.
- Never reset or reduce player data; additive migrations only. Never force-push or hard-reset without explicit permission.
- Missions must drive the real games (see `js/core/events.js`). Never change gambling odds.
- Keep reports, commits and docs spoiler-neutral (e.g. "Campaign Mission 04"). Campaign content lives in `js/story/`.
- Visual quality gate: reuse the shared components in `js/core/ui.js` / css tokens; capture 390×844 screenshots of new gameplay and inspect them before calling a milestone done.
- Test: `node tools/resort-checks.cjs`, `node tools/gilded-progression-check.cjs`, plus a browser run (`python3 -m http.server 8765`).
