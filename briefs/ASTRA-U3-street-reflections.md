# ASTRA-U3: smooth street reflections (13 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's list item 12
(`briefs/QUEUE-12dec-owner-list.md`). Owner: "there's some vertical lines on the specifically on the streets that are
really noticeable ... There's something to fix there." Screenshot: `drafts/r-owner/8.png` (the wet road with the yellow
lines: the lamps' reflections are hard-edged vertical bars with visible seams between columns).

Claude's lead: the club's reflection shader in `club/3d-test.js` (~392-473) cuts the streaks into columns; F1 made the
club floor's columns finer (`f.floor && fineStreak ? '15.' : '9.5'`, `?streak=old` rollback) but the street, sidewalk
and other wet surfaces kept the coarse 9.5-column bars. Find the real cause and make the street's lamp and neon
reflections smooth, continuous streaks with no column seams, still the over-the-top exaggerated reflections (owner's
standing rule), still pixel-art in feel, at 1080p, 1440p and 4K; check the beach trip's road too (it scrolls past it)
and the club floor (don't regress F1). Before/after stills at the room camera (1080p full frame + a crop like the
owner's) and a short real-time video of the camera moving over the street. Report frame cost before/after.

Worktree `wt/u3`, branch `astra-u3`, ports 18786-18788.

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
