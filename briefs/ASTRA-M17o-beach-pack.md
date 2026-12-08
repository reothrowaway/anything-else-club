# ASTRA-M17o: the beach art pack (staged, not live)

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17j (Astra). The owner approved the beach
(render-04), the club sunset (club-sunset-render-03), the park strip and its Dear Leader Park monument (built by
GPT-6.2 Sol in M17k-M17n: `blender/m17/club-m17-sunset-07.blend`, `drafts/m17/park-render-07.png`, notes "M17k"-"M17n"
in `NOTES-M17.md`), and said to go ahead. **This is the full production render of the beach extension, authorized by
the owner (7 Dec 2026). Local machine only, no RunPod.**

## Where it goes

**Stage the pack in `mrmouton/packs/beach-a/`** (new folder). Don't write into `club/art/` (pack-i is live and owned by
the main club session), the page, the server or `blender/m15/` / `blender/m18/`. Also write `blender/m17/` (scene and
scripts), `drafts/m17/` (checks) and `NOTES-M17.md` ("M17o" section). Start from `club-m17-sunset-09.blend` (M17q: Sol rebuilt the monument's WEOW portrait from the emote's own pixels after the owner rejected the painted glasses, 7 Dec 2026).

## What the pack is for (how the page will use it)

The stream shows the club (night). On a control-panel command the camera pans down over the park strip to the beach
landing view, and **during the pan the scene turns to sunset**; the beach is only ever seen at sunset. So:

- **Club (rows 0-539 native)**: the live pack-i stays the club at night. Add only a **club sunset base**: one full
  960x540 sunset still (@2x as 1920x1080, like pack-i's base) that the page crossfades over pack-i during the pan, plus
  the few sunset light layers it needs to stay alive (the sign and the main neon), if any. It must show the club
  **as it is live now** (pack-i, look-01: LED dance floor, mirror ball, bouncer and rope, vendor, limbo set, drinks,
  etc.), so **first merge the look-01 props from `blender/m15/club-m15-final.blend` into the sunset scene** (read-only
  from m15) and check the merged night state against `club/art/pack-i/base.png` (report the difference). Chatter
  walkers, jannies and mascot loops stay the page's job.
- **Park strip (from row 540 down to where the beach view starts)**: both states, night and sunset bases, so it can
  crossfade with the club. Its layers: depth cut-outs for the palms, lamps, benches, monument (walkers pass behind
  them), lights (park lamps, the monument's star at night) with their reflections, palm sway loops.
- **Beach (down to row 1343)**: **sunset only**. Base plus layers in pack-i's style: depth cut-outs (tower cabin, legs
  and stair, net and posts, umbrella canopies, torches, bonfire seats), lights with their rooted reflections (five
  torches, three umbrella strings, bonfire, tower pink neon: the ten pairs of draft-02/render-04), loops (surf and
  foam lines, fire, torch flames, the sheep wading, the penguin lifeguard, umbrella flutter).

## Format

Follow pack-i exactly so the page can load it with little new code: `manifest.json` (same fields; `native` and `stage`
for the extended canvas 960x1344 / 1920x2688; every asset with x, y, w, h, z, blend, frames, fps, cols, rows, kind,
group), `scene.json` for the park and beach (walk mask polygons, the crossing route from the crosswalk to the timber
ladder, the 44 chatter spots of the blockout with their activities, the 2 janny rake spots, entries), and
`checksums.json` (SHA-256). Reuse the pack tooling from look-01 where it fits (`blender/m15/pack_static.py`,
`pack_loop.py`, `opus_pack.py`, `verify.py`; `NOTES-M15.md`), copying it into `blender/m17/`, not editing m15. Same
pixel pipeline as the approved renders (hard pixels, nearest-neighbor @2x). Keep the night state of the club exactly
as it is.

## Rendering

Before each render batch read `../standby/WORKING-ON.md` and check for other `blender.exe` processes and `nvidia-smi`:
if a timing/perf run is listed, don't render, wait and check again; if another job is rendering on the GPU (M18), use
the CPU; if the GPU is free and no timing run is listed, you may use the GPU. Note render times.

## Checks and notes

- Verify every manifest entry exists and matches its checksum; composite the whole pack (night club + park night,
  and sunset club + park + beach) into `drafts/m17/pack-beach-a-night.png` and `pack-beach-a-sunset.png` (full
  1920x2688) and compare them with the approved renders (club-sunset-render-03, park-render-07, render-04).
- "M17o" section: what's in the pack, layer counts, render settings and times, the m15 merge check, what the page
  needs to do with it (crossfade order, which layers belong to which state), what's left.
- **Codex weekly usage is 88% at hand-off.** Check it at start and before each render batch. At **95%** stop at a clean
  point (finished batch, notes written, a clear "resume here" list). Claude tells the owner at 90%.
- End with one line: `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.
