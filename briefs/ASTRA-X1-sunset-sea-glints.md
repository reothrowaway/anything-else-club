# ASTRA-X1: natural light on the sea during the Sunset flight

Owner, 21 Dec 2026, on the live Sunset ending (`club/3d-ending.js`): "When the camera is moving around the ocean, to go
to the final sunset position, you can see that there is this reflection effect on the water ... It doesn't look natural
because it's kind of static, it moves with the camera instead of being something that's supposed to be like on the
ocean ... It looks unnatural, and it should be replaced with something else that looks nice."

Read `AGENTS.md` (this folder), `../standby/AGENTS.md` (design workflow under "Model assignments for art") and the
newest entries of `PROGRESS.md` first, then `club/3d-ending.js` and your own notes on the ending's water (`NOTES-U5.md`,
`briefs/ASTRA-U5-sunset-polish.md` if present). You work in `wt/x1` on branch `astra-x1` (from main cd7783a, which has
today's seamless-start and later-fade changes). 3D club page only; don't touch the classic club (`club/index.html`,
`club/beach*.js`) or the `?ending=video` movie.

## What Claude saw (headless frames, real chat, 1080p)

- 11-14 s: long bright ribbons on the water (warm torch colour, white, neon pink) run offshore from the beach in
  parallel lines. They come from the shore-light block in the sea shader (`if(tag<=3. && skim>0.)`, around line 235:
  six `lights`, the tower `neon` and the parasol `festoon`, scaled by `skim`, which is on from 3.5-6 s to 17.2-19.5 s).
  They are fixed stripes laid along -Y in the world, so as the camera turns over them they read as painted lines that
  slide in perspective, not as reflections (a real light's reflection is a column pointing at the viewer, broken into
  sparkles by the waves, and it shifts as the viewer moves).
- 14-17 s: a smooth wavy glitter band crosses the lower right of the frame and slides with the turn before the sun is
  in view. Find what draws it (sun path, mirror texture or the same block) and judge it the same way.

The owner's "you will see it" means: confirm which of these he means by looking at the motion yourself. Make a frame
strip of the flight (every 0.2 s from 10 to 20 s, 960x540 is enough) before you change anything, and say in the notes
which effect(s) slide with the camera and why.

## What to build

1. Replace whatever reads as stuck to the camera with light that belongs to the sea: for example a sun glitter path
   that sits under the sun and breaks into many small moving sparkles on wave facets, and shore-light reflections as
   short broken columns toward the camera that fade with distance from the beach, or remove the shore lights' ribbons
   once the camera is out over open water if that looks better. Your call after the research; say why.
2. Keep the club's look: the owner's standing rule is **exaggerated, over-the-top reflections everywhere**. Natural
   motion, not a dull sea: bright, punchy sparkles are welcome as long as they live on the water and move with the waves.
3. It must hold up in motion: check the strip for anything that swims with the camera, pops, flickers frame to frame
   or shows tiling. Sparkles move with the water's own time (`time`/`ambient`), not the camera clock.
4. The beach end must still match: at t = 0 the ending's first frame equals the landing view of the beach (the
   `opening` blend), and Reverse Sunset (`ending.play(-1)`) still lands on it. The final banner shot (sun, cove, couple,
   "Stream ending") keeps its approved look; if your change touches it, show before and after of that shot.
5. Cheap: no new render passes; shader cost about the same or lower. Report `stats()` fps at 1080p with the chatter
   count (no long perf runs).

## Design workflow (owner's standing rule)

1. **Research**: start with a Google Images search of the owner's words ("ocean reflection sunset", "sun glitter path
   on the sea", "lights reflecting on water at night beach") and real photos/videos of sun glitter and shore lights on
   waves. Link what you used in `NOTES-X1.md`.
2. **ImageGen draft**: one draft of the 14-16 s view (open sea, low sun ahead-right) with the new reflections, in the
   ending's look.
3. **Build it in the shader** and show three labeled images in order, same frame: **1. today** (main at that time),
   **2. the ImageGen draft**, **3. the new shader**; plus the before and after frame strips (contact sheets are fine).
4. Claude gets an independent Opus review of 3 vs 2 and of the strip; you fix until it passes.

## Must stay the same

The camera move and its timing; the sky, sun, clouds, coves and surf; the chatters, their later fade (18.5-20 s) and
the couple; bubbles and names during Sunset (today's change); the close-up fade; 1440p/4K still working; no page errors.

## Testing and rules

- Real chat only (`?everyone=1`, never `?demo=1`). Your ports 18780-18782 and your own `CLUB_STATE` folder in your qa
  folder (not `club/data/state`). To jump the ending to a time: `Beach.ending.seconds = t; Beach.ending.play(1)` after
  the panel's Sunset has started it.
- Headless Edge only through `tools/edgeguard.mjs`, with `--mute-audio`; stop your servers and browsers by exact PID
  and check your ports are free when done.
- No computer use, no secrets in files, write only inside `mrmouton/wt/x1`. Check Codex weekly usage
  (`bash ../../../standby/roxy3d/tools/codex-usage.sh`) and stop at a clean point at 90% used.
- Deliverables in `qa/x1/` (git-ignored): the three labeled images, before/after strips, one banner-shot still.
  Save numbered progress pictures as you go. No videos (owner, 19 Dec 2026).
- Commit on `astra-x1` (code, and any new texture with a SHA-256 checksums file). Don't push, merge or deploy.
- Log what changed in `NOTES-X1.md` and one `PROGRESS.md` entry (newest at the bottom, date, Codex session id).
- End with one line: `STATUS: done` (or `STATUS: blocked: <why>`).
