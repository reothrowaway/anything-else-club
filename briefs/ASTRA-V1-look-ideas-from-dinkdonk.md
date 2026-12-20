# ASTRA-V1: look ideas for the 3D club, from DinkDonk's three.js world and elsewhere (report only)

Owner, 20 Dec 2026: "a small astra pass, it will check some screenshots of the ae whole scene, compare it to how
dinkdonk does its three.js scenes and see if it can take stuff from there and also what it visually can improve
otherwise from elsewhere."

GPT-6.3 Astra, high effort. **Small pass: aim for about 30-45 minutes.** Report only: change no code, art or settings.
Write only inside `qa/look-1/` (this folder, `mrmouton/`). Read `AGENTS.md` here and `../standby/AGENTS.md` first.

## What to look at

1. **The Anything Else? club, whole scene** (`club/3d-test.html`, default page): the room, the beach, the Sunset ending.
   - Fresh shot, real chat, 1080p, 20 Dec 2026: `qa/look-1/shots/club/shot.png` (director's dance zoom).
   - README shots from 14 Dec (same build, bubbles blurred): `docs/images/club.jpg`, `club-closeup.jpg`,
     `club-party.jpg`, `beach.jpg`, `sunset.jpg`, `sunset-wide.jpg`.
   - Want more angles? Run `node club/server.mjs 18780` with `CLUB_STATE` pointing to a copy of `club/data/state`
     inside `qa/look-1/`, and `BASE=http://127.0.0.1:18780 QUERY=everyone=1 node tools/club-shot.mjs <dir> 90`
     (real chat only, never demo; `window.clubDebug` / `window.Beach` hooks are in `club/3d-test.js` near the end).
     At most 4 extra shots. Stop your server and Edge by exact PID afterwards.
2. **DinkDonk Cinema's three.js world** (`../standby/cinema-3d.html`, live on stream since 17 Dec 2026), read only:
   - Code: `../standby/shared/three-*.js`, above all `three-world.js`, `three-model.js`, `three-materials.js`,
     `three-lights.js`, `three-post.js`, `three-scenery.js`, `three-crowd.js`, `three-faces.js`, `three-snow.js`,
     `three-aud-light.js`. Notes in `../standby/roxy3d/PROGRESS.md` (17-19 Dec entries) and `../standby/docs/`.
   - Pictures: `../standby/docs/images/lobby*.jpg`, `auditorium*.jpg` (these show the older 2D pages; use them only
     for the mood). If you want shots of the 3D world itself, you may serve `../standby/` read-only with a static
     server on 18781 and open `cinema-3d.html`; the DGG relay (18765) is off, so the rooms will be empty: judge
     lighting, materials and post effects, not crowds. Never touch ports 18770, 18765, 18790 or 18771-18779.

## What to deliver

`qa/look-1/REPORT.md`, short and concrete, American English, dates like "20 Dec 2026":

- **A. Take from DinkDonk** (up to 8 items): techniques its three.js world uses that the club lacks or does worse
  (for example how it bakes or layers light, gloss and emission maps, post effects, practical lights, weather,
  how emote cutouts sit in the scene, crowd shading). For each: what it does, the DinkDonk file and function, where it
  would go in the club (file), what it would visibly change in the club shots, rough effort (S/M/L) and rough GPU cost.
- **B. Other visual improvements** (up to 8 items), from elsewhere: research online first (three.js examples and
  forum, GitHub, pixel-art / isometric 3D games and neon "Miami night" club references; link the sources). Same fields.
- **C. Top 5**: your recommended order across A and B, one line each.
- Point at the exact spot in a club shot for each item (describe the region, e.g. "left wall above the door").
  Optionally up to 3 annotated crops in `qa/look-1/` (no ImageGen, no mockups needed).

Must stay as it is (don't propose changing these): the 960x540-art pixel look scaled nearest-neighbor, the
exaggerated reflections everywhere, the green/blue name boxes, DinkDonk-style speech bubbles, the jannies, the
30 fps cap, the camera framing and the 1080p default. Ideas should add life or depth, not wash out the pixel look.
No likeness of real people.

End with one line: `STATUS: done` (or `STATUS: blocked: <why>`).
