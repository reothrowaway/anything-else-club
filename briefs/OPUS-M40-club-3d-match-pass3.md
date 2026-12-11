# OPUS-M40: 3D club, matching pass 3

For a **Claude Opus 5.5 subagent** (owner, 10 Dec 2026: "when codex is at 90% or more, opus 5.5 does it instead";
Codex weekly usage is at 90%). Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, a new model folder
`club/art/club3d-c/` only if the model must change (leave `club3d-a/` and `club3d-b/` as they are, for rollback),
`blender/m40/`, `drafts/3d-test/pass3/` and `NOTES-M40.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the latest
`PROGRESS.md` entries, `NOTES-M39.md` (pass 2, what the page does now), `NOTES-M38.md` and `NOTES-M36.md`
("Real-time club export") first.

## Why

Owner, 10 Dec 2026: the live 3D test page (`club/3d-test.html`, three.js) is to look like the actual club, over several
passes. After pass 2 an independent review put it at about 80% of the way at stream size. Compare, all 1920x1080 from
the same camera:

- target, the real club page: `drafts/3d-test/pass2/1-real-club.png`
- after pass 1: `drafts/3d-test/pass2/2-3d-pass1.png` (its water had the right contrast)
- after pass 2, empty: `drafts/3d-test/pass2/3-3d-pass2.png`; with real chat: `drafts/3d-test/pass2/4-3d-pass2-with-chat.png`
- the independent review of pass 2: `drafts/3d-test/pass2/review-opus.md`

## Do (owner's pick for this pass: water, reflection colours, dance floor; then the rest of the review's list)

1. **Water and bay** (1350-1920, 40-200). Pass 2 washed it out to a low-contrast lilac and made it worse than pass 1.
   Restore a dark navy base with saturated pink and cyan ripples and the yellow window glints the target shows; keep
   the magenta lean only where the target has it. Compare closely with pass 1's water and the target.
2. **Reflection colour.** Floor streaks are pale white-lavender; in the target each streak takes the hue of its source
   (pink, cyan, violet, amber). Look under the booths (1450-1700, 540-620) and below the bar stairs (1050-1280,
   520-580). Restore the vivid pink and cyan streaks under the dance floor's front edge (weaker than in pass 1), and
   drop or fix the dull magenta disc in front of the dance floor (640-840, 740-790) that reads as a stain.
3. **Dance floor.** About 15% brighter (97,93,146 now against 116,104,162), pinks to hot magenta instead of dusty
   rose, and two or three bright cyan tiles like the target; keep the per-tile variation.
4. **Sign wall.** Halo about 30% weaker (156,60,176 at 420-720, 190-240 against 130,53,157); brick about 15% darker
   (128,60,166 against 108,51,148).
5. **Street streaks** (1150-1900, 800-1060): wider and with the target's horizontal wobble, not regular thin
   "barcode" columns, still pixel-stepped and without the old wavy banding.
6. **Small items**: the gold speckle at the right edge (1870-1920, 400-470, there since pass 1); the bar's organ pipes
   cream-pink instead of orange-tan; window panes more saturated with the target's magenta band across the middle.

Leave for a later pass: black pixel-art outlines and posterized shading, page sprites (DJ sheep, cat bartender, frog,
mascots, traffic, screen text, jannies), animated emotes. Don't regress what passed: bloom and lamp glow, chatter size
(55-70 px), floor violet, no banding, no pink flood at the bar stairs.

**Don't change**: overlapping name boxes and bubbles are intended (owner, 6 Dec 2026: "don't fix them"), and so are the
name boxes' style (rounded box, green outline for Kick, blue for DGG; owner, 6 Dec 2026).

## Deliver

- One still of the 3D page from the page camera with no chatters, captured like pass 1's: from `mrmouton/`, in Git Bash,
  `MSYS_NO_PATHCONV=1 BASE=http://127.0.0.1:18778 PAGE=/club/3d-test.html QUERY="dgg=0&kick=0"
  EVAL='document.getElementById("help").classList.add("off")' node tools/club-shot.mjs drafts/3d-test/pass3/empty 15`,
  plus one with real chat (`QUERY=""`, fill 60 s) in `drafts/3d-test/pass3/chat`.
- `NOTES-M40.md`: what changed for each point and why, what still differs, the draw-call count, an uncapped frame-rate
  reading of the empty room in headless Edge (like `blender/m38/meter.js`), memory cost of anything new, file sizes.
- Back up `club/3d-test.js` and `club/3d-test.html` to `logs/3d-test.*.bak-before-m40` before the first edit.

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
