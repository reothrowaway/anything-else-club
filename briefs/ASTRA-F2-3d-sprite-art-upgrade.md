# ASTRA-F2: denser sprite art for the 3D club (sheep, cat, vendor, decks) and the ending title (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go (12 Dec 2026, on the QA5
audit): "It should build all". This job takes QA5's sprite findings #5, #22, #12 and #6.

Read first: `AGENTS.md` (this repo), `../standby/AGENTS.md` (standing rules, "Model assignments for art": the design
workflow), `../standby/docs/art-pipeline.md` "Lobby and auditorium prop redesigns", the end of `PROGRESS.md`,
`NOTES-R1.md` (the owner's direction: R1 kept the pixel-art look but gave the sign and floor texture detail that holds
at 1080p+), and `qa/astra-5/REPORT.md` #5, #6, #12, #22 with their crops (main checkout).

## The problem

The 3D page renders at 1080p (and 1440p/4K), but the club's staff sprites are the 960x540 pack-m loops drawn with
nearest sampling at ~3x zoom: one source pixel covers ~6 screen pixels at 1080p and ~12 at 4K. Next to the R1 sign,
floor and the finer 3D deck they look blocky (the DJ sheep's wool outline, headphones and fringe; the cat's ear and
eyes; the cafecito vendor; the left platter's rim clumps). The ending's neon script (`club/assets/stream-ending.png`,
435x124 drawn at 870x248 stage px) shows a thick staircase in its core and halo.

## What to make

1. **DJ sheep, every loop it has** (groove, scratch, hype and any other the page uses; `club/3d-life.js` ~64-73,
   145-167, 404-410). Same character, silhouette, poses, timing, frame count, pivots, shadows and cover masks; pixel
   art authored at the density the 1080p room camera shows (about one art pixel per 2 screen pixels at 1080p, i.e.
   the 1920x1080 stage scale), so the wool, headphones and face read clean. Start with one loop, compare at the room
   camera and the DJ peek, then do the rest.
2. **Cat bartender, every loop** (idle, shake, pour, wipe): same rule.
3. **Cafecito vendor** (street, bottom left) and the **bouncer** at the rope: same rule.
4. **Decks** (#12): separate the moving platter disc from the stationary rim so the left rim stops breaking into
   clumps; the platters still spin on the music clock.
5. **Ending title** (#6): a denser render of the neon script and its glow from the existing generator
   (`tools/stream-ending-title.py`) at explicit stage size, for both titles (Stream ending, Starting soon); same color,
   tilt, position and buzz. The page draws it without the staircase at 1080p and 4K.

Workflow (owner's design rule, all of it): research online first (photos of a sheep DJ's gear and pose references,
a black cat behind a Miami bar, a Cuban cafecito ventanita/cart, a club bouncer at a rope; link sources in the notes),
an ImageGen draft framed like the room camera at the sprite's size, then the Blender build (the existing rigs/scenes
in `blender/` if they are there; otherwise model them) rendered through the club's pixel pipeline into sprite sheets.
For each character show **three labeled images**: 1. today (page crop at 1080p), 2. the ImageGen draft, 3. the new
sprite in the page at 1080p. Deliver the editable `.blend` files. Claude has an independent read-only Opus 5.5 agent
review 3 against 2 at room size; you fix until it passes.

Art rules: new files in a new folder (`club/art/pack-n/` or `club/art/club-life-b/`), with manifest and SHA-256
checksums; never re-save or overwrite existing pack files. The page picks the new art by default with a rollback flag
(`?staffart=old`). Keep the pixel-art look (crisp, nearest-sampled, no smoothing) and the room's grade.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/f2`, branch `astra-f2`. Edit only files there
  (code: `club/3d-life.js`, `club/3d-beach.js` title sizing only, `tools/stream-ending-title.py`; new art folders).
  Commit on this branch if the sandbox lets you (`git add` exact files, never `-A`); otherwise leave it for Claude.
  Don't push, merge or touch `main` or other worktrees. Notes: `wt/f2/NOTES-F2.md`. Don't edit `PROGRESS.md`.
- Test output, research images and drafts: `wt/f2/qa-out/` (ignored). Frames with real chat: never commit them.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs <port>` on the port Claude gave you in the job
  prompt (never 18770, 18765, 18790, 18778). Page `/?everyone=1`. **Real chat only**, never `?demo=1`.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout
  (`MSYS_NO_PATHCONV=1` in Git Bash). Videos in real time only (`rec.start` / `rec.stop`, name ending `.mp4`); a
  stepped fake clock makes CSS-animated emotes race.
- GPU (one RTX 3050): before each Blender render check `nvidia-smi` for another `blender.exe` (job F3 renders too) and
  wait for it. No RunPod. Sprite renders are local.
- Before/after crops at 1080p and 4K at the room camera and the DJ / bar / street peeks; one real-time video of the
  sheep and cat loops in the page. `node --check` every changed file; zero page errors.
- No computer use, no owner apps. Stop your servers and browsers by exact PID (never `taskkill /T`).
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`): stop at a clean point at 90%.

## Deliverable

Branch `astra-f2`, `NOTES-F2.md` (sources, what changed, file sizes and memory cost, evidence, open points), the
three-image comparisons `qa-out/f2-<piece>-3up.png`, the `.blend` files. End with one line: `STATUS: DONE` or
`STATUS: PARTIAL <what is left>`.
