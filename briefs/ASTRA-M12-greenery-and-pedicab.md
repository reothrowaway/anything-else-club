# ASTRA-M12: rustling greenery and a pedicab (the last items of the animation list)

From Claude (orchestrator), 6 Dec 2026. New job, new session: read `AGENTS.md`, `../standby/AGENTS.md` (art workflow),
`PROGRESS.md` (bottom), `club/PLAN.md` ("Animation"), `NOTES-M07.md` / `NOTES-M10.md` / `NOTES-M11.md` for the pack
format. **Write only inside `mrmouton/`.** Local GPU only (no RunPod). Don't touch `club/art/pack-*` (pack-f is live).
Start your staging pack as a copy of `club/art/pack-f/` in `club/art/m12/`.

## What to change

Owner's animation list (PLAN "Animation", 6 Dec 2026: "be really thorough"). Two items have no art yet:

1. **Bushes and flower beds rustle** ("Wind and nature"): every bush, flower bed, hedge and low planting already in the
   room (planters inside, along the rails, by the doors, on the street side; not the palms, they already move) gets a
   wind loop, as the palm loops: group `wind` (the page gives each loop its own phase, pace and gusts), an underlay
   where the rest pose is in the base, 12 fps, a clean loop. Small motion that reads at room size (leaves and
   petals shiver, stems bend a little), not a redraw. If the room has no such plants, say so and skip this item;
   **don't add new plants** (that would be a layout change).
2. **A pedicab** on Ocean Drive ("Street": "now and then ... a pedicab"): research first (Google Images of the owner's
   word "pedicab", plus Miami Beach / Ocean Drive pedicabs at night: the bike, the canopy, the passenger bench, lights),
   then **one** ImageGen draft at the club camera and size, then build it in Blender as a vehicle like the others:
   `vehicle.pedicab.1` (lane.1) and `vehicle.pedicab.2` (lane.2), parts `body` (rider pedalling, wheels turning, a
   loop), `head` and `tail` lamps (additive, as the other vehicles), the same anchors and lanes. Add `"speed": 0.45` on
   the body (it is slower than a car; the page will use it). Rider and passenger are generic people with no likeness
   of anyone; keep them small and simple.

## What must stay the same

Everything in pack-f: base, lights, loops, mascots, depth pieces, doors, traffic, the manifest fields the page reads.
Camera, framing and lighting exactly as pack-f. Rest rebuild still exact.

## Deliverable

- `club/art/m12/` staged (manifest + checksums regenerated and verified, 0 bad; rest rebuild exact).
- `drafts/m12/greenery-pedicab.jpg`: the greenery loops at frame 0 and a middle frame on a crop at 2x; for the pedicab
  three labeled images: **1. the street today, 2. the ImageGen draft, 3. the Blender render** (page-order composite
  on the lane at 2x and room size).
- Editable `.blend` in `blender/m12/`. Notes in `NOTES-M12.md`, your PROGRESS.md entry with this session's id.

Then I get an independent Opus review of 3 against 2 at room size; fix and render again until it passes.

## Rules

Before rendering: `../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe` (add your line, remove it
when done). Codex weekly usage between steps (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a
clean point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
