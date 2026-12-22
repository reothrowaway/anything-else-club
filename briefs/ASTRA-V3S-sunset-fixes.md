# ASTRA-V3S: Sunset fixes (defects 2, 4, 5, 6 of the 22 Dec visual QA)

Owner, 22 Dec 2026: "Defects, B and C" (build these from `qa/visual-22dec/REPORT.md` in the main folder, `../../qa/visual-22dec/`).
Three jobs run in parallel in their own worktrees; this one owns **the live Sunset**. Work only in this worktree (branch
`astra-v3s`). Read `AGENTS.md`, `../../../standby/AGENTS.md`, `../../../standby/docs/workflows/design.md` (Tweak), `NOTES-E1.md`,
`NOTES-U5.md`, `NOTES-X1.md`. Pictures of each defect: `../../qa/visual-22dec/pictures/defects.jpg`, crops in `../../qa/visual-22dec/astra/shots/`,
`../../qa/visual-22dec/claude/end-03.png` and `end-05.png`.

## Change
- **2. The club in the distance** (about 6-10 s): its arched windows are blank white, the big screen black, and the Dear Leader
  Park portrait is an empty white disc. The approved movie `club/art/ending/ending.mp4` at 5-7 s shows how it should look: lit
  warm/violet windows, a readable portrait. Find the cause first. The E1 Blender copies and `coast.py` exporter are on
  the archive drive (`mrmouton/wt/e1/`) (read only: copy what you need here). If the pack changes, write a **new**
  pack folder (`club/art/ending3d-b/`) with manifest and checksums; never change `ending3d-a`.
- **4. Guests lying on towels** (9-16 s): the sand cuts through them. They must lie whole on the towel all through the move and in reverse.
- **5. Up close** (7-13 s): torch and bonfire flames are flat one-color shapes, and the chat rings break into diagonal stripes.
  Flames get a hot core, orange edge and soft glow in the club's pixel look, keeping today's flicker rate. Rings stay readable rings
  at every angle.
- **6. The hold** (from 30 s): the surf ends in a fixed straight edge on the sand. It must run out of the picture
  (`../../qa/visual-22dec/astra/tools/coast.py` shows where the strip ends).

## Must stay the same
The approved camera (byte-identical `camera.bin`), the couple, chatters walking and fading as now, wave direction, tide marks, sea
glints, title, banner plane, Reverse Sunset, the seamless start from the beach, `?ending=video`. Jannies, name boxes, bubbles. 30 fps,
1080p, no per-frame allocations. The floor, beach plate, crowd and Quickdraw belong to the other jobs. If you need a hook in a file other than
`club/3d-ending.js` and the ending pack, keep it to a few lines and list it. The fireworks job may add a few lines to `3d-ending.js` too.
Each fix gets a URL off switch (`?s2=0`, `?s4=0`, `?s5=0`, `?s6=0`).

## Check
Real chat only, never demo. Server: `CLUB_STATE=<abs>/qa/v3s/state node club/server.mjs 18780` (ports 18780-18781). Muted headless Edge through
`tools/edgeguard.mjs`. No page errors, forward and Reverse, two fresh loads, at 1080p and one look at 4K. No timing runs. One GPU is
shared: Blender only for a short export or bake, headless.

## Done when
1. At 6-10 s the windows are lit and the portrait is a face. 2. No towel guest is cut. 3. Flames have a core and a glow, rings are rings.
4. No straight surf edge in the hold over two full waves. 5. The rest of the move looks the same as before.

Deliver in `qa/v3s/`: `cmp-2.png`, `cmp-4.png`, `cmp-5.png`, `cmp-6.png` (matched BEFORE | AFTER, labeled, native or 2x) and `sheet.png` (six moments of
the move after the fixes). Notes in `NOTES-V3S.md` (cause, change, cost, open points). Don't edit `PROGRESS.md`. Commit on your branch, no push,
merge or deploy. Stop your servers and browsers by exact PID. Stop at a clean point at 90% Codex weekly usage. End with `STATUS: done` or
`STATUS: blocked: <why>`.
