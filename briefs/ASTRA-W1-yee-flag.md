# ASTRA-W1: a flag on every Yee wheelchair

Owner, 20 Dec 2026: "Astra will be assigned a small flag that will be on the wheelchairs of all the emotes. It will be
something simple. The flag will say what's on this image, and it will look something like this other image."

The owner sent two pictures:

1. **What the flag says**: the "Please be patient I have autism" meme flag. A navy-blue (about #1f2a8a) rectangular
   flag with a gentle wave, the text in three centred white lines in a rounded comic-style hand font:
   `Please be` / `patient` / `I have autism`.
2. **How it is mounted**: a wheelchair safety flag. A thin tall pole clamped to the back of the chair (behind the
   backrest, by a push handle), rising well above the rider's head, with the flag at the top.

Read `AGENTS.md` (this folder), `../standby/AGENTS.md` (design workflow under "Model assignments for art") and the
newest entries of `PROGRESS.md` first, then `NOTES-U6.md`, `club/3d-wheelchair.js` and `club/art/wheelchair-a/model.js`
(your own U6 chair). You work in `wt/w1` on branch `astra-w1` (from main a2d01ac). 3D club page only; don't touch the
classic club (`club/index.html`, `club/beach*.js`).

## What to build

1. **Every chair gets the flag**: every Yee wheelchair, everywhere the chair goes (club, beach, Sunset couple). It
   comes and goes with the chair: the "Yee emotes in their true form" tickbox and `?wheelchair=0` remove it with the
   chair. Add `?yeeflag=0` (chair without flag) for before/after shots and rollback. No panel setting.
2. **The pole**: thin, light grey or white, clamped to the rear frame by one push handle (the side that keeps it clear
   of the rider's face from the club camera; your call, say which). It rises about 1.6x the seated emote height above
   the floor, so the flag sits above the emote's head, never over its face, the name box or the speech bubble anchor.
   It turns, rolls and parks with the chair (part of the chair's frame group), and keeps working in the dance spins
   and wheelies.
3. **The flag**: a small rectangle (about 3:2, roughly one emote wide) at the top of the pole, fixed on the pole side,
   with a soft wave (a few vertices, cheap vertex wave in the shader or a few pre-bent frames; a gentle flutter, a bit
   more while rolling). The text reads correctly from **both** sides (not mirrored on the back face). Owner said
   "something simple": no extra props, no pennant, no other text.
4. **Readable**: at the club's default zoom it reads as a blue flag with white lettering; in director close-ups and
   the Sunset close-up the words are legible. Keep the club's pixel look (960x540-art, nearest-neighbour), so letter
   it at a size the pixels can carry: bake the lettering into a small texture once (PNG in the pack, or canvas text
   drawn once at load with a bundled font). Use an open-licensed comic-style font (for example Comic Neue, OFL);
   don't ship Microsoft's Comic Sans. Credit the font in the notes.
5. **Cheap**: one shared texture, one shared geometry/material, added to the chair's existing instanced batches (or one
   more instanced batch for all flags), no per-frame allocations, no extra draw call per guest. The flag and pole show
   in the floor and Sunset reflections like the rest of the chair. New art goes in a pack under `club/art/` with a
   SHA-256 checksums file like `wheelchair-a/` (or update that pack and its checksums).
6. **Occlusion**: the pole and flag pass behind the tower rail, palms, bar etc. like the chair and walkers. They must
   not poke through ceilings, the DJ booth canopy or the door frame in a way that looks wrong; if the pole is too tall
   for a spot, a shorter pole for everyone is fine.

## Design workflow (owner's standing rule)

1. **Research**: the owner's two pictures are the main reference. Still start with a Google Images search of the
   owner's words ("please be patient I have autism flag", "wheelchair flag") and link what you used in `NOTES-W1.md`.
2. **ImageGen draft**: one draft of a Yee emote in its U6 chair with the pole and flag, framed like the club's fixed
   camera at chatter size, in the club's pixel look.
3. **Build it in the page** (a Blender model is optional for something this small; say if you skip it) and show three
   labeled images in order: **1. today** (a Yee rider in the club now), **2. the ImageGen draft**, **3. the in-page
   render**, same crop of the 1080p frame, plus one director close-up where the words can be read.
4. Claude gets an independent Opus review of 3 vs 2 at the size the chair has in the room; you fix until it passes.

## Must stay the same

The U6 chair, rolling, casters, spins and table parking; every other walker and the jannies; name boxes, bubbles,
chat rings, hats, glow; V1/V1A1 room light on guests; the Sunset camera and its close-up fade; 30 fps at 1080p with
40+ chatters; 1440p/4K still working. No page errors.

## Testing and rules

- Real chat only (`?everyone=1`, never `?demo=1`). Your ports 18780-18782 and your own `CLUB_STATE` folder in your qa
  folder (not `club/data/state`). If no Yee chatter is in chat, use the panel's "Make someone talk" with a Yee emote on
  a real chatter on your own test server (owner-approved).
- Headless Edge only through `tools/edgeguard.mjs`, with `--mute-audio`; stop your servers and browsers by exact PID
  and check your ports are free when done. No long perf runs: report `stats()` fps with the chatter count.
- No computer use, no secrets in files, write only inside `mrmouton/wt/w1`. Check Codex weekly usage
  (`bash ../../../standby/roxy3d/tools/codex-usage.sh`) and stop at a clean point at 90% used.
- Deliverables in `qa/w1/` (git-ignored): the three labeled images, the close-up, `?yeeflag=0` vs on, a Sunset still.
  Save numbered progress pictures as you go. No videos (owner, 19 Dec 2026).
- Commit on `astra-w1` (code + pack, not QA files). Don't push, merge or deploy.
- Log what changed in `NOTES-W1.md` and one `PROGRESS.md` entry (newest at the bottom, date, Codex session id).
- End with one line: `STATUS: done` (or `STATUS: blocked: <why>`).
