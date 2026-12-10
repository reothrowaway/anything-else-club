# TERRA-QA3: a full QA pass of the Anything Else? club after the Sol QA1 fixes (report only)

From Claude (orchestrator), 10 Dec 2026. New job, new session: **GPT-6.1 Terra at xhigh effort** (owner, 10 Dec
2026: "Another qa run by terra on xhigh this time"; it may delegate to its own helper agents). Read `AGENTS.md`,
`../standby/AGENTS.md` (hard rules, "Working together", performance rules), `club/PLAN.md`, the bottom of
`PROGRESS.md` (everything since 9 Dec 2026) and the earlier reports `qa/terra-1/REPORT.md`, `qa/terra-2/REPORT.md` and
`qa/sol-1/REPORT.md`.

**Goal: find what is broken, ugly or wrong, with evidence. Do not fix anything.** Claude checks each finding and fixes
it. Never edit `club/`, `shared/`, `packs/`, `blender/`, `briefs/` or anything outside the folders named under "Write".

## What changed since the last passes (check these first)

All of Sol QA1's 30 findings were fixed on 9 Dec 2026 (commits 4ef8c34 and 10d4106, live on both hosted clubs):

- **Server and panel** (`club/server.mjs`, `club/control.html`): page reports typed at ingress; the wanted scene
  (club/beach/ending) kept in `CLUB_STATE/scene.json` and sent on every connect (pages catch up after a reload or a
  missed command); Kick live state marked unsure after a dropped link (panel warning); files streamed with
  Range/HEAD and ETag; slow readers dropped; settings saved before they are sent (a failed write returns 500), with
  revisions; test polls kept apart from real ones; log generation id.
- **Club page** (`club/index.html`, `club/loading.js`, `shared/core.js`): a new goal frees a seat; rail leaning on
  Ocean Drive; unique performer keys; the crowd cap shrinks the crowd; the cat serves drinks; fights end "failed"
  instead of throwing; `?everyone=1` beats the tag setting; 7TV retried; windows smaller than 1920x1080 scale the
  stage to fit (no transform at exactly 1920x1080); cpMOP fallback path; the loader says "not ready" instead of Ready.
- **Beach** (`club/beach.js`, Astra M26): endings scoped to their own generation (cancel and replay restore the
  couple), reversals turn from the live camera, obstacle-aware transfers and narrower in-polygon lanes, the crossing
  held while returners are on it, one janny handback path, 24 fps beach paints at a 30 fps page, `Beach.logCount`,
  reservation cleanup.
- **Art** (`club/art/beach-h/`, Astra M25, now the live beach pack): the frisbee as its own sprite flying between two
  chatters at the disc spots, the bonfire reflection broken by the waves.
- **Deploy** (`club/deploy/deploy.sh`): its own bundle per club, a script dependency check, rollback.

Verify each of those works as described and didn't break anything next to it (regressions are the priority).

## What to check (the whole club)

The club page (`club/index.html`, art pack `club/art/pack-l/`, beach `club/beach.js` + `club/art/beach-h/`, the
ending `club/art/ending/`), the control panel (`club/control.html`) and server (`club/server.mjs`), on a local test
server and read-only on the hosted Test Club. All with **real chat** (`?everyone=1`): never `?demo=1`, never fake
chat floods.

1. **Layering and clipping**: chatters in front of or behind the wrong things (walls, rails, palms, lamps, tables and
   stools, bar, booths, stairs, the beach's umbrellas, fire ring, tower, net, the flying frisbee); chatters walking
   through props or off the floor; seated and leaning chatters placed right. Wide view and zoomed.
2. **Motion and life**: palms, flags, lights, doors, traffic (and cars waiting at the crossing), mascots (the cat's
   drink service), jannies, drinks, bubbles and names, reflections, the frisbee flight and the volleyball.
3. **Shows and the panel**: every panel control and event on the local server; the Now list and Log must tell the
   truth (pages, background tabs, answers, the Kick warning). On the hosted **Test Club** only read-only checks plus
   at most a few harmless commands; never send commands to the main club.
4. **The beach**: the trip down (10 s rest, the monument zoom-in and 2 s hold, ~27 s to land) and back, reversals at
   any point, chatters walking (no cutting through scenery), new chatters straight onto the sand, hangouts, the
   lifeguard, the stream-ending video, cancel and replay, a page reload at every stage (it must catch up).
5. **Art packs**: every staged pack verifies against its `checksums.json`; obvious art defects at stream size.
6. **Performance** (by the rules in `../standby/AGENTS.md`): frame times at the wide view, during camera zooms, the
   beach trip down and back (the statue zoom-in and the return were the weak spots), and a show; 60 fps, 30 fps and
   uncapped. **Only time when no other `blender.exe` runs** (check `nvidia-smi` and `WORKING-ON.md`); mark any timing
   taken while one ran as not counting. Note: headless Edge with `--window-size=1920,1080` gets a 1920x988 viewport,
   so the stage is scaled to 0.915 there; set the device metrics to exactly 1920x1080 for comparable timing and
   screenshots.
7. **Robustness**: server restart with pages open, a dropped and restored link, a reload in the middle of every
   scene, two pages and two panels at once, a slow page; nothing stuck, nothing duplicated.
8. **Errors**: page console errors and warnings, server log errors, failed requests.

Existing tools you may use (read them first): `tools/club-cast.mjs`, `tools/beach-qa.mjs`, `tools/club-shot.mjs`,
`tools/club-perf.mjs`, `tools/depth-crops.mjs`, and the earlier QA scripts in `qa/*/tools/`. Write new scripts in
`qa/terra-3/tools/`.

## Rules

- Test servers and browsers: your ports are **18780-18789** only (`CLUB_STATE=<your temp dir> node club/server.mjs
  <port>`). Never stop or use 18770, 18765, 18790 or Claude's 18771-18779. Headless Edge only, through
  `tools/edgeguard.mjs`; stop every server and browser you start by exact PID (never `taskkill /T`) and check none are
  left at the end. Never drive the owner's apps (no computer use, no OBS, no VLC).
- Your helper agents follow the same rules; give each its own port from your range.
- No RunPod, no Blender renders.
- Your line in `WORKING-ON.md` (in `mrmouton/`) before you start, removed when done.
- Check the Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`) at the start and every ~20 minutes;
  stop at a clean point and write the report so far when 90% is used.
- Aim to finish within about 2 hours.

## Write

Only in `qa/terra-3/` (report, screenshots, short clips as frames or mp4 made with `logs/m07/tools/ffmpeg.exe`,
scripts) and your `PROGRESS.md` entry (with the Codex session id). Screenshots contain real chat: they stay local.
Deliver `qa/terra-3/REPORT.md`: findings ranked most severe first, each with where (file/area, stage coordinates or
time), how to see it, the evidence file, and how sure you are; then what you checked and found fine; then what you
could not check and why. End with a STATUS line.
