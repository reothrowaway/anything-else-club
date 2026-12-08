# ASTRA-M17u: draft 1 ends on the banner-style shot (coastline right, sea left)

From Claude (orchestrator), 7 Dec 2026. Same Astra session as M17s/M17t. **Start only after M17t is fully done (all five
videos delivered, pods and volumes deleted, spend written).**

## The owner's note on video 1

He compared `drafts/m17/ending-v01.mp4` with Claude's mock `suggestions/look-02/storyboard/ending-storyboard-01.png`:
"B1 goes to the beach while panning to the right slowly, then it looks at the sheep, and then it's just a sunset over
the ocean. While the draft that I just posted is a sunset where you can see **on the right the beach, the palm trees,
and maybe some small dunes** or something like that, **and on the left the sea**." Claude's M17s brief only named the
banner's palette, not its framing; that was the miss. The target framing is the show's offline banner
(`suggestions/look-02/reference/offline_banner.png`): camera low on the sand, looking along the shoreline; the beach
curves away on the right with palm trees, small dunes and a headland in the distance; the sea on the left with the
sun low over it and its glitter path; the violet-to-orange sky with rays. (No text, and the sheep need not be in it.)

**Owner's pick: only draft 1 gets this ending for now** (the other four stay as they are).

## What to do

1. In a copy `blender/m17/club-m17-ending-sb-02.blend` (from your M17s/M17t scene): **extend the coast** along the
   shoreline in the direction the camera will look: more beach curving away, palms (the club's palm look), small dunes
   with sea oats, a low headland or rocky point far off, the sea meeting it. Keep the existing beach and everything in
   the first part of draft 1 as it is.
2. **Re-time draft 1's ending**: keep its path up to the waterline and the sheep, then instead of the straight-out-to-sea
   hold, turn/drift so the last 10-15 s hold on the banner framing (beach and palms on the right, sea and sun on the
   left). Total length about the same (45 s).
3. **A still first**: render the final framing locally (the local GPU is free for this) as
   `drafts/m17/ending-v01b-endframe.png` (1920x1080), next to the banner in `drafts/m17/ending-v01b-endframe-vs-banner.jpg`,
   so Claude can show the owner right away. Then continue without waiting.
4. **The video on RunPod**: render the changed part (or the whole draft if simpler) and deliver
   `drafts/m17/ending-v01b.mp4` (same settings as ending-v01: 1080p, 30 fps, draft look), with the same motion, flash and
   black-frame checks. **The $10.00 cap is for M17t and M17u together** (write the running total); delete every pod
   and volume afterwards and confirm 0 pods, 0 volumes.

Write only inside `mrmouton/blender/m17/` (new files), `mrmouton/drafts/m17/` (`ending-v01b*`) and
`mrmouton/NOTES-M17.md` ("M17u" section). Codex weekly usage: check at start and before the RunPod batch; at 95% stop at
a clean point (pods deleted). End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.
