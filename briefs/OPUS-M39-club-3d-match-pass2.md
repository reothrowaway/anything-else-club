# OPUS-M39: 3D club, matching pass 2

For a **Claude Opus 5.5 subagent** (owner, 10 Dec 2026: "when codex is at 90% or more, opus 5.5 does it instead";
Codex weekly usage is at 90%). Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, a new model folder
`club/art/club3d-c/` only if the model must change (leave `club3d-a/` and `club3d-b/` as they are, for rollback),
`blender/m39/`, `drafts/3d-test/pass2/` and `NOTES-M39.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the latest
`PROGRESS.md` entries, `NOTES-M38.md` (what pass 1 built and how) and `NOTES-M36.md` ("Real-time club export") first.

## Why

The owner wants the live 3D test page (`club/3d-test.html`, three.js, draws the club from a glTF of the Blender scene) to
look like the actual club, over several passes. Pass 1 (Astra M38) got close. Compare, all 1920x1080 from the same
camera:

- target, the real club page: `drafts/3d-test/pass1/1-real-club.png`
- after pass 1, empty: `drafts/3d-test/pass1/3-3d-after-pass1.png`; with real chat: `drafts/3d-test/pass1/4-3d-after-with-chat.png`
- the independent review of pass 1: `drafts/3d-test/pass1/review-opus-02.md`

## Do (biggest gain first)

1. **Club floor and reflections.** The floor is too dark and blue (about 50,35,102 at (1000,600) and (1400,620) against
   77,44,141 in the target). Only bright sources (neon, lamps, lit tiles, emissive fixtures) should streak, as narrow,
   separate, pixel-stepped vertical columns with dark floor or street between them; right now the floor mirrors every
   railing and pillar (1000-1300, 470-560) and the street streaks merge into one wash. Remove the wavy horizontal
   banding in the reflections (street 1000-1900, 820-1000; left of the dance floor 300-450, 620-760) and the pink flood
   on the floor at the bar stairs (around 800,470).
2. **Glow.** A tight magenta and amber bloom on the neon, the sign (the target has a soft magenta halo on the wall
   around "Anything else?", 380-760, 190-340), the roof band and the lamp globes. The target's roof neon reads as a
   thicker band.
3. **Dance floor.** Now flat pastel cyan and pink at full brightness; the target's tiles are darker, more saturated teal
   and magenta with per-tile variation. Add the coloured light pools the target shows on the floor around it and under
   the trusses (around 330,690 and 880,580), and the frog's spotlight pool.
4. **Colour balance.** Pull the green out of the cyans (frame mean 106,80,138 against the target's 99,66,140); water
   toward magenta and lavender (92,166,226 at (1600,90) against 154,131,218); sign-wall and left-wall brick toward
   violet.
5. **Chatter size.** Cap the emote cutouts at the club's person height (scene.json `person`, about 55-68 stage px;
   the real club's penguins are about 52-55 px). Some now reach 85-90 px.
6. If there is time: window panes with more reflected pink and cyan neon (now flat blue).

Leave for a later pass: pixel-art outlines and posterized shading, page sprites (DJ sheep, cat bartender, frog,
mascots, traffic, screen text, jannies), animated emotes.

**Don't change**: overlapping name boxes and bubbles are intended (owner, 6 Dec 2026: "don't fix them"), so no label
spreading.

## Deliver

- One still of the 3D page from the page camera with no chatters, captured like pass 1's: from `mrmouton/`, in Git Bash,
  `MSYS_NO_PATHCONV=1 BASE=http://127.0.0.1:18778 PAGE=/club/3d-test.html QUERY="dgg=0&kick=0"
  EVAL='document.getElementById("help").classList.add("off")' node tools/club-shot.mjs drafts/3d-test/pass2/empty 15`,
  plus one with real chat (`QUERY=""`, fill 60 s) in `drafts/3d-test/pass2/chat`.
- `NOTES-M39.md`: what changed for each point and why, what still differs, the draw-call count, an uncapped frame-rate
  reading of the empty room in headless Edge (like `blender/m38/meter.js`), memory cost of anything new, file sizes.
- Back up `club/3d-test.js` and `club/3d-test.html` to `logs/3d-test.*.bak-before-m39` before the first edit.

Check your own work by capturing and looking at the stills against the target as you go. Several capture-and-adjust
rounds are expected; it is a look-matching job.

## Must stay the same

- Camera registration (page camera = pack-m framing, the M36/M38 landmark check must still pass if the model changes),
  walkers, chat (real DGG and Kick only, never demo or synthetic chat), names, bubbles, keys (Tab free fly, C, wheel
  zoom, O, H), the 960x540 default render with `?px=1` for full resolution, the `?model=`, `?refl=0`, `?glow=0`
  switches (add a switch for anything new and heavy).
- The live club: don't touch `club/index.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`,
  `club/art/pack-*`, `club/art/club3d-a/` or `club/art/club3d-b/`. No commit, push or deploy.
- Light enough for the stream PC (RTX 3050, OBS browser source at 30 fps): say what each new effect costs.

## Rules

- Test server: start it with `node club/server.mjs 18778` in the background (Claude's port; nothing else uses it now)
  and stop it by its exact PID when done. Headless Edge only through `tools/club-shot.mjs` or your own script with
  `tools/edgeguard.mjs`; no visible windows, no driving other apps (no computer use). Check afterwards that no test
  server or headless Edge you started is left (by PID, never tree kill).
- Blender only if the model must change: background (`-b`), local GPU, check `nvidia-smi` for another `blender.exe`
  first, add a line to `WORKING-ON.md` while it runs and remove it afterwards. Never work on `blender/m32/`.
- Files are byte-exact: don't re-save art or manifests by hand. Write text files with LF line endings.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
