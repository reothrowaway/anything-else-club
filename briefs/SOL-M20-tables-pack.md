# SOL-M20: the front high tables into the club pack (pack-j) and the club-at-sunset picture (beach-d)

From Claude (orchestrator), 8 Dec 2026. Same Codex session as M19 (GPT-6.2 Sol, high effort). The M18 tables passed
the independent review on draft 05 (`drafts/m18/review-opus-02.md`, "Re-review 4"); the owner told Claude to go ahead
with the whole list ("ok go ahead"), which includes this pack step. Read `NOTES-M15.md` (how pack-i was made: region
renders on the local GPU, staged from pack-h), `NOTES-M18.md`, `club/art/pack-i/manifest.json` and `scene.json`.

## What to make

1. **`packs/pack-j/`** = `club/art/pack-i/` (read-only source; copy it) with the four table sets of
   `blender/m18/club-m18-tables-05.blend` (or your final draft-05 scene) built in, in the pack-i format:
   - Re-render, as region renders from the room camera with the room's lighting, **every pack layer that overlaps the
     four sets** (base night, rest patches, wet-floor and road reflections, rain layers, light circuits, anything whose
     bounds cross a set) so the tables and their reflections are in every state. Every other file byte-identical to
     pack-i.
   - **Walk-behind pieces** (`kind: depth`, `role: walker-holdout`, with `base_y`) so seated chatters layer right (the
     first review's point 8): each **tabletop** (with its column) as its own piece whose `base_y` sits between the
     front stool's seat point and the back stool's, so a chatter on the back stool (b) is drawn behind the tabletop
     and one on the front stool (a) in front of it; each stool's frame as its own piece; and at table 4 the front
     railing section must cover both seated chatters (their anchors sit right at the rail top, y ~631-639): give that
     rail section a piece with a `base_y` below both anchors.
   - **`scene.json`**: the eight stools as seats in the format of the existing `kind: "seat"` spots (feet point `x, y`,
     seat `anchor`, name `High table N stool a/b`), each set's footprint added to `avoid` (and the walk mask if the
     pack has one), and, if pack-i's seats carry drink anchors (look-01 F2), one per stool on its tabletop.
   - `checksums.json`, a `STAGE-READY` marker. Check the four aisles still clear 40 stage px on the final walk data.
2. **`packs/beach-d/`** = `club/art/beach-c/` (read-only source) with `club-sunset.png` (the club at sunset that the
   page crossfades to during the scroll to the beach) re-rendered with the four sets, the same way; every other file
   byte-identical to beach-c; checksums, `STAGE-READY`.
3. Images in `drafts/m20/`: `1-today.png` (pack-i composed, front strip), `2-imagegen.png` (copy of the M18 concept),
   `3-pack.png` (pack-j composed the way the page composes it, same crop, no chatters), `3-pack-sunset.png` (beach-d's
   club-sunset, same crop), `compare.jpg`.

## Rules

Local GPU only (check `nvidia-smi` and `../standby/WORKING-ON.md` for another `blender.exe` first and wait while one
runs); no RunPod. Don't touch `club/` (Claude stages and wires the page), other jobs' folders, or anything outside
`mrmouton/`. Write only in `packs/pack-j/`, `packs/beach-d/`, `blender/m20/`, `drafts/m20/`, `NOTES-M20.md` and your
`PROGRESS.md` entry. Byte-exact pack files: never re-save unchanged ones. Check the Codex weekly usage at the start and
pause at a clean point at 95% used. End with a STATUS line.
