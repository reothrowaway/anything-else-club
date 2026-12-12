# ASTRA-Q5A: the 3D club gets the four missing shows and three chat interactions (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go: "All" (12 Dec 2026), the
answer to "what should be fixed first" after the ASTRA-QA4 review of the 3D club.

Read first: `AGENTS.md` (this repo) and `../standby/AGENTS.md` (the standing rules), the end of `PROGRESS.md`, and
finding 2 plus the feature table of the QA4 report:
`C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/qa/astra-4/REPORT.md` (read-only; its pictures are next to it).

## Where you work

- Your worktree: `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/q5a`, branch `astra-q5a`. Edit only files in
  this worktree. Commit your own changes on this branch when they work (`git add` the exact files, no `-A`); do not
  push, do not merge, do not touch `main` or the other worktree (`wt/q5b`, a second Astra job fixing bugs at the same time).
- Test output (frames, videos, logs): `wt/q5a/qa-out/` (ignored by git). Frames show real public chat: never commit them.
- Notes: `wt/q5a/NOTES-Q5A.md` (committed). Do **not** edit `PROGRESS.md`; Claude writes that entry.
- The club models `club/art/club3d-b/` and `club/art/beach3d-a/` were copied into the worktree (not in git). Leave them.

## What to build

The 3D page (`club/3d-test.html`, `club/3d-test.js`, the `club/3d-*.js` modules) answers `unknown show` for four
shows the regular club has, and lacks three chat interactions. Port them from the regular club, with the same
behaviour, triggers and timing, into the 3D page:

1. **Conga** (club): PepoTurtle leads the line, dancers can join; dance combo joins. Regular: `club/index.html`.
2. **Janny spill** (club): slip, wet-floor sign, a janny reserved for the cleanup, then cleanup. Regular:
   `club/index.html:2989–3152,3331–3336`.
3. **Party yacht** (beach): deck passengers and wake, sailing past. Regular: `club/beach.js:2039–2071` and around.
4. **Coconut cart** (beach): vendor, queue, cart stops, blocking. Regular: `club/beach.js:1822–1842,2030–2071`.
5. **Named walk-over talks**: a chatter who names another chatter walks over to them, as in the regular club.
6. **Janny calls**: chat calling a janny brings one over, as in the regular club.
7. **The crowd ball on the beach**: the second beach ball on a combo or burst (`club/beach.js:1439–1562`); the
   volleyball already works and stays.

Also: the panel's show list and help (`club/control.html:111–120,407–433`, shared by the regular club and 3D) must
describe the Quickdraw vote correctly (30-second chat vote, PARDNER vs YEEHAW, coin flip on a tie), and no 3D reply may
be `unknown show` for a show the panel offers. If a request truly can't run (wrong place, show busy), reply with the
reason, as the regular club does.

Rules for the port:
- **Take it from the regular club**: port its own code and behaviour first and change only what 3D needs (the 3D
  actors, the 3D camera and director, the mirror/reflection pieces, beach vs club place). Don't reinvent.
- These shows run in the automatic show rotation, from the panel's buttons and from the chat combos, as in the regular
  club. Interrupts, restart and the beach trip must clean them up (no leftover actors, signs, carts or boats).
- Keep the look: 960x540 native pixels, nearest-neighbor 2x, exaggerated reflections, the existing mascots, jannies as
  cpMOP penguins, name boxes blue (DGG) / green (Kick), source-qualified chatter keys and the mod branch untouched.
- Put the bulk of the new code in a new module (for example `club/3d-shows2.js`; the deploy copies every
  `club/3d-*.js`). Keep edits to `3d-crowd.js`, `3d-test.js`, `3d-beach.js` and `3d-beach-life.js` to small, marked
  hooks (comment tag `Q5A`). The other job edits `3d-crowd.js` near `restartScene()` (lines ~1790–1799) and the aura
  (~2054–2157), `3d-test.js` (camera, ending, shaders), `3d-quickdraw.js` and `3d-mirror.js`: stay out of those
  regions so the two branches merge cleanly.
- Do not change `club/index.html`, `club/beach.js` or other regular-club files, except the panel help text in
  `club/control.html`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18780` from the worktree (ports 18780–18784 are
  yours; 18785–18789 belong to the other job; never touch 18770, 18765, 18790 or 18778). It reads real DGG and Kick chat.
- Page: `http://127.0.0.1:18780/club/3d-test.html?everyone=1`. **Real chat only**, never `?demo=1`, no synthetic chat.
  Panel commands go through the server's control endpoints, as `control.html` does.
- Headless Edge only, through `tools/edgeguard.mjs`. A ready driver with frame capture and recording:
  `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/drafts/q1/drive.mjs` (env `BASE`, `PAGE`; in Git Bash set
  `MSYS_NO_PATHCONV=1` or `PAGE=/club/...` turns into a Windows path). FFmpeg: `logs/m07/tools/ffmpeg.exe` in the main
  checkout.
- For each of the seven items: record one video of the whole event at 1920x1080 from the page with real chat, regular
  club next to 3D is welcome but not required, plus `node --check` on every changed file and zero page errors in the
  console. Run each show from the panel, once through the automatic rotation if it comes up, and once interrupted by
  Restart.
- No computer use, no owner apps. Stop your own servers and headless browsers by exact PID when done (never
  `taskkill /T`), and check none are left on 18780–18784.
- Codex weekly usage: stop at a clean point at 90% used.

## Deliverable

Commits on branch `astra-q5a`; `NOTES-Q5A.md` with what changed (files, hooks), what was checked (with the video file
names in `qa-out/`), and what is open or unverified. End with one line:
`STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
