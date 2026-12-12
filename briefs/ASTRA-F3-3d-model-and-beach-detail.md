# ASTRA-F3: club model and beach detail that holds at 1080p+ (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go (12 Dec 2026, on the QA5
audit): "It should build all". This job takes QA5's model and beach findings #9, #13, #16, #17, #7 and #8.

Read first: `AGENTS.md` (this repo), `../standby/AGENTS.md` (standing rules, art workflow), the end of `PROGRESS.md`,
`NOTES-R1.md` and `wt/r1/blender-r1/` (how R1 rebuilt the sign and floor in `club3d-c` without moving anything:
the owner's direction for the 3D club), and `qa/astra-5/REPORT.md` with its crops and `model.tsv` (main checkout).

## What to fix

Club model, as a new `club/art/club3d-d/` built from `club3d-c` the way R1 built c from b (all nodes, positions,
camera and lights unchanged unless a fix needs geometry; `club3d-c` stays as `?model=` rollback):
1. **Floor medallion specks** (#9): the dark marble chips break up the violet field and the brass rays. Lower their
   contrast / drop the tiniest dark ones; keep the rays and the mascot silhouettes. Compare at rest and over a beat.
2. **Purple stage steps** (#13): the bandstand's rounded bullnose ends look polygonal. Subdivide the end arcs only and
   carry the highlights around them.
3. **Window lounge crescent sofa** (#16): noisy dark seams and small top-edge steps. Widen and soften the deepest
   channel seams in its material/bake; keep the curve.
4. **Railings and globes** (#17): thin gold curls break up, globe centers blow out white. Slightly wider minimum
   wire, a graded globe edge, the bright core kept.

Beach:
5. **Tower roof trim, volleyball net, umbrella seams** (#7): they step by several pixels at the beach zoom because the
   park picture is 960x804 over 1920x1608 stage units. Make just those as denser foreground pieces (or 3D meshes in
   the beach model) that match the night and sunset versions, the depth masks, the poles and the lifeguard. Keep the
   broad pixel sand and neon water. New pack folder (`club/art/beach-j/r4/` or a new beach model version) with
   manifest and checksums; the current one stays as rollback.

Ending movie:
6. **Peach wedge in the ocean** (#8, ~19.5-20.6 s of `club/art/ending/ending.mp4`, smaller gray facets in
   `loop.mp4`): find the cause in the source scene (`packs/ending-a`, the Blender files under `blender/`). If it is a
   modelling error, fix it in the `.blend` and render **only a cheap draft of the affected seconds** (EEVEE or low
   samples) to show the fix. The full re-render of the movie waits for the owner's go (full renders only when the
   owner says so; RunPod only with a budget he names). Say how long and how much a full local or RunPod render would
   take.

Workflow: these are fixes to existing surfaces, not new designs, so no ImageGen draft. Show for each: 1. today (page
crop at 1080p and 4K), 2. the fix in the page at the same framing. Deliver the editable `.blend` / builder scripts.
Claude has an independent read-only Opus 5.5 agent review the pairs; you fix until it passes.

Rules: never re-save or overwrite existing art or manifests (byte-exact files); new folders, new SHA-256 manifests.
Keep the pixel-art look with exaggerated reflections and the full render resolution. Measure the model's size and
memory cost and one A/B frame-time check like R1's (only with no other `blender.exe` or timing job on the GPU).

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/f3`, branch `astra-f3`. Edit only files there
  (code: the model / pack path lines in `club/3d-test.js` and `club/3d-beach.js` tagged `F3`; new art folders;
  builders in `wt/f3/blender-f3/`). Commit on the branch if the sandbox lets you, otherwise leave it for Claude.
  Don't push, merge or touch `main` or other worktrees. Notes: `wt/f3/NOTES-F3.md`. Don't edit `PROGRESS.md`.
- Test output: `wt/f3/qa-out/` (ignored). Frames with real chat: never commit them.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs <port>` on the port Claude gave you in the job
  prompt (never 18770, 18765, 18790, 18778). Page `/?everyone=1`. **Real chat only**, never `?demo=1`.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout
  (`MSYS_NO_PATHCONV=1`). Videos in real time only (`rec.start` / `rec.stop`, name ending `.mp4`).
- GPU (one RTX 3050): before each Blender render check `nvidia-smi` for another `blender.exe` (job F2 renders too)
  and wait for it. No RunPod.
- `node --check` every changed file; zero page errors; the room, the trip and the beach load with the new art at
  1080p, 1440p and 4K.
- No computer use, no owner apps. Stop your servers and browsers by exact PID (never `taskkill /T`).
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`): stop at a clean point at 90%.

## Deliverable

Branch `astra-f3`, `NOTES-F3.md` (per fix: cause, change, evidence, cost, open points), one sheet
`qa-out/f3-sheet.png` with the today/after pairs, the builders. End with one line: `STATUS: DONE` or
`STATUS: PARTIAL <what is left>`.
