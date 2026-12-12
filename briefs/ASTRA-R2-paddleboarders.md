# ASTRA-R2: stand-up paddleboarders on the 3D beach (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go: "All right, go ahead"
(12 Dec 2026).

Read first: `AGENTS.md` (this repo) and `../standby/AGENTS.md` (standing rules and the design workflow: research
online first, ImageGen drafts, Blender, independent review), the end of `PROGRESS.md`, `NOTES-M44.md` (the 3D beach)
and the boombox job `NOTES-M37.md` (how a beach prop was designed, built and wired last time). Since 12 Dec 2026 the 3D
club (`club/3d-test.html` + `club/3d-*.js`) is the default club page; the beach is `club/3d-beach.js`,
`club/3d-beach-life.js`, `club/3d-shows-beach.js`, model `club/art/beach3d-a/`, pack `club/art/beach-j/`.

## The owner's request

"Make with Astra a new animation ... so also emotes can go ... paddle surfing, this thing when they're standing on the
board and they're paddling, and they can go around much deeper and go back and forth the whole space of the sea area."

So: some beach chatters (their emote cutouts, name boxes and admission rings as usual) take a stand-up paddleboard
out: they stand on the board with a paddle, paddle stroke by stroke, and cruise back and forth across the whole sea,
further out than the waders. A few at a time (you propose how many and how often, so it adds life without crowding
the sea), they come back to the shore and walk off the board at the end. They pass the party yacht's lane without
overlapping it badly, and the ending (stream-ending video) and Restart the scene clear them like the other beach
actors.

Separate fix Claude is making on `main` at the same time: waders will only stand at the shoreline with about 1/4 of
their height under water. Paddleboarders are the ones who go deep.

## Workflow (required, in order)

1. **Research** online: photos of stand-up paddleboarding (the board from above and from a 3/4 view, the paddle, the
   rider's stance and stroke, boards at night/sunset on calm water, how a board sits in the water and its wake). Start
   with a Google Images search of the owner's words "paddle surfing" and of "stand up paddle board". Link sources in
   the notes.
2. **ImageGen draft** from those references, framed like the beach's fixed camera (the beach view of the 3D page) and
   matching its look (pixel-art beach at sunset/night, exaggerated reflections). One image, a board with a rider-sized
   placeholder and paddle at the size it has on screen.
3. **Blender**: build the board and paddle (and the stroke animation frames, wake/ripple) as an editable model, render
   the sprites from the beach camera and light, and wire them into the 3D beach. Editable `.blend` delivered.
4. Three labeled images in `qa-out/sup-compare.png`: **1. the beach today** (same spot, no board), **2. the ImageGen
   draft**, **3. the Blender result in the page** with a real chatter on the board. Plus a short video of a rider going
   out, paddling across and coming back.
5. An independent Opus reviewer compares 3 with 2 at room size; Claude relays its points to you in this session; fix
   and render again until it passes.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/r2`, branch `astra-r2`. Edit only files there (Blender
  working files under `wt/r2/blender-r2/`, ignored). Commit your own changes when they work if the sandbox lets you
  (`git add` exact files, never `-A`); if git refuses, leave them for Claude and say so. Don't push, merge or touch
  `main` or the other worktrees (`wt/r1`: Astra re-baking the club sign and dance floor; `wt/r3`: Astra fixing layering,
  the club-to-beach transition, the trip back and routing in `club/3d-*.js`).
- New art: `club/art/sup-a/` (sprites, manifest with SHA-256). Code: prefer a new module (`club/3d-sup.js`) plus small
  hooks tagged `R2` in `club/3d-beach.js` / `club/3d-test.js` / `club/3d-test.html`. In `club/3d-beach.js` Claude is
  changing the waders' depth and the stream-ending title (`stepTitle`) and R3 the trip back to the club: keep your hooks
  small and away from those. An off switch: `?sup=0`.
- Don't change regular-club files (`club/index.html`, `club/beach.js`, ...) or `club/control.html`.
- Test output: `wt/r2/qa-out/` (ignored). Notes: `wt/r2/NOTES-R2.md` (committed). Don't edit `PROGRESS.md`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18787` from the worktree (ports 18787-18789 are
  yours; never touch 18770, 18765, 18790, 18778 or other ports). Page `http://127.0.0.1:18787/?everyone=1`; panel
  `POST /ctl/cmd {cmd:'beach'}` takes the room to the beach. **Real chat only**, never `?demo=1` or synthetic chat.
- Headless Edge only (`tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout, env `BASE`, `PAGE`,
  `QUERY`; `MSYS_NO_PATHCONV=1` in Git Bash). FFmpeg: `logs/m07/tools/ffmpeg.exe` (main checkout). Frames show real
  chat: never commit them.
- `node --check` every changed file; zero page errors; report the frame cost with and without `?sup=0`.
- GPU (RTX 3050, shared): before a Blender render check `nvidia-smi` for another `blender.exe` (the R1 job may bake);
  wait for it rather than running at the same time.
- No computer use, no owner apps. Stop your own servers, Blender and headless browsers by exact PID (never
  `taskkill /T`); check none are left on 18787-18789.
- Codex weekly usage: stop at a clean point at 90% used.

## Deliverable

`club/art/sup-a/`, `club/3d-sup.js` + hooks on branch `astra-r2`, the `.blend`, the three-image compare and the video,
`NOTES-R2.md` (sources, ImageGen prompt, build, how often riders go out, frame cost, what is open). End with one line:
`STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
