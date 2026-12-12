# ASTRA-E1: the stream ending, live in WebGL (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5.

Owner, 12 Dec 2026, on the ending movie's wedge in the ocean (QA5 #8): "we cannot do the thing live since we now use
webgl?" and, offered a re-render or a live version: **"go live in webgl"**.

Read first: `AGENTS.md` (this repo: camera moves are rebuilt, not patched; camera and motion drafts use draft graphics;
the pixel-art look with exaggerated reflections), `../standby/AGENTS.md` (standing rules, design workflow, performance
rules: test like the stream, judge by headroom), the end of `PROGRESS.md`, `NOTES-M45.md` and the other 3D notes that
built the current 3D ending, `wt/f3/NOTES-F3.md` "QA5 #8 · Ending and loop" (what the wedge was), and
`qa/astra-5/REPORT.md` #8.

## Today

The stream ending is a pre-rendered movie: `club/art/ending/ending.mp4` then `loop.mp4` (the final banner shot,
looping), from the Blender masters `blender/m27/club-m27-ending-h.blend` and
`blender/m17/club-m17-ending-final-06-loop.blend` (shipped hashes = `packs/ending-d`). `club/3d-beach.js` (the ending
section from ~1657, `stepOverlay`, `stepCouple`, `stepTitle`) fades the live beach into the video's first frame and
draws the **live chatters** over it through the ground grid in `club/art/ending/anchors.json`; the couple walks in,
the title (Stream ending / Starting soon / none, panel setting `endTitle`) lights up. `club/3d-beach-life.js` adds the
banner plane, pelicans, a dolphin, gulls and the sailboat over `loop.mp4`. The owner approved this ending's camera move
and look; it is not to be redesigned.

## What to build

The same ending, rendered live by the 3D page instead of played from video:
1. **The approved camera move, as a new live camera.** Sample the approved Blender camera (position, rotation, lens)
   per frame from the masters and play that path back in three.js at the same timing, starting from the live beach
   view exactly where the video starts today, then the loop shot. Build it as a new camera from the sampled path (no
   editing of old keys). Check the move per frame for speed and turn-rate jumps before showing it.
2. **The scene the camera sees**: the beach model (`club/art/beach3d-a/`) and the beach pack as the page already
   draws them, plus what the movie adds: the open ocean with the sunset sun path and glitter, surf at the shore, the
   sky and sun, the coves and banks the move flies over (the wedge's old cause was a bad cove apron mesh: build it
   right), the banner plane ("ANYTHING ELSE?"), pelicans over the glitter, a dolphin now and then, high gulls, the
   sailboat passing the sun. Export what you need from the masters (meshes, textures, colors) rather than inventing.
3. **Chatters truly in the scene**: the live beach walkers, the lifeguard, the ball and the couple stand in the 3D
   ending (depth, occlusion, reflections) instead of being placed over a video by the anchor grid.
4. **Everything the ending does today keeps working**: the start from the live beach, the couple and hearts, the
   title setting and its buzz, the loop, the panel's End / Restart / back-to-club, the Quickdraw and shows not
   running during it, the resolution setting (1080p default, 1440p, 4K, 960x540).
5. **The look**: match the approved movie (sunset colors, water glitter, the pixel-art look with exaggerated
   reflections) at the room camera's stream size; it renders at the page's resolution like the rest of the 3D page.
6. **It plays both ways** (owner, 12 Dec 2026, queued with the orchestrator session as item 6 of
   `briefs/QUEUE-12dec-owner-list.md`: the ending becomes "Sunset" and "must also play in reverse: sunset back to the
   beach, the same move reversed, chatters back to their beach spots"). Build the live ending as a timeline that can run
   forward and backward: the camera path, the scene pieces (plane, birds, boat, dolphin, title) and the chatters'
   placement must all be driven by one clock that can play in reverse and land exactly on the live beach view, with
   every chatter back at their beach spot. Expose it as `ending.play(dir)` (dir 1 or -1) with a clear hook; the panel
   rename and the reverse button are the orchestrator's item 6 and come after this job, but your stage 2 must show one
   reverse run in a real-time video.
7. **Fallback**: `?ending=video` keeps today's movie path. The live ending becomes the default only after Claude has
   shown the owner the comparison video and the owner approves; until then the default stays the movie and the live
   one runs with `?ending=live`.

Workflow:
- The movie is the approved reference, so no ImageGen draft. First a **motion draft** with draft graphics (flat
  colors, simple water) of the whole move and loop, recorded in real time, compared with the movie side by side at
  the same timing: the camera path must match. Claude shows it to the owner before the full look is built.
- Then the full look. Deliver **three labeled images** at five key moments (start, mid-move, the glitter, the banner
  shot, the loop): 1. the movie frame, 2. the live WebGL frame, 3. a 4x crop where they differ most. Plus one
  side-by-side real-time video of the whole ending (movie left, live right) at 1080p.
- An independent read-only Opus 5.5 agent (Claude runs it) reviews motion and look; you fix until it passes.

Performance (owner: test like the stream, judge by headroom; this plays in the stream's last minutes): the live
ending must hold 30 fps capped with headroom and report 60 and uncapped; compare with the movie path (video decode)
in the same run; worst frames during the move and the first frames of the switch from the beach (no compile hitch:
warm shaders and textures before the fade). Only when no `blender.exe` or other timing job is on the GPU. Note memory
cost in the notes.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/e1`, branch `astra-e1`. Code: a new module (for
  example `club/3d-ending.js`) with small hooks in `club/3d-beach.js`, `club/3d-beach-life.js`, `club/3d-test.js`; new
  art in a new folder (`club/art/ending3d-a/`) with manifest and SHA-256 checksums; exporters in `wt/e1/blender-e1/`.
  Never edit the masters in place (work on copies), never re-save or overwrite existing art. Don't touch regular-club
  files. Commit on the branch if the sandbox lets you, otherwise leave it for Claude. Notes `wt/e1/NOTES-E1.md`.
  Don't edit `PROGRESS.md`.
- Test output: `wt/e1/qa-out/` (ignored). Frames with real chat: never commit them.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs <port>` on the port Claude gives you in the job
  prompt (never 18770, 18765, 18790, 18778). Page `/?everyone=1`. **Real chat only**, never `?demo=1`. The panel's
  end-of-stream command drives the ending.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout
  (`MSYS_NO_PATHCONV=1`). **Videos in real time only** (`rec.start` / `rec.stop`, name ending `.mp4`); a stepped fake
  clock makes CSS-animated emotes race.
- Blender only for exporting; draft renders only if needed; no full renders, no RunPod. Check `nvidia-smi` for another
  `blender.exe` first.
- `node --check` every changed file; zero page errors over the whole ending and loop at each resolution.
- No computer use, no owner apps, no OBS. Stop your servers and browsers by exact PID (never `taskkill /T`).
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`): stop at a clean point at 90%.

## Deliverable

Stage 1 (stop after it, `STATUS: STAGE1`): the motion draft video (movie vs live, real time), the per-frame camera
check, `NOTES-E1.md`. Claude shows the owner and resumes you for stage 2.
Stage 2: branch `astra-e1` with the full look, the three-image comparisons, the side-by-side video, the timing table,
`NOTES-E1.md` complete. End with `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
