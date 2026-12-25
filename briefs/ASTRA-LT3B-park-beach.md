# ASTRA-LT3B: park "Long shadows" and beach "Sea glass"

First read `briefs/ASTRA-LT3-lighting-build.md` (rules for all). Worktree `wt/lt-shore`, port 18781, pictures in `qa/lt-shore/`, notes `NOTES-LT3B.md`.
Code: `litShore` in `club/3d-light.js`, `loadBeachWorld` in `club/3d-test.js` (the shader that lays the shore's picture on the models), `club/3d-beach.js` (how that picture is made: plates, loops, lights, rain), and for the redesigned
objects that stand in it as real models (tower, net posts, umbrellas, torches, fire bowl, barrels, park lamps, benches, monument): `club/3d-test.js` STATICS and `club/3d-details.js`.
Targets: `park-1.png` and `beach-3.png`.

- **Park, Long shadows:** low orange sun from the lower left. Long, clear shadows of palms, lamps, benches and monument across lawn and paths, a warm lit side on trunks and trim, golden streaks on the wet road. The monument's portrait and lettering stay easy to read.
- **Beach, Sea glass:** pink sand in low side light with long shadows to the left of tower, net, umbrellas and stools, turquoise glow in the surf as the brightest continuous line, spilling onto the wet sand and the umbrella hems, richer turquoise and pink water. Fire, torches and the lamps under the
  umbrellas stay warm and light the sand around them.
- The two places have different sun directions in the drafts. Between them (about stage y 1600-1800, the camera passes over it) let one melt into the other without a line; no object there gets two shadows.
- Shadows come from the real models (work them out once at load from the sun's direction, as `BW.seen` does), not from painted shapes. Where the old picture has its own painted shadows, the new ones must cover or replace them: no double shadows.
- Moving things (guests, cart, birds, kite, ball, waves) keep their own shadows; make their direction and strength fit if it is cheap.
- **`litShore(vec3 c, vec2 stagePixel)` must hold all of the light that lies on the picture**, with its uniforms in `shoreUniforms`: Sunset opens on the same picture and calls the same function (job LT3C), or there would be a jump. Keep its name and arguments.
- The night state of the park (camera just leaving the club) stays as it is; the new light comes in with `sunK`.

## Done when
1. Beside its draft each place has the same mood at first glance. 2. Every tall object has one long shadow, joined to its foot, in the right direction. 3. The surf glows turquoise along the whole shore and moves with the waves. 4. No jump, line or double shadow anywhere on the trip down and back, or in free zooms at 4x.
5. The lettering on the monument reads as today. 6. `?lighting=old` is today's picture.

Deliver `qa/lt-shore/`: `park.png` (camera y about 1345 on the way down), `beach.png` (landing view) without guests, `beach-guests.png` with real chatters, `between.png` (camera y about 1700), `zoom-tower.png`, `zoom-surf.png`, 6 frames of the trip, and one sheet draft | live for both.
