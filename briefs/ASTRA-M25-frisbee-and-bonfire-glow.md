# ASTRA-M25: the frisbee flies, the bonfire reflection loses its hard edge (beach pack beach-h)

From Claude (orchestrator), 9 Dec 2026. New job, GPT-6.2 Astra, high effort, normal speed. Read `AGENTS.md`,
`../standby/AGENTS.md` (art workflow), the bottom of `PROGRESS.md`, and findings 25 and 26 in `qa/sol-1/REPORT.md`
(plus `qa/sol-1/beach-review.md` and its screenshots `qa/sol-1/soak/landing.png`, `qa/sol-1/soak/beach-settled.png`).

Owner, 9 Dec 2026: "Okay do everything" (all of Sol's QA1 findings). These two are art, so they're yours.

## What to change

1. **Finding 25, the frisbee.** The coral disc is baked into the beach base plate near stage (1564, 1890), so it hangs
   in the air while the two frisbee players bob. Take it out of the base plate (clean sand/sky behind it) and make it
   its own piece: a disc sprite (a few rotation or tilt frames are fine) in the pack, with the two players' throw and
   catch positions in the manifest so the page can fly it between them on an arc. Research a real beach frisbee throw
   first (how high, how long the flight, how the disc tilts), as the art workflow says.
2. **Finding 26, the bonfire reflection.** The gold reflection under the bonfire (screen x about 1015-1115,
   y about 690-1060 at the landing view) ends in a hard vertical column edge. Break up its left and right edges
   (ragged, wave-broken like a real fire reflection on wet sand and shallow water) and keep its strong brightness.
   The magenta next to it is the lifeguard tower's neon return and stays as it is.

## What must stay the same

Everything else in beach-g: the plate, the lighting, every other piece, positions, sizes, the 960x540 native pixel
look scaled 2x nearest-neighbor, the exaggerated reflections. The camera, the trip and the ending don't change.

## Workflow and deliverable

- Research online first (photos of a frisbee mid-flight on a beach at dusk; bonfire reflections on wet sand and
  water), links in your notes. ImageGen draft framed like the beach's fixed camera, then build it in Blender.
- Stage the new pack as **`club/art/beach-h/`** (copy of beach-g plus your changes, its own SHA-256 manifest). Don't
  touch `club/art/beach-g/`.
- Three labeled images per finding at the beach's landing view, stream size: 1. beach-g today, 2. the ImageGen draft,
  3. the beach-h render. Put them in `drafts/m25/`. Claude runs the independent review.
- The disc's flight in the page is Claude's to wire (another job is editing `club/beach.js` right now): in your notes
  give the disc piece's file, size, anchor, the throw and catch points in stage px, and a suggested flight
  (duration, arc height, tilt per frame). You may show the flight in a short local test page under `drafts/m25/` if it
  helps, never in `club/beach.js` or `club/index.html`.
- Notes in `NOTES-M25.md`, your `PROGRESS.md` entry with the Codex session id.

## Rules

Write only inside `mrmouton/`. Don't edit `club/beach.js`, `club/index.html`, `club/server.mjs`, `club/control.html`,
`shared/`, or the M24 QA files. Don't commit, push or deploy. Your ports: 18780-18782. Your line in
`WORKING-ON.md` (in `mrmouton/`) before you start, removed when done. One GPU: check `nvidia-smi` for another
`blender.exe` before a render. Real chat only (`?everyone=1`). Codex weekly usage between steps; pause at a clean
point at 95%. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
