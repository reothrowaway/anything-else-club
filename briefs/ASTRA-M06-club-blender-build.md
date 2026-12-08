# ASTRA-M06: the club in Blender (from M03 draft 04), first styled render

From Claude (orchestrator), 6 Dec 2026. Read `mrmouton/AGENTS.md`, the bottom of `mrmouton/PROGRESS.md`,
`reports/Anything Else stream lore.md` (skim) and, for how the DinkDonk lobby's art works,
`../standby/docs/art-pipeline.md` sections 1-3 and `../standby/docs/lobby.md` sections 3-4. **Write only inside
`mrmouton/`.** Don't edit anything in `../standby/`.

## Why

MrMouton picked **`drafts/m03/draft-04.png`**: the pixel-art Ocean Drive Art Deco club. A working prototype is live on
that ImageGen picture (`club/`, https://club.2-29-56-208.sslip.io/). The owner wants it made **the same way as the
DinkDonk lobby**: a real Blender scene rendered from a fixed camera into an art pack the page composites, with layers
for lights and animation. This job is the first step: **build the club in Blender and render one styled still** that
matches draft 04. The layer pack comes in a later brief, after the review passes.

## What stays the same

Draft 04 is the approved design. Same layout, camera angle and framing, same props in the same places: the
"Anything else?" pink neon script sign over the dark screen, the DJ booth on its stepped stage and the jukebox
beside it, the checkered light-up dance floor (8 x 6 tiles), the two truss light towers, the round raised Deco bar
with stools, steps and the sheep and black-cat decor, the arched windows with the city and palms outside, the sofa
lounges on the right, the shell sconces and Deco light columns, the front railing with posts, palms in planters, the
lamp posts, the sidewalk and the wet neon street in front, the Ocean Drive buildings and skyline behind. Same palette
(violet night, hot pink and cyan neon, warm lamp light).

`club/data/scene-04.json` (your M04 data) gives the floor, dance floor corners, screen, sign and lights in draft 04's
pixels: use it to place things.

## What to build

1. **Research first** (the owner's rule): photos of every part you model, not one picture: Ocean Drive Art Deco
   club fronts and interiors, light-up disco dance floors, DJ booths and turntables, 1950s-style jukeboxes, round Art
   Deco bars, stage truss light towers, Miami Beach lamp posts and railings, palms in planters. Also how pixel-art
   looks are rendered from 3D (low-resolution renders, flat or toon shading, limited palette, nearest-neighbour
   upscaling). Link the sources in the notes.
2. **The model**: an editable `.blend` at `mrmouton/blender/club.blend`, built so later passes are easy:
   separate collections (or view layers) for the base room, the **neon** (sign, strips, columns), the **lamps**, the
   **dance floor tiles** (each tile its own object or material slot), the **screen**, the **bar**, the **street**.
   Keep the scale real (a 1.8 m person; doors, stools and railings sized to people). Save a Python build script
   `mrmouton/blender/build_club.py` so the scene can be rebuilt.
3. **Camera**: an orthographic camera that reproduces draft 04's view: compare edges (floor corners, the sign, the bar)
   against `scene-04.json` and draft 04 until they line up within a few pixels at 1920x1080.
4. **The pixel-art look**: render at a native low resolution that is an exact divisor of 1920x1080 (try 480x270 and
   640x360; pick the one closest to draft 04's pixel size) and scale up to 1920x1080 with nearest-neighbour, so every
   art pixel is a clean square. Flat/toon shading, crisp outlines where draft 04 has them, emissive neon with a
   pixel-friendly glow. No blur, no dithering noise.
5. **Render** one still (Eevee or Cycles, local GPU; this is a draft, not a final): `mrmouton/drafts/m06/render-01.png`
   (1920x1080) and the native-size image next to it.

Before you render: read `../standby/WORKING-ON.md` and run `nvidia-smi`; if another `blender.exe` is running, wait
or render with a lower sample count. No RunPod in this job.

## Three labeled images (art pipeline rule)

`mrmouton/drafts/m06/compare.jpg`: side by side, labeled **1. Today (draft 04, the prototype's picture)**,
**2. ImageGen design draft (the same draft 04)**, **3. Blender render**. Since 1 and 2 are the same picture here,
you may show it once labeled "1 + 2. Draft 04 (ImageGen, what the prototype shows)" next to "3. Blender render", at
the same size, plus a crop row at 100% of the sign/DJ corner and the bar.

Then compare 3 with 2 yourself at the size the club has on stream (full 1920x1080 frame) and fix the biggest
differences (wrong placement, missing props, colour, pixel size) before handing it back. Claude then gets an
independent review and may send fixes back to you in this same session.

## Deliverables

- `mrmouton/blender/club.blend`, `mrmouton/blender/build_club.py`
- `mrmouton/drafts/m06/render-01.png` (1920x1080), `render-01-native.png`, `compare.jpg`
- `mrmouton/NOTES-M06.md`: sources, camera match (how close, in px), the native resolution chosen and why, what
  still differs from draft 04, render settings and time.
- A short entry at the bottom of `mrmouton/PROGRESS.md`.

Check the Codex weekly usage before you start and between major steps; at 95% used, stop at a clean point.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
