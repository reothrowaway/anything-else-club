# OPUS-M43: 3D club, parity pass A (everything the club room does)

For a **Claude Opus 5.5 subagent** (Codex weekly usage at 90%: the owner's rule, Opus does the work). Owner, 11 Dec
2026, goal: "reach full parity" between the live 3D club page (`club/3d-test.html`) and the normal club page
(`club/index.html`). This pass covers everything the normal page does **in the club room**; the beach trip and the
stream ending are the next pass (M44), don't start them here.

Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, the page modules `club/3d-*.js` (existing or
new), `drafts/3d-test/parity-a/` and `NOTES-M43.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md`
entries, `NOTES-M42.md` (incl. "M42b") and `NOTES-M41.md` first. Back up every page file you change to
`logs/*.bak-before-m43` before the first edit.

## The rule for this pass: port, don't invent

For each feature, read the normal page's own code (`club/index.html` sections listed below, `club/look.js`,
`club/look-director.js`, `club/filter-menu.js`, `club/panel-key.js`, `club/loading.js`, `club/control.html` for what the
panel sends) and reproduce its behaviour, timings, rules and panel switches in 3D. Where 2D-only drawing tricks have no
3D meaning, do the 3D equivalent and say so. Where a feature already exists in 3D, check it against the page and fix
differences.

## Features, in order (all of them; mark each done / partial / not possible in the notes)

1. **Routes** (`index.html` "routes", ~line 314): walk grid over the floor and A*, so chatters walk round the bar,
   furniture and walls instead of straight lines; doors, entries, the queue's way in and the jannies' way out use it.
2. **Seating** (bar stools, booths, tables, the club page's seat logic and `scene.json` spots): chatters sit, settle,
   and hold drinks seated (the pack's seated drink art).
3. **Conversations / talk groups** (~line 1456) and **who outranks whom** (~965), dancers and dance moves on the floor
   (the page's dancer test and moves, ~line 738 walkers).
4. **Director camera** (~line 1275): automatic shots, following an arrival, peeks, dance-floor zoom (OWNER-IDEAS
   mention), the wide shot's 1.25 rest zoom, keys F, R, W/Esc, D, T, the panel's director settings. In 3D the shots are
   camera moves of the page camera (orthographic zoom and pan in the same framing as the normal page's crops). Free fly
   (Tab) and the existing keys stay.
5. **Timed events and shows** (~line 1569: PEPE vs YEE, Quickdraw, Reeducate and the rest the page runs, its event
   timer, the panel's event dropdown, Run event and Auto switch, route and room-phase rules, stand-ins for missing roles).
6. **Crowd moments** (~line 2158): emote combos with cheers and the mascots going wild, subs/gifts with confetti,
   supporters growing by what they gave, the VIP rows (the panel's VIP list), the armband/admission ring if the live page
   loads it (`club/armband.js`).
7. **Control panel parity** (~line 2275 and `control.html`): every setting and command the panel can send to the club
   page should do the same in 3D (e.g. make someone talk, wide zoom, max walkers, bubble modes `bubmode`, bubble style,
   label, filters, events, sounds if any). List any the 3D page ignores and why.
8. **Cinema looks** (`look.js`, `look-director.js`, `filter-menu.js`): the 13 looks, the look director (off by default,
   30 s rotation when Auto is on), the filter dropdown; applied to the 3D picture as a final pass.
9. **Small items**: the loading screen (`loading.js`), Alt+C and the 10 s panel hint (`panel-key.js`), the club label,
   the steam and truss floor haze overlays (in a 3D-correct form), the limbo props (with the limbo event), anything else
   in `index.html` the 3D page still lacks: walk the page top to bottom and list it.

## Deliver

- Captures like the earlier passes (from `mrmouton/`, Git Bash, `MSYS_NO_PATHCONV=1 BASE=http://127.0.0.1:18778
  PAGE=/club/3d-test.html`): an empty still and a 60 s real-chat still with 100 frames in `drafts/3d-test/parity-a/`.
  Where an event or panel command is needed to show a feature, trigger it the way the owner would (the panel's commands
  through the server's control endpoints on 18778, or the page's own test helpers that the normal page has); never fake
  chat messages.
- `NOTES-M43.md`: a parity table (feature, normal page, 3D page: done / partial / not possible, how checked), what
  still differs, draw calls, an uncapped frame-rate reading with real chat in headless Edge, memory cost.

## Must stay the same

- The look (pass 5 + M42b), camera registration, real chat only (never demo or synthetic chat), names, bubbles (overlaps
  intended), the name-box style, keys (Tab free fly, C, wheel zoom, O, H), 960x540 default with `?px=1`, every existing
  switch; add a switch for anything heavy.
- The live club and the other sessions' work: don't touch `club/index.html`, `club/index-qa.html`, `club/index-*.html`,
  `club/beach*.js`, `club/server.mjs`, `club/control.html`, `shared/`, `club/art/*` (read freely). The panel's settings on
  18778 belong to the local test server only; restore any setting you change for a test. No commit, push or deploy.
- Light enough for the stream PC (RTX 3050, OBS browser source at 30 fps): say what each new piece costs.

## Rules

- Use Claude's test server on **18778** (don't stop it). Headless Edge only through `tools/club-shot.mjs` or your own
  script with `tools/edgeguard.mjs`; no visible windows, no driving other apps. Leave nothing running (exact PIDs, never
  tree kill). Other sessions run their own test servers and Edge on other ports: don't touch them.
- No Blender in this pass. Text files LF. Don't re-save art or manifests.
- It is a big pass: go in the order above, keep the page working after each feature, and if you must stop, stop at a
  clean point with the parity table filled in for what is done and what is left.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
