# Agent coordination (spoiler-neutral)

Two agents work in parallel:
- **Claude Code** — gameplay mechanics, systems, progression, NPC behaviour, multiplayer infrastructure, economy, story, architecture.
  Branch: `claude/drink-powers-borrowing-oifjlx` (merged to `main` by PR when a milestone is verified).
- **ChatGPT Work** — visual overhaul on its own branch. Claude never overwrites, deletes or merges that branch.

Rules for Claude while the overhaul runs: reuse existing visual components; no rewrites of rendering systems, shared styles
(`css/resort.bundle.css`, `css/ui.css`, `js/lodge/pixel.js`, `js/core/ui.js`) or artwork; keep new CSS minimal and token-based;
log every interface/rendering dependency below so the visual agent can restyle without breaking mechanics.

## Interface & rendering dependencies the visual agent should know about
| Date | System | Markup / hook it depends on | Notes for restyling |
|---|---|---|---|
| 2026-12-01 | Operations career (`js/ops/operations.js`) | HUD uses `.op-hud` markup (`small`, `b`, `.op-meter u`, `.op-btns button[data-b]`, `.op-btns button.gold`, `button[data-b=x]` for pause). Safe dial reuses heist classes `.hg`, `.hg-pips i(.ok)`, `.hg-dial .rim/.zone/.needle/.hub` inside `.ops-dial`. Alarm text `.ops-alarm`. Planning UI is a `modal()` with `.btn.sm.gold/.ghost` chips and `.ops-sec`. Phone tab `ops` reuses `.cas-rep`, `.rg-list`, `.rg-card`, `.rg-btns`. | Buttons must keep `data-b` indices and `data-a` actions. Needle rotation is set via the `transform` attribute; the zone via the `d` attribute of `.zone`. |
| 2026-12-01 | Scene ownership | `grScene()` (js/core/interact.js) is true while a campaign mission (`OPEN.run`) or an operation (`OPS.run`) owns the Grounds; regulars, interaction chips and casino doors stand down. | New scene types should extend `grScene()`. |
| 2026-12-01 | World drawing | Operations draw through the `storyGroundDraw` wrapper chain (stage engine `stDraw`: actors via `personSprite`, cones, markers) plus three full-screen tints (power cut, alarm flash, smoke). | Sprites come from `personSprite('player',frame,look)`; guard/crew looks are data in `OPS_GUARD` / `OPS_CREW`. |
| 2026-12-01 | Tournament / casino UI | `.bt-*` markup and `uiSprite/uiPaintVenue/uiChipStack/uiEmote/uiPodium` (VISUAL_DESIGN_SYSTEM.md). | Tournament logic only calls `btRender()`; markup can be restyled freely if `[data-bt]` buttons and `.bt-dealer`, `.bt-op[data-seat]`, `.bt-mybar` anchors (used for chip-flight animation) stay. |
| 2026-12-01 | Casino doors | Doorman refusal when heat is high adds ix actions `“Not tonight.”` / `Lay low (heat N)` (disabled). | Text only. |
| 2026-12-01 | Safe house (`js/home/safehouse.js`) | HQ floor uses the `.gs-safe` interior stage (+`.sh-hq`), bays are `.gs-safe-hot[data-sh]` buttons over a 192×320 canvas painted with `rect`/`drawPerson`/`drawPet`. Menus are `modal()`s with `.rg-list/.rg-card/.rg-btns`, drill uses `.sh-drill/.sh-cmd/.sh-timer`, CCTV is `canvas.sh-feed` (192×112, redrawn every 125 ms only while open). Phone tab `security`. Stage engine now draws actors with `a.pet` via `drawPet`. | Bay rectangles (`SH_BAYS`) define both art and tap areas — keep them in sync if the room art changes. |
| 2026-12-01 | Co-op operations (`js/ops/crew.js`) | Overwatch console `.cw-ov` (header, `canvas` 192×200 world render, `.cw-st`, `.cw-msg(.on)`, `.cw-act button[data-cw]` incl. hold-to-press `[data-cw=bypass]` (pointerdown/up), `.cw-say button[data-cw=say][data-v]`). Phone tab `crew` with `.cw-join`/`.cw-code`. Operations HUD gains a “Call overwatch” button when in a crew. | Bypass must stay a press-and-hold control with `touch-action:none`; canvas taps map to world coordinates via the canvas bounding box. |
| 2026-12-01 | Organizations (`js/social/orgs.js`) | Phone tab `org`: `.org-head`, `.org-new` (inputs `.org-name`/`.org-tag`), `.org-board li(.me)`, `.org-tro`, buttons `[data-a=org*]` with `data-v`/`data-ok`/`data-r`. Emblems are pixel canvases from `orgEmblem(ctx,emblem,x,y,scale)` / `orgEmblemImg`. HQ wall banner is painted in `shOpen` from `S.org`. | Keep `data-a` actions and input classes. |
| 2026-12-01 | Raids (`js/ops/raids.js`) | Phone tab `raids` (`.cas-rep`, `.rg-list/.rg-card/.rg-btns`, `.cw-join input.raid-name`, `[data-a=raid*]`). In the field, security cameras are invisible stage actors whose sight cones are drawn by `stDraw` (no sprite yet). | A camera-post sprite would help readability; draw it at each `g.cam` actor's position if desired. |
| 2026-12-01 | Business (`js/business/business.js`) | Venue interiors gain an `office` hotspot (`.gs-safe-hot[data-cas=office]`, x6 y240 w44 h44 in the 192×320 room) and `bizDraw` paints staff/decor/office/event confetti with `drawPerson`/`rect`/`ptext`. Phone tab `biz`; office menu is a `modal()` with `[data-a=bizDo][data-k]`. | If the interior layout changes, move the office rect in both `casInterior` spots and `bizDraw`. |

## 2026-12-15 · Visual release candidate

The new activity plates depend on the existing shop, drink and mode render hooks. Preserve the .cw-ov canvas intrinsic 192 × 200 resolution and object-fit contain. Keep the numbered CSS bundle and the separately linked atelier.css. Existing data attributes remain intact.
