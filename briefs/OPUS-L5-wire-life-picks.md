# OPUS-L5: wire the owner's four life picks into the QA copies

From Claude (orchestrator), 11 Dec 2026. For a **Claude Opus 5.5 subagent** (Codex at 90% until 14 Dec 2026: per the
owner's 10 Dec rule Opus does the work). Read first: `AGENTS.md`, `../standby/AGENTS.md` (hard rules, "Working
together", performance and event rules), the bottom of `PROGRESS.md` (every owner decision of 10-11 Dec on these
pieces), `NOTES-L2.md` + `drafts/l2/*-blockout.png` (approved layouts), `NOTES-L4.md` + `club/art/life-b/manifest.json`
(the approved art: anchors, deck spots, vendor spot, cover pieces, draw order), `NOTES-L3.md` (the chat-reaction code
already in the copies, its helpers and its `window.L3` hook).

## Where

Only the QA copies `club/index-l3.html` and `club/beach-l3.js` (they already hold the L3 chat reactions; keep them
working), plus a panel copy `club/control-l3.html` (copy of `club/control.html`) for the new buttons. The live files
stay untouched. Load the art from `club/art/life-b/` (read only; don't change the pack). Each piece gets a URL switch:
`?conga=0`, `?spill=0`, `?yacht=0`, `?cart=0`.

## The owner's decisions (fixed)

1. **C1 conga line (club).** Leader: **always a stand-in walker wearing the PepoTurtle emote** (DGG `PepoTurtle` and
   the Kick 7TV `pepoTurtle` are the same picture). Followers: the chatters whose combo started it (up to ~10), then
   nearby chatters latch onto the tail. Route: the L2 loop over the medallion floor (start at the bar-stair foot, two
   laps, cut across, break up with a kick), ~40 px/s on the 1-2-3-kick at the room's 118 BPM, ~55 s. **Trigger: a
   dance combo (4+ chatters, same dancing emote, 10 s, the existing detector) or the event director's small-show
   rotation, plus the panel; at most once per 8 min; never during another show, a follow or the beach trip.** It runs
   as a show (same rules as the other shows, `EVENT_NAMES`), so it never overlaps the fight or quickdraw.
2. **C2 janny spill (club).** On a chat spike (15+ messages from 8+ chatters, DGG and Kick together, within 10 s, and
   at least 2.5x the 5-min average), **at most once per 6 min**, plus the panel: a chatter on the walkway drops their
   drink at P1 (or P2/P3 from NOTES-L2), the puddle splashes in, **the next passer-by slips** (else the spiller), the
   nearest janny comes with the wet-floor sign, sets it at the sign spot and mops until the puddle shrinks away
   (~25 s). Slip = page-side pose (feet out, sit, get up), no new chatter art. Never during shows or the conga.
3. **B1 party yacht (beach).** 520x200 on the lane in NOTES-L2/L4, either direction, enters and leaves off frame,
   ~30 s in frame; draw order reflection, wake, hull, riders, cover. **3-4 real recent chatters ride on deck** at the
   deck spots (owner): pick chatters at the beach who chatted recently, take them off the sand for the pass and bring
   them back afterwards in a way that reads (e.g. they walk back in from the beach access). Wash reaches the shore ~6 s
   later: waders bob and wave. Beach-only timer (first pass 90-180 s after landing, then every 6-10 min) plus the
   panel; takes turns with the paddleboarder; never starts once the ending is asked for; gone if the ending starts.
4. **B2 coconut cart (beach).** Vendor: **a stand-in walker wearing DGG's FLIPMYBURGER** (the Pepe in the red cap; not
   Kick's 7TV version). Route and stops as approved in NOTES-L2 (in by the beach access, stop A 90 s, stop B 60 s, out
   east); one anchor (48, 82) for both facings; the vendor stands at the manifest's vendor spot behind the handle
   cover. At each stop a "COCO FRÍO!" float; chatters who chat within 30 s queue (up to 3), wait their turn, step away.
   Beach-only timer every 8-12 min plus the panel; yields to beach shows, the trips and the ending.

Panel: buttons for Conga, Spill, Yacht and Coconut cart in `control-l3.html`, sent the way the existing panel event
buttons are sent (read `club/control.html`, `club/server.mjs` `/ctl/cmd`, and the pages' `onCmd`); the Now list and
Log should name them like the other events.

## Check

- Your own server `CLUB_STATE=<temp dir under drafts/l5/> node club/server.mjs 18775`, page
  `/club/index-l3.html?everyone=1`. **Real chat only.** Headless Edge only through `tools/edgeguard.mjs`. In Git Bash
  set `MSYS_NO_PATHCONV=1` when passing paths like `PAGE=/club/...` (Git Bash rewrites them otherwise).
- Check `nvidia-smi` for `blender.exe` and `WORKING-ON.md` before timing.
- **A video of each full event** (owner rule for timed events), 1920x1080 at about real speed, with real chat:
  `drafts/l5/conga.mp4`, `spill.mp4`, `yacht.mp4`, `cart.mp4` (CDP screencast + ffmpeg as `tools/beach-record.mjs`
  does). Use the panel command (or a page hook) to start an event when its trigger doesn't come up in time, and say
  which ones you started that way.
- No page errors or warnings with defaults and with each switch off; the L3 reactions still work.
- Frame cost: A/B `index-l3.html` vs `index.html`, headless, 30, 60 and uncapped, settled club and beach, plus one
  measurement **during** each event; p50/p95/p99 and frames over 50 ms.
- Stop every server and browser you start by exact PID (never `taskkill /T`); check none are left.

## Deliverables

The two copies and `control-l3.html`, `NOTES-L5.md` (what changed where, switches, panel commands, what was seen,
which events you started by hand, A/B numbers, open points), `drafts/l5/` (videos, stills). If the harness refuses
`NOTES-L5.md`, put its text in your final reply. Return the diff size per file.

## Don't

- Don't edit `club/index.html`, `club/beach.js`, `club/control.html`, `club/server.mjs` (if the server truly must
  change, stop and say what and why), `club/deploy/`, `club/index-qa.html`, `club/3d-*`, or any art pack.
- Ports 18775 (18774 spare) only; never touch 18770, 18765, 18790, 18777, 18778.
- No Blender, RunPod, OBS, VLC, computer use, commit, push or deploy.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
