# U4 · Dancers react to the party lights

13 Dec 2026 · `astra-u1` from `9019670` · Codex session `01a26cb5-bba3-7ae0-9d9f-ab4c0ec497b7`

## Controls

Use **Activate dance floor** on the panel's Now card. **Lights ON · Turn off**
fades the lighting and added bounce out together. The saved setting is
`partyLights`, off by default. Turning off the mirror ball separately stops
its glints from hitting the crowd. The timed party event is still independent.

## What changed

- `club/3d-party.js` samples the live 8 × 6 LED colors around each walker's
  feet. The sampler uses the stage grid so the mix follows the skewed tile
  seams. The rig and the crowd share the six shaft positions and the moving
  glints for the current frame. The strongest crossing wins and decays
  smoothly. The beach uses the same rotating coral and turquoise pools as
  the sand, averaging over the individual light dashes.
- `club/3d-crowd.js` applies the color before premultiplying the sprite.
  The light fades from the feet up. A crossing picks out the silhouette
  using the emote texture's alpha. The shader caps the contribution and
  uses the remaining brightness in each channel to preserve detail. There
  is no extra per-chatter canvas or render pass.
- Ordinary dancers peak together at 118 BPM. Their original turns, tilts
  and side steps continue. Move type, alternating beats and passing light
  change the height of each hop. Cast and costume walkers keep their own
  choreography, including the panel's dance party. They can still catch
  the light. The gold costume and Sunset skip both effects. The overlay,
  name tags, rings, chat selection behavior and Quickdraw fade are unchanged.

## Checks

Checked on the isolated worktree server at port 18780 with guarded headless
Edge, real chat, `?everyone=1` and 1920 × 1080 output. Kept media under
`qa-out/` because it contains chat.

- Projected all 48 tile meshes through the stage camera. The largest
  distance between a projected center and its grid midpoint was 0.96 stage
  pixels. Checked the light at all six shaft centers and compared glint
  response with the mirror ball enabled and disabled.
- Checked 16 beats at every tile center, both beach hues, the five dance
  moves, the role guard and the return to normal movement at zero gain.
  Quickdraw faded to zero in 0.3 seconds in the numeric check and held
  the party gain at zero in the live voting phase.
- Both changed modules passed `node --check`. The timing samples measure
  intervals between people-layer draws without a screencast running.
  These are local browser measurements. OBS and hosted performance are
  unverified.

## Real-time video

The room had DGG traffic and no observed Kick lines. With few dance
emotes arriving, I used the panel's existing party event to bring real
chatters to both floors. The clips show the color and rim response on
the event cast. Their scripted moves stay in charge. The ordinary
dancer bounce was checked separately with the live beat and numeric
tests. No chat messages were injected.

- `qa-out/u4-film/U4-club.mp4` — 19.7 seconds, 553 captured frames
- `qa-out/u4-film/U4-beach.mp4` — 19.6 seconds, 584 captured frames

Both clips use real screencast timestamps encoded at 1080p30. Decoded
both and reviewed the frames. The largest adjacent changes in mean
grayscale at 160 × 90 were 0.88 and 0.55 levels out of 255 respectively.
That checks full-frame jumps only. No formal photosensitivity test was run.

## Frame timing

RTX 3050, 30 fps cap. Two 5.8-second samples per state in off/on/on/off
order after 1.5 seconds to settle. The live population ranged from 18 to
24. Raw intervals are in `qa-out/u4-film/frames.json`.

| Room | Lights | FPS | Mean ms | p95 ms | Worst ms | Over 50 ms |
|---|---|---:|---:|---:|---:|---:|
| Club | Off | 30.00 | 33.33 | 34.9 | 37.5 | 0 |
| Club | On | 29.96 | 33.38 | 35.0 | 66.1 | 1 |
| Beach | Off | 30.00 | 33.33 | 34.4 | 35.0 | 0 |
| Beach | On | 30.00 | 33.33 | 34.5 | 35.2 | 0 |

An auxiliary count during recording used the wrong floor lookup. I
corrected the QA script and repeated the count and timing during live
parties without recording (`qa-out/u4-active/frames.json`). All three
club dancers and all 11 beach dancers picked up the lighting. Over 272
intervals in each room the club averaged 30.00 fps and the beach 29.99 fps.
The longest intervals were 43.3 and 43.7 ms. No page errors or warnings
were reported during that run.
