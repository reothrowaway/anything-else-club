# ASTRA-M29: more life on the beach and in the stream ending (stage 1: research and drafts)

For **GPT-6.2 Astra, high effort**. Write only inside `mrmouton/` (new files under `drafts/m29/` and a `NOTES-M29.md`).
Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M25.md` (beach-h, the frisbee
sprite handoff) and `NOTES-M17.md` sections "M17z6" and "M17z6 follow-up" (the ending and its loop) first.

Two other Astra jobs run in this folder at the same time: M27 (ending re-render: `blender/m27/`, `drafts/m27/`,
`packs/ending-d/`) and M28 (palm drafts: `drafts/m28/`). Don't touch their files. Palms are M28's: leave them out.

## Why

Owner, 10 Dec 2026: "adding more animations, more life to the club beach and ending, this could be plants swaying some
lights flickering, whatever this is just examples you decide". Claude picked the list below. Today the beach has
swaying palms, torch and bonfire flames, umbrella flutter, surf foam, the volleyball, the frisbee and the lifeguard;
the ending's still loop has water, glitter, wind in the foliage and sun rays. Nothing alive besides the chatters:
no birds, no animals, no boats, nothing in the sky. Lights flickering is Claude's (page-side, on the existing light
layers); this job is the art.

## Pieces

**Beach** (pack `club/art/beach-h/`, live page view: `club/index.html?everyone=1`, command "beach"; pixel art at
960x540 native, drawn at 2x, nearest-neighbor; the sunset look on the sand, night and sunset on the park strip):

- B1 **Laughing gulls** (the common gull on Miami Beach; check): standing idle, peck, hop, take off, fly, land, with a
  separate ground shadow for flight. A few stand on the sand and fly off when a chatter walks close.
- B2 **Sanderlings**: tiny shorebirds that run in a group with the surf line, stop and probe. Run and probe cycles.
- B3 **Ghost crabs**: sideways scuttle, freeze, dive into a burrow hole.
- B4 **Lifeguard tower flag**: Miami Beach lifeguard stands fly warning flags (research which and where on the
  stand). A flag on the tower that flaps with the beach wind: a loop from limp to full flap, like the palm leans.
- B5 **Sea oats / dune grass and the park shrubs** rustling in the same wind (sway loops like the palms, each patch its
  own piece, frame 0 at rest).
- B6 **Bonfire embers**: small sparks rising and fading.
- B7 **Moths** at the park lamps at night.
- B8 **A boat** far out on the water with a light (fishing boat or small sailboat, research what passes off Miami
  Beach at dusk), drifting slowly, with a little wake.
- B9 **Splash**: a pelican diving or a fish jumping in the sea, now and then.

**Ending** (`club/art/ending/`, the 11 s `loop.mp4` holds a still camera on the sunset cove; 1920x1080, the ending's
own rendered low-poly look, not the 2x pixel art; sprites will be drawn over the video by the page):

- E1 **Banner plane** towing a banner across the sky, the classic Miami Beach sight. Banner text: **ANYTHING ELSE?**
- E2 **Brown pelicans** gliding in a line low over the water (how they really fly there; research).
- E3 **Dolphins** breaching in the sun's glitter path, now and then.
- E4 **Seagulls** gliding high in the sky.
- E5 **A sailboat** on the horizon drifting slowly.

## Do

1. **Research first.** Start with a Google Images search of the owner's words ("beach animations", "beach life
   Miami at sunset"), then photos of every piece and its parts (gull poses and wing shapes in flight, sanderling
   flocks at the swash line, ghost crab gait and burrows, Miami Beach lifeguard stand flags, sea oats, banner planes
   and the banner's letters and tow line, pelican flight lines, dolphin breach shapes, sailboats at dusk). Link the
   sources in `NOTES-M29.md`.
2. **Two ImageGen drafts**, framed exactly like the rooms' fixed views, with every piece painted in place at its true
   size and style and numbered with small labels (B1..B9, E1..E5):
   - `drafts/m29/beach-life.png`: the live beach landing view (1920x1080, the camera where it rests after "beach";
     take the framing from a screenshot of the page or from the beach-h plates as M25's stills did).
   - `drafts/m29/ending-life.png`: a frame of `club/art/ending/loop.mp4` (1920x1080).
   Pieces must match each room's look: the club's pixel art with its exaggerated reflections on the beach; the
   ending's soft low-poly Cycles look in the ending. Small things stay small: a gull on the sand is about the size
   of a chatter's head, not a mascot.
3. In `NOTES-M29.md`, per piece: what it is, its size in each room (stage px), its frames and loop length you'd
   render, how the page should move it (path, speed, when it appears), and how you'd build it in Blender in stage 2
   (from `blender/m25/beach-h.blend` for B4/B5 rest-patch loops with holdouts like the palms; separate sprite sheets
   with straight alpha and an anchor, like `frisbee`, for the moving ones; alpha renders from the ending's loop
   camera for E1-E5).

## Don't

- Drafts and notes only: no Blender, no sheets, no pack, no page changes. Don't touch `club/`. Claude picks with the
  owner first; stage 2 (Blender, sheets, review) is a follow-up in this same Codex session.
- No commit, push or deploy. No RunPod. No local GPU work.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
