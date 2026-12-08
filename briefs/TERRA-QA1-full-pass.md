# TERRA-QA1: a full QA pass of the Anything Else? club (report only)

From Claude (orchestrator), 8 Dec 2026. New job, new session: **GPT-6.1 Terra at ultra effort** (owner's choice for
this one job, 8 Dec 2026; it may delegate to its own helper agents). Read `AGENTS.md`, `../standby/AGENTS.md`
(hard rules, "Working together", performance rules), `club/PLAN.md` and the bottom of `PROGRESS.md` (everything that
changed on 7-8 Dec 2026).

**Goal: find what is broken, ugly or wrong, with evidence. Do not fix anything.** Claude checks each finding and fixes
it. Never edit `club/`, `packs/`, `blender/`, `briefs/` or anything outside the folders named under "Write".

## What to check

The club page (`club/index.html`, art pack `club/art/pack-k/`, beach `club/beach.js` + `club/art/beach-e/`), its
control panel (`club/control.html`) and server (`club/server.mjs`), on a local test server and read-only on the
hosted Test Club. All with **real chat** (`?everyone=1`): never `?demo=1`, never fake chat floods.

1. **Layering and clipping**: chatters drawn in front of things they should be behind or the other way round (walls,
   rails, palms, lamps, tables and stools, bar, booths, stairs, the beach's umbrellas, fire ring, tower, net);
   chatters walking through props or off the floor; seated chatters (bar stools with a free stool between, the front
   high tables, booths, the beach fire logs) sitting right. Wide view and zoomed (the director follows people).
2. **Motion and life**: palms (indoor still, outdoor each in its own wind), flags, lights (nothing that blinks dark by
   mistake), doors, traffic, mascots, jannies (mopping in the club; on the beach the panel's number, walking about),
   drinks, bubbles and names, reflections (no gap under the emote, no stripes).
3. **Shows and the panel**: every panel control and event (dance party, limbo pole blocking, fight, quickdraw,
   reeducate, Dear Vice Leader, tests, camera buttons, names always/auto/never, settings) on the local server; the
   panel's Now list and Log must tell the truth (pages, background tabs, answers). On the hosted **Test Club** only,
   read-only checks plus at most a few harmless commands; never send commands to the main club.
4. **The beach**: the trip down and back (camera, sunset crossfade, chatters walking), new chatters arriving straight
   onto the sand, hangouts (fire ring, volleyball rally with the ball, towels, waders cut at the waterline with
   ripples), the quietest walking off when full, the lifeguard turning with its binoculars, the stream-ending video
   (`ending` command) and its chatter overlay.
5. **Art packs**: every staged pack verifies against its `checksums.json`; obvious art defects at stream size (seams,
   specks, leftovers, mismatched walk-behind pieces).
6. **Performance** (by the rules in `../standby/AGENTS.md`): frame times at the wide view, during camera zooms, the
   beach trip down and back, and a show; 60 fps, 30 fps and uncapped. **Only time when no other `blender.exe` runs**
   (check `nvidia-smi` and `../standby/WORKING-ON.md`; another session's job may use the GPU); mark any timing taken
   while one ran as not counting.
7. **Errors**: page console errors and warnings, server log errors, failed requests.

Existing tools you may use (read them first): `tools/club-cast.mjs` (records what the browser composites),
`tools/beach-qa.mjs`, `tools/club-shot.mjs`, `tools/club-perf.mjs`, `tools/depth-crops.mjs`. Write new scripts in
`qa/terra-1/tools/`.

## Rules

- Test servers and browsers: your ports are **18780-18789** only (`CLUB_STATE=<your temp dir> node club/server.mjs
  <port>`). Never stop or use 18770, 18765, 18790 or Claude's 18771-18779. Headless Edge only, through
  `../standby/tools/edgeguard.mjs`; stop every server and browser you start by exact PID (never `taskkill /T`) and
  check none are left at the end. Never drive the owner's apps (no computer use).
- Your helper agents follow the same rules; give each its own port from your range.
- No RunPod, no Blender renders.
- Check the Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`) at the start and every ~20 minutes;
  stop at a clean point and write the report so far when 90% is used.
- Aim to finish within about 2 hours.

## Write

Only in `qa/terra-1/` (report, screenshots, short clips as frames or mp4 made with
`logs/m07/tools/ffmpeg.exe`, scripts) and your `PROGRESS.md` entry (with the Codex session id). Deliver
`qa/terra-1/REPORT.md`: findings ranked most severe first, each with where (file/area, stage coordinates or time),
how to see it, the evidence file, and how sure you are; then what you checked and found fine; then what you could not
check and why. End with a STATUS line.
