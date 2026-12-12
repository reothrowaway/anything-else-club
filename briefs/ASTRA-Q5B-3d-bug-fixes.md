# ASTRA-Q5B: fix the seven 3D club bugs from the QA4 review (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go: "All" (12 Dec 2026), the
answer to "what should be fixed first" after the ASTRA-QA4 review of the 3D club.

Read first: `AGENTS.md` (this repo) and `../standby/AGENTS.md` (the standing rules), the end of `PROGRESS.md`, and
section 2 of the QA4 report: `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/qa/astra-4/REPORT.md` (read-only;
its pictures and `live/` records are next to it). Claude checked each finding against the code and the pictures; all
hold.

## Where you work

- Your worktree: `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/q5b`, branch `astra-q5b`. Edit only files in
  this worktree. Commit your own changes on this branch when they work (`git add` the exact files, no `-A`); do not
  push, do not merge, do not touch `main` or the other worktree (`wt/q5a`, a second Astra job porting the missing shows
  at the same time).
- Test output (frames, videos, logs): `wt/q5b/qa-out/` (ignored by git). Frames show real public chat: never commit them.
- Notes: `wt/q5b/NOTES-Q5B.md` (committed). Do **not** edit `PROGRESS.md`; Claude writes that entry.
- The club models `club/art/club3d-b/` and `club/art/beach3d-a/` were copied into the worktree (not in git). Leave them.

## What to fix (report section 2; numbers as in the report)

1. **First ending**: on the first End the stream after a page load the beach washes out, then the whole background is
   black behind the chatters for about a second before the movie plays. Prime and confirm the video texture upload
   before the fade, and keep the beach marker / color space consistent through the blend so the fade is a clean
   cross-fade. Check cold (fresh load) and repeat endings, and the loop handoff.
3. **Wheel zoom** (director off) must zoom on the current shot, not slide to another place; bound it to the covered
   scenery (no purple void, pale blocks or road markings past the set at minimum zoom) and clear it on Wide.
   Overlays (names, bubbles, masks, decals, event art) must stay on their actors at every zoom.
4. **Restart the scene** must reset the whole camera (fly, orbit, look, wheel zoom, view offset) before it replies
   "camera wide"; use the same reset on scene catch-up.
5. **Beach colors**: beach props (frisbee, volleyball, flag, paddler, tower actor) must match the regular beach's
   colors; Dear Leader's beach arrival keeps the gold tint and a soft glow, no pale hard-edged disk. Compare sampled
   pixels against the regular page at the same moment.
6. **Beach Quickdraw board**: both portraits centered and complete on the beach, as in the club (`boardIcons()` for the
   beach too, with a retry if a texture is late). Check both sides at 960x540.
7. **Palm specks**: no light dots along frond and plant edges at the monument stop on the trip.
8. **D, F, R during the Quickdraw camera move**: one key press interrupts the move and also does what the key does
   (D toggles the director, and so on), as outside the move.

Rules:
- Change only what each fix needs. Keep the look: 960x540 native pixels, nearest-neighbor 2x, exaggerated reflections,
  full render resolution (rule 3 in `../standby/AGENTS.md`); a fix must not lower resolution or quality.
- Files: `3d-test.js`, `3d-beach.js`, `3d-mirror.js`, `3d-quickdraw.js`, and in `3d-crowd.js` only `restartScene()`
  (~1790–1799), the key branch (~962–971) and the aura (~2054–2062, 2143–2157). The other job adds hooks to
  `3d-crowd.js` near the show dispatch (~1819–1825) and combos (~1648–1677, 1848–1862), `3d-beach-life.js` and a new
  module: stay out of those regions so the two branches merge cleanly. Tag your edits with a `Q5B` comment.
- Do not change regular-club files (`club/index.html`, `club/beach.js`, …) or `club/control.html`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18785` from the worktree (ports 18785–18789 are
  yours; 18780–18784 belong to the other job; never touch 18770, 18765, 18790 or 18778). It reads real DGG and Kick chat.
- Page: `http://127.0.0.1:18785/club/3d-test.html?everyone=1`. **Real chat only**, never `?demo=1`, no synthetic chat;
  `?qdtest=1` (labeled test votes, owner-approved) is allowed for Quickdraw only.
- Headless Edge only, through `tools/edgeguard.mjs`. A ready driver with frame capture and recording:
  `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/drafts/q1/drive.mjs` (env `BASE`, `PAGE`; in Git Bash set
  `MSYS_NO_PATHCONV=1` or `PAGE=/club/...` turns into a Windows path). FFmpeg: `logs/m07/tools/ffmpeg.exe` in the main
  checkout.
- For each fix: the same reproduction as in the report, before (from `main`, or the report's own frames) and after,
  as one paired still or, for 1, 3, 4 and 8, a short video. `node --check` every changed file; zero page errors.
- No computer use, no owner apps. Stop your own servers and headless browsers by exact PID when done (never
  `taskkill /T`), and check none are left on 18785–18789.
- Codex weekly usage: stop at a clean point at 90% used.

## Deliverable

Commits on branch `astra-q5b`; `NOTES-Q5B.md` with, per fix, what changed (file:line), the before/after evidence file
names in `qa-out/`, and what is open or unverified. End with one line: `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
