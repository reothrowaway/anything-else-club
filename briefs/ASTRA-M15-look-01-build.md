# ASTRA-M15: build the look-01 ideas into the art pack

From Claude (orchestrator), 7 Dec 2026. New job, new session. Read `AGENTS.md`, `../standby/AGENTS.md` (art workflow,
"Model assignments for art"), `PROGRESS.md` (bottom), `club/PLAN.md`, `NOTES-M10.md`, `NOTES-M11.md`, `NOTES-M12.md`
(pack format, mascot loops, holdouts, rest rebuild), and `suggestions/look-01/SUGGESTIONS.md` with
`suggestions/look-01/fable-review.md`, `astra-review.md` and `after/NOTES.md`.

**Owner, 7 Dec 2026, on look-01:** "these are all just small things it's ok and you should implement them all."
All 13 are approved. F1 (chatter reflections) and F4 (LED screen) are page code (Claude). The other 11 need art from
you. **The ImageGen pictures in `suggestions/look-01/after/<id>.png` are the approved drafts**: build to match them.

**Write only inside `mrmouton/`.** Local GPU only (no RunPod). Don't touch `club/art/pack-*` (pack-h is live) or the
pages. Stage everything in **`club/art/m15/`**, starting as a copy of `club/art/pack-h/`. Editable `.blend` and
scripts in `blender/m15/`. Claude adds and removes your line in `../standby/WORKING-ON.md` (your sandbox can't write
there); before each GPU render, check `nvidia-smi` for another `blender.exe` and wait if one runs.

## The items (match the draft; keep everything else as pack-h)

Static props render into the room (base, lit and every layer that overlaps them: rest pieces, underlays, light
layers, holdouts). Render **only the regions that change** from the same `.blend` and settings (region renders), patch
them in, and keep every other pixel byte-identical to pack-h. Moving or event pieces follow the pack's existing loop
format (`kind: loop`, `role: motion`, frames/cols/rows/fps/clock, `underlay` where needed, a `walker-holdout` depth
piece wherever a chatter can stand behind it, as the mascots and pedicab do). Every loop closes cleanly; state loops of
one character share their frame-0 hand-over pose (as the sheep and cat).

1. **F8 Lit dance-floor panels**: the checkerboard becomes separate cyan and magenta LED panels with dark seams,
   brighter cores and darker rims (`after/F8.png`). Re-render the floor and the **48 `tile.*` light assets with the same
   ids, grid and blend**, so the page's tile director (waves, chases, bursts under dancers) still drives each panel.
2. **F7 Terrazzo medallion**: the brass sunburst with the sheep and cat facing each other, inlaid in the floor where
   `after/F7.png` has it; low contrast (two close purples + dull brass) so chatters stay readable on it.
3. **A3 Dominoes**: the ivory domino chain with the crosswise double on the far-right booth table (Booth 1769), static.
   Plus a small loop `loop.booth-dominoes-hand` (group `booth.dominoes`, `rest: 0`): a coral-sleeved hand sets the
   double down; the page shows it only while a chatter sits in that booth.
4. **A4 The next record**: the record crate with the half-drawn black disc in a coral sleeve on the DJ riser between
   the console and the jukebox, static (+ holdout if a chatter can pass behind it).
5. **A5 Fresh lime**: the chrome citrus press with the cut lime and glass on the left end of the bar counter, static.
   Plus `loop.bar-lime-press` (group `bar.press`, `rest: 0`, about 1.5 s): the lever comes down and goes back up; the
   page plays it when the cat pours.
6. **F6 Mirror ball**: the ball on a short boom bolted to the top of the right truss tower (`after/F6.png`):
   `loop.mirror-ball` (group `mirrorball`, clock `music`, a clean rotation), and `loop.mirror-ball-dots`
   (`blend: plus-lighter`, clock `music`): square cyan, magenta and white dots sweeping over the tiles, the stage front
   and the floor around it.
7. **A1 Cafecito vendor** (a generic person, no likeness of anyone): vendor and turquoise cart on the front sidewalk
   where `after/A1.png` has them, as a character like the mascots: group `mascot.vendor`, states `idle` (wipes the cart,
   pours, looks up and down the street) and `serve` (holds out the little white cup), shared frame-0 pose, underlay
   and holdout. Their reflection on the wet paving is part of the look.
8. **F3 Bouncer and velvet rope**: the friendly green alligator in a white jacket (`after/F3.png`), group
   `mascot.bouncer`, states `idle` (arms folded, looks around) and `wave` (waves someone in), plus the brass posts and
   magenta rope static in the room. **The rope runs along the sidewalk beside the entrance gap as a queue lane, never
   across the gap**: check it against `scene.json` (`walk`, `avoid`) and keep the gap walkable. Add to the manifest a
   `queue` entry: `{ "gap": [x,y], "spots": [[x,y], ...] }` with 3-4 stage positions along the rope (first = nearest
   the gap) where arriving chatters wait.
9. **F5 Sparkler bottle**: silver ice bucket, dark bottle with a white-gold sparkler fountain and a small neon "VIP"
   card on the front booth table (`after/F5.png`): `loop.vip-sparkler` (group `vip`, `rest: 0`, clock ambient) plus a
   warm `plus-lighter` light asset `vip.glow` (group `vip`, `rest: 0`) on the sofa and nearby faces. The page shows them
   for about 25 s after a gifted sub.
10. **A2 Limbo set**: two stands and the coral-and-cream striped pole on the checkerboard where `after/A2.png` has them:
    `loop.limbo-set` (group `event.limbo`, `rest: 0`, may be 1 frame), with holdouts so a chatter can lean under the pole
    and stand behind a stand. Add the manifest field `limbo: { "under": [x,y], "from": [x,y], "to": [x,y] }` (the spot
    under the pole and where a dancer starts and ends).
11. **F2 Drinks**: a sprite sheet `sprites/drinks.png` of 6 drinks at the room's native scale and lighting (cyan
    coupe, magenta highball with straw, amber drink with a paper parasol, green mojito, pink martini, a beer), on
    transparent background, one per cell, plus manifest fields `drinks: { "file", "cols", "rows", "w", "h" }` and
    `drink_spots`: for **every seat** in `scene.json` (`Bar stool 1-9`, `Booth ... left/right`, `Cocktail chair
    left/right`), the stage position where its drink stands on the counter or table, and its depth `z`. The page draws
    a drink there while a chatter sits in that seat.

## What must stay the same

Everything else in pack-h: camera, framing, lighting, the M10 reflections look (exaggerated reflections everywhere;
new pieces reflect in the floor and the wet street like everything else), the mascots, traffic, doors, lights, all
manifest fields the page reads. Rest rebuild still exact. No likeness of real people; MrMouton = "Dear Vice Leader",
Destiny = "Dear Leader"; never "The Cringe Crew".

## Workflow and deliverables

1. Research first: for each item, find reference photos of every part (Google Images of the owner's words and the
   item, plus Miami Beach / Ocean Drive settings: ventanita cafecito carts, club door staff and stanchions, mirror
   balls on truss booms, LED dance floors, Miami Beach terrazzo, record crates, citrus presses, bottle-service
   sparklers, dominoes, limbo). Link the sources in `NOTES-M15.md`.
2. Build in Blender (fixed club camera and lighting), render locally, stage in `club/art/m15/`: manifest and
   checksums regenerated and verified (0 bad), rest rebuild exact, loops close, page loads the staged pack with no
   errors (your own headless check on a port in 18780-18789; stop it after).
3. Per item, `drafts/m15/<id>.jpg` with three labeled images: **1. Today** (pack-h at that spot), **2. ImageGen
   draft** (`after/<id>.png`), **3. Blender render** (page-order composite), at 2x and at room size; for loops a frame
   0 and a middle frame. Plus `drafts/m15/all.jpg`: the whole room with every static piece and one frame of each loop.
4. `NOTES-M15.md` (sources, what each asset is, the new manifest fields, what still differs from the draft) and your
   `PROGRESS.md` entry with this session's id.

Then Claude gets an independent read-only Opus review of 3 against 2 at room size for each item; you fix and render
again until it passes. Work item by item and keep the staged pack valid after each, so a pause leaves usable work.

Check Codex weekly usage when you start and between items (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95%
used, stop at a clean point and list what's done. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
