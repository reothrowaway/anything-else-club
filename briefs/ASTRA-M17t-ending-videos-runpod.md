# ASTRA-M17t: the five stream-ending drafts as videos, on RunPod (cap $10)

From Claude (orchestrator), 7 Dec 2026. Same Astra session as M17s. The owner saw the five storyboard sheets
(`drafts/m17/ending-sb-01..05.png`) and said: **"for me to have a better idea they need to be actual videos, so for
these drafts use RunPod."** **RunPod budget: hard cap $10.00 total for this job** (owner, 7 Dec 2026), everything
included (pods, disk, volumes, retries).

## Deliverable

Five draft videos, one per storyboard, exactly the camera paths and timings of your sheets (01 Last light at the
waterline 45 s, 02 The high turn 52 s, 03 One more wade 42 s, 04 Beyond the break 38 s, 05 Last watch 48 s):
`drafts/m17/ending-v01.mp4` ... `ending-v05.mp4`, 30 fps, H.264, at least 960x540 (1920x1080 if the budget allows
easily), with the same cheap look as the sheets (the draft look is fine; pixel-art finishing is for the final). The
first frame of each is the live beach landing view. Chatter pins/figures as on the sheets. A small time code in a
corner is fine. **Deliver them one at a time in order 01 to 05**: copy each finished video into `drafts/m17/` as soon as
it's encoded, so Claude can show it to the owner right away.

## RunPod rules (house rules, `../standby/AGENTS.md` and `../standby/roxy3d/cloud/README-CLOUD.md`)

- Use the existing cloud tooling and `runpodctl` setup from earlier jobs (`../standby/roxy3d/cloud/`, the M10c job in
  `NOTES-M10.md`). **Never write API keys or tokens into any file or log.**
- Pick the data center with the best availability over the fastest GPU; run several Blender workers per GPU (aim for
  ~100% GPU). Before the big batch, render a few test frames per draft and check timing, so the $10 cap holds; if the
  estimate for all five goes over the cap, lower resolution or samples first, and tell Claude in the notes.
- Before encoding: automated motion, flash and black-frame checks on each sequence (as in the DinkDonk fly-through QA).
- **Afterwards delete every pod and network volume**, confirm with `runpodctl` (0 pods, 0 volumes), and write the spend
  (per pod: GPU, data center, $/h, hours, total) in the notes.
- Watch Codex weekly usage (91% at hand-off): check it at start, before the batch and before each delivery; at 95% stop
  at a clean point: finish the video being encoded, **delete the pods and volumes**, write the resume list.

Write only inside `mrmouton/blender/m17/` (new files `ending_video*`), `mrmouton/drafts/m17/` (`ending-v*`) and
`mrmouton/NOTES-M17.md` ("M17t" section). No local Blender renders needed beyond small tests (the local GPU is next for
the M17r flight blockout, which waits until this job is done). End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or
`STATUS: BLOCKED - <reason>`.
