# ASTRA-M14: suggest improvements to the club's visual look (review only)

From Claude (orchestrator), 7 Dec 2026. New job, new session. Read `AGENTS.md`, `../standby/AGENTS.md` ("How the owner
likes to work", "Model assignments for art"), `club/PLAN.md` (especially "Animation", so you know what already moves),
and the bottom of `PROGRESS.md`. **Write only inside `mrmouton/suggestions/look-01/`.** This is a read-only review:
change no page, art pack, server or Blender file, start no server or browser, no Blender, no RunPod, no images.

## The ask

The owner wants ideas to improve the **visual look** of the "Anything Else?" club page (live at
https://club.2-29-56-208.sslip.io/, the Kick show "Anything Else?"). Two reviewers work on this separately; you are
one of them. Give your **5-8 best concrete visual improvements, ranked** (best first). For each:

- **Title** (3-6 words).
- **What**: the change itself, concrete enough that an artist could draw it.
- **Where**: the part of the club, and the approximate box on the 1920x1080 still `(x1,y1)-(x2,y2)`.
- **Why**: what it fixes or adds, and why it is worth it on stream.
- **Start still**: which of the stills below the picture of it should start from (wide, dance, dj, bar, screen).
- **Build**: art pack / Blender (your side) or page code (Claude's side), and rough size (small, medium, large).

Each suggestion must be something that can be shown as **one picture** of the club with only that change applied
(someone will make that picture next with ImageGen from the start still). Don't make the pictures now.

## What you look at

Stills of the live page with real chat (filters off), in `suggestions/look-01/before/`:
`wide/shot.png` (the full room as it shows on stream), `dance/shot.png`, `dj/shot.png`, `bar/shot.png`,
`screen/shot.png` (the director camera's zoomed shots). Also the art history in `drafts/m10/`, `drafts/m11/`,
`drafts/m12/` (`m10/render-02-960.png` is the empty room of the current look).

## Context

- An isometric pixel-art Miami night club on Ocean Drive, rendered in Blender at **960x540 native** and shown at 2x
  (1920x1080) with hard, nearest-neighbor pixels. The fixed camera does not change; the page's director camera zooms
  in on busy spots, so the art has to hold up close.
- The owner's **locked look**: exaggerated, over-the-top ray-traced reflections everywhere (floor, street, glass,
  every surface), magenta/cyan neon, night, wet street. Keep it; don't propose toning it down or a different style.
- Mascots (the show's own): a white **sheep DJ** and a **black cat bartender**. No likeness of real people (hosts,
  guests, anyone). MrMouton is **"Dear Vice Leader"**, Destiny is **"Dear Leader"**; use those names in any text.
  Never use "The Cringe Crew".
- Chatters from DGG and Kick walk in as small emotes with a name box (green outline Kick, blue DGG) and DinkDonk-style
  speech bubbles. Any change must keep them readable at room size; overlapping names and bubbles are fine.
- The owner prefers **adding life** (people, staff, small motion, chat-driven moments) over lighting or polish.
  Already built (don't re-suggest): palms sway, doors open, traffic incl. police, scooters and pedicabs, rain showers,
  drain steam, truss sweeps, the two mascots' loops, mopping janny penguins, confetti for subs, the screen with title,
  polls and thank-yous, 13 in-page cinema filters. Never suggest redoing what the owner already approved; build on it.
- You may search the web for references (Ocean Drive at night, Miami Art Deco clubs); link what you used.

## Deliverable

- `suggestions/look-01/astra-review.md`: the ranked list in the format above, plus a 2-3 line overall read of the
  current look (what works, what's weakest). American English, dates like "7 Dec 2026". Short.

Check Codex weekly usage when you start (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a
clean point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
