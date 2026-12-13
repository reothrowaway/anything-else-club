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
  smoothly. Only the LED grid and its narrow interpolation margin receive
  hits. Glints still travel over the clock, tables and rail without lighting
  the people there. The beach uses the rotating coral and turquoise pools from
  the sand, averaging over the individual light dashes.
- `club/3d-crowd.js` applies the color before premultiplying the sprite.
  The light fades from the feet up. A crossing picks out the silhouette
  using alpha samples two screen pixels away. An opaque picture edge
  no longer draws a rectangular frame. After the Opus review, the body
  wash peaks at 0.60 and lifts a black channel by at most 0.162. The
  silhouette keeps the stronger 0.84 cap. There is no extra per-chatter
  canvas or render pass.
- Ordinary dancers land together on each beat, plant for 12% of the beat
  and hop in a parabolic arc. The lights and hop share the crowd clock
  (118 BPM by default, adjustable with `?bpm=`). Their original turns,
  tilts and side steps continue. Height varies by move and alternates
  on successive beats. Only a rising light hit adds the short extra pop.
  Cast and costume walkers keep their own choreography, including
  the panel's dance party. They can still catch
  the light. The gold costume and Sunset skip both effects. The overlay,
  name tags, rings, chat selection behavior and Quickdraw fade are unchanged.

## Checks

Checked on the isolated worktree server at port 18780 with guarded headless
Edge, real chat, `?everyone=1` and 1920 × 1080 output. Kept media under
`qa-out/` because it contains chat.

- In the initial check, projected all 48 tile meshes through the stage camera. The largest
  distance between a projected center and its grid midpoint was 0.96 stage
  pixels. The revision limits the response to the floor as described above.
- Checked 16 beats at every tile center, both beach hues, the five dance
  moves, the role guard and the return to normal movement at zero gain.
  Quickdraw faded to zero in 0.3 seconds in the numeric check and held
  the party gain at zero in the live voting phase. Checked the revised
  landings at 73, 118 and 153 BPM. A sustained hit produced an initial
  pop that fell below 0.001 within one second at 30, 60 and 120 fps.
  Six positions outside the grid cleared the wash, hit and pop.
- Both changed modules passed `node --check`. The timing samples measure
  intervals between people-layer draws without a screencast running.
  These are local browser measurements. OBS and hosted performance are
  unverified.

## Real-time video

**Review revision** — `qa-out/u4-resume/ordinary2.mp4`, 22 seconds at
1920 × 1080. The video follows real DGG dancers with the party lights on.
An automatic conga had started on a dance combo. I ended it with the
panel's wide camera before recording this clip. No party event, panel
emote test or synthetic messages were used. No Kick lines were observed.

The 50 samples in `qa-out/u4-resume/ordinary2.json` exclude scripted
walkers, performers, costumes and show casts. Eight ordinary dancers
started outside the floor, entered and stopped to dance. Between 12 and
22 were dancing in each sample. All five moves appeared. The recorder
captured 474 frames (21.6 fps) and encoded the original timestamps at
30 fps. This preserves elapsed time with some repeated frames.

### Earlier U4 clips, before the review fixes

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

RTX 3050, 1080p, page cap 30 fps. This review run used the owner's
Idle/low CPU priority for the entire session. The baseline uses the same
browser, priority and live room. Two 5.8-second samples per state in
off/on/on/off order, after 1.5 seconds to settle. Raw intervals and
population counts are in `qa-out/u4-resume/frames.json`.

| Room | Lights | Chatters | FPS | Mean ms | p95 ms | Worst ms | Over 50 ms |
|---|---|---:|---:|---:|---:|---:|---:|
| Club | Off | 42–43 | 30.01 | 33.33 | 35.1 | 38.0 | 0 |
| Club | On | 43 | 30.00 | 33.33 | 35.9 | 40.2 | 0 |
| Beach | Off | 46–47 | 30.00 | 33.34 | 34.6 | 39.0 | 0 |
| Beach | On | 47 | 29.99 | 33.34 | 34.9 | 36.5 | 0 |

The club reported 25 dancers and the beach 20 during both lights-on
samples. Each room averaged within 0.01 fps of its lights-off baseline.
No page errors or warnings were reported. The lower screencast rate
above was measured separately during capture.
