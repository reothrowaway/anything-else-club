# ASTRA-M01: "Anything Else?" beach hangout, 10 ImageGen concept drafts

From Claude (orchestrator), 5 Dec 2026. Read `mrmouton/AGENTS.md` and `mrmouton/research/RESEARCH.md` first.
**Write only inside `mrmouton/`.**

## The job

A fan of the DinkDonk Cinema lobby wants the same kind of scene for their stream, *Anything Else?* on Kick
(Dan and MrMouton): a pre-rendered isometric place where the stream's chatters show up as small walkers and hang out.
The owner's words: **"people hanging out in Miami on the beach, maybe on a beach club or something like that"**.

Make **10 concept drafts** with ImageGen so the owner can pick a direction. Concepts only: no Blender, no page code,
no close-ups, no extra variants.

## Keep from the DinkDonk lobby (`../standby/roxy3d/out10t/full.png`, attached)

- **Camera:** the same high isometric 3/4 view: looking down at roughly 35°, diagonal to the layout, the ground plane
  running from the lower left to the upper right, the whole place in one 16:9 frame, cut away with no roof over the
  main hangout area, and a strip of "street" (here: sand, promenade or water) along the front edge.
- **What the scene is for:** a stage for walkers. The page later adds chatters as small figures (about 40-60 px tall
  at 1920x1080) wearing their emote. So the art needs plenty of open, walkable floor (sand, decking, promenade) and
  many clear spots to hang out, enough for 50-150 people to spread out: a bar, seating, a DJ booth or stage, the
  water's edge, a big screen or board where chat polls and messages could show, and so on.

## Take from the stream (attached; more in `research/`)

- **Style:** hand-painted soft anime/lo-fi illustration, like the offline banner and the overlay frames. Not the
  lobby's photoreal 3D render look.
- **Palette and light:** dusk. Violet sky with stars and sun rays, magenta and orange glow, peach-pink sand,
  teal-blue sea with flat cream foam lines, dark purple palm silhouettes with a warm rim, lavender cumulus clouds.
- **Brand winks (small, optional, a few per draft):** the hot-pink neon script logo "Anything else?", the cream fluffy
  sheep mascot (MrMouton = "mouton" = sheep) and a black cat (Dan's cat hood, the Patreon cat flair). Keep text short.
  Garbled small text is acceptable in a draft; the logo should still read as pink neon script.

## Research first

1. Google Images search of the owner's exact words: `people hanging out in Miami on the beach beach club`.
2. Then every part, with photos: South Beach lifeguard towers, Miami beach-club decks (daybeds, cabanas, umbrellas,
   pools, bars, DJ booths), Ocean Drive Art Deco fronts and neon, Miami Beach at dusk, palms used there, beach
   boardwalks and piers, and anything else Miami-beach your concepts use.
3. Link the sources in the notes. No real people's likeness; no real club names or logos.

## Ten distinct concepts

Ten different layouts and ideas, not ten versions of one. All share the camera, the painted style and the dusk
palette. A suggested spread (swap any for something better from the research, and say why):

1. Beach club deck: daybeds, cabanas, a pool and a bar on decking above the sand, the sea along the front.
2. South Beach strand: Art Deco lifeguard towers, umbrellas, a volleyball net, the Ocean Drive neon strip behind.
3. Art Deco hotel terrace and pool spilling onto the beach.
4. Starry beach bonfire with a tiki bar and string lights (closest to the offline banner).
5. Rooftop pool club with the beach and ocean below.
6. Pier or boardwalk with food stalls, benches and a little stage.
7. The *Anything Else?* beach shack: an open-air broadcast booth (the news desk from the channel banner) with the
   crowd hanging out around it.
8. Sandbar party: shallow water, a few moored boats, people standing in the water and on the sand.
9. After dark: the beach club lit by neon, the moodiest of the ten.
10. Your wildcard from the research.

In every draft show a light scatter of small, simple, faceless figures (10-20) so the owner can see the scale and
where people would hang out. Leave most of the floor open.

## Deliverables

- `mrmouton/drafts/m01/draft-01.png` ... `draft-10.png`, each 1920x1080. If ImageGen gives another size, scale and
  crop to 1920x1080 without distortion and keep the original as `draft-NN-orig.png`.
- `mrmouton/drafts/m01/sheet.jpg`: all ten in a 5x2 grid, 1920 px wide, each tile labelled with its number and a
  2-4 word title, readable at that size.
- `mrmouton/NOTES-M01.md`: the sources (links); per draft its title, the idea in one sentence, where people hang out,
  and the exact ImageGen prompt.
- A short entry at the bottom of `mrmouton/PROGRESS.md`.

Tools: Python has no Pillow here; ffmpeg is at
`%USERPROFILE%\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe` for scaling, cropping and the sheet.

Check the Codex weekly usage before you start and between drafts; if it reaches 95% used, stop at a clean point and
say how many drafts are done.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
