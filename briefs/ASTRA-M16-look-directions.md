# ASTRA-M16: big directions for the club's look (review only)

From Claude (orchestrator), 7 Dec 2026. New job, new session. Read `AGENTS.md`, `../standby/AGENTS.md` ("How the owner
likes to work", "Model assignments for art"), `club/PLAN.md` (especially "Animation", so you know what already moves),
`research/RESEARCH.md` (the show and its brand) and the bottom of `PROGRESS.md`.
**Write only inside `mrmouton/suggestions/look-02/`.** This is a read-only review: change no page, art pack, server or
Blender file, start no server or browser, no Blender, no RunPod, no images yet.

## The ask

A first round (look-01, `suggestions/look-01/SUGGESTIONS.md`) gave the owner 13 small prop ideas. His answer, 7 Dec
2026: "these are all just small things ... But, I was thinking more general or overarching things." So this round is
about **big, general directions** for where the "Anything Else?" club's look goes next, not props. Two reviewers work
on this separately; you are one of them and won't see the other's list.

Give your **4-6 best big directions, ranked** (best first). They should be genuinely different from each other, so
the owner gets a real choice. Areas to think about (examples, not a list to fill): the overall art direction and mood;
the palette and lighting concept; composition and camera framing on stream; how much of Miami and the scene is shown
(more rooms, a rooftop, the beach, inside vs outside); time of day, weather or seasonal states; how the club reads at
stream size next to the show's own overlay and brand; the style itself (pixel density, the exaggerated reflections,
how far to push them); signature moments and how the room transforms during them; what would make it unmistakably
"Anything Else?" rather than any neon club.

For each direction:

- **Title** (3-6 words).
- **The idea**: 2-4 sentences, concrete enough that an artist could paint it.
- **Why it matters on stream**: what a viewer gets from it, at stream size, over a 3-hour show.
- **What it changes**: camera/framing, palette, rooms/scope, art pack, page behavior. And what stays.
- **Rough cost**: page code only / re-render of the existing Blender scene / Blender rebuild (new geometry, new
  rooms, new camera), with a size (small, medium, large). Say what of today's work it keeps or throws away.
- **Picture plan**: what one or two whole-scene ImageGen concept pictures should show to explain it (at the club's
  fixed camera, or the new framing the direction proposes), so it can be visualized next.

Also a 3-4 line **overall read**: what the club's look is today at the big-picture level and what is missing.

## What you look at

- Stills of the live page with real DGG + Kick chat, filters off, pack-h (`suggestions/look-02/before/`):
  `wide/shot.png` (the full room as it shows on stream), and the director camera's zooms `dance`, `dj`, `bar`,
  `screen`.
- `suggestions/look-02/reference/`: `empty-room-m10.png` (today's room without people), the show's
  `offline_banner.png` and `channel_banner.png`, and `clip57-2026-12-04.jpg` (the show's current stream overlay).
  More show frames in `research/frames/` and `research/clips/`. Art history in `drafts/` (`m03`, `m06`, `m08`-`m12`).
- You may search the web (Ocean Drive and Miami Beach at night, Art Deco clubs, isometric pixel-art scenes, Kick
  stream scenes); link what you used.

## Context

- An isometric pixel-art Miami night club on Ocean Drive, rendered in Blender at **960x540 native** and shown at 2x
  (1920x1080) with hard, nearest-neighbor pixels. Today the camera is fixed; the page's director camera zooms in on busy
  spots, so the art has to hold up close.
- **Locked by the owner** (6 Dec 2026): pixel art at 960x540 with hard 2x pixels, and exaggerated, over-the-top
  ray-traced reflections everywhere (floor, street, glass, every surface), with magenta/cyan neon. A direction may
  push these further or use them differently; it may not drop them. If you think a locked choice should be
  reconsidered, add it as a separate short note at the end, not as a direction.
- Where the club sits on stream isn't decided: it could run full screen (before the show, breaks) or inside the
  overlay's big screen-share area with the chat box and host cam over the right side (see `clip57`).
- Mascots (the show's own): a white **sheep DJ** and a **black cat bartender**. No likeness of real people (hosts,
  guests, anyone). MrMouton is **"Dear Vice Leader"**, Destiny is **"Dear Leader"**; use those names in any text.
  Never use "The Cringe Crew".
- Chatters from DGG and Kick walk in as small emotes with a name box (green outline Kick, blue DGG) and DinkDonk-style
  speech bubbles. Any direction must keep them readable at room size; overlapping names and bubbles are fine.
- The owner prefers **adding life** (people, staff, motion, chat-driven moments) over lighting polish. A direction may
  be about mood or framing, but say how it adds life.
- Already built (don't re-suggest as a direction): palms sway, doors open, traffic incl. police, scooters and
  pedicabs, rain showers, drain steam, truss sweeps, the two mascots' loops, mopping janny penguins, confetti for subs,
  the screen with title, polls and thank-yous, talk groups, timed skits (PEPE vs YEE, Quickdraw, Dance party, "Dear
  Vice Leader arrives"), 13 in-page cinema filters, the director camera. Being built now from look-01 (don't repeat):
  chatter floor reflections, drinks for seated chatters, bouncer and velvet rope, LED dot-matrix screen, sparkler
  bottle for gifters, mirror ball, terrazzo medallion, lit floor panels, cafecito cart, limbo, dominoes, record crate,
  lime press. Never suggest redoing what the owner already approved; build on it.

## Deliverable

- `suggestions/look-02/astra-review.md`: the overall read, then the ranked directions in the format above, then any
  note on locked choices. American English, dates like "7 Dec 2026". Keep it tight (about 1-1.5 pages).

Check Codex weekly usage when you start (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a
clean point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
