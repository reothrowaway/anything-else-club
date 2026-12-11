# ASTRA-M38: 3D club, matching pass 1 (make the live 3D page look like the real club)

For **GPT-6.2 Astra, high effort**. New Codex session (follows your M36 export). Write only inside `mrmouton/`:
`club/3d-test.html`, `club/3d-test.js`, a new model folder `club/art/club3d-b/` (leave `club3d-a/` as it is, for
rollback), `blender/m38/`, `drafts/3d-test/pass1/` (new files only) and `NOTES-M38.md`. Read `../standby/AGENTS.md`,
`AGENTS.md`, the latest `PROGRESS.md` entries and the "Real-time club export" section of `NOTES-M36.md` first.

## Why

Owner, 10 Dec 2026: the 3D test page (`club/3d-test.html`, three.js, draws the club live from your M36 glTF) is to look
like the actual club, over "several passes". This is pass 1. The target is the real club page; the current state is
the 3D page, both captured from the same camera with no chatters:

- target: `drafts/3d-test/pass1/real/shot.png`
- now: `drafts/3d-test/pass1/3d/shot.png`

Camera registration and layout already match. An independent Opus review ranked the gaps; Claude took points 1-6
for this pass (point 7, outlines and posterizing, waits for a later pass):

1. **Neon and lamps almost unlit.** Sign tubes (350-760, 190-340) should be bright pink with white cores and a glow;
   the cornice tube on the curved wall, the cyan/pink roof trims of the city blocks, the deco fins beside the sign,
   the shell lamps over the doors, the bar rotunda rings and the lit bottle shelf are strong in the target and muted
   in 3D. Wall orbs, railing globes and street lamps should be warm white. The page scales every emissive to 4%
   (`GLOW_K`) because at 1x the whole room went white: set emission per group (true emitters bright, painted
   surfaces not), and add a small bloom for the halo if it helps.
2. **No violet fill.** The target has no black: floor, street, outer wall and alleys sit in mid violet. In 3D
   everything between lights is near black (Cycles bounce and coloured fill are missing).
3. **Wrong kind of reflection.** The target has long vertical, pixel-stepped mirror streaks of everything above the
   floor and the wet street (palms, pillars, truss, lamps, the club, in pink, gold and cyan). 3D has round blobs that
   look like point-light specular hits; the one room-centre cube capture can't place reflections.
4. **Overblown hotspots** on the sidewalk/promenade (380-1900, 740-1000): white-pink pools at every pillar and lamp;
   the target lights it as even lavender tiles (inverse-square point lights close to the surface).
5. **Desaturated, beige base colours.** Facade brick mauve-beige with bright specks (aliasing?) instead of purple with
   subtle brick; city blocks brown-grey instead of purple; window panes grey-blue instead of vivid blue and magenta
   with neon stripes.
6. **Water and skyline** (1340-1920, 0-200): the target has strong pink/cyan/violet shimmer and bright towers; 3D is
   dark navy with faint lines.

Not faults (page sprites the real page draws on top; adding them is a later pass): DJ sheep, cat bartender, frog,
white bird, balloons, pedicab and car, disco sparkles, the screen's scrolling text, jannies.

## Do

Close gaps 1-6 as far as one pass allows. Your choice of method, for example: baking the scene's Cycles lighting
(colour, bounce, coloured fill) into the model's textures or a lightmap so the room keeps its look with few
real-time lights; per-material emission strengths; planar reflectors (three.js `Reflector`, already vendored in
`club/vendor/three/addons/objects/`) or another position-correct reflection for the floor and street, stretched and
pixel-snapped like the target; fewer or softer real-time lights near the sidewalk. If the model changes, export it to
`club/art/club3d-b/` (same rules as M36: named nodes, `camera.json`, manifest with SHA-256, ≤ 40 MB, re-check the
camera registration) and point the page's default `model=` there.

Deliver: one still of the 3D page from the page camera with no chatters, captured exactly like the two above
(`node tools/club-shot.mjs <out> 15` with `PAGE=/club/3d-test.html`, `QUERY=dgg=0&kick=0`, and in Git Bash
`MSYS_NO_PATHCONV=1`, against your own test server) saved as `drafts/3d-test/pass1/3d-after.png`, and `NOTES-M38.md`
(what changed for each gap and why, what still differs, the draw-call count and an uncapped frame-rate reading of the
3D page in headless Edge, file sizes).

## Must stay the same

- The camera registration (page camera = pack-m framing), the walkers, chat (real DGG and Kick only, never demo
  chat), names, bubbles, keys (Tab free fly, C, wheel zoom, O, H) and the 960x540 default render with `?px=1` for full
  resolution.
- The live club: don't touch `club/index.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`,
  `club/art/pack-*` or `club/art/club3d-a/`. No commit, push or deploy.
- Keep it light enough for a stream PC (RTX 3050, OBS browser source at 30 fps): say what each new effect costs.

## Rules

- Your test server and headless Edge on ports **18787-18789** (other jobs use the rest of 18780-18789); stop them by
  exact PID afterwards and check none are left. Claude's 18778 is not yours.
- **Local GPU only**, for bakes and checks. Before baking read `../standby/WORKING-ON.md` and `WORKING-ON.md` and check
  `nvidia-smi` for another `blender.exe` or perf test; take turns with Sol's jobs. Blender runs in the background
  (`-b`), never a visible window. Never work on `blender/m32/`; copy what you need.
- Pause at a clean point at 95% Codex weekly usage and say where you stopped.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
