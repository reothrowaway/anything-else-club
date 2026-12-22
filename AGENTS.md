# mrmouton: instructions for AI agents

A new project, separate from DinkDonk Cinema (`../standby/`). A fan of the DinkDonk lobby wants a custom isometric
"hang out" scene for the **Anything Else?** stream on Kick (https://kick.com/anythingelse, hosts Dan and MrMouton).
Theme from the owner (5 Dec 2026): people hanging out in Miami on the beach, maybe a beach club. Research is in
`research/RESEARCH.md`.

- **Chat from both DGG and Kick** (owner, 5 Dec 2026): the walkers come from DGG chat and from the stream's own
  Kick chat (kick.com/anythingelse, chatroom 49301716), like the merged chat on their overlay. Design, layout and
  code must work for both. How to read Kick chat: `research/RESEARCH.md`, "Kick chat".
- **Its own public GitHub repo** (owner, 8 Dec 2026: "separated from DinkDonk ... its own GitHub repo"; owner picked
  public): https://github.com/reothrowaway/anything-else-club. The club no longer loads anything from `../standby/`:
  `shared/` holds its own copy of DinkDonk's chat/emote code, `tools/edgeguard.mjs` and `tools/recguard.mjs` its own
  copies of the helpers. `.gitignore` is an allow-list: logs, drafts, Blender scenes, old packs, QA runs stay local.
  Write only inside `mrmouton/`. Never edit `../standby/` or other folders.
- **Public repo rules** (as DinkDonk's): no passwords, tokens, API keys, stream keys, account IDs or billing details in
  code or docs; README screenshots blur chat bubbles (real people's usernames). A finished, checked change goes to the
  local files, both hosted clubs and the repo (commit your own files only, push) in the same turn.
- The owner's standing rules in `../standby/AGENTS.md` apply here too (art workflow, one question at a time, American
  English, dates like "5 Dec 2026", no computer use, no secrets in files, check Codex weekly usage and stop at 90%: owner, 10 Dec 2026).
- **Models, the 90% usage rule, Fast mode, reviews and QA are the same as in DinkDonk** and are written down only there:
  "Who does what" in `../standby/AGENTS.md` and the steps in `../standby/docs/workflows/`. Old briefs here that name GPT-6.2
  Astra, Sol, Terra, Fable or Opus 5.5 mean the models in that table.
- **Run every Astra job through `tools/astra-job.sh`, started as a background task** (owner, 13 Dec 2026):
  `bash tools/astra-job.sh <worktree> <log> <new|session id> "<prompt>"`. It returns when the job ends (ASTRA_DONE with its
  STATUS) or at 90% weekly usage (WARN90). Don't start Codex with a bare `&` and a separate log watcher.
- No likeness of real people (hosts, guests). The show's own mascots are fine: the fluffy sheep and the black cat.
- **Make it alive** (owner, 6 Dec 2026): be thorough with animation, from common sense things (doors open when
  people pass, palms sway in the wind) to everything else a real club on a Miami night would show. The full list is in
  `club/PLAN.md` ("Animation"); every moving part is built as its own animatable piece.
- **Titles** (owner, 6 Dec 2026): MrMouton is **"Dear Vice Leader"** and Destiny is **"Dear Leader"**; use those
  names in signs, screen text and events.
- **"The Cringe Crew" is outdated** (owner, 6 Dec 2026): don't use that name or its old pixel-art GIF's cast in
  art, signs or lore. The GIF (`research/cringe-crew/`) only showed the club idea behind the M03 drafts.
- **Pixel size 960x540** (owner, 6 Dec 2026): the club's art renders at 960x540 native (2x pixel blocks) and is
  scaled to the 1920x1080 stage with nearest-neighbor only, never smoothed. Render-03 (`drafts/m06/render-03-960.png`)
  is the accepted look the art pack starts from.
  **The 3D club is the default club page** (owner, 12 Dec 2026: "from now on, the 3D club will be the default one. The
  other one will just be kept in storage for future reference"): `/` on the local server and on every hosted club (club,
  testclub, test3dclub) serves `club/3d-test.html`; the regular club (`club/index.html`) stays at `/classic.html` and
  `/club/index-qa.html` for reference. New club work goes into the 3D page.
  **The 3D club renders at 1080p by default** (owner, 12 Dec 2026: "let's try keeping it at 1080p as the default, and
  then there should be an option for lower resolution, which will be 960 by 540, and then ... 1440p and 4K"): Shift+P
  and `?px=` choose 1080p, 1440p, 4K or 960x540; 640x360 and 480x270 are gone. The art packs stay 960x540.
- **The stream ending is live WebGL** (owner, 12 Dec 2026: "go live in webgl", then "get the WebGL version all the way
  up and promote it. No more movie, please"): `club/3d-ending.js` plays the approved camera move live over the ocean,
  sky and coves (`club/art/ending3d-b/`), with the chatters in the scene, and can play in reverse back to the beach
  (`ending.play(-1)`). The pre-rendered movie (`club/art/ending/`) is only the `?ending=video` rollback and the
  automatic fallback if a shader fails; don't re-render it.
- **Jannies, as in DinkDonk** (owner, 6 Dec 2026, "remember always"): moderators never walk in as ordinary
  chatters. A mod's message (DGG `moderator` feature, Kick `moderator` badge) brings in a cpMOP penguin wearing their
  name that mops around the club and says their messages. Even with no mod in chat, mopping jannies are always there:
  mods picked from the ones online in DGG chat, then those seen in chat, then DinkDonk's mod list. Keep this in every
  version of the club.
- **Look: exaggerated reflections everywhere** (owner, 6 Dec 2026, from floor draft M08 #3 "Afterglow"): pixel art
  with over-the-top ray-traced reflections all over the club, not only the floor: "it looks like pixel art but with a
  lot of raytraced reflections and that look is amazing ... we should really have this over exagerated reflections
  all over the place". Every new draft and render of the club keeps this look.
- **Which chat a chatter is from** (owner, 6 Dec 2026): the name under each chatter sits in a rounded box with a
  green outline for Kick and blue for DGG. Speech bubbles stay exactly as in the DinkDonk lobby (no chat colours). Overlapping name boxes and bubbles are fine, as in DinkDonk; don't "fix" them (owner,
  6 Dec 2026).
- **Take it from DinkDonk** (owner, 6 Dec 2026: "a lot of this stuff you should take from there"): for any club
  feature DinkDonk already has (control panel, Alt+C shortcut and hint, filters, director keys and camera, events,
  jannies, bubbles, settings), port DinkDonk's own code and behaviour from `../standby/` first and change only what
  the club needs. Don't reinvent it, and don't leave out parts DinkDonk users rely on.
  **Everything DinkDonk has that isn't DinkDonk-specific belongs in the club too** (owner, 7 Dec 2026: "anything that
  is not specific to dinkdonk should be also here"): panel settings, panel tools, keys, test/debug helpers. Only
  The club's filters are its own (owner, 22 Dec 2026): twelve in `club/3d-looks.js`; don't port DinkDonk's color looks back.
  DinkDonk's own things stay out (the auditorium and film, dinkdonk.mov polls and suggestions, the ticket line,
  marquee, fly-through). When DinkDonk gains a general feature, add it here as well.
- **Two hosted clubs** (owner, 7 Dec 2026): the club (https://club.2-29-56-208.sslip.io/) and a separate **Test Club**
  (https://testclub.2-29-56-208.sslip.io/, `INSTANCE=testclub bash club/deploy/deploy.sh`), so Mouton and the owner
  don't share one room and one panel. Ship to both.
- **The panel has a password again** (owner, 10 Dec 2026: "can you put the password back into the club and testclub";
  it had been removed on 7 Dec): on both hosted clubs the panel is `/control.html`; it asks for the password once per
  browser, and changing settings, panel commands and the panel log need it (the club page's own reads, reports and
  events stay open). The owner types the password into the private `../club-panel-password.txt` (never into chat, the
  repo or logs); `deploy.sh` sends only its SHA-256 and refuses to deploy without the file (`PANEL_OPEN=1` deploys an
  open panel on purpose). Locally (this PC, OBS) the panel stays open. Alt+C and the 10 s hint on the club page open
  the panel in its own window beside the club (never shown inside OBS; a hidden club tab plays nothing).
- **"Make someone talk" speaks as the chatter** (owner, 9 Dec 2026, on Sol QA1 finding 2: "as intended"): the panel's
  text shows under the real chatter's name like their own chat. Not a bug; don't mark or change it.
- Log what changed and why in `PROGRESS.md` (newest at the bottom, with the date and the Codex session id).
- **Camera moves are rebuilt, not patched** (owner, 7 Dec 2026): when a transition's camera move needs changes, build
  the whole move fresh (new camera, new action, no keys copied from the old one) instead of editing the old keys.
  Mixing old and new camera keys made jerky moves that were a pain to fix. Check every new move per frame for speed and
  turn-rate jumps before showing it.
- **Camera and motion drafts use draft graphics** (owner, 8 Dec 2026): render them with a fast draft renderer
  (EEVEE at low settings, or Workbench/solid with scene colours) so they come back quickly; the motion is what gets
  judged. The final look (Cycles, the club pixel pipeline) is rendered only after the owner approves the move.
