# V1R room lighting

20 Dec 2026 · Astra · `astra-v1r` · session `01a29395-0291-7ac2-9baf-9d28f83e429a`

The four changes apply to the baked 3D club. Each switch restores the previous treatment for just that item. Add one or more to `/?everyone=1` with `&`.

| Switch | Default effect |
| --- | --- |
| `a2=0` | Peach grazes the two shell rims and the arches below them. Cyan picks out the vertical fluting. The light follows the exported shell shapes in world space. A normal and brightness mask favors the raised stone and keeps the gaps dark. |
| `a3=0` | The broken pink and cyan bands in the bar windows follow the canopy kick. The glass uses a wider swing of `0.80 + 0.55 × kick` with the same beat and decay. The pane mask keeps the palms and sash dark. `beat=0` also stops this pulse. |
| `a4=0` | In party mode the mirror switch controls a cyan or pink glint traveling at the wall dots’ angular speed. Both rows bordering the equator catch the light. The 158 flat tiles share one material and their existing normals supply the direction. The central star, three orbiting stars and wall and floor dots keep their full original strength with either setting. |
| `b3=0` | A peach line climbs the curved bar steps on beats 1 through 4 of each 32-beat party phrase and holds at the top for one beat. It lights the rounded lips across the front and upper bevel, skipping the flat treads and lower trim. The cue shares the party clock and fade. |

## Cost

Three additional room draws when all four effects are in view, plus the same splits where visible in existing reflection captures. The shell faces already draw separately for their outline mask. The arches and pilasters add one batch, the ball one and the stairs one. The window pulse uses the existing glass draw. No additional passes, texture reads, per-guest work or per-frame allocations. The ball uses one sine and cosine pair per active frame. Its highlights and the stair timing run per vertex. The arch falloffs and window pulse run only on their own surfaces. No GPU timer run.

## Local checks

Muted headless Edge used `/?everyone=1` at 1080p on port 18780 with a private copy of the club state. Real DGG and Kick chat only. After the two-minute fill, `stats()` reported 30 fps at 1.25× with 50 walkers at the start of the party captures and 59 in ordinary light. The 1.90× dance view reported 30 fps with 76 walkers. These are spot checks. Startup and synchronous screenshot readbacks can interrupt frame pacing.

Each switch had a separate page load with party lights on in the first pass. Checked the visible materials and mirror gain. Each load disabled just its own effect. All four together removed all four treatments. Switching the mirror ball off in the local settings zeroed the tile gain. Turning party lighting off zeroed the stair cue. No new panel controls. Both changed files passed `node --check`. No page errors.

Open the ignored `qa/v1r/index.html` for the four 3× crops, motion strips and 1080p frames. For matched pairs the capture script replayed one frame's render calls with the corresponding URL switch applied to its materials. The simulation, cached reflections and camera stayed fixed. Repeated WebGL draws can differ by a few pixels elsewhere in the frame.

## Opus review follow-up · 20 Dec 2026

The review of `9e9e11b` found that the first pass reduced the mirror ball's bloom too far and the glass and stair cues were hard to read at stream size. A2 kept its approved look. Comments identify the page coordinates and stair geometry tied to `club3d-d/club.glb`.

Checked the new matched 1920×1080 frames first, then made the 3× crops. After two minutes of real chat, the page reported 30 fps with 53 walkers. It also reported 30 fps after the party captures with 63 walkers, after the normal-light captures with 74 and at 1.90× dance zoom with 81. The mirror setting took the glint gain from 1 to 0 and back to 1. A separate load with A3, A4 and B3 off kept A2 active. No page errors. Stopped the server and Edge by PID and checked both ports.

- **A3** · The new comparison catches the canopy kick 0.022 beats after the downbeat. The broken bands brighten while palm silhouettes remain dark.
- **A4** · Kept all four flares at 100%. The wider, brighter sweep lights both equatorial rows. The ball kept its white-cyan bloom at full size. In the same 90 × 89 pixel area used for the crop, 519 pixels had all three channels above 225 with A4 off and 654 with it on. The capture script changes only the tile material for this pair.
- **B3** · The third lip lights at beat 2.98 in the comparison. Most exposed columns show a strong 3–4 pixel core at 1.25×, counting pixels where at least one channel changed by more than 40 out of 255. The five-frame strip includes the top step near the beginning and end of its one-beat hold.

No changes to the camera, guests, show logic, art packs or resolution. No full show sweep, long performance run, push, merge or deployment.
