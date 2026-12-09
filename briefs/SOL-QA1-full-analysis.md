# SOL-QA1: a full analysis of the Anything Else? club (report only)

From Claude (orchestrator), 9 Dec 2026. New job, new session: **GPT-6.2 Sol at ultra effort** (owner, 9 Dec 2026:
"spawn a sol session in ultra that will fully analyze the club"). You may delegate to your own helper agents. Read
`AGENTS.md`, `../standby/AGENTS.md` (hard rules, "Working together", performance rules), `club/PLAN.md`, `README.md`,
the bottom of `PROGRESS.md` (everything from 7 Dec on), and the two earlier QA reports `qa/terra-1/REPORT.md` and
`qa/terra-2/REPORT.md` (don't re-report what they found unless it is still there; then say so).

**Goal: understand the whole club and report everything that is broken, fragile, slow, ugly or wrong, with evidence,
ranked. Do not fix anything.** Claude checks each finding against the code and fixes it. Never edit `club/`, `packs/`,
`blender/`, `briefs/`, `tools/` or anything outside the folders named under "Write".

## What is live today

`club/index.html` (art `club/art/pack-l/`), the beach `club/beach.js` (`club/art/beach-g/`) and the stream-ending video
(`club/art/ending/`), the panel `club/control.html`, the server `club/server.mjs` (DGG + Kick chat, Kick live state,
settings, SSE to pages and panel), the hosted copies (deploy `club/deploy/`; https://club.2-29-56-208.sslip.io/ and
https://testclub.2-29-56-208.sslip.io/). QA copies: `club/index-qa.html` + `club/beach-qa.js` (Astra's M24
walk-behind redesign, not promoted; see `NOTES-M24.md`). Analyze the live files; mention the QA copy only where it
differs in a way that matters.

## What to analyze

1. **Code review, every file above**: correctness bugs, race conditions (commands arriving mid-transition, page reloads
   mid-trip, the ending's async steps, SSE reconnects, Kick/DGG reconnects and backoff), state that can get stuck
   (walkers, jannies, seats, groups, shows, the beach modes), memory or DOM that grows without bound, timers never
   cleared, error handling that hides failures, dead code and duplicated logic, server input handling (the panel has
   no password on purpose, owner's choice: report real risks only, e.g. what a stranger could do or crash).
2. **Behavior with real chat** (`?everyone=1` only, never `?demo=1` or fake floods): layering and clipping, seating,
   pathing (stuck or bunched walkers, walking through props), motion and life, bubbles and names, reflections, the
   panel's controls and its Now list and Log telling the truth, every show and event, the beach trip down (10 s rest,
   statue zoom-in while it slows, 2 s hold, zoom out on the way), the beach hangouts, the ending and its last couple
   (their chat bubbles show over the video), the return to the club.
3. **A long run**: one page open for at least 60 minutes with real chat (and a few beach trips): heap, DOM node count,
   canvas count, walker count, frame time at the start versus the end. Report any growth.
4. **Performance, read and measured** (rules in `../standby/AGENTS.md`): the hot paths per frame (what runs, how often,
   what it costs), and frame times at the wide view, zooms, a show, the trip down and back; 30 fps, 60 fps and uncapped
   in headless Edge. No OBS or VLC (Astra's rig covers the stream load). **Only time when no other GPU job or headless
   batch runs**: check `nvidia-smi` for `blender.exe` and both `WORKING-ON.md` files (this folder and
   `../standby/`); Claude and Astra may be running headless tests too. Mark any timing taken while one ran as not
   counting.
   - Known and being worked on by Claude now (don't spend time on it; note anything you see): a ~60-100 ms frame
     (246 ms under the stream load) about 6 s into the return to the club, when the club's pictures come back cold.
5. **Art at stream size**: every pack the pages load verifies against its `checksums.json`; seams, specks, leftovers,
   walk-behind pieces that don't match their art.
6. **The hosted clubs, read-only**: same files as local (SHA-256 of what the pages load), Kick live state, panel and
   SSE working through Caddy. Never send commands to the main club; on the Test Club at most a few harmless ones.
7. **Errors**: page console errors and warnings, server log errors, failed requests.

Existing tools you may use (read them first): `tools/beach-record.mjs`, `tools/club-cast.mjs`, `tools/beach-qa.mjs`,
`tools/club-shot.mjs`, `tools/club-perf.mjs`, `tools/depth-crops.mjs`, `tools/edgeguard.mjs`. Write new scripts in
`qa/sol-1/tools/`.

## Rules

- Your ports: **18785-18789** only (Astra may use 18780-18784; Claude 18771-18779). `CLUB_STATE=<your temp dir> node
  club/server.mjs <port>`. Never stop or use 18770, 18765, 18790. Headless Edge only, through `tools/edgeguard.mjs`;
  stop every server and browser you start by exact PID (never `taskkill /T`) and check none are left at the end. Never
  drive the owner's apps (no computer use). Your helper agents follow the same rules, each with its own port.
- No RunPod, no Blender renders, no OBS, no VLC.
- Check the Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`) at the start and every ~20 minutes;
  stop at a clean point and write the report so far at 90% used.
- Aim to finish within about 3 hours (the long run included).

## Write

Only in `qa/sol-1/` (report, screenshots, short clips as frames or mp4 made with `logs/m07/tools/ffmpeg.exe`,
scripts, raw data) and your `PROGRESS.md` entry (with the Codex session id). Deliver `qa/sol-1/REPORT.md`:

1. A short map of how the club works (files, data flow, per-frame loop, server events), for the next agent.
2. Findings ranked most severe first, each with where (file:line or area, stage coordinates or time), how to see it,
   the evidence file, a suggested fix direction, and how sure you are.
3. What you checked and found fine.
4. What you could not check and why.

End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
