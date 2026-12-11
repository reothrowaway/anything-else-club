# OPUS-M42: 3D club, pass 5 (fix pass 4's overshoots, finish parity)

For a **Claude Opus 5.5 subagent** (owner, 10 Dec 2026: "when codex is at 90% or more, opus 5.5 does it instead";
Codex weekly usage is at 90%). Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, the page modules
`club/3d-*.js` (`3d-screen.js`, `3d-emotes.js`, `3d-life.js`, or new ones), a new model folder `club/art/club3d-c/` only
if the model must change (leave `club3d-a/` and `club3d-b/` as they are), `blender/m42/`, `drafts/3d-test/pass5/` and
`NOTES-M42.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries and `NOTES-M41.md` (what the
page does now and what it left) first; `NOTES-M40.md` to `NOTES-M36.md` as needed.

## Why

The owner wants the live 3D club page (`club/3d-test.html`) to look and behave like the real club page
(`club/index.html`). After pass 4 an independent review put it at about 85% of the way at stream size, with parity
mostly working, but pass 4 overshot some of its look changes. Compare, all 1920x1080 from the same camera:

- target, the real club page: `drafts/3d-test/pass4/1-real-club.png` (and the live page itself: `/` on the test server)
- after pass 3: `drafts/3d-test/pass4/2-3d-pass3.png` (several areas were closer here)
- after pass 4, empty: `drafts/3d-test/pass4/3-3d-pass4.png`; with real chat: `drafts/3d-test/pass4/4-3d-pass4-with-chat.png`,
  frames `drafts/3d-test/pass4/claude-chat/f0000.jpg`-`f0099.jpg`
- the independent review of pass 4: `drafts/3d-test/pass4/review-opus.md`

## Do (biggest gap first)

1. **Club too dark (pass 4's dark/mid curve overshot).** Ease it where the floor is lit and on the light pools, keep the
   outlined, contrasty look elsewhere. Targets: floor 940-1140, 560-640 at about 77,48,133 (now 69,41,124); the frog's
   purple pool 300-430, 660-720 at about 127,79,169 (now 94,70,143, almost gone); stairs reflections 1000-1280, 500-580
   at about 96,57,144 (now 88,50,137).
2. **Screen readable at stream size.** LED dots now dim maroon on black; the target's are crisp, bright pink and cyan
   with white-hot cores. Fix the plain-text mode's overlapping lines (420-690, 360-410, "SOMETHING ELSE?" over "LIVE
   EVERY DAY 9AM ET • EXCEPT") and make scrolling text scroll as on the real page. If the half-resolution dot pitch is
   the limit, draw the screen texture at a resolution that keeps the real page's 3 px LED pitch legible (it's a texture,
   not the room's render size).
3. **Lower bay too light and lavender** (1400-1900, 130-200 at 117,76,158 against 84,45,130). More navy gaps lower
   down, fuller and wavier pink columns (pink share 14% against 25%), and remove the white streak at about 1770-1850,
   145.
4. **Posterize banding on smooth floor** (940-1140, 560-640 and around the medallion). Dither before quantizing, or
   leave low-saturation, smooth surfaces out of the posterize step; keep it on the parts where it helps (buildings,
   brick, bar, planters, railings).
5. **Dance floor**: back to the target's brightness and saturation (103,79,158 against 116,101,162; the teal reads
   grey), and a stronger front-edge reflection (520-940, 730-800).
6. **Sidewalk ghosts**: translucent copies under the vendor cart (420-490, 960-1000) and the bouncer (900-960,
   890-915); the target has none. Likely sprite reflections or the sprite plus the model's own static figure.
7. **Warm colour**: candle amber and pink in the floor reflections left of the stairs (1000-1070, 500-580) and under
   the booth (1450-1520, 540-620); the bar counter top a warm peach-pink strip (now pale lavender-white, around
   1070-1300, 385); the organ pipes' pink shading and dark tips.
8. **Parity left from pass 4**, most visible first: palm and flag wind (without doubling the model's static palms),
   the truss spot sweeps, window banks switching, rain/ripples and showers, bay boat lights and clouds, tile boost
   under dancers, the jukebox record, the VIP sparkler and dominoes, the lime press, the door queue, drinks; jannies
   leaving by a door instead of fading where they stand, and a mop that reads at stream size with the mop patches the
   real page leaves. Check the skater, raccoon, door swings and beat neon actually show (the review couldn't see them).

## Deliver

- Back up `club/3d-test.js`, `club/3d-test.html` and the `club/3d-*.js` modules to `logs/*.bak-before-m42` before the
  first edit.
- Stills like the earlier passes: from `mrmouton/`, in Git Bash, `MSYS_NO_PATHCONV=1 BASE=http://127.0.0.1:18778
  PAGE=/club/3d-test.html QUERY="dgg=0&kick=0" EVAL='document.getElementById("help").classList.add("off")'
  node tools/club-shot.mjs drafts/3d-test/pass5/empty 20`, plus real chat (`QUERY=""`, fill 60 s, and 100 frames:
  `... drafts/3d-test/pass5/chat 60 100 10`).
- `NOTES-M42.md`: what changed for each point and why, what still differs, which parity items are done and which are
  left, draw calls, an uncapped frame-rate reading with real chat in headless Edge (note if another GPU job ran), memory
  cost of anything new, file sizes.

Check your own work as you go by capturing and comparing against the target and the live real page, region by region
(measure region means like the review does).

## Must stay the same

- Camera registration, walkers, chat (real DGG and Kick only, never demo or synthetic chat; jannies use real mods or
  the real page's stand-in rules), names, bubbles, keys (Tab free fly, C, wheel zoom, O, H), the 960x540 default render
  with `?px=1`, every existing switch (`model`, `refl`, `glow`, `bloom`, `grade`, `outline`, `poster`, `life`, `beat`,
  `doors`); add a switch for anything new and heavy.
- What passed in pass 4: outlines on buildings/brick/bar/railings, the left-street streaks, thin neon bloom, cobalt
  windows, bubbles inside the frame, chatter size (55-70 px), the screen content, animated emotes, jannies, mascots,
  traffic.
- Overlapping name boxes and bubbles are intended (owner, 6 Dec 2026), and so is the name boxes' style.
- The live club: don't touch `club/index.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`, `shared/`,
  `club/art/pack-*`, `club/art/club3d-a/` or `club/art/club3d-b/` (read them freely). No commit, push or deploy.
- Light enough for the stream PC (RTX 3050, OBS browser source at 30 fps): say what each new effect costs.

## Rules

- Test server: Claude's server on **18778** is running for the owner; use it, don't stop it. If it isn't answering,
  start your own with `node club/server.mjs 18777` in the background, use that port, and stop it by its exact PID when
  done. Headless Edge only through `tools/club-shot.mjs` or your own script with `tools/edgeguard.mjs`; no visible
  windows, no driving other apps (no computer use). Check afterwards that nothing you started is left (by PID, never
  tree kill).
- Blender only if the model must change: background (`-b`), local GPU, check `nvidia-smi` for another `blender.exe`
  first. Never work on `blender/m32/`.
- Files are byte-exact: don't re-save art or manifests by hand. Write text files with LF line endings.
- Points 1-7 first, then the parity list. If time runs short, stop at a clean point with everything done working, and
  list what is left.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
