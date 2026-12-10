# ASTRA-M30: the owner's palm picks, built in Blender (draft stage)

For **GPT-6.2 Astra, high effort**. Write only inside `mrmouton/` (new files under `blender/m30/`, `drafts/m30/` and a
`NOTES-M30.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M28.md` (your palm
research and drafts) and `NOTES-M21.md` / `NOTES-M22.md` (how the current palms and pack-l were built) first. Other jobs
work in this folder too (the life session's Astra M29 in `club/art/life-a/` and `drafts/m29/`): don't touch their files.

## The owner's picks (10 Dec 2026)

"fan palm should be on the street, so the street ones, golden cane and canary island inside."

- **Street / outdoor palms** (every palm that is not in a pot on the club floor: Ocean Drive, the sidewalks, the bay,
  the park; in pack-l that is `palm-15` and up, `palm-18`-`20` included) become the **Mexican fan palm** of draft 1
  (`drafts/m28/palm-1.png`).
- **Inside palms** (the potted palms on the club floor, `palm-01`-`14`, including the white planter by the gate rail)
  become a mix of the **golden cane palm** (draft 5, `drafts/m28/palm-5.png`) and the **Canary Island date palm**
  (draft 4, `drafts/m28/palm-4.png`, as a young potted one that fits its planter). Choose which pot gets which so the two
  alternate and neighbours differ. Keep every planter as it is.

Variety inside each kind: no two neighbouring palms may look like copies. Vary height, lean, crown rotation, frond count
and a few dead brown fronds, within what the species really looks like.

## Do (this stage)

1. Build the three palms in Blender as editable models from your M28 drafts and the photo references (trunk, crown,
   fronds; seed stalks for the date palm, the clustered stems for the cane palm). Start from the current club scene
   (the pack-l master, `blender/m22/club-m22-palms-19-20.blend` or whatever NOTES-M22 names) and swap each palm in place:
   same base position, similar footprint and height class, so walk areas, avoid regions and depth pieces stay valid.
   Save as `blender/m30/club-m30-palms.blend`.
2. Render **one draft still** of the club from the fixed camera at 1920x1080 with the night look, exactly as pack-l's
   reference render is framed: `drafts/m30/club-palms-draft.png`.
3. For each of the three species, one three-panel image at the size the palm has in the room:
   **1. today's palm** (pack-l), **2. the ImageGen draft** (M28), **3. the Blender render**:
   `drafts/m30/compare-fan.png`, `compare-cane.png`, `compare-date.png`.
4. `NOTES-M30.md`: which palm went where (a table: palm id, species, height, lean), what still differs from the drafts,
   and what a full pack build (stage 2) would have to redo (plates, lights, reflections, wind sway frames, walk-behind
   depth pieces, the underlay), with a time and cost estimate.

## Don't

- **Draft stage only: no full renders, no pack, no RunPod.** Local GPU for the draft still only, and only when no other
  `blender.exe` runs (check `nvidia-smi` and `../standby/WORKING-ON.md`). Claude gets an independent review of the
  renders against the drafts, then the owner decides on stage 2.
- Don't touch `club/` or any pack. No commit, push or deploy.
- The beach and the ending stay as they are.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
