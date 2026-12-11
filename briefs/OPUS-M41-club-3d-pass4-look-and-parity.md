# OPUS-M41: 3D club, pass 4 (look + parity with the real club page)

For a **Claude Opus 5.5 subagent** (owner, 10 Dec 2026: "when codex is at 90% or more, opus 5.5 does it instead";
Codex weekly usage is at 90%). Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, new page modules
`club/3d-*.js` if you split the code, a new model folder `club/art/club3d-c/` only if the model must change (leave
`club3d-a/` and `club3d-b/` as they are), `blender/m41/`, `drafts/3d-test/pass4/` and `NOTES-M41.md`. Read
`../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M40.md`, `NOTES-M39.md`, `NOTES-M38.md` and
`NOTES-M36.md` ("Real-time club export") first.

## Why

Owner, 10 Dec 2026, after flying around pass 3 live: "it is kind of getting there in terms of how good it looks in terms
of parity ... I'm actually quite impressed. Do these tasks that you were gonna do, and also I noticed a few things. For
example, the screen doesn't work on the club. The emotes are not animated, so there's still a few things for parity."

So this pass has two parts: **A**, the look gaps the pass 3 review listed; **B**, parity: the 3D page should do what the
real club page (`club/index.html`) does, not only look like it. Compare, all 1920x1080 from the same camera:

- target, the real club page: `drafts/3d-test/pass3/1-real-club.png` (and the live page itself: `/` on your test server)
- 3D after pass 3, empty: `drafts/3d-test/pass3/3-3d-pass3.png`; with real chat: `drafts/3d-test/pass3/4-3d-pass3-with-chat.png`
- the independent review of pass 3: `drafts/3d-test/pass3/review-opus.md`

## A. Look (from the pass 3 review, biggest gap first)

1. **Pixel-art outlines and posterized shading.** The biggest structural gap: the target has dark outlines and flat,
   stepped shading; the 3D page reads smooth and soft (bar, buildings, brick, booths). Add an outline pass (depth /
   normal edges at the 960x540 native resolution) and a posterize/palette step, with a switch to turn them off.
2. **Shadows 15-25 levels too light, contrast flat** (right building 85,57,133 against 105,74,151; the bar). Less
   ambient fill, a lower black level, tighter bloom. Bar body dark purple with a hot pink counter band and a brighter
   cyan ring (now 116,85,166 against 101,73,150).
3. **Water texture.** Colour is closer, but it sits in large soft blobs (1450-1700, 70-150) that read as smudges. The
   target has pixel-scale horizontal dash ripples on a navy base, mirrored skyline columns and yellow glints.
4. **Floor reflections inside the club**: crisp, saturated, broken into horizontal dashes like the street; now
   blurry grey-lavender under the bar stairs (1130-1270, 520-600) and the booths (1420-1540, 560-640).
5. **Left street (0-280, 650-1000)**: the target has several orange and pink streaks from the wall windows and lamps;
   ours has one.
6. Minor: thinner neon bloom on the letters and top ledge (300-880, 170-230); magenta specks on the left palms' teal
   fronds; the dance tiles' edge vignette (target: flatter, glossier tiles with crisp grout); organ pipes' pink shading
   and dark tips; window panes deeper cobalt.

## B. Parity with the real club page

Port the behaviour from `club/index.html` (and its scripts) rather than inventing new behaviour ("take it from DinkDonk"
applies here too: reuse the club page's own code and data where you can). In priority order:

1. **The screen works.** The real page draws the screen's content (`drawScreen` / `drawScreenText`, `screenNote`, the
   `#screen` element, around line 2487-2640 of `club/index.html`): its scrolling text ("BY ORDER OF THE DEAR VICE LEADER:
   DANCE" and the rest), notes, polls and whatever else it shows, driven by the server's settings and events
   (`/kick/events` `ctl`, `/polls`). Show the same content on the 3D screen surface (`Screen • dark display surface`),
   for example as a canvas texture, so it reads right from the page camera and in free fly.
2. **Animated emotes.** Emotes now show only their first frame. DGG emotes animate through DGG's CSS (sprite sheets and
   keyframes, see `shared/core.js` around line 192-230 and `/dgg/emotes.css`); Kick and 7TV emotes are animated
   WebP/GIF. Make the 3D cutouts animate like the real page, looping as the real page does (including its play-once
   list).
3. **Jannies** (an owner rule for every version of the club, `AGENTS.md`): moderators never walk in as ordinary chatters;
   a mod's message brings in a cpMOP penguin with their name that mops around and says their messages, and mopping
   jannies are always there even with no mod in chat (the real page's logic around `JAN_EMOTE`/`JAN_IMG`, line 1029 on).
4. **Bubbles stay inside the frame** the way the real page keeps them (one was cut off at the right edge in pass 3).
5. **The room's life**: the real page's animated layers from pack-m (`club/art/pack-m/manifest.json` motion loops: the
   DJ sheep and cat bartender mascots and their states, the frog, white ibis, balloons, pelican, raccoon, skater, traffic
   lanes with the pedicab, taxi and car, the disco-ball sparkles, doors opening when people pass, the light director:
   dance tiles and neon on the beat, sign power-on). Bring in as many as the time allows, most visible first, as
   sprites or cards anchored at their 3D positions (so they also sit right in free fly) or as real 3D animation where
   the model has the part (dance tiles, neon, doors). Say which ones are done and which are left.

## Deliver

- Back up `club/3d-test.js` and `club/3d-test.html` to `logs/3d-test.*.bak-before-m41` before the first edit.
- Stills captured like the earlier passes: from `mrmouton/`, in Git Bash, `MSYS_NO_PATHCONV=1
  BASE=http://127.0.0.1:18778 PAGE=/club/3d-test.html QUERY="dgg=0&kick=0"
  EVAL='document.getElementById("help").classList.add("off")' node tools/club-shot.mjs drafts/3d-test/pass4/empty 15`,
  plus one with real chat (`QUERY=""`, fill 60 s) in `drafts/3d-test/pass4/chat`. Capture after part A too
  (`drafts/3d-test/pass4/after-a`), so the look change can be judged on its own.
- A short frame sequence showing the parity items moving (emotes animating, the screen, jannies, mascots), for example
  `node tools/club-shot.mjs drafts/3d-test/pass4/frames 45 60 10` (60 jpg frames at 10 fps) with real chat.
- `NOTES-M41.md`: what changed for each point and why, what still differs, which parity items are done and which are
  left, draw calls, an uncapped frame-rate reading of the room with real chat in headless Edge (like
  `blender/m38/meter.js`; note if another GPU job was running), memory cost of anything new, file sizes.

Check your own work as you go by capturing and looking at the stills against the target and the live real page.

## Must stay the same

- Camera registration (page camera = pack-m framing), walkers, chat (real DGG and Kick only, never demo or synthetic
  chat; for jannies use real mods or the real page's stand-in rules, never fake messages), names, bubbles, keys (Tab free
  fly, C, wheel zoom, O, H), the 960x540 default render with `?px=1` for full resolution, the existing switches
  (`?model=`, `?refl=0`, `?glow=0`, `?bloom=0`, `?grade=0`); add a switch for anything new and heavy.
- What already passed: chatter size (55-70 px), floor violet, no banding, no pink flood at the bar stairs, dance floor
  colours, no right-edge speckle.
- Overlapping name boxes and bubbles are intended (owner, 6 Dec 2026: "don't fix them"), and so is the name boxes' style
  (rounded box, green outline Kick, blue DGG).
- The live club: don't touch `club/index.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`, `shared/`,
  `club/art/pack-*`, `club/art/club3d-a/` or `club/art/club3d-b/` (read them freely). No commit, push or deploy.
- Light enough for the stream PC (RTX 3050, OBS browser source at 30 fps): say what each new effect costs.

## Rules

- Test server: Claude left one running on **18778** for the owner (`club/server.mjs 18778`); use it, don't stop it.
  If it isn't answering, start your own with `node club/server.mjs 18777` in the background, use `BASE=http://127.0.0.1:18777`,
  and stop it by its exact PID when done. Headless Edge only through `tools/club-shot.mjs` or your own script with
  `tools/edgeguard.mjs`; no visible windows, no driving other apps (no computer use). Check afterwards that nothing you
  started is left (by PID, never tree kill).
- Blender only if the model must change: background (`-b`), local GPU, check `nvidia-smi` for another `blender.exe`
  first, add a line to `WORKING-ON.md` while it runs and remove it afterwards. Never work on `blender/m32/`.
- Files are byte-exact: don't re-save art or manifests by hand. Write text files with LF line endings.
- This is a big pass: finish part A, then the parity items in order. If time runs short, stop at a clean point with
  everything that is done working, and list what is left.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
