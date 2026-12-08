# ASTRA-M03: Miami Beach party / club, 5 ImageGen concept drafts (people-free, with floor maps)

From Claude (orchestrator), 6 Dec 2026. Read `mrmouton/AGENTS.md`, `mrmouton/research/RESEARCH.md` and
`NOTES-M01.md` first. **Write only inside `mrmouton/`.**

## What changed since M01

The fan's own words were **"a Miami Beach party vibe"**, and he sent what he used before: a pixel-art GIF of a night
club, `research/cringe-crew/The_Cringe_Crew.mp4` (frames: `research/cringe-crew/frame-03s.png`, `sheet.jpg`). So
"Miami Beach" is most likely the **place** (South Beach, Ocean Drive, the Art Deco hotels and their neon), not sand by
the water, and the vibe is a **party / club at night**. M01's ten drafts were all literal beaches; this round is the
club take.

What his GIF has (keep the ideas, not the drawing): a cut-away club room seen from high in front; a big pink neon
script sign with the crew's name on a purple brick wall; a **light-up checkered dance floor** in the middle; a jukebox;
a bar with stools up a few stairs on one side; a railing along the front; truss spotlights; posters; the sheep and cat
mascots among the dancers.

## Five concepts

Five different Miami Beach party places, each at night, each with room for a crowd. Suggested spread (swap one for
something better from the research and say why):

1. **Ocean Drive Deco club.** An Art Deco nightclub cut open toward the camera: light-up dance floor in the middle,
   DJ booth, bar with stools on a raised side, a pink neon "Anything else?" script sign on the back wall, the Ocean
   Drive sidewalk with neon hotel fronts and palms as the strip along the front (like the lobby's street).
2. **South Beach rooftop pool party.** The roof of a Deco hotel: pool, DJ, dance floor, bar, cabanas, neon; the beach,
   the ocean and other neon roofs below and behind.
3. **Retro neon lounge.** 80s Miami (pink and teal, neon palm and flamingo signs, glass blocks, a chrome bar,
   a sunken dance floor, a stage); the moodiest of the five.
4. **Pixel-art Deco club.** The GIF's club idea moved to Miami Beach, in **the GIF's pixel-art style**: checkered
   dance floor, Deco curves and porthole windows, palms and the neon street through big windows.
5. **Pixel-art Ocean Drive block party.** Outdoors in **the GIF's pixel-art style**: a closed-off Ocean Drive block at
   night, café terraces, a DJ stage, neon Deco hotel fronts, the beach and the sea glimpsed beyond.

## Style and camera

- **Drafts 1-3: the DinkDonk lobby's pre-rendered look** (`../standby/roxy3d/out10t/full.png`, attached): a 3D
  isometric diorama at night, magenta and cyan neon, soft light pools, rich detail. **Drafts 4-5: the GIF's pixel art**
  (`frame-03s.png`, attached): chunky pixels, purple/pink/blue palette, crisp outlines.
- **Camera (all five):** the lobby's high isometric 3/4 view, looking down at roughly 35°, diagonal to the layout,
  the whole place in one 16:9 frame, cut away with no roof and no front wall over the main area, a strip of street or
  sidewalk along the front edge. (The GIF's high front view is close; prefer the lobby's diagonal.)
- **Brand winks (small, a few per draft):** the hot-pink neon script "Anything else?" (the stream's name; use it, not
  the GIF's "The Cringe Crew"), the cream fluffy sheep mascot and a black cat as decor (neon sign shapes, a plush on the
  DJ booth, a poster), never as people. Garbled small text is fine in a draft; the main sign should read.
- **A big screen** in each draft where chat polls and messages could show, upper-center or upper-left.
- **Stream overlay:** the stream's chat box and second cam can cover the **right third** of the frame
  (about x 1000-1900, y 0-1000 at 1920x1080). Keep the sign, the screen, the DJ and the dance floor's center out of it;
  put bar seating, tables or decor there.

## No people

The page fills the place with real chatters (DGG and Kick) as small walkers wearing their emote, about **50 px tall**
at 1920x1080 at mid-floor. So paint **no people at all**: an open, empty, lit party place, ready for a crowd of
50-150. Size stools, doors, railings and the bar for 50 px adults. Lots of clear walkable floor; many spots to hang out
(dance floor, bar, DJ, pool edge, screen, sidewalk, terrace tables).

## Research first

1. Google Images search of the owner's exact words: `Miami Beach party vibe`, then `Miami Beach club vibe`.
2. Then every part, with photos: South Beach nightclub interiors (light-up dance floors, DJ booths, bars), Ocean
   Drive Art Deco hotel fronts and neon at night, Miami Beach rooftop pool parties, 80s Miami neon interiors (glass
   blocks, pink and teal), pixel-art night club scenes (for 4-5).
3. Link the sources in the notes. No real people's likeness, no real club names or logos.

## Floor maps (as in M02)

For each draft, `drafts/m03/floor-NN.json` in 1920x1080 pixels, same format as `drafts/m01/empty/floor-NN.json`:
`walk` polygons (open floor people could stand on), `avoid` polygons (props inside them: bar counter, DJ booth, pool,
tables, sofas), 6-10 `spots` (feet positions of hangout points), and `person` (`yTop`, `hTop`, `yBottom`, `hBottom`:
the height in px of a standing adult at the back and at the front of the floor, measured from doors, stools and
railings). Check each one by drawing it over its draft into `drafts/m03/check-NN.jpg` (960 px wide) and looking at it.

## Deliverables

- `drafts/m03/draft-01.png` ... `draft-05.png`, each 1920x1080 (scale and crop without distortion if ImageGen gives
  another size; keep the original as `draft-NN-orig.png`).
- `drafts/m03/floor-01.json` ... `floor-05.json` and `check-01.jpg` ... `check-05.jpg`.
- `drafts/m03/sheet.jpg`: all five in one row or a 3+2 grid, 1920 px wide, each tile labelled **with its number only**
  (owner: numbers, not names).
- `mrmouton/NOTES-M03.md`: sources (links), per draft a 2-4 word title, the idea in one sentence, where people hang out,
  and the exact ImageGen prompt.
- A short entry at the bottom of `mrmouton/PROGRESS.md`.

Tools: Python has no Pillow; ffmpeg is at
`%USERPROFILE%\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe`; Node 26 is installed.

Codex weekly usage is 86% used at the start (another Astra job may be running too). Check it before you start and
between drafts; at 95% used, stop at a clean point and say how many drafts are done.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
