# ASTRA-U1: party lights for the dance floor (13 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's list item 11
(`briefs/QUEUE-12dec-owner-list.md`), owner: Astra "should be in charge of making some really cool effects for the dance
floor, and it would look like a really noticeable button on the control panel that says something like activate dance
floor ... I think Astra is really good at doing this graphic stuff."

## The idea (owner's words)

"The streamer starts playing music, they put the lights on, and every chatter starts typing dancing emotes, and the
lights flash because the streamer pressed the button, and all the dancing emotes go to the dance floor because they're
dancing emotes."

## What to build

1. **A big, noticeable control-panel button** (`club/control.html`), e.g. "Activate the dance floor" / "Lights on",
   that toggles a party-lights mode on until pressed again (a saved setting in `club/server.mjs`, e.g. `partyLights`,
   default off; the button shows clearly when it's on). The old music switch is gone on purpose: no sound, ever.
2. **Really cool dance-floor effects in the 3D club** while it's on: the dance floor tiles chasing and pulsing, the
   club's moving/truss lights sweeping, the mirror ball's dots spinning across the room, light washing the crowd, all
   with the club's exaggerated reflections. It must read clearly at stream size, stay tasteful (no full-screen strobe:
   no fast full-frame flashing, keep it safe for viewers), and keep 30 fps at 1080p.
3. **At the beach** (when the room is there): the same mode at the bonfire and the boombox (fire flaring, boombox
   lights, a light show over the party ring) in the beach's look.
4. **Dancers go to the floor**: while it's on, everyone who types a dancing emote (the crowd's own dancer rule,
   `isDancer`) heads to the dance floor (the bonfire ring at the beach) and dances; others behave as usual.
5. Shows and Quickdraw keep working; party lights pause for Quickdraw's own lights and come back after.

Design workflow (required): research real club dance-floor and light-show photos and videos (LED floors, moving heads,
mirror balls, Miami clubs) first and link them; an ImageGen draft of the club at the room camera with the lights on;
build it (page/shader work, Blender only if you need new art); three labeled images (today / draft / result) and a
real-time video of switching it on and off with real chat. An independent Opus reviewer compares result vs draft at
room size; Claude relays its points; fix until it passes. Report frame cost on and off (uncapped + 30 fps cap).

Worktree `wt/u1`, branch `astra-u1`, ports 18780-18782.

## Where you work (common to U1-U3)

- Read first: `AGENTS.md` (this repo), `../standby/AGENTS.md`, the end of `PROGRESS.md`, `briefs/QUEUE-12dec-owner-list.md`.
  The 3D club (`club/3d-test.html` + `club/3d-*.js`) is the default page; the stream ending is live WebGL
  (`club/3d-ending.js`). Don't change regular-club files (`club/index.html`, `club/beach.js`, `club/beach-shows.js`).
- Your worktree `wt/<job>` on branch `astra-<job>` (lowercase job name). Edit only there. Commit if the sandbox lets you
  (`git add` exact files, never `-A`); if git refuses, leave the changes for Claude and say so. Don't push or merge.
- Three Astra jobs run at once (U1 party lights, U2 yacht/trip/limbo/sunset, U3 street reflections) and Claude edits
  `club/3d-crowd.js` (the DJ sheep welcome, Dear Leader, supporters' name tags) and `club/3d-test.js` `stepDecals`
  (seated rings) on main. Keep your hooks small and tagged with your job name, so the branches merge cleanly.
- Real chat only (`?everyone=1`), never `?demo=1`; panel commands via `POST /ctl/cmd` and `/ctl/settings`. Server:
  `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs <your port>` from the worktree. Never touch 18770, 18765,
  18790, 18778 or another job's ports. Headless Edge only via `tools/edgeguard.mjs` (driver `drafts/q1/drive.mjs` in the
  main checkout; `MSYS_NO_PATHCONV=1` in Git Bash).
- **Videos for the owner are recorded in real time** (driver `rec.start()` / `rec.stop('name.mp4')`, frames at their real
  timestamps). Never step a fake clock for owner videos: DGG emotes animate on the browser's real clock and race ahead.
- GPU (RTX 3050, shared): check `nvidia-smi` for another `blender.exe` before rendering or timing; wait for it.
- No computer use, no owner apps. Stop your own servers and browsers by exact PID (never `taskkill /T`).
- Codex weekly usage: stop at a clean point at 90% used.
- Notes in `NOTES-<JOB>.md` (committed); test output in `qa-out/` (ignored, real chat: never commit frames).
  Don't edit `PROGRESS.md`. End with one line: `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
