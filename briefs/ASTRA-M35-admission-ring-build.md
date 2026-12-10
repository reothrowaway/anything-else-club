# ASTRA-M35: build the admission ring (owner's pick from M33)

For **GPT-6.2 Astra, high effort, normal speed**. New Codex session (stage 2 of your M33 drafts). Write only inside
`mrmouton/`: `club/armband.js` (new), `club/art/armband-a/` (new sprite sheet + `manifest.json` with SHA-256), a test copy
`club/index-m35.html`, tools under `tools/m35-*`, images under `drafts/m35/` and `NOTES-M35.md`. Read `../standby/AGENTS.md`,
`AGENTS.md`, the latest `PROGRESS.md` entries, your `NOTES-M33.md` and `club/index.html` (`makeWalker`, `place()`, `.w .sh`,
`.w .nm`, `--wc`, `.w.sup`, `w.big`, `scaleAt`, `reflSprite`, jannies, seats) first. Your M34 beach job runs at the same
time in `club/index-m34.html` + `club/beach-m34.js`: don't touch those, nor the live `club/index.html`, `club/beach.js`,
`club/server.mjs`, `club/control.html` or `shared/`. Claude wires the finished ring into the live page and the panel.

## The owner's pick (10 Dec 2026)

"3 · Admission ring": `drafts/m33/armband-3.png`. Every chatter always shows which chat they are from: a ring at the
feet, green with a Kick mark for Kick chatters, blue with a DGG mark for DGG chatters. Update `NOTES-M33.md`'s pick line
to the owner's choice (it still names design 2).

## The independent review of draft 3 (Opus, taken in full; build it this way, not like the draft)

1. **The blue must read.** At phone size the draft's DGG ring (`#1B75BC` with a dark plum back arc) disappears into the
   purple floor and cyan reflections. Use flat fills with a 1 art-px outline `#0A0818` on both:
   Kick band `#53FC18`, highlight `#B8FF8C`, shade `#1F7A0C`; DGG band `#3D8BFF`, highlight `#9CCBFF`, shade `#1C3F9E`
   (the name tag and glow colours; green bright vs blue darker also separates them for colour-blind viewers).
2. **Shape tells the chat, not only the logo.** Kick: a square dark clasp with a green K. DGG: a round clasp, a white disc
   with a blue D like the site icon, simplified into a 5x5 art-px block that can't read as a J or U.
3. **On the floor, not on the body.** The draft's front arc sits 8-12 stage px above the feet and cuts across chins and
   jaws. Anchor the ring to the walker's foot point (the `.sh` shadow's anchor); only the clasp and at most the front 2 art
   px of the band may overlap the emote. It follows the floor, never stair height.
4. **Sizes (art px at 960x540, drawn 2x nearest-neighbour):** an ellipse 20-30 wide by 7-9 high, about 1.2x the visible
   emote width, capped at 30; band 2 px at the front, 1 px at the back; clasp 7x7 with its outline, glyph 5x5. Flat
   colours only: no dithering, no gradients (stream compression smears thin coloured lines).
5. **Scaling.** With depth exactly like `.sh`. For supporters (`w.big` up to 2.5x) use pre-drawn size steps (1x, 1.5x,
   2x) rather than free scaling, so the pixels don't shimmer. Keep it outside `.bod` so the supporter glow doesn't blur it.
6. **No animation.** Dozens of pulsing rings are noise and cost repaints.
7. **No ring reflection** (or the clasp alone at about 20%); the draft's faint ring reflections muddy the floor.
8. **Name tag.** The tag sits 7 px below the feet, where the front arc and clasp hang: while rings are on, move the tag
   down about 8 stage px (a class on the page root and CSS from `armband.js`).
9. **Cases:** `?wear=ring` off while rings are on (never two ovals). Seated chatters: no ring, the clasp alone at the lower
   left of the emote above the seat. Walk-behind props (rails, stools) hide it like the walker (same depth layer). Janny
   penguins: a ring only for a real mod chatting in that chat; stand-ins none. The beach: the same art (the outline keeps
   it readable on sand). The sunset ending: only where walkers are drawn over the video. Performers in shows and the
   DJ sheep: none.

## Do

1. The sprite sheet `club/art/armband-a/` (ring per chat x size step, clasp-only cells for seated, all at 960x540 scale)
   with a `manifest.json` (cells, anchors, SHA-256 of each file).
2. `club/armband.js`: a self-contained script loaded after the club page's main script (`window.__club` gives `walkers`,
   `cam`, `SIZE`, `K`, `H0`; if you need more, e.g. `scaleAt`, add it to the `__club` export in your test copy and list it
   in the notes for Claude). It adds the ring to each walker, keeps it right through emote changes, sitting, shows,
   costumes, the beach trip and supporters' growth, and removes it with the walker. Off with `?band=0`; expose
   `window.ClubArmbands = { on(bool) }` so Claude can hang a panel switch on it. No per-frame work for chatters who don't
   change (the club runs at 30 fps with 80-140 chatters; follow the page's PERF-02 rule: write a style only when it
   changed).
3. `club/index-m35.html` = the live `club/index.html` plus the `<script src="/club/armband.js">` line (and any `__club`
   export you needed). Nothing else changes there.
4. **Check with real chat** (`?everyone=1`, never `?demo=1`) on your ports (18780-18789; your M34 job uses some of them:
   pick free ones), headless Edge through `tools/edgeguard.mjs`. Kick may be offline: say so; don't invent chatters.
   Then the three labelled images at stream size, as the owner's workflow asks: **1. the club today** (no ring),
   **2. the ImageGen draft** (`armband-3`), **3. the built ring**, same camera, plus crops at 100% of a DGG face emote, a
   Kick full-body emote, a wide emote, a seated chatter and a supporter at 2x: `drafts/m35/compare.png`. One beach still
   with rings: `drafts/m35/beach.png`. A phone-size check (scaled to 640x360, saved as a low-quality JPEG) of image 3.
   Frame timing of the page with and without rings at the same crowd (30 fps cap and uncapped; GPU free of `blender.exe`
   for the timing, else say it was busy).
5. `NOTES-M35.md`: what you built, sizes and colours used, how each case in point 9 is handled, the checks, timing, and
   what Claude has to wire (script tag, exports, panel switch).

## Don't

- No edits to the live club files, `shared/`, the server or the panel; no commit, push or deploy. No Blender, no RunPod.
- Don't redesign: it is the owner's design 3 with the review's changes above.
- Stop your test servers and browsers by exact PID; leave nothing running.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
