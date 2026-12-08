# ASTRA-M17s: five storyboard drafts of the stream-ending transition, rendered from the real Blender scene

From Claude (orchestrator), 7 Dec 2026. **A new Astra session** (another Astra job, M17r, runs in parallel in its own
session: the club-to-beach flight blockout; don't touch its files). Read `mrmouton/AGENTS.md`, `../standby/AGENTS.md`,
the end of `PROGRESS.md`, `NOTES-M17.md` (the beach, park and Dear Leader Park monument work, M17-M17q) and
`suggestions/look-02/BEACH.md`.

## What the owner wants

The stream ends with a pre-rendered transition: from the live beach view (sunset), the camera moves slowly over the
chatters and turns to face **the sea and the setting sun** (the sun sets over the ocean behind today's camera, so it is
never seen in the live views; this move reveals it). Claude made a cheap mock storyboard,
`suggestions/look-02/storyboard/ending-storyboard-01.png` (panels 4-5 faked from the show's offline banner,
`suggestions/look-02/reference/offline_banner.png`, which is also the mood target for the sunset sky). **Owner, 7 Dec
2026: "This is why we are also doing it all on Blender so it's easier to make transitions like this. Make 5 drafts in
total of this transition, including this one."**

So: **five storyboard drafts, each with real frames rendered from the Blender scene**, cheap:

1. **Draft 1 = Claude's storyboard, rebuilt with real frames**: slow drift low over the crowd (umbrellas, towels,
   bonfire) -> reach the waterline (the wading sheep, torches) -> tilt up -> the horizon rises -> hold on the sun
   setting over the sea.
2. **Draft 2 = crane up and turn**: rise high above the beach, swing 180 degrees in the air to face the sea, the sun on
   the horizon below a big sky.
3. **Draft 3 = follow the sheep**: the camera follows the sheep mascot wading out, then lifts with it to the sunset.
4. **Draft 4 = skim the water**: through the crowd at head height past the bonfire, then out low over the surf,
   skimming the waves toward the sun.
5. **Draft 5 = orbit the lifeguard tower**: a slow half-orbit around the tower (the penguin lifeguard waves goodbye),
   ending with the tower's silhouette against the sun.

You may swap one of 2-5 for a better idea of your own; say why.

## Build and render (cheap)

- Work in a copy `blender/m17/club-m17-ending-sb.blend` from `blender/m17/club-m17-sunset-09.blend`. Only the beach and
  sea matter here. For the sea-facing views, **extend the sea to a horizon and add the sunset sky and sun** (the
  offline banner's palette: violet top, orange-pink rays, the sun low over the water, sun glitter on the sea), simple
  and cheap; keep the club's pixel-art look as far as the cheap render allows. Mark chatters as simple colored pins or
  silhouettes at the 44 beach spots (the page draws the real ones).
- Each draft: 5-6 key frames from its camera path, rendered cheap (Eevee or Workbench if the GPU is free, else
  low-sample Cycles on CPU; half resolution is fine), laid out as **one storyboard sheet**
  `drafts/m17/ending-sb-0N.png` (N = 1-5) in the style of Claude's sheet: numbered panels, time stamps (total length
  30-60 s, slow), one-line captions, plus a small side or top view of the camera path. **The first frame of every draft
  is the live beach landing view** (native box (96,900)-(864,1332)) so the cut from the live page is invisible.
- Also `drafts/m17/ending-sb-overview.jpg`: the five sheets small, one per row, labeled.

Write only inside `mrmouton/blender/m17/` (new files only: `club-m17-ending-sb.blend`, `ending_sb*.py`),
`mrmouton/drafts/m17/` (`ending-sb-*`) and `mrmouton/NOTES-M17.md` ("M17s" section). No RunPod, no page, server,
`club/art`, `blender/m15`, `blender/m18`, and no files of the running M17r job (`club-m17-flight*`, `flight-*`).
Before each render read `../standby/WORKING-ON.md` and check other `blender.exe` and `nvidia-smi`: if a timing/perf run
is listed, wait; if another job uses the GPU, render on CPU.

## Notes

"M17s" section: each draft's camera path and timing, what the sea and sky are made of, render settings and times, your
pick and why. **Codex weekly usage is 89%** (shared with the M17r job): check it at start and before each render batch;
at 95% stop at a clean point (finished sheets kept, a resume list). End with `STATUS: DONE`, `STATUS: PAUSED - <where>`
or `STATUS: BLOCKED - <reason>`.

## Owner's order, 7 Dec 2026 (overrides the render rules above)

"First the drafts, in series on the GPU not parallel, then [the flight blockout] also on the GPU." The M17r flight job
is stopped and waits until you're done, so **the GPU is yours: render on the GPU** (still check WORKING-ON.md for a
timing/perf run first). **One draft at a time, in order 1 to 5: finish each sheet completely
(`drafts/m17/ending-sb-0N.png`) before starting the next**, so Claude can show each to the owner as soon as it exists.
Keep the frames you already rendered if they're good. The overview comes last.
