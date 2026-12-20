# V1A1 · Guests take the room's light

20 Dec 2026 · Astra · `astra-v1a1` · session `01a29378-2544-7ce2-b1e3-364273c4dc33`

The Opus review of `b0c6404` caught a mint cast on a white beard under the cyan truss. In the new comparison, look at the pale guest just left of the right truss, the two beige dancers and the white trim on the hats at the bar.

## How it works

- The People checkbox **Guests take the room's light** defaults on. The server saves `guestLight` and sends changes to open pages. `?guestlight=0` overrides it for one page. Party lighting still works.
- Following DinkDonk's `stepLight`, the crowd samples each guest's position about four times a second. The first interval varies by walker. Colors ease 95% of the way to a new target in half a second. Seated guests use the stool's floor line.
- The sampler uses the room's world-space floor pools, the tile emitters' pink and teal hues with the party floor's interpolation, the cyan truss heads, bar lamps and door crossings. It uses steady colors between party cues so the ordinary beat doesn't flicker across faces.
- The sprite and its existing floor copy share one color uniform. The tint fades to 30% strength at the top. It preserves alpha, limits the lift on dark pixels and leaves room in highlights. The party fade scales it down to zero. No new render passes, draws or per-frame allocations were added.
- The review fix roughly halves the cyan contribution. Bright pixels lose less of any channel, and pale highlights take up to 80% of the shift as neutral brightness. This also protects whites under pink lamps, in shade and at the bar.
- Turning off the checkbox or leaving the club eases the target to zero during the departure hold. Gold, jannies and the URL override still bypass the tint immediately. The mascots, name boxes, speech bubbles and chair geometry keep their own materials.
- The sampler reads the current arrays from the floor uniforms. A focused check covered missing pools, empty arrays and replacement of both positions and colors.

## Local checks

Muted headless Edge on an isolated server at 18780 with a private copy of the club state. Real DGG and Kick chat only. The default 1080p page ran for over two minutes before the wide comparison.

| Check | Result |
| --- | --- |
| `/?everyone=1&guestlight=0` with the panel on | 30 fps, zero guests tinted |
| Live People checkbox off and back on | 30 fps both ways. A tracked guest kept 4.8% of its tint at 508 ms and reached zero at 975 ms |
| Matched wide shot | 1.25×, 85 walkers, 81 lit, 4 dancers, 13 seated, 1 rider, 30 fps before capture |
| Dance zoom and party | 1.90×, 30 fps in both. Party power rose in 19 steps over 629 ms and fell in 19 over 616 ms |
| Truss highlights | In the guest region at (824, 515), 49 × 61 px, all 144 pixels starting at 225 or higher in every channel changed by at most one red level out of 255. Checked doorway shade and warm bar light separately |
| Trip and Sunset | A tracked guest retained 4.1% at 500 ms and reached zero at 1,067 ms. Zero lit at the beach and at the start of Sunset. Restart restored lighting in the club |

The local `qa/v1a1/` folder holds `before.png`, `after.png`, `after-zoom.png`, `party.png` and numbered progress shots. The three labeled 3× crops `cmp-truss.png`, `cmp-dance.png` and `cmp-bar.png` use the same wide pair with nearest-neighbor scaling. The QA script captured one frame and replayed its render calls with the production `guestlight=0` branch applied to the same walkers. It held the camera and text overlays still. The separate URL load is `16-override.png`. An additional shade comparison is in `review/B-shade.png`.

All changed JavaScript passed `node --check`. The panel's inline script parsed. No page errors. The test server and Edge were stopped by PID and ports 18780–18789 checked clear. No long performance run, full Sunset playback or live gold arrival check. No push, merge or deployment.
