# ASTRA-LT3: the picked lighting, live in the page. Rules for all three jobs (owner, 25 Dec 2026)

Owner: "3, 1, 3", "For sunset I like sunburst" and, on the lights-down drafts, "all three in rotation, go ahead and build everything".
Three jobs run in parallel, each in its own worktree with its own brief: **LT3A** club, **LT3B** park and beach, **LT3C** Sunset. Do only yours.
Read `AGENTS.md`, `../../../standby/AGENTS.md`, `../../../standby/docs/workflows/design.md` (section 1). The drafts and their build notes: `../../drafts/lighting/` and its
`NOTES-LT1.md` (read-only; the build notes there are ideas, not orders). Today's pictures from the live page: `../../drafts/lighting/today/`.

**The draft is the target for the light:** colors, contrast, where it is bright and dark, shadow direction, pools, shafts, reflections. It isn't the target for the artwork: today's models,
textures, lettering, places and the camera stay as they are, and small things ImageGen drew differently don't count. Exaggerated reflections stay everywhere, never less than today.

## Rules
- `club/3d-light.js` is shared: `LIT` (false with `?lighting=old`: then the picture is exactly today's) and `litShore` (only LT3B fills it, LT3C calls it). Put your own code into a new file where you can;
  keep edits in the big files small and local, because three branches get merged.
- The camera is free (zoom, director, fly, the trips): light lies in the room or on the ground, never painted onto the screen. It holds at zoom 4x: crisp 2x2 pixel steps, no blurry decals, no seams, no swimming.
- Night to sunset is one blend (`BW.sunK`, `Beach.sun`): every new light follows it, no jumps in either direction of a trip.
- Guests stay readable everywhere (40 to 60 emotes): they may take a little of the light around them, but names, bubbles and faces are never lost in black or in glare.
- Everything that is there keeps working and fits the new light: shows, party lights, Quickdraw, fireworks, rain, the twelve filters (`3d-looks.js`), vehicles, statics, small animations, the private add-on hook (`3d-addon.js`).
- **Cost.** The page was just made fast: no new full-screen pass per frame, no light rendered per guest, nothing allocated per frame. Shadows and other fixed light are worked out once at load (at most about 100 ms) or written into the
  existing shaders. Write down draws, passes, textures and taps added. No timing runs: Claude measures afterwards.
- LF line endings, no `//` comment in the middle of a one-line statement, `node --check` on every file you touch.

## Check
Real chat only (never demo). Your own server on your port: `CLUB_STATE=<abs>/qa/<job>/state node club/server.mjs <port>`; Kick chat comes in by itself. The owner's DGG relay on 18765 may be off: that is fine, say so, don't start it.
To fill the room you may open the page with the hosted Test Club's chat only by viewing https://testclub.2-29-56-208.sslip.io/ (view only, no panel). Muted headless Edge through `tools/edgeguard.mjs`, one browser at a time.
No page errors on two fresh loads. For pictures without guests: `club3d.peopleScene.visible = false`, hide `#labels,#bubbles`. Look at your pictures beside the draft and keep going until they match in mood at first glance.

Finish: notes in the file your brief names (what, how, cost, what differs from the draft, what is open), numbered progress pictures, no commits (the git folder is outside your sandbox: Claude commits), no push, merge or deploy, don't edit `PROGRESS.md`.
Stop your servers and browsers by exact PID. Stop at a clean point at 90 % Codex weekly usage. End with `STATUS: done` or `STATUS: blocked: <why>`.
