# ASTRA-M02: people-free versions of the 10 drafts, plus their walkable floor

From Claude (orchestrator), 5 Dec 2026. Same project as M01 (read `mrmouton/AGENTS.md`). **Write only inside
`mrmouton/`.**

## Why

The owner wants to see each M01 draft the way it would look on stream: the painted people replaced by the real
walkers (DGG chatters as their emotes, with chat bubbles from real DGG chat). Claude composites the walkers in a
browser page. For that the page needs each draft **without people**, and the **floor where walkers may stand**.

## 1. People-free drafts

For each `drafts/m01/draft-NN.png` (01-10, 1920x1080), make `drafts/m01/empty/draft-NN.png` (1920x1080): the same
picture with **every painted person removed** (walking, standing, sitting at bars or on daybeds, in the water) and the
floor, furniture and shadows filled in where they stood. Change nothing else: same camera, framing, props, palette,
light and text. Use ImageGen editing with the draft as the input image.

Check each result against its draft at the same size. If the edit moved, rescaled or redrew the scene (props in other
places, different horizon, new objects), redo it. If a person can't be removed cleanly after two tries, keep the best
try and note where the leftover is.

## 2. Walkable floor and scale, per draft

`drafts/m01/empty/floor-NN.json`, in 1920x1080 pixel coordinates of the empty draft:

```json
{
  "walk":  [[[x, y], [x, y], ...], ...],
  "avoid": [[[x, y], ...], ...],
  "spots": [{"x": 0, "y": 0, "name": "bar"}, ...],
  "person": {"yTop": 0, "hTop": 0, "yBottom": 0, "hBottom": 0}
}
```

- `walk`: one or more polygons covering the open ground people could stand on (sand, deck, terrace, promenade, pier,
  shallow water only where the draft shows people standing in it). Leave out water, walls, the sky, and anything
  above the ground.
- `avoid`: props inside a walk polygon that walkers must not stand on (pool, fire pit, bar counter, daybeds, towers,
  stage desk, benches...).
- `spots`: 4-10 hangout points on the walkable floor (in front of the bar, by the DJ, at the screen, at the water's
  edge...), each where a person's feet would be.
- `person`: how tall a standing adult is in this picture, in px from feet to head: `hTop` at the back of the walkable
  floor (feet at `yTop`) and `hBottom` at the front (feet at `yBottom`). Measure it from the people in the original
  draft and the props (doors, stools, railings), so walkers match the art's scale.

Check each floor file by drawing it over its empty draft (walk in green, avoid in red, spots as dots, two scale bars)
into `drafts/m01/empty/check-NN.jpg` (960 px wide is enough) and looking at it.

Tools: Python has no Pillow; ffmpeg is at
`%USERPROFILE%\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe`; Node 26 is installed.

## Deliverables

- `drafts/m01/empty/draft-01.png` ... `draft-10.png`, `floor-01.json` ... `floor-10.json`, `check-01.jpg` ... `check-10.jpg`.
- `mrmouton/NOTES-M02.md`: per draft, anything that could not be removed or that changed, and how the scale was measured.
- A short entry at the bottom of `mrmouton/PROGRESS.md`.

Check the Codex weekly usage before you start and between drafts; if it reaches 95% used, stop at a clean point and
say how many are done.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
