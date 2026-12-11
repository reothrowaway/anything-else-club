# OPUS-L4: art for the owner's life picks (yacht, coconut cart, puddle, wet-floor sign)

From Claude (orchestrator), 10 Dec 2026. For a **Claude Opus 5.5 subagent**. Codex is at 90% weekly usage until
14 Dec 2026, so per the owner's 10 Dec rule Opus does the art. Owner, 10 Dec 2026: "Opus now", **without ImageGen
drafts** (Opus has no image generation): research, then Blender, then a separate Opus review (Claude runs it).

Read first: `AGENTS.md`, `../standby/AGENTS.md` (art workflow, prop redesign workflow, "Design and content"), the bottom
of `PROGRESS.md` (all owner decisions of 10 Dec on these pieces), `NOTES-L2.md` and `drafts/l2/*-blockout.png` (the
approved layouts), and how the last life sprites were made: `briefs/ASTRA-M31b-club-life-sprites.md`,
`briefs/ASTRA-M29b-life-sprites.md`, `NOTES-M31.md`, `NOTES-M29.md`, `club/art/club-life-a/manifest.json`,
`club/art/life-a/manifest.json`, and their Blender files in `blender/m31/`, `blender/m29/`.

## Pieces (sizes in stage px; the club's and beach's 960x540 native pixel art at 2x, nearest neighbor)

1. **B1 party yacht** on the beach ocean, **520x200** (owner: bigger, the umbrellas' and tower's scale). A modern
   Miami party yacht (research what passes off South Beach at sunset: 50-70 ft motor yachts, flybridge, deck lights,
   speakers), seen from the beach's camera, sailing left to right (and mirrored if it reads right). Sunset lighting
   as on the beach-i plates. **3-4 real chatters ride on deck** (owner): give **deck spots** (stage px, relative to
   the sprite's anchor) where the page stands emotes at near full size (sand chatters are 51x51), and a separate
   **front rail / hull piece** drawn over the chatters' lower half so they stand behind the rail. A small rock or bob
   is the page's job; the hull may have a 2-4 frame waterline loop. A **wake** sprite (V wake behind the stern, loop)
   and the **wash** on the shore is page-side (the waders bob). Deck lights steady, no flicker.
2. **B2 coconut cart** with a parasol, **96x96**: a South Beach "coco frío" pushcart (research real ones: cooler box,
   machete board, green coconuts stacked, a big beach umbrella). The vendor is a walker wearing DGG's FLIPMYBURGER
   (owner): no vendor art. Pieces: cart body, wheels with a roll loop (4 frames), parasol with a small sway loop
   (<= 3 px), contact shadow; an anchor and the **vendor spot** behind the push bar, and which piece covers the
   vendor's lower half. Sunset lighting.
3. **C2 puddle** on the club walkway, **64x24**: a spilled drink on the dark glossy floor in the club's exaggerated
   reflections look (owner: reflections everywhere): it should catch the neon. Frames: splash-in (3), shimmer loop
   (4), shrinking as it's mopped (4), gone.
4. **C2 wet-floor sign**, **22x34**: the yellow A-frame "caution wet floor" sign. Frames: set down (2), standing (1).

Lighting and look must match each room's pack: club pack `club/art/pack-m/` (night, neon), beach pack
`club/art/beach-i/` (sunset). Render from each room's camera so the pieces sit in their spots like the M29/M31 sprites.

## Do

1. **Research online first.** Start with a Google Images search of the owner's words ("party yacht", "coconut cart
   vendor", "wet floor sign", "spilled drink puddle"), then the real things in their setting. Link sources in
   `NOTES-L4.md`.
2. Build each piece in Blender as an editable model (headless/background only, no windows on the owner's screen),
   render the frames, cut them to the native grid, and pack them like `club-life-a`.
3. Before any render, check `nvidia-smi` for another `blender.exe` and `WORKING-ON.md`; renders are small, use the
   local GPU.
4. Self-check at room size: composite each piece into the approved spot on the real stills
   (`reviews/life-pass-1/gemini-club.png`, `gemini-beach.png`; deck chatters can be real emotes from those stills),
   and look at it before you finish.

## Deliver

- Staging pack **`club/art/life-b/`** (not loaded by any page): one PNG sheet per piece, `manifest.json` (file, cell
  size, frames, fps, anchor, facing, deck spots / vendor spot, cover pieces, suggested timings, the approved spots and
  paths from `NOTES-L2.md`), `checksums.json` (SHA-256).
- Per room two labeled stills at 1920x1080 (labels 1, 2, 3 as in the prop workflow, with 2 = **reference photos**
  since there's no ImageGen draft): `drafts/l4/club-1-today.png`, `club-2-reference.png`, `club-3-render.png`, and the
  same for `beach-`; plus `drafts/l4/sheets.png` (all frames).
- The `.blend` files and scripts in `blender/l4/`; `NOTES-L4.md` (sources, what you built, sizes, motion data,
  checks). If the harness refuses `NOTES-L4.md`, put its text in your final reply.

## Don't

- Write only `club/art/life-b/`, `blender/l4/`, `drafts/l4/`, `NOTES-L4.md`. No page, script, server or pack edits.
  Another Opus job edits `club/index-l3.html`, `club/beach-l3.js`, `NOTES-L3.md`, `drafts/l3/` and uses port 18775:
  don't touch them. No servers needed.
- No commit, push or deploy. No RunPod. Don't redo approved things (layouts, sizes, the owner's choices).

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
