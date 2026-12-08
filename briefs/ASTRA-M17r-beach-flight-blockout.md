# ASTRA-M17r: the club-to-beach flight, blockout video first (like DinkDonk's fly-through)

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17j (Astra). **Owner, 7 Dec 2026: the move from the club
to the beach is a pre-rendered video, like DinkDonk's fly-through** (not a live 2D pan). Since your M17j, GPT-6.2 Sol
built the Dear Leader Park monument (`NOTES-M17.md` M17k-M17q; the WEOW emote is pasted 1:1 as an unlit image plane);
the latest scene is `blender/m17/club-m17-sunset-09.blend`. **This replaces the M17o pack brief** (it was paused before
it wrote anything); a smaller beach-only pack comes after this video is approved.

## How DinkDonk does it (read, don't edit)

`../standby/roxy3d/fly/` (blockout_A.mp4 / blockout_AB.mp4 first, then the final; `build_flythrough.py`,
`camera_path.json`, `camera_A.json`, `mapping.json`, `export_metadata.py`, `encode_videos.py`, `diagnostics.json`) and
`../standby/shared/transition.js`: the page plays the video and draws the **live chatters** on top using a per-frame
camera table exported from Blender, then cuts to the live room on the matching frame. The club follows the same idea:
the video's first frame equals the live club's default view (night), its last frame equals the live beach landing view
(sunset), and the page cuts at both ends.

## This job: the blockout flight (cheap, for the owner to judge the move)

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md` ("M17r" section).** No
`club/art`, page, server, `blender/m15` / `blender/m18` writes, no RunPod. Don't stop or touch other jobs' processes.

1. **Club as it is live**: merge the look-01 props from `blender/m15/club-m15-final.blend` (read-only) into a copy
   `blender/m17/club-m17-flight.blend` (from -09), so the club matches the live pack `club/art/pack-i/` (LED dance
   floor, mirror ball, bouncer and rope, vendor, limbo set, drinks...). Check the night state against
   `club/art/pack-i/base.png` and report the difference.
2. **The move**: start exactly on the club's live default view (night, native box (96,54)-(864,486), zoom 1.25) and
   end exactly on the beach landing view (sunset, native box (96,900)-(864,1332)). In between, make it **cinematic**
   (that's why the owner chose video): the camera may leave the fixed orthographic view (push in, swoop low over the
   crowd crossing Ocean Drive, glide over the Dear Leader Park monument and the dune, settle onto the beach), as long as
   it starts and ends on the exact live frames. **Night turns to the banner sunset during the move** (sun over the sea,
   behind the beach, never in view at the end frame). Propose the length (DinkDonk's is ~50 s; this one should be
   shorter, about 10-20 s) and say why.
3. **Blockout video**: `drafts/m17/flight-blockout-01.mp4`, cheap and fast (Eevee or low-sample Cycles, half
   resolution is fine), full length, 30 fps, with a small frame counter. Mark the 44 beach chatter spots and the
   crossing route as simple colored pins so the owner can see where people will be. One video only.
4. **Camera table**: export the per-frame camera (and the page mapping the overlay will need, as DinkDonk's
   `camera_A.json` / `mapping.json`) to `blender/m17/flight-camera-01.json`, so the page side can be planned now.

Rendering: before each render read `../standby/WORKING-ON.md` and check other `blender.exe` and `nvidia-smi`; if a
timing/perf run is listed, wait; if another job renders on the GPU, use the CPU; the GPU is fine when free.

## Notes

"M17r" section: the m15 merge check, the move beat by beat (seconds, what the camera does, when the light turns), the
length and why, render settings and time, what the final render will need (time estimate on this PC), and the return
trip question (beach to club: reverse the video or a second one; your recommendation). **Codex weekly usage is 89%**:
check it at start and before each render; Claude tells the owner at 90%; at 95% stop at a clean point with a resume
list. End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.

## Resume (Claude, 7 Dec 2026, after the stop at ~14:12)

- **Owner's order: render this on the local GPU** (the RTX 3050; the ending-storyboard and RunPod jobs are done, so it
  is free). Keep the CPU frames you already have only if they match the GPU frames exactly; otherwise re-render.
- **The owner liked Claude's storyboard of this flight**: `suggestions/look-02/storyboard/flight-storyboard-01.png`
  (live club 0 s -> push in over Ocean Drive and the crosswalk 1-5 s -> past Dear Leader Park while the light turns
  5-9 s -> over the dune and the timber ladder 9-12 s -> settle on the beach 12-15 s). Your 13 s move should follow
  these beats; say where it differs.
- **The lifeguard is now a random emote, drawn by the page** (owner, 7 Dec 2026): leave the tower deck empty (no
  penguin) and add the lifeguard's anchor to the camera table, like the chatter pins.
- Codex weekly usage is **94%**: at 95% stop at a clean point (finished frames kept, resume list in the notes).
