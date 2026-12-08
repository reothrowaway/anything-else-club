# ASTRA-M04: scene data for the chosen club (M03 draft 04), for the working prototype

From Claude (orchestrator), 6 Dec 2026. Read `mrmouton/AGENTS.md` and the bottom of `mrmouton/PROGRESS.md` first.
**Write only inside `mrmouton/`.** No ImageGen, no Blender in this job: measurements on the existing picture only.

## Why

MrMouton picked **`drafts/m03/draft-04.png`** (the pixel-art Ocean Drive Deco club). Claude is building a working
prototype page on that exact picture (1920x1080): real DGG and Kick chatters walk in as their emotes. For it to look
right the page needs to know which painted props a walker can pass **behind**, where the dance floor tiles are so it
can light them, where the screen is, where the lights are, and where people come in. `drafts/m03/floor-04.json` (your
M03 floor map) stays the walkable floor; extend it as below.

## Deliverable: `club/data/scene-04.json` (1920x1080 pixel coordinates of `drafts/m03/draft-04.png`)

```json
{
  "walk":  [...], "avoid": [...], "person": {...},
  "spots": [{"x": 0, "y": 0, "kind": "dance|bar|dj|jukebox|sofa|window|street|door|screen", "name": "..."}],
  "occluders": [{"name": "front railing 2", "poly": [[x, y], ...], "base": 0}],
  "dancefloor": {"corners": [[x, y], [x, y], [x, y], [x, y]], "cols": 0, "rows": 0},
  "screen": {"corners": [[x, y], [x, y], [x, y], [x, y]]},
  "sign": {"box": [x0, y0, x1, y1]},
  "lights": [{"x": 0, "y": 0, "r": 0, "color": "#ff4fc8", "kind": "lamp|spot|neon|window"}],
  "entries": [{"x": 0, "y": 0, "name": "sidewalk left end"}]
}
```

- `walk`, `avoid`, `person`: from `floor-04.json`. Also make the **raised round bar platform** walkable (its top floor
  and the stairs leading up to it), so people can stand at the bar; keep the counter itself in `avoid`. Check that the
  stairs connect it to the main floor.
- `spots`: 12-20 feet positions with a `kind`: several on the dance floor (`dance`), in front of the bar counter on the
  platform (`bar`), by the DJ booth, by the jukebox, beside the sofas, at the big windows, on the sidewalk (`street`),
  in front of each door (`door`), in front of the screen.
- `occluders`: **every painted thing a walker could stand behind**, as a tight polygon around that thing's own pixels
  (follow its outline within about 2 px; include the whole height: a palm with its leaves, a lamp post with its globe,
  a railing segment with its posts). `base` = the y of the line where it stands on the ground (its front-most foot):
  the page draws the prop over a walker whose feet are above that line. Cover at least: the front railing segments
  and their posts, the palms in planters (floor and sidewalk), the lamp posts, the two truss light towers, the DJ
  booth and its steps, the jukebox, the sofas and tables, the bar platform's front rail and posts, the light columns.
  Leave out the back wall and what is above the floor's back edge (nobody walks behind those).
- `dancefloor`: the four corners of the checkered floor (in order: back-left, back-right, front-right, front-left) and
  how many tiles across each way, so the page can light single tiles.
- `screen`: the four corners of the dark screen under the sign (same order).
- `sign`: a box around the "Anything else?" neon.
- `lights`: the light sources whose glow the page may pulse: street lamps, the truss spot heads, neon strips, the bar's
  lamps (centre, rough radius, colour).
- `entries`: where people arrive and leave: both ends of the sidewalk, and the doors.

## Check

Draw everything over the picture into `club/data/check-scene-04.jpg` (1920 px wide so the outlines can be judged):
walk green, avoid red, occluders yellow outlines with their `base` as a short cyan line, spots as labelled dots,
dance floor grid, screen and sign boxes, lights as circles, entries as arrows. Look at it at full size and fix any
outline that cuts into the floor or misses part of its prop. Also test a few occluders numerically: a point just above
each `base` inside the polygon must be on a painted prop pixel, not floor.

## Also

- A short `club/data/NOTES-M04.md`: how you traced, and anything uncertain.
- A short entry at the bottom of `mrmouton/PROGRESS.md`.

Tools: Python has no Pillow; Node 26 is installed; ffmpeg is at
`%USERPROFILE%\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe`.

Codex weekly usage was reset (2% used at the start). Check it before you start; at 95% used, stop at a clean point
and say what is done.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
