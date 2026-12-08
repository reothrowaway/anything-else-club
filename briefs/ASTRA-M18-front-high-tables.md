# ASTRA-M18: high tables with high chairs along the front railing (design draft)

From Claude (orchestrator), 7 Dec 2026. New job, new session. Read `AGENTS.md`, `../standby/AGENTS.md` (art workflow,
"Model assignments for art", prop redesign workflow), `PROGRESS.md` (bottom), `NOTES-M15.md` (pack-i, the live art pack,
and its `.blend`: `blender/m15/club-m15-final.blend`) and `club/art/pack-i/scene.json` (`walk`, `avoid`, `spots`).

**Owner, 7 Dec 2026:** "I see that there may be like a seating action or something on the front of the club, like
where the fences are, but I don't see anything there. ... add like these small round tables that are usually in clubs
with the high chairs. Add a few of those in the front, of course, not where the exits and entrances are. ... people sit
around, two people per table."

The page had chatters "leaning on the rail" at five spots called `Ocean Drive rail 1-5` (`kind: lean`; anchors at stage
px [570,868], [982,790], [1349,724], [1654,664], [1836,628]); with nothing drawn there it looked like sitting on air.
Claude switched leaning off in the page until the tables exist.

## What to make (this job: the design draft only)

Four or five small round high-top cocktail tables (bar height, one pedestal, round top) with **two high stools each**,
on the club floor just inside the front railing along Ocean Drive, one per railing section, so they never block a
gate. The railing sections (stage px, from `avoid`) run x 402-726, 910-1036, 1232-1422, 1582-1702 and 1716-1894; the
gates between them (726-910, 1036-1232, 1422-1582) and a walking lane of at least ~40 px between tables and the dance
floor, booths and lamps stay clear. The five old lean anchors are a good guide to where each table goes. Same Miami
night look as the rest of the club: pixel art at 960x540 native with the exaggerated wet reflections (`AGENTS.md`).

1. **Research online first** (owner's rule): start with a Google Images search of the owner's words ("small round
   tables in clubs with high chairs"), then real Miami Beach / Ocean Drive club and lounge terraces with high-top
   cocktail tables. Find photos of each part: the table top and edge, the pedestal and foot, the stools (seat, back or
   no back, footrest ring), and how they look at night under neon. Link the sources in `NOTES-M18.md`.
2. **ImageGen draft** framed like the club's fixed camera: the front strip of the room with the tables and stools in
   place, matching the room's style, light and the camera angle of pack-i.
3. **Blender**: build them in a copy of `blender/m15/club-m15-final.blend` saved as `blender/m18/club-m18-tables.blend`
   (editable, each table and stool its own object, named `HighTable.N`, `HighStool.N.a/b`), and render a **draft**
   of the front strip from the room camera with the room's lighting (region render is fine; local GPU, check
   `nvidia-smi` for another `blender.exe` first and wait if one runs; CPU is fine too).
4. Deliver **three labeled images** in `drafts/m18/`: `1-today.png` (pack-i as it is, same crop), `2-imagegen.png`,
   `3-blender.png`, plus one side-by-side sheet `m18-compare.jpg`.
5. `drafts/m18/seats.json`: for each stool its stage-px position where the chatter's feet go (`x`, `y`), the seat
   `anchor` (where the emote sits), and a name `High table N stool a/b`, in the format of the existing `kind: seat`
   spots in `scene.json`; and each table's footprint as a polygon to add to `avoid`.

## What must stay the same

Everything else in the room. Don't stage an art pack or render layers yet: the owner sees the draft first, then the
independent review, then the pack (that comes as a later step). Don't touch `club/` (pages, packs), `blender/m17/` or
`drafts/m17/` (another job's beach work), or anything outside `mrmouton/`. Claude adds and removes your line in
`../standby/WORKING-ON.md`. Codex weekly usage was 86% at launch: check it and pause at a clean point at 95%.

Write only inside `mrmouton/`: `blender/m18/`, `drafts/m18/`, `NOTES-M18.md`, your `PROGRESS.md` entry (with the
Codex session id). End with a STATUS line.
