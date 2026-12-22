# ASTRA-V3FX: fireworks (B), the floor mirrors the room (C), cars and the fight on the floor (defects 13, 14)

Owner, 22 Dec 2026: "Defects, B and C" (from `../../qa/visual-22dec/REPORT.md`). Three jobs run in parallel in their own worktrees; this one
owns the four items below. Work only in this worktree (branch `astra-v3fx`). Read `AGENTS.md`, `../../../standby/AGENTS.md`,
`../../../standby/docs/workflows/design.md`, `NOTES-V1R.md`, `NOTES-U3.md`. Pictures: `../../qa/visual-22dec/pictures/`.

## B. Fireworks (new event; research first, link sources)
- **What:** bursts over the skyline and behind the club's big windows, and in the Sunset sky. Every burst's color sweeps softly over
  the club floor, the wet street and the bay. At the beach (camera looks down, no sky) only the color on the water and a soft light on sand
  and guests show. Pixel-art sparks in the club's palette plus gold, with a few shapes: peony, willow, ring, and one sheep or cat face
  as a wink.
- **When:** a gift of 5 or more subs (or support worth as much, by the supporter rules already in the code): about 12 s.
  New Year: the last 10 s before midnight on 31 Dec in Miami time (America/New_York) plus about 60 s, longer and denser. Panel: a "Fireworks"
  button in the Life row of Shows, for both rooms. It overlays what is running: it never moves the camera or interrupts a show, and waits
  during Quickdraw.
- **How:** a new file `club/3d-fireworks.js`, pooled, zero cost when idle, no sound, no on-screen text. Soft rise and fall of light, no strobe or
  flicker (at most about 3 clear light pulses a second over a large area). `?fireworks=0` turns it off.
- `?fwtest=1` may trigger the New Year run for checking. Don't fake the date in shipped code.

## C. The floor mirrors the room
Today the floor shader keeps only bright lights from the mirror picture (`club/3d-test.js` prepareWetSurfaces: "railings, pillars and walls leave
nothing"). Let the furniture show too: DJ stage and desk, jukebox, light trusses, planters and palms, high tables, bar front, sofas and
rails, as a dim, streaked reflection in the same broken pixel rows, joined to each object's foot. The neon streaks stay the brightest thing on the
floor, guests' own reflections stay clearer than the furniture's, and the checkerboard stays readable. Use the mirror picture
that is already drawn: no new scene pass. `?mirrorroom=0` gives today's floor.

## 13. Cars on the wet road
Each vehicle gets a dim, broken reflection of its body and wheels, touching the tires, in traffic, stopped and in rain. `?carrefl=0`.

## 14. The fight
PEPE vs YEE's cloud is smooth white CSS balls with system emoji. Make it a pixel-art dust cloud with stars and fists in the club's style, with a
soft smear on the floor below, in the club and at the beach. Same timing and cast. `?fightart=0`.

## Must stay the same
Exaggerated reflections, guests, name boxes, bubbles, jannies, gold Dear Leader, camera framing, party lights, V1 light effects, every show's timing.
Nearest-neighbor pixels, 30 fps, 1080p, no per-frame allocations, no extra draw per guest. The other jobs own `3d-ending.js` (you may add a few hook
lines for the Sunset sky), `3d-quickdraw.js`, `3d-wheelchair.js`, `3d-screen.js`, and in `3d-crowd.js` the thank-you text and guest reflections: keep your
edits there to the fight and the support hook. `club/server.mjs` and `control.html`: only the button.

## Check
Real chat only, never demo; the panel's Test buttons are fine. Server: `CLUB_STATE=<abs>/qa/v3fx/state node club/server.mjs 18783` (ports 18783-18784).
Muted headless Edge through `tools/edgeguard.mjs`. No page errors on two fresh loads. No timing runs; write draws, passes and textures added.

## Done when
1. A viewer at stream size sees fireworks and their color on the floor and street in the wide view. 2. They also show in Sunset and as color on the
water at the beach. 3. DJ stage, trusses, planters and tables visibly stand on their reflection in the wide view. 4. Cars touch their
reflection. 5. The fight reads as pixel art and sits on the floor. 6. With every switch off, today's picture.

Deliver in `qa/v3fx/`: `cmp-B.png` (club burst; Sunset; beach), `cmp-C.png` (wide and dance zoom), `cmp-13.png`, `cmp-14.png`, matched BEFORE | AFTER, labeled;
full 1920x1080 after stills next to them; for B a strip of 6 frames. Save numbered progress pictures. Notes in `NOTES-V3FX.md`. Don't edit
`PROGRESS.md`. Commit on your branch, no push, merge or deploy. Stop your servers and browsers by exact PID. Stop at a clean point at 90% Codex weekly usage. End with
`STATUS: done` or `STATUS: blocked: <why>`.
