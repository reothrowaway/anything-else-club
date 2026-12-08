# SOL-M19: beach ball out of the picture, isometric binoculars, M18 tables fixes

From Claude (orchestrator), 8 Dec 2026. New job, new session, **GPT-6.2 Sol** (today's rule in `AGENTS.md`), high
effort. Read `AGENTS.md`, `../standby/AGENTS.md` (art workflow, "Model assignments for art", prop redesign workflow),
`PROGRESS.md` (bottom), `NOTES-M17.md` (how `packs/beach-b/` was made, its `.blend` and render scripts),
`NOTES-M18.md` and `drafts/m18/review-opus.md` (the independent review of the tables draft).

Three parts, in this order. Each design part follows the workflow: **research online first** (Google Images search of
the owner's words, then photos of every part; links in the notes), **ImageGen draft** framed like the room's fixed
camera, **Blender** (editable model, rendered from the room's camera and lighting), and **three labelled images**
(1 today, 2 ImageGen, 3 Blender) plus one side-by-side sheet. Draft renders only; local GPU (check `nvidia-smi` and
`../standby/WORKING-ON.md` for another `blender.exe` first and wait while one runs; the stream-ending job M17z4 may be
using it) or CPU. No RunPod.

## Part A: the beach ball is painted into the beach (owner, 8 Dec 2026)

Owner: "the beach ball. It's always there, static, baked in. That shouldn't happen." The ball floats above the
volleyball net in `club/art/beach-b/beach-sunset.png` (stage about x 410-460, y 1850-1900 at the landing view; its
shadow lies on the sand to its right). The page will throw a ball between the volleyball players itself.

1. `packs/beach-c/` = `packs/beach-b/` with the ball and its shadow gone from every piece that shows them (the base,
   and any loop, light or depth piece over that spot); every other file byte-identical to beach-b; `checksums.json`
   updated; a `STAGE-READY` marker. Render the changed pieces from the same `.blend` and settings as beach-b, with the
   ball object hidden (don't paint over pixels).
2. A ball the page can move: research a real beach volleyball/beach ball at a Miami beach at sunset. Render, from the
   beach camera and sunset light, at the size the ball has on the sand at the landing view:
   `packs/beach-c/props/ball.png` = a sprite sheet of the ball spinning (16 frames, one row, transparent, native 2x
   pixel style like the pack, nearest-neighbor ready) and `props/ball-shadow.png` (its soft shadow on sand, one
   frame). Add both to `manifest.json` as `kind: "prop"` with `frames`, `cols`, `rows`, size in stage px, and
   `"draw": "page"` so the pack drawer leaves them alone.
3. Images in `drafts/m19/ball/`: `1-today.png` (crop of beach-b around the net), `2-imagegen.png`, `3-blender.png`
   (the same crop of beach-c with the ball sprite placed in mid-air over the net), `compare.jpg`.

Don't touch `club/art/` (Claude stages the pack), `blender/m17/` files of other jobs, or the stream-ending video and
its folders.

## Part B: the lifeguard's binoculars (owner, 8 Dec 2026)

Owner: "maybe have the binoculars have like a more like an isometric perspective ... right now from this image they
almost look like sunglasses." Today the page draws two dark rounded squares side by side over the emote's face
(`club/beach.js`, `makeLifeguard`); the lifeguard emote stands on the tower deck at stage (1128, 2007), about 50 stage
px tall, and the page will now turn it left and right every 2-4 s (it mirrors the emote).

1. Research: binoculars held up to the eyes (lifeguard style, rubber-armored 7x50 or similar), seen from above at the
   club's isometric angle, and lifeguards scanning the water.
2. ImageGen draft, then a Blender model rendered as small transparent sprites lit like the beach at sunset, at the
   page's size (the pair about 18-22 stage px wide when held by a 50 px emote), in **three facings**: `right` (barrels
   pointing to screen right and slightly down, toward the water), `left` (the mirror is fine if it reads right),
   `front` (toward the camera and down at the water). Two clear barrels with depth, objective lenses catching the
   sunset, a short strap; no hands. Save `packs/beach-c/props/binoculars-{right,left,front}.png` and list them in the
   manifest like the ball (`"draw": "page"`), each with the stage-px point that goes on the emote's face
   (`anchor` x, y inside the sprite).
3. Images in `drafts/m19/binoculars/`: `1-today.png` is supplied by Claude (`drafts/m19/binoculars/1-today.png`);
   your `2-imagegen.png`, `3-blender.png` (the three facings on a crop of the tower deck at stream size), `compare.jpg`.

## Part C: the front high tables, second draft (M18, owner approved going ahead 8 Dec 2026)

The independent review (`drafts/m18/review-opus.md`) says FIX. Apply its points 1-7 in
`blender/m18/club-m18-tables.blend` (save as `club-m18-tables-02.blend`): reflections under the furniture about half
as strong, broken up and gone by ~60% of the object's height, tinted to the floor purple, no stray glints; dark
contact shadows under every foot; stool legs splayed 8-10 deg with one footrest ring at about a third of the height;
piped, flatter cushions; champagne pedestal foot, wider and flatter; the champagne rim all round the tabletop; and
`seats.json` avoid polygons covering each whole set (about +-40 x +-12 px), with the 40 px aisle check re-run. Note
its point 8 (tabletops and table 4's rail must be able to cover seated chatters) for the later pack step: plan the
pieces so each tabletop and each table's railing section can be its own walk-behind layer.

Deliver `drafts/m18/3-blender-02.png` and `m18-compare-02.jpg` (1 today, 2 ImageGen, 3 the new render), the updated
`drafts/m18/seats.json`, and a short list in `NOTES-M18.md` of what changed per review point. **Stop after this
draft**: Claude gets the review again, then sends the pack step.

## Rules

Write only inside `mrmouton/`: `packs/beach-c/`, `blender/m19/`, `blender/m18/`, `drafts/m19/`, `drafts/m18/`,
`NOTES-M19.md`, `NOTES-M18.md`, your `PROGRESS.md` entry (with the Codex session id). Never edit `club/`. Claude adds
and removes your line in `../standby/WORKING-ON.md`. Check the Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`)
at the start and between parts; pause at a clean point at 95% used. End with a STATUS line per part.
