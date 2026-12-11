# OPUS-M44: 3D club, parity pass B (the beach trip, the beach and the stream ending)

For a **Claude Opus 5.5 subagent** (Codex weekly usage at 90%: the owner's rule, Opus does the work, Blender
included). Owner, 11 Dec 2026, goal: "reach full parity" between the live 3D club page (`club/3d-test.html`) and the
normal club page. Pass A (M43, `NOTES-M43.md`) ported everything the normal page does in the club room. This pass ports
what `club/beach.js`, `club/beach-shows.js` and `club/beach-life.js` do: the panel's `beach`, `club` and `ending`
commands.

Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, the page modules `club/3d-*.js` (existing or
new, e.g. `club/3d-beach.js`), a new model folder `club/art/beach3d-a/`, `blender/m44/`, `drafts/3d-test/parity-b/`
and `NOTES-M44.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M43.md`,
`NOTES-M42.md`, `NOTES-M36.md` ("Real-time club export": how the club was exported) and the beach notes as needed
(`NOTES-M17.md` to `NOTES-M34.md`, and `club/art/beach-j/manifest.json`, `scene.json`) first. Back up every page file
you change to `logs/*.bak-before-m44` before the first edit.

## What the normal page does (read `club/beach.js` top to bottom; this is the spec)

One tall scene: the club (stage y 0-1079), below it the park strip and the beach (the beach pack, stage y 1080-2687).
`beach`: the first chatters set off while the camera rests on the club, the camera scrolls down in two legs with a hold
and a zoom at the monument, night turns to the banner sunset during the scroll, chatters keep trickling down onto the
sand and go to the beach's activity spots (bonfire ring, towels lying down, umbrellas, volleyball rally over the net,
waders cut at the waterline with ripple rings, frisbee, the boombox dancers, the lifeguard on the tower with
binoculars, jannies on sand patches), the beach life (`beach-life.js`: gulls, pelicans, oats, the party yacht etc.), the
beach shows (`beach-shows.js`, the bonfire party M34 if live). `club`: the same back up. `ending`: the pre-rendered
stream-ending video (`club/art/ending/`) starts on the live beach view and chatters are drawn over it from its
per-frame spot table.

## Do

1. **The beach in 3D.** Export the scene the live beach pack (`beach-j`) was rendered from (park strip, monument, sand,
   water, tower, umbrellas, towels, bonfire, net, palms with the M30/M32 species, the club at sunset as seen from the
   beach) to a binary glTF in `club/art/beach3d-a/`, in the **same world coordinates as the club model** (club3d-b) so
   the club and the beach are one continuous 3D world, with the beach pack's camera(s) in a `camera.json` (the landing
   view, the monument stop, and how stage y maps to camera position for the scroll). Follow the M36 export rules
   (named nodes, baked colour/emission for real time, size note, a reprojection check of known beach spots from
   `beach-j/scene.json` against the plates, aim < 4 px). Work on copies of the .blend files (never save over the
   originals); Blender in the background (`-b`), local GPU, `nvidia-smi` check for another `blender.exe` first and a
   `WORKING-ON.md` line while it runs.
2. **The look** of the beach in 3D, matched to the beach pack's plates at the landing view the way passes 1-5 matched
   the club (night and sunset; the sunset crossfade during the scroll; reflections on wet sand and water; bonfire).
3. **The trip**: the `beach` and `club` commands (panel / server control endpoint, as the normal page receives them):
   the camera's two-leg scroll with its hold and monument zoom, timings from `beach.js`, chatters setting off on its
   schedule and walking the real route (stairs, ladder, park, sand) in 3D, arrivals while at the beach coming onto the
   sand from either end or down the ladder, over-the-limit walkers leaving by the nearer end, the club drawing cheaply
   while off screen.
4. **The beach's behaviour**: every activity, actor and show listed above, ported from `beach.js`, `beach-life.js`,
   `beach-shows.js`, with their switches.
5. **The ending**: the `ending` command plays the same video (`club/art/ending/`) the same way, with chatters drawn from
   its spot table, and returns to the live 3D view afterwards as the normal page does.

## Deliver

- Captures from the page camera at the club, mid-scroll, at the monument and at the beach landing (empty and with real
  chat), plus 100 frames through a full `beach` trip and back, and frames through an `ending`, in
  `drafts/3d-test/parity-b/`; the matching normal-page captures for comparison (the normal page on 18778 `/`, same
  commands).
- `NOTES-M44.md`: a parity table (feature, normal page, 3D: done / partial / not possible, how checked), what still
  differs, the model's size and reprojection table, draw calls and an uncapped frame-rate reading at the beach with real
  chat, memory cost.

## Must stay the same

- Everything pass A and earlier built (look, camera registration at the club, keys, switches, chat rules, name boxes,
  bubbles). Real chat only (never demo or synthetic chat). Free fly (Tab) works on the beach too.
- Don't touch `club/index.html`, `club/index-*.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`, `shared/`,
  existing `club/art/*` folders, `blender/m*` originals (read freely). The panel's settings and commands on 18778 belong to
  the local test server; send a beach trip only there, and put the room back afterwards. No commit, push or deploy.
- Light enough for the stream PC (RTX 3050, OBS at 30 fps); the deploy bundle grows by the beach model: keep it under
  45 MB and say its size.

## Rules

- Use Claude's test server on **18778** (don't stop it). Headless Edge only through `tools/club-shot.mjs` or your own
  script with `tools/edgeguard.mjs`; no visible windows, no driving other apps. Leave nothing running (exact PIDs, never
  tree kill). Other sessions run their own servers, Edge and Blender: don't touch them.
- Text files LF. Don't re-save art or manifests by hand.
- A big pass: model first, then the trip, then behaviour, then the ending. If you must stop, stop at a clean point with
  the page working and the parity table filled in.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
