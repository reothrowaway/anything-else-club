# ASTRA-M31b: club life, stage 2 (Blender sprites)

Same Codex session as M31. Your draft `drafts/m31/club-life.png` went through an independent Opus review. Claude picked
the pieces below (the owner had said "you decide"). Write only inside `mrmouton/`: `blender/m31/`, `drafts/m31/`, a new
staging pack **`club/art/club-life-a/`** (not loaded by any page yet), and `NOTES-M31.md`. Don't edit any page, script
or existing pack. Other Astra jobs run at the same time: M29b (`blender/m29/`, `drafts/m29/`, `club/art/life-a/`) and
M30 palms (`blender/m30/`, `drafts/m30/`, `NOTES-M30.md`). Don't touch their files.

## Build (with the review's fixes; sizes in stage px, the club's 960x540 native pixel art at 2x)

1. **C1 raccoon tray server** (the best piece): walk cycle in 4 directions (or 2 mirrored), carrying the tray, and
   the hand-off. Each glass at least 6x8 with a bright cyan or coral rim, so the two drinks read apart. One server
   at a time. It walks the aisle below the bar steps, between the bar and the seats.
2. **C5 frog on bongos**: 44x46, a lighter jade rim and cream drum skins, a play loop on the beat (8 poses / 2 beats)
   and a still idle pose. Place it about +16 x and -8 y from the draft's spot, so it clears the truss base and the
   walker lane.
3. **C4 white ibis with a folding fan**: the real Miami bird. White body, coral bill and legs, so it shows against
   the pink booth. 38x38: seated idle, fan open, fan twice, fold; plus a hop-off/walk-away so it can give up the seat
   when a chatter heads for that booth.
4. **C7 tethered balloons**: 36x56 with strings, anchored at the table center, sway of 3 px or less, a calm loop.
5. **New: roller skater on the Ocean Drive sidewalk** (bottom-right strip, the review's gap idea): an animal skater
   in the show's animal-staff world (a flamingo on roller skates fits Miami; research a real Ocean Drive skater's
   pose and outfit), chatter-sized (~50-60 px tall), a skating stride cycle facing both ways. It glides along the
   sidewalk every 60-120 s.
6. **New: brown pelican on a lamp post** by the water (bottom right, the seawall/street lamp posts): perched idle,
   weight shift, pouch stretch, wing stretch. Sized like a real pelican next to the post. The lamp's light stays
   steady (owner: no lamp flicker).

Cut by the review: C2 opossum barback, C3 gecko, C6 camera, C8 napkin.

## Deliver

- `club/art/club-life-a/`: one PNG sheet per piece (straight alpha, cells in rows), a `manifest.json` with file, cell
  size, frames, fps, anchor (feet, stage px), facing, where it goes (spots, paths or regions in stage px, from pack-l's
  scene: aisle, booth seat, table center, sidewalk lane, the post), its depth (feet y for sorting with walkers;
  which pack-l walk-behind pieces may cover it), and suggested motion timings; `checksums.json` (SHA-256).
- Three labeled stills at 1920x1080 in the 1.25x wide framing (labels 1, 2, 3): **1. today**
  (`drafts/m31/club-1-today.png`), **2. your ImageGen draft** (`club-2-draft.png`), **3. your Blender render** with
  every piece placed at room size (`club-3-render.png`), plus `drafts/m31/sheets.png` (all frames).
- The editable `.blend` in `blender/m31/`, and `NOTES-M31.md` updated (what you built, sizes, motion data, checks).
- Claude has an independent reviewer compare 3 with 2 at room size. You will get a follow-up with its findings.

## Rules

- Local GPU only when no other `blender.exe` runs (M29b and M30 also render locally: check before every render and
  wait your turn). No RunPod. Test servers, if any, on 18780-18789, stopped by exact PID.
- No commit, push or deploy. Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
