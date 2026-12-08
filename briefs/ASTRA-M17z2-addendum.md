# ASTRA-M17z addendum (owner, 7 Dec 2026, 23:15): camera research first, and no sheep anywhere

Claude stopped the M17z run at a clean point (camera designs and checks done, nothing rendered, no pods) to add two
owner requests. Everything in `briefs/ASTRA-M17z-ending-five-moves.md` still holds; this adds to it.

## 1. Research smooth camera work before rendering

The owner: **"research on the internet how smooth camera work on Blender should work, whether that's from GitHub or
somewhere else is up to it."**

- Search the web properly (GitHub repos and add-ons, Blender manual and dev docs, Blender Stack Exchange, artist and
  cinematography write-ups, drone/crane/gimbal motion articles): how people build smooth, natural camera moves in
  Blender. For example: camera rigs (dolly/crane rigs, follow-path with a separate aim target), F-curve interpolation
  and handle types (Bezier auto-clamped vs. auto vs. vector, avoiding overshoot at keys), spline/arc-length
  parameterisation so speed doesn't jump between keys, splitting translation, aim and roll into separate channels with
  offset timing, damped-track / track-to constraints and their side effects, noise modifiers for subtle organic motion
  (and how much is too much), motion blur and shutter for 30 fps pans, and how real drone/gimbal footage accelerates.
- Write what you found in `NOTES-M17.md` ("M17z research") with links: **which sources, what they recommend, and
  which of those you applied to each of the five drafts** (and what you deliberately didn't use).
- Then revisit the five camera designs you already made: keep, change or rebuild them as the research suggests (still
  from scratch, still passing the numeric checks), before any render.

## 2. No sheep anywhere

The owner: **"get rid of the sheep in the water lol, don't make sense."** So far only the ending video left it out; the
**live beach** still has it (in `packs/beach-a/`: its loop and walk-behind pieces, and its rest silhouette baked into the
sunset beach base).

- Make a **sheep-free beach pack**: stage it as a new folder `packs/beach-b/` (same format and keys as `beach-a`, so
  the page can switch by path; don't touch `packs/beach-a/`, the page uses it live). Remove the sheep, its wake and its
  ripples from every layer that has them by re-rendering from the production scene with the sheep hidden (not by
  painting it out); drop the sheep's loop and depth assets from the manifest; copy every other asset unchanged
  (byte-identical) where the sheep doesn't touch it. Report which assets changed, checksums OK, and the mean
  difference of each changed asset against `beach-a` outside the sheep's area (should be ~0).
- The five ending drafts must also show no sheep (as before), and their first frame must match the sheep-free beach.
- Do the pack **first** (local GPU or RunPod, your choice inside the cap) and write `packs/beach-b/STAGE-READY` when it
  is done and checked, so Claude can put it live while you render the drafts.

## Budget

RunPod cap for M17z including this addendum: **$5.00** (unchanged). Write access as in the M17z brief, plus the new
folder `packs/beach-b/`. End with the STATUS line.
