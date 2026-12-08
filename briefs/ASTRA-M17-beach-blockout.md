# ASTRA-M17: the beach across Ocean Drive, labelled blockout

From Claude (orchestrator), 7 Dec 2026. New job, new session. Read `AGENTS.md`, `../standby/AGENTS.md` ("How the owner
likes to work", "Model assignments for art", hard rule 6 on blockouts), `club/PLAN.md`, the bottom of `PROGRESS.md`,
and **`suggestions/look-02/BEACH.md`** (the owner's decisions for this direction). Ideas only, not designs: look-02's
`fable-review.md` F5, `astra-review.md` A1 and the concept pictures `suggestions/look-02/after/F5-1.png`, `F5-2.png`,
`A1-1.png`.

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`.** Don't edit
`blender/club.blend`, the art packs, the page, the server, or anything of the look-01 build (`blender/m15/`,
`club/art/m15/`, `drafts/m15/`; another Astra job is working there). No RunPod.

## What the owner decided (7 Dec 2026)

The beach is part of the club's scene: across Ocean Drive, **out of screen below today's frame**. Today's club frame
stays the default view (its default zoom becomes 1.25, centered). The control panel pans the camera down to the
beach and back; the whole crowd crosses Ocean Drive with the camera and walks back on the way up. During the beach
pan the whole scene turns to the show's banner sunset (that's for later drafts, not this blockout). On the sand: a
South Beach lifeguard tower in the show's colors with a sheep-and-cat emblem and someone on duty; volleyball,
frisbee, chatters wading in the surf; towels, striped umbrellas, a bonfire circle, the sheep wading in the foam,
jannies raking sand.

## Step 1: research

Start with a Google Images search of the owner's words, "the beach across the club", then the real place: South
Beach across Ocean Drive (Lummus Park's palms, the winding Beach Walk, the wavy Promenade wall, the sand, the Art Deco
lifeguard towers, crosswalks over Ocean Drive), at the camera's isometric angle where you can find it. Link the
sources in `NOTES-M17.md`.

## Step 2: the blockout (layout only, the owner approves it before any styled draft)

- Work on a copy: `blender/m17/club-m17-blockout.blend` from `blender/club.blend`.
- Keep the fixed orthographic camera (direction, ortho scale per pixel, 960x540 native at 2x). Extend the render
  **downward** so today's frame stays exactly where it is (same pixels for the same world points) and the new part
  below holds Ocean Drive's far side and the beach. Propose the extension height (for example a 960x1080 native
  world) so that a full view at zoom 1.25 fits on the beach.
- Plain boxes and flat colors (Workbench-style), labels written on the image. Show: the Lummus Park strip and Beach
  Walk, the Promenade, the sand, the surf/wading line, the sea; the crosswalk(s) and the crowd's crossing route; the
  lifeguard tower; the volleyball court and frisbee area; the towel and umbrella zone; the bonfire circle; the
  sheep's wading spot; the janny raking area. Draw three outlines: today's frame, the 1.25 default view, and the
  beach view where the pan lands.
- **Render on CPU only** (for example Cycles CPU with flat emission colors, few samples, or a CPU rasterizer), not
  the GPU: other sessions are timing OBS and browser performance on this PC right now.

## Deliverable

- `drafts/m17/blockout-01.png`: **one** image of the whole extended scene at 2x (hard nearest-neighbor pixels),
  labelled. No other views, clips or close-ups.
- `NOTES-M17.md`: research sources, the extension height and camera settings, how many chatters the beach spots
  hold, anything you're unsure about, and the session's Codex usage.

Check Codex weekly usage when you start and before the render (`bash ../standby/roxy3d/tools/codex-usage.sh`); at
95% used, stop at a clean point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
