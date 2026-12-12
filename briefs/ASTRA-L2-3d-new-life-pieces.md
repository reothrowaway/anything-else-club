# ASTRA-L2: six new life pieces with their own art in the 3D club and beach (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go (12 Dec 2026, on the QA5
audit): "It should build all". This job takes QA5's life ideas 04-08 (the page-only ones 01-03 and 09 were job L1) and the owner's beach spill.

Read first: `AGENTS.md` (this repo; "Make it alive"), `../standby/AGENTS.md` (standing rules and the design workflow
in "Model assignments for art"), `../standby/docs/art-pipeline.md` "Lobby and auditorium prop redesigns",
`club/PLAN.md` "Animation", the end of `PROGRESS.md`, `qa/astra-5/REPORT.md` "Animation ideas" and `life-sheet.png`
(main checkout), and `NOTES-L1.md` on `main` once L1 is merged (how its hooks are built).

## What to build

1. **Wristband check** (club entrance): when a real arriving chatter reaches the rope, the bouncer checks their band
   and nods them through; now and then the next guest shuffles closer. A short reach-and-nod loop for the bouncer
   (use job F2's new bouncer sprite if it is on `main`, else today's). Don't slow admissions or add a path. Check the
   rope's holdout at the room camera and the zooms.
2. **Breeze through the doors**: when the door by the jukebox opens during a gust, the nearest indoor palm fronds
   lift, then the next planter; they settle after it closes. Tip-weighted bend of the existing indoor frond meshes
   (planters 01-14 are outside today's wind selector), scaled by the real hinge angle and the existing wind phase.
   Pots and trunks fixed; no leaves through the jamb; names stay masked right.
3. **Rake marks** (beach): a raking janny leaves parallel grooves in the dry sand behind it; the wind fills them in
   over a few seconds. A few pooled short strips, never over towels or water; cleared on departure and at the ending.
4. **Runaway napkin**: after a cafecito sale, a strong gust takes a napkin from the cart; it skips twice and snags on
   the next planter. One at a time, a colored folded corner and a contact shadow so it never reads as noise, correct
   behind the rail, out of the street lane.
5. **Ghost crab** (beach): in a quiet gap between the torches a crab probes the wet edge, scuttles sideways into a
   hole when a chatter comes close, then peeks out. A few idle, run and dive frames anchored to the shoreline; off
   during the sanderling flock passes; clear of the paddleboard lane.
6. **Beach spill** (owner, 12 Dec 2026: "Add a beach spill"). Today the janny spill is club-only in 3D
   (`club/3d-shows2.js`, Q5A: a drink spills, a chatter slips, a wet-floor sign goes up, a janny mops; it comes on a
   chat spike at most every 6 minutes; the panel's Life row "Spill" button only plays it in the club). Add a beach
   version that fits the beach: a real chatter drops a drink on the boardwalk planks or by the coconut cart, someone
   slips, a janny cleans it up (on sand: rake or scoop rather than mop, your design). The same chat-spike trigger and
   cooldown at the beach; the panel's Spill button plays the beach version when the room is at the beach (update its
   help text in `club/control.html`). No text pop-ups (owner: only Quickdraw has an interface); emoji pops are fine.
   New art (spilled drink, puddle on planks or wet sand, the janny's tool) goes through the design workflow below.

Workflow (owner's design rule): for each new sprite (bouncer reach/nod, napkin, crab, rake strip), research online
first (photos: a Miami club bouncer checking wristbands, a cafecito ventanita napkin, an Atlantic ghost crab on wet
sand at night, raked beach sand; link the sources in the notes), an ImageGen draft framed like the room camera at the
size it has in the room, then the Blender build rendered through the club's pixel pipeline at the density the 1080p
room camera shows (as R1 and F2). Show **three labeled images** per piece: 1. the spot today, 2. the ImageGen draft,
3. the result in the page at 1080p. Deliver the editable `.blend` files. Claude has an independent read-only Opus 5.5
agent review 3 against 2 at room size; you fix until it passes.

Rules: real chatters only (no invented walkers, no text; small emoji pops are allowed). Each piece behind its own flag
(`?wristband=0`, `?doorbreeze=0`, `?rakemarks=0`, `?napkin=0`, `?crab=0`; the beach spill follows the existing spill switches), all off with `?life=0`. Tag edits `L2`.
New art in a new folder (`club/art/life-c/`) with manifest and SHA-256 checksums; never overwrite existing art. Keep
the pixel-art look and the full render resolution.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/l2`, branch `astra-l2`. Edit only files there
  (`club/3d-*.js`, `club/3d-test.html`, the new art folder, and only the Spill help text in `club/control.html`). Put new code in its own functions or module with small
  hooks. Commit on the branch if the sandbox lets you, otherwise leave it for Claude. Don't push, merge or touch `main`
  or other worktrees. Notes: `wt/l2/NOTES-L2.md`. Don't edit `PROGRESS.md`.
- Test output, research and drafts: `wt/l2/qa-out/` (ignored). Frames with real chat: never commit them.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs <port>` on the port Claude gave you in the job
  prompt (never 18770, 18765, 18790, 18778). Page `/?everyone=1`. **Real chat only**, never `?demo=1`; a test hook may
  fire a reaction on real walkers already in the room, never fake chat or walkers.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout
  (`MSYS_NO_PATHCONV=1`). Videos in real time only (`rec.start` / `rec.stop`, name ending `.mp4`).
- GPU (one RTX 3050): before each Blender render check `nvidia-smi` for another `blender.exe` and wait for it.
- One short real-time video per piece at the room camera; `node --check` every changed file; zero page errors over a
  10-minute real-chat run with all of them on, plus one panel Spill at the beach and one in the club.
- No computer use, no owner apps. Stop your servers and browsers by exact PID (never `taskkill /T`).
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`): stop at a clean point at 90%.

## Deliverable

Branch `astra-l2`, `NOTES-L2.md` (per piece: sources, trigger, how it works with file:line, how often it fired, evidence,
open points), the three-image comparisons `qa-out/l2-<piece>-3up.png`, the `.blend` files. End with one line:
`STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
