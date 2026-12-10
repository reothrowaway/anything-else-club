# ASTRA-M29b: beach and ending life, stage 2 (Blender sprites and loops)

Same Codex session as M29. Your two drafts (`drafts/m29/beach-life.png`, `drafts/m29/ending-life.png`) went through
an independent Opus review. Claude picked the pieces below for you to build. The owner had said "you decide". Write only inside
`mrmouton/`: `blender/m29/`, `drafts/m29/`, a new staging pack **`club/art/life-a/`** (not loaded by any page yet),
and `NOTES-M29.md`. Don't edit any page, `club/beach.js`, `club/beach-life.js`, or any existing pack.

## Build (with the review's fixes)

Beach, pixel art like beach-h (native px = stage px / 2, nearest-neighbor, the beach-h palette, sunset look):

1. **B1 laughing gulls**: stand (idle, peck, look), hop, take-off, flap, glide, land, each with its sand shadow as a
   separate sheet. About 26x20 stage px standing (reads ~32 px next to 60 px walkers). Facing left and right.
2. **B2 sanderlings**: recolor for contrast: white belly, dark grey-brown back and legs (about #6b5a63), ~20x14 stage
   px. Run cycle, stop-and-probe. They will run on the darker wet magenta band just above the foam, not in it.
3. **B4 tower flag** (yellow, Miami Beach medium hazard): 10-12 frames from limp to full flap, drawn outside the rail,
   clear of the tower-window lifeguard. A plain sprite with its pole foot anchor, no holdout patch.
4. **B5 sea oats**: only the clumps along the park's sand edge that the camera sees at the monument stop
   (`STATUE` 906,1345 stage px, zoom 1.375 over the wide view). Lean loops like the palms (frame 0 at rest, n/2
   fully over), with tips moving at least 2 native px so it reads. Both states (sunset and night).
   Rest-patch plus holdout as the palms do, in the beach-h manifest format.
5. **B6 embers**: a tiny sheet of 1-2 texel sparks (#ffd27a to #c2643a to gone), 6-8 frames. The page spawns them
   over the bonfire and caps the rise at ~40 stage px.
6. **B8 becomes a paddleboarder** (the boat read as a 1 m toy at this scale): a person on a board, 80-100 stage px
   long, paddle stroke cycle, a small wake. It will cross the gold and pink reflection columns, where it reads as a
   silhouette. Facing left and right.
7. **B9 splash**: a 10-frame splash and ripple sprite on the water, no fish. Low priority: last.

Ending, the loop's own soft low-poly look (render from the ending scene's loop camera with the scene's light, film
transparent, everything else holdout; 1920x1080 stage px; the page draws them over `loop.mp4`):

8. **E1 banner plane**: about 520x50 overall: plane ~110 px, banner ~300x44 with **ANYTHING ELSE?** in capitals at
   least 24 px tall, plum (#3a1d3e) on cream (#f4e3c8), tow line visible. Propeller blur and a gentle banner ripple
   loop. It flies at y 70-150 (clear of the title from y 200), left to right only.
9. **E2 brown pelicans**: a glide-and-flap cycle, wingspan 45-55 px, dark enough to read as silhouettes against
   the sun glitter (they will cross x 450-800, y 610-660).
10. **E3 dolphin**: a breach sequence as a dark backlit silhouette (#2b2238) with a thin warm rim, ~90x55, with
    its splash. It appears in the glitter path.
11. **E4 high gulls**: darker silhouettes (not white), glide and flap.
12. **E5 sailboat**: small, will drift at 3-5 px/s and pass in front of the lower sun (x ~575-675) once per loop.

## Deliver

- `club/art/life-a/`: one PNG sheet per piece (straight alpha, cells in rows), a `manifest.json` with each piece's
  file, cell size, frames, fps, anchor (feet or center, stage px), facing, suggested motion (speeds in stage px/s,
  paths or regions in stage px, timings), and for B5 the beach-h-style loop + holdout entries with positions;
  `checksums.json` (SHA-256).
- Per room, three labeled stills at 1920x1080 (labels 1, 2, 3), with every piece placed on the frame at its in-room
  size: **1. today** (`drafts/m29/beach-1-today.png`, `ending-1-today.png`), **2. your ImageGen draft**,
  **3. your Blender render** (`beach-3-render.png`, `ending-3-render.png`). Plus one contact sheet of all frames,
  `drafts/m29/sheets.png`.
- The editable `.blend` files in `blender/m29/`, and `NOTES-M29.md` updated (what you built, sizes, motion data, checks).
- Claude has an independent reviewer compare 3 with 2 at room size. You will get a follow-up with its findings.

## Rules

- Local GPU only when no other `blender.exe` runs (check before every render). No RunPod. Test servers, if any, on
  18780-18789, stopped by exact PID.
- No commit, push or deploy. Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
