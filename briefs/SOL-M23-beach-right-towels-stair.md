# SOL-M23: umbrellas and towels on the right-hand sand, the lifeguard stair (beach-g)

From Claude (orchestrator), 8 Dec 2026. Same Codex session as M19-M22 (GPT-6.2 Sol, high effort). Read `NOTES-M22.md`,
`club/art/beach-f/manifest.json` and `scene.json`, and `club/beach.js` (how spots, walk-behind pieces and the umbrella
sway loops are used).

**Owner, 8 Dec 2026** (beach list; approved "Yes, both" for this and the ending update):

- "The rake spot that was on the right ... doesn't make sense now, because the mopping emotes go around the whole
  place." Put **more sun umbrellas and towels** there, **like the ones on the left**, and the same logic: chatters go
  there and lie down on the towels.
- "The lifeguard tower ... there's a stair that doesn't lead to the tower itself, it leads to emptiness, and then
  there's a rail to the right." Make the stair lead to the deck and fix the rail.
- "The volleyball thing is actually really good. So don't touch it right now." Leave the court, net, ball and their
  spots exactly as they are.

No new design is needed: the umbrellas and towels copy the left-hand group's models, materials and colors. You
don't need to research or ImageGen them. For the stair, look at a few photos of real Miami Beach lifeguard towers
(the ramp or stair meets the deck at its door or gate) and link them in the notes.

## What to make

1. **Scene.** Use the beach scene that `beach-f`'s `beach-sunset.png` came from, in its latest version. Save it as
   `blender/m23/club-m23-beach-right.blend`.
   - Remove the raked-sand marks on the right (about stage x 1440-1640, y 2150-2215; the "Raking janny 1/2" spots).
   - In that open stretch of sand, add **2-3 umbrellas and 4-6 towels** arranged like the left group: the same
     models, materials and sway rig, varied a little (colors from the left group's set, angles). Keep walking room
     between them. Stay clear of the bonfire ring, the tower's piers, the torches and the waterline, and leave the
     court area alone.
   - **Lifeguard tower:** connect the stair to the deck so it visibly leads up to it (top step at deck height,
     meeting a gap in the deck rail or the door side). Remove or re-place the rail piece that stands to the right of
     the stair, so it guards the stair instead of ending in the air. Keep the cabin, the deck, the lifeguard's
     standing spot (`lifeguard` anchor, its height) and the piers' footprint unchanged.
   - Give every new or changed object a clear name (`M23_Umbrella_R1..`, `M23_Towel_R1..`, `M23_TowerStair`,
     `M23_TowerStairRail`). The club-look session will copy them into the stream ending's scene
     (`blender/m17/club-m17-ending-final-06.blend`) and re-render its opening. So build them in the same world
     coordinates and materials that scene uses, and don't change anything else in view of the ending's opening.
2. **`packs/beach-g/`** = `club/art/beach-f/` with only what the change touches re-rendered as region renders:
   - `beach-sunset.png` and its lit/rest/depth/light layers where the new props or the stair overlap.
   - Sway loops for the new umbrellas in the same sheet format as the left ones (48 frames, the same wind drivers).
   - Walk-behind pieces with `base_y` for every new umbrella pole/canopy and for the changed stair and rail, re-cut
     from the final plate.
   - `scene.json`:
     - New towel spots `towels-9..` (activity `towels`, facing like the left ones), one per towel.
     - The umbrella poles and the stair in `avoid`.
     - Keep the `janny_spots` entries and their ids (the ending's anchors use the keys), moved onto open sand if a
       towel now covers them.
     - Overflow points that fall on a new prop moved off it.
   - Every other file byte-identical to beach-f; checksums; `STAGE-READY`.
3. `drafts/m23/`:
   - `1-today.png`: beach-f composed, crop of the right-hand sand and the tower.
   - `2-reference.png`: the left group, the same crop size.
   - `3-pack.png`: beach-g composed, the same crops.
   - `compare.jpg`: the three images side by side, labeled.

Before you stop, check these yourself (earlier reviews caught them):
- No static canopy baked into a walk-behind piece of an animated umbrella.
- Every re-cut piece matches the final plate pixel for pixel.
- No specks.
- No lights changed outside the edit.
- The new towels read as towels at 1920x1080 (the left ones do).

## Rules

- Local GPU only. Check `nvidia-smi` and `../standby/WORKING-ON.md` for another `blender.exe` and wait while one
  runs. No RunPod.
- Write only in `packs/beach-g/`, `blender/m23/`, `drafts/m23/`, `NOTES-M23.md` and your own `PROGRESS.md` entry.
- Byte-exact: never re-save unchanged files.
- Check Codex weekly usage at the start; pause at 95%.
- End with a STATUS line.
