# ASTRA-U2: yacht, trip zoom, limbo lean, "Sunset" both ways (13 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's list items 1-6
(`briefs/QUEUE-12dec-owner-list.md`, owner's words there).

1-3. **Party yacht** (`club/3d-shows-beach.js` ~341-450, `yachtRun` / `yachtBoard` / `yachtOff`): when the panel plays it
   (Yacht button or Play it now), it spawns at once at the bottom left and sails all the way to the right. No camera
   zooms or peeks for it. Riders on deck: duplicates of chatters already in the scene or new copies (your choice); no
   one walks to the bottom left to board, no gathering, no waiting for the paddleboarder's turn (keep the boards out of
   its lane some other way). The timer version behaves the same.
4. **Trip zoom**: on the club-to-beach trip, the zoom in on the Dear Leader statue at the monument stop is 50% more than
   now (`club/3d-beach.js` STATUE ~56-57 and the trip camera ~1689). Keep the move smooth (no speed or turn jumps;
   check per frame) and the trip back consistent.
5. **Limbo**: the chatter's lean back happens twice (approaching, then again at the bar). Make it once, as they pass
   under the bar, in the club and at the beach.
6. **"Sunset" both ways**: rename the panel's "End the stream" to "Sunset" (button, help text, "The ending's title"
   label, show list) and add a button that plays it in reverse back to the beach. The live WebGL ending supports it:
   `Beach.ending.play(-1)` lands back on the live beach with chatters at their spots (see `club/3d-ending.js`,
   NOTES-E1). Add a panel command for it (e.g. `cmd: 'unsunset'`/`'sunsetBack'`) in `club/server.mjs` if commands are
   whitelisted, wire it in `club/3d-beach.js`, and make "Back to the club" from the sunset still work. Record a
   real-time video of sunset forward then back.

Check each with real chat; a short real-time video for 1-3, 4 and 6, before/after stills for 5.

Worktree `wt/u2`, branch `astra-u2`, ports 18783-18785.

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
