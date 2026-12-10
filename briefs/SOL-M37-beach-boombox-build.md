# SOL-M37: build the chrome cassette boombox on the beach (owner's pick from M36)

For **GPT-6.2 Sol, high effort, normal speed** (owner, 10 Dec 2026: every Codex job now runs on Sol). New Codex session;
stage 2 of Astra's M36 drafts (read them as your own). Write only inside `mrmouton/`: `blender/m37/` (the editable
model), `club/art/boombox-a/` (sprite frames + `manifest.json` with SHA-256), QA copies `club/index-m37.html` and
`club/beach-m37.js` (copied from the live `club/index.html` and `club/beach.js`, the copy's `<script src>` pointing at
`beach-m37.js`), tools under `tools/m37-*`, images and videos under `drafts/m37/`, and `NOTES-M37.md`. Read
`../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M36.md` (research, blockout, stage-2
handoff), `NOTES-M34.md` (beach shows, spots, `showCenter`, paths) and `club/beach.js` first. Astra's M35 armband job may
still run in `club/armband.js`, `club/art/armband-a/`, `club/index-m35.html`: don't touch it, nor the live files
(`club/index.html`, `club/beach.js`, `club/beach-shows.js`, `club/server.mjs`, `club/control.html`, `shared/`).

## The owner's picks (10 Dec 2026)

A small boombox on the beach "so when people type dancing emotes, they all go dancing to that song where the boombox
is". Spot: "just to the right of the fireplace" (`drafts/m36/owner-placement.png`, the BOX in `drafts/m36/blockout.png`).
Design: **1 · Chrome cassette** (`drafts/m36/prop-1.png`). The page stays silent (owner: "Keep it off"): the music is
shown, not played.

## The independent review of draft 1 (Opus, taken in full; build it this way, not like the draft)

1. **Make it actually chrome.** The draft's cabinet is magenta/purple with yellow, cyan and pink speckle; its mid-tones
   (~#9f8a8c, #9b6897) sit near the sand (#c48070), so it merges into the beach and is a purple smudge on a phone. Build
   large flat planes, no noise: body `#cfd2dc`, shade `#8c90a4`, deep panel `#4b4662`, top-edge highlight `#f6f8ff` with
   one or two clean spec stripes, a 1 native-px plum outline `#2a1530` (as the umbrellas have), a warm rim from the bonfire
   on the west edges `#ffb46a`-`#ff8a3d`, a thin cyan sky kick on the top face `#8ee6f2`.
2. **Keep** the silhouette: handle, twin dark cones (`#531b50`) with light dust caps, the centre cassette window, cream
   notes with dark outlines. **Drop** the 1 px diagonal antenna (reads as a scratch).
3. **Ground it.** No reflection: a dark contact shadow plus a short soft shadow toward the upper right, matching the
   umbrella and torch shadows and the fire to its west.
4. **Scale and spot.** About 90x56 stage px (2 stumps wide, close to a chatter's height); the owner's spot. Move M34's
   east bonfire-party mark (39 px from the anchor) instead of the box. Remove `overflow-62`.
5. **Keep the face clear.** The dance marks right in front (about x 1185-1355, y 560-615 on the landing view) would hide
   the speakers: fill them last or shift them to the sides.
6. **Show the music at stream size:** a 4-frame cabinet cycle on the beat (rest, kick: cones out 1 native px plus a 1 px
   squash of the whole box, decay, rest); notes as page sprites in 2 shapes, at most 3 on screen, rising ~25 px and fading;
   optionally a faint neon sand pool in 2 alpha states. No turning reels.
7. **Nobody dancing:** the rest frame and one slow note every 6-8 s, no kick. **During the M34 bonfire party:** the kick
   only, no notes or pool.
8. **Depth:** sort by the cabinet's front-bottom edge; walkers north of it draw behind; name tags and bubbles always on
   top. Light rain falls over it (no wet sheen). In both ending paths the box and its shadow ride the projected anchor or
   fade with the cut, never stuck in screen space.

## Do

1. **Blender:** build the boombox as an editable model from the M36 research and draft 1 with the changes above; render
   its frames from the beach's camera and sunset light at the beach's native 960x540 scale (2x nearest-neighbour on the
   page), flat-shaded to the palette above. Save `blender/m37/boombox.blend`.
2. **Sprites:** `club/art/boombox-a/` with the 4-frame cycle, the shadow, the note sprites and the optional pool, and a
   manifest (anchor, frames, SHA-256).
3. **Page (QA copies):** follow M36's stage-2 handoff (`NOTES-M36.md`, points 1-6): draw the box at the spot; expose
   `isDancer` via `__club`; in `beach-m37.js` give chatters wearing a dancing emote a free dance mark by the box through
   the existing spot reservation, dance on the club's BPM clock with the existing dance moves, change mark when their
   emote changes (a non-dancing emote: back to ordinary spots); bonfire party casting takes precedence on the shared
   patch; other shows use `holdForShow`/`releaseFromShow`; trips up and the ending stop new arrivals; the cues of point 6-7.
4. **Check with real chat** (`?everyone=1`, never `?demo=1`) on ports 18780-18789 not used by M35, headless Edge through
   `tools/edgeguard.mjs`. Kick may be offline: say so, invent nobody. Check: dancers walking to the box from both
   entrances, a full dance area, mid-dance emote changes both ways, the bonfire party handoff, limbo crossing, a duel,
   trips both ways, both ending paths, light rain, no console errors.
5. **Show the owner** three labelled images at stream size from the beach landing view: **1. the beach today**, **2. the
   ImageGen draft** (`drafts/m36/prop-1.png`), **3. the built boombox** with real dancers: `drafts/m37/compare.png`, plus
   a 100% crop and a phone-size check (640x360, low-quality JPEG). A video of the dance area filling and dancing for
   ~30 s at 1920x1080, 30 fps: `drafts/m37/dancers.mp4`.
6. `NOTES-M37.md`: what you built, palette and sizes used, each review point and how it is met, the checks, and what
   Claude must wire into the live files (exports, script tags, panel text if any).

## Don't

- No edits to live files, `shared/`, the server or the panel; no commit, push or deploy; no RunPod (local GPU only, and
  only when no other `blender.exe` runs: check `nvidia-smi` and `../standby/WORKING-ON.md`).
- Don't redesign: the owner's design 1 at the owner's spot with the review's changes.
- No sound.
- Stop your test servers, Blender and browsers by exact PID; leave nothing running.
- **Stop at a clean point at 90% Codex weekly usage** (owner, 10 Dec 2026).

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
