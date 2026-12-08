# ASTRA-M11: the sheep DJs and the black cat tends bar (live mascots)

From Claude (orchestrator), 6 Dec 2026. New job, new session: read `AGENTS.md`, `../standby/AGENTS.md` (art workflow,
"Model assignments for art"), `PROGRESS.md` (bottom), `club/PLAN.md` row 7 and "Animation", and `NOTES-M07.md` /
`NOTES-M10.md` for the pack format. **Write only inside `mrmouton/`.** Local GPU only (no RunPod). Don't touch
`club/art/pack-c/`, `pack-d/`, `pack-e/` (pack-e is live).

## What to change

The club's two mascots, the show's stand-ins for its hosts, are only painted plaques on the wall today. Owner, 6 Dec
2026 (PLAN "Staff and mascots"): **the black cat bartender mixes drinks, the sheep DJs.** Make them live characters in
the room, in the club's look (960x540 native pixel art, the M10 exaggerated reflections, magenta/cyan Miami night).

1. **Sheep DJ** behind the DJ booth's decks (the booth by "DJ steps", stage about x 454, y 597). States, each its own
   loop:
   - `groove`: head nod and bounce on the beat; 24 frames = 4 beats at 120 BPM; `clock: "music"`, as the decks.
   - `scratch`: one hoof on a platter, scratching, the other on the mixer; 24 frames, music clock.
   - `hype`: both hooves up, wool bouncing (for big moments: subs, events); 24 frames, music clock.
2. **Black cat bartender** behind the bar counter (bar stools at stage x 1156-1237, y 460-465). States:
   - `idle`: tail sway, a blink, ears twitch; 48 frames at 12 fps.
   - `shake`: shakes a cocktail shaker; 24 frames.
   - `pour`: pours into a glass and slides it along the counter; 36 frames.
   - `wipe`: wipes the counter with a towel; 36 frames.
   - `cheer`: paws up, for big moments; 24 frames.

Both must read at their size in the room (they are small: about a walker's height, see `scene.json` `person`), with
clear silhouettes: the sheep's scalloped white wool, dark face and ears; the cat jet black with bright round eyes and
a small bow tie or bartender vest. The counter and the booth front cover their lower bodies exactly as the real
geometry does (render them in the scene with the room as holdout, so walkers keep sorting against the existing depth
pieces). Their light: lit by the room's neon and the booth/bar lights, with a touch of the exaggerated reflection on
the counter and booth top. No likeness of any real person.

## What must stay the same

Everything already in pack-e: base, lights, loops, depth pieces, doors, traffic, manifest fields the page reads
(`club/index.html`, "the Blender art pack" and "part B"). The painted wall plaques stay. Camera, framing and lighting
of the room stay exactly as in pack-e.

## Workflow (standby/AGENTS.md "Model assignments for art")

**Phase 1 (stop after it):**
1. Research online first: a Google Images search of the owner's exact words ("black cat bartender", "sheep DJ"), plus
   photos of each part: cocktail shaker, bar towel, pouring, DJ decks and mixer, DJ hand poses while scratching, a
   bartender's vest and bow tie, sheep wool and face, black cat eyes and tail; pixel-art references for tiny
   characters in isometric scenes. Link the sources in `NOTES-M11.md`.
2. ImageGen: **two** drafts per mascot, framed like the club's fixed camera, at the size the mascot has in its room
   (show each draft composited onto a crop of pack-e's lit frame at 2x, around the bar and the booth).
3. Hand-back: `drafts/m11/phase1.jpg` (for each mascot: 1. today's page crop, 2a/2b. the two drafts in place),
   your pick per mascot with one line why. End with `STATUS: PHASE1`. I pick (with a read-only critique) and resume
   this session with the choice.

**Phase 2 (after my reply):** build the picked drafts in Blender as editable, rigged models in the club scene, render
the loops from the club camera, and stage a full pack `club/art/m11/` = pack-e plus the new assets:
- One `motion` asset per state, ids `loop.mascot-sheep-<state>` and `loop.mascot-cat-<state>`, with `group`
  `mascot.sheep` / `mascot.cat`, `state`, `frames`, `fps`, `clock` (music for the sheep), `rest: 0`, sprite sheet
  `cols`/`rows`, stage-space `x y w h` like every other loop. The page will show one state per mascot at a time
  (level 1, the others 0) and switch states only at the loop's frame 0, so every state's frame 0 must be the same
  pose (a clean hand-over).
- Any `walker-holdout` piece needed so a walker in front of the bar or booth still covers the mascot correctly.
- `manifest.json` and checksums regenerated and verified (0 bad hashes); rest rebuild still exact.
- Editable `.blend` saved under `blender/m11/`.
- `drafts/m11/phase2.jpg`: three labeled images per mascot: **1. today's page crop, 2. the ImageGen draft, 3. the
  Blender render** (page-order composite at frame 0 and a middle frame of each state), at 2x and at room size.

Then I get an independent Opus review of 3 against 2 at room size; fix and render again until it passes.

## Rules

Before rendering: `../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe` (add your line, remove it
when done). Check the Codex weekly usage between steps (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used,
stop at a clean point. Log what you did in `PROGRESS.md` with this session's id, notes in `NOTES-M11.md`.
End with one line: `STATUS: PHASE1`, `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
