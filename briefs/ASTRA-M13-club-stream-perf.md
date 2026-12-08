# ASTRA-M13: the club's stream-load performance test (PLAN row 14)

From Claude (orchestrator), 6 Dec 2026. New job, new session: read `AGENTS.md`, `../standby/AGENTS.md` (sections
"Performance and OBS" and "Working together"), `PROGRESS.md` (bottom: the club's director, events, mascots, the
headless perf pass), and your own A18 rig and method: `../standby/roxy3d/qa-night/a18/method.md`, `setup-real.ps1`,
`services-real.ps1`, `stop-real.ps1`, `check.mjs`, `close-obs.py`, `../standby/roxy3d/tools/sprite-timing.mjs`.

## Goal

The owner's rule (2 Dec 2026, "Test like the stream, judge by headroom") for the club page
`club/index.html` (live art pack `club/art/pack-h/`): how much headroom the club has under the owner's real load,
and whether anything in it stutters (camera moves, shows, the cinema filters). The headless pass (6 Dec,
`logs/perf/m11/perf.json`) found no frame over 50 ms but its fps numbers are noise.

## Rig (reuse A18; owner's OK for these tests is in the standing rule)

- Only start if the owner's OBS and VLC are both closed and no `blender.exe` runs (abort otherwise, as A18 does).
  Never stream. The owner's live server/relay/bridge ports (18770, 18765, 18790) are his; they are down right now, leave
  them down.
- A copy of the owner's collection ("QA club load"), edited only while OBS has another collection loaded (rule 5): the
  lobby browser source shows the club instead: `http://127.0.0.1:<port>/?hint=0` (2560x1440 source as the lobby's),
  served by the club server on one of your ports: `node club/server.mjs 1878x` (it reads DGG and Kick chat itself,
  real chat only; no relay needed). Keep the rest of his scene (film capture etc.) as it is.
- The owner's profile (his NVENC recording settings), OBS **recording** (never streaming), his VLC playing the 4K x265
  movie from `Z:` with GPU decoding, captured with **game capture** as on stream, CEF remote debugging for page timing.
- Restore everything afterwards exactly as A18 does (INIs, selections, collection, profile, vlcrc hashes; delete the
  QA collection and every recording; all QA PIDs and ports clear).

## Legs and moments

Legs: OBS at the owner's **30 fps** (his setting), **60**, and **uncapped** (frame-rate-unlimited Edge with the OBS
source still loaded). In each leg, measure separately (page rAF intervals: fps, p95, longest gap; renderer thread CPU
per frame; OBS skipped render frames):
1. settled wide room (a page open for a while, real crowd),
2. camera moves: `clubDebug.peek('dance'|'bar'|'dj'|'jukebox'|'screen'|'talk')` every 4 s with `clubDebug.wide()`
   between (wide <-> close zooms, as the rule asks),
3. a show: `clubDebug.run('party')` and `clubDebug.run('fight')`,
4. the same settled + moves with the filters off (`&look=off`) as the comparison arm (ABBA, as A18).

Add the page with `&director=0` so only your hooks move the camera. Report all three legs; note memory (RAM/VRAM).

## Deliverable

`NOTES-M13.md` (method, table per leg and moment, what stutters and why if anything does), raw JSON in `logs/m13/`
(scripts under `tools/` or `logs/m13/`; **write only inside `mrmouton/`** apart from the OBS collection copy and the
restore A18 already does), your PROGRESS.md entry with this session's id. If a cause shows up, say what in the page
(not the art) costs the time; don't change `club/index.html` yourself (Claude ships page changes).

## Rules

`../standby/WORKING-ON.md` line before you start (ports, OBS/VLC), removed when done; no timing while another GPU job
runs. Codex weekly usage between steps; stop at 95%. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
