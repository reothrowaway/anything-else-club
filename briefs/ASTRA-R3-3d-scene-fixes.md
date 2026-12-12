# ASTRA-R3: five fixes in the 3D club and beach from the owner's test (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go: "All right, go ahead"
(12 Dec 2026, after listing these while testing the hosted 3D club).

Read first: `AGENTS.md` (this repo) and `../standby/AGENTS.md` (standing rules), the end of `PROGRESS.md`. Since
12 Dec 2026 the 3D club (`club/3d-test.html` + `club/3d-*.js`) is the default club page everywhere; the regular club
(`club/index.html`, `club/beach.js`) is kept only for reference. Don't change regular-club files.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/r3`, branch `astra-r3`. Edit only files there.
  Commit your own changes on this branch when they work if the sandbox lets you (`git add` exact files, never `-A`);
  if git refuses (index.lock in the main `.git`), leave them uncommitted and say so: Claude commits them. Don't push,
  merge or touch `main` or the other worktrees (`wt/r1`: Astra re-baking the club sign and dance floor; `wt/r2`: Astra
  designing a stand-up paddleboarder for the beach; Claude is also editing `club/3d-emotes.js`, `club/3d-beach.js`
  wading and the stream-ending title, `club/beach-shows.js` and `club/control.html` on `main`).
- Test output: `wt/r3/qa-out/` (ignored). Frames show real public chat: never commit them.
- Notes: `wt/r3/NOTES-R3.md` (committed). Don't edit `PROGRESS.md`.
- The owner's screenshots: `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/drafts/r-owner/` (read-only):
  `2.png` lifeguard, `3.png` LED board, `4.png` bottom-left of the club.

## What to fix (owner's words in quotes)

1. **Pedicab and car in the club-to-beach transition.** "On the transition between the club and beach you can see
   some baked in this bike tricycle thing, and also a car on the top left ... they don't look good. They should not be
   there." His crop shows an orange-roofed pedicab standing still on the wet road just right of the crosswalk, with its
   reflection, during the trip. First find out what it is: a piece baked into a picture the trip shows (the beach pack
   `club/art/beach-j/`, the club model's bake, the sunset picture) or the traffic in `club/3d-life.js` (stepTraffic:
   car, taxi, scooter, police, pedicab) parked, frozen or drawn into the trip's picture. Then remove both from the
   transition the right way (traffic: no parked/frozen vehicle in the trip; baked: paint it out in a new pack folder,
   the old one kept as rollback, manifest + SHA-256 updated). Live traffic driving on the road in the club view stays.
2. **Lifeguard behind the railing.** "The lifeguard emote at the right side of the railing. That right part goes over
   the emote. It should be the other way." (`2.png`). The lifeguard must be drawn in front of the tower's railing.
3. **LED board corner.** "The sign is a little bit scuffed because the lower right corner has like some layering
   issues" (`3.png`: the board's magenta frame under "Anything else?", lower right). Find what draws over or under it
   wrongly and fix it.
4. **Sweep for the same kind of layering bug**: anything drawn over an emote that should be behind it (or the reverse),
   in the club, on the trip and at the beach, at the room's own camera. Fix what you find; list it.
5. **Back-to-club timing.** "On the back to the club animation ... the camera is way too fast for the chatters. The
   camera arrives like 5 seconds before the chatters actually walk all the way there." Line up the chatters' walk back
   with the camera move so the room isn't empty-then-filling when the camera lands (owner earlier: walk, not run, not
   all at once; keep that feel; stragglers after landing are fine, a crowd arriving 5 s late is not). Measure before/after:
   seconds between the camera landing and most (say 80%) of the returning chatters being in the club.
6. **Bottom left of the club.** "Emotes either getting stuck there or they can go somewhere in there. I think that
   before there was an entrance there, but ... we removed it, but they still get kind of stuck ... when returning from
   the beach" (`4.png`: chatters bunched by the coconut cart and the left wall). Find the stale route/door point and
   send returning chatters through the current way in; nobody walks into the wall or waits there.

Rules:
- Change only what each fix needs. Keep the look (exaggerated reflections, full render resolution; a fix must not
  lower resolution or quality). Tag your edits with an `R3` comment.
- Files: `club/3d-*.js`, `club/3d-test.html`, and a new art folder if fix 1 needs one. In `club/3d-beach.js`, Claude is
  changing the wading depth (waders' sink depth and their ring at the waterline) and the stream-ending title
  (`stepTitle`, ~1961-1990): stay out of those two places. Don't touch `club/control.html`, `club/beach-shows.js`,
  `club/3d-emotes.js`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18780` from the worktree (ports 18780-18783 are
  yours; never touch 18770, 18765, 18790, 18778 or other ports). Real DGG + Kick chat.
- Page: `http://127.0.0.1:18780/?everyone=1`. **Real chat only**, never `?demo=1` or synthetic chat. Panel commands
  (`POST /ctl/cmd` `{cmd:'beach'}`, `{cmd:'club'}`, `{cmd:'restart'}`) drive the trip.
- Headless Edge only, through `tools/edgeguard.mjs`; ready driver `drafts/q1/drive.mjs` in the main checkout (env
  `BASE`, `PAGE`, `QUERY`; set `MSYS_NO_PATHCONV=1` in Git Bash). FFmpeg: `logs/m07/tools/ffmpeg.exe` (main checkout).
- Each fix: a before (from `main`) and after still at the room's camera, or a short video for 1, 5 and 6.
  `node --check` every changed file; zero page errors.
- GPU: before any Blender render check `nvidia-smi` for another `blender.exe` (another Astra job may render); wait
  for it rather than rendering at the same time.
- No computer use, no owner apps. Stop your own servers and headless browsers by exact PID (never `taskkill /T`);
  check none are left on 18780-18783.
- Codex weekly usage: stop at a clean point at 90% used.

## Deliverable

Changes on branch `astra-r3` (committed or left for Claude), `NOTES-R3.md` with per fix: the cause, what changed
(file:line), before/after evidence file names in `qa-out/`, and what is open or unverified. End with one line:
`STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
