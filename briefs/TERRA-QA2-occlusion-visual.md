# TERRA-QA2: visual defects from the walk-behind redesign, and pathing (report only)

From Claude (orchestrator), 9 Dec 2026. New job, new session: **GPT-6.1 Terra at ultra effort** (owner, 9 Dec 2026:
"after the redesign is done a session of terra on ultra should run to check for visual defects"; it may delegate to
its own helper agents). Read `AGENTS.md`, `../standby/AGENTS.md` (hard rules, "Working together"), the bottom of
`PROGRESS.md`, `briefs/ASTRA-M24-occlusion-and-stream-load.md` and Astra's `NOTES-M24.md` (what changed, its own
pixel check).

**Goal: find every visual defect the redesign brings, and every pathing problem, with evidence. Do not fix anything.** Claude checks each
finding and fixes it. Never edit `club/`, `packs/`, `blender/`, `briefs/` or anything outside the folders named under
"Write".

## What to compare

**A = `club/index.html`** (live, today's walk-behind canvases) against **B = `club/index-qa.html`** (Astra M24's
redesign; `?occl=old` on B gives the old way, use it to tell the redesign from anything else). If Astra added
`club/beach-qa.js`, B uses it on the beach. Same local server, **real chat only** (`?everyone=1`; never `?demo=1` or
fake chat), same moments, headless Edge at 1920x1080.

Look for, in the club and on the beach, wide and zoomed in (the director's close-ups, `clubDebug.peek(...)`):
1. **Occlusion**: a chatter showing through a piece that should hide it, or hidden where nothing is in front; the
   edge where a chatter meets a piece (fringes, halos, a one-pixel line, stair-steps, an outline of the old piece
   rectangle); name pills, bubbles, drinks and reflections cut or not cut the same as in A.
2. **The pieces themselves**: a piece showing stale room colors (lights, the dance floor's beat, rain, reflections,
   the LED screen, the mirror-ball dots, the vendor cart's own frames, palm fronds in the wind) or a frame late, a
   piece flickering, blinking or missing.
3. **Special cases**: the west-return wall never drawn over anyone (`WALL_NEVER_OVER`), surfaces chatters stand on
   (`WALK_ON`), the cafecito cart (wheels at y 1010), gate pillars, the front high tables and palms in planters,
   booths, bar stools, the beach's umbrellas, fire ring, lifeguard tower and stair, net, and the stream ending's
   chatter overlay.
4. **Motion**: camera zooms and pans, shows (party, limbo, fight, quickdraw), walkers crossing behind a piece,
   bobbing and dancing chatters, the beach trip down and back.
5. **Pathing** (owner, 9 Dec 2026: "it can also cover pathing"), in the club and on the beach, on B (and A where a
   problem shows, to say whether it is new): chatters walking through props, walls, rails, palms, tables, the cart,
   umbrellas, the fire ring or the tower; walking off the floor, into the road or the water where they shouldn't
   (waders belong in the sea only); getting stuck, jittering in place, walking in circles or oscillating between two
   goals; bunching on one spot; two chatters standing inside each other; seats taken twice; routes that look wrong
   (cutting corners through furniture, long detours); jannies leaving the club's floor; chatters left behind after the
   beach trip (`club` back) or the ending. Track every walker's position over time (the page's `window.__club.walkers`)
   and flag stuck or impossible moves with the evidence (position trace + frames).
6. **Console errors** on either page.

Judge at stream size first (1920x1080 frames), then zoom crops to show what you saw. Record short clips where a defect
only shows in motion (`tools/club-cast.mjs`, `tools/beach-record.mjs`). For each finding, show A and B side by side at
the same moment, or say why that is not possible.

## Rules

- Your ports are **18780-18789** only (`CLUB_STATE=<your temp dir> node club/server.mjs <port>`). Never stop or use
  18770, 18765, 18790 or Claude's 18771-18779. Headless Edge only, through `tools/edgeguard.mjs`; stop every server
  and browser you start by exact PID (never `taskkill /T`) and check none are left. Never drive the owner's apps (no
  computer use). No timing or perf work (Astra's rig did that), no RunPod, no Blender.
- Your helper agents follow the same rules, each on its own port from your range.
- Check the Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`) at the start and every ~20 minutes;
  stop at a clean point and write the report so far when 90% is used.
- Aim to finish within about 2 hours.

## Write

Only in `qa/terra-2/` (report, screenshots, crops, clips made with `logs/m07/tools/ffmpeg.exe`, scripts in
`qa/terra-2/tools/`) and your `PROGRESS.md` entry (with the Codex session id). Deliver `qa/terra-2/REPORT.md`:
findings ranked most severe first, each with where (area, stage coordinates or time), how to see it, the A/B evidence
files, and how sure you are; then what you checked and found clean; then what you could not check and why. End with a
STATUS line.
