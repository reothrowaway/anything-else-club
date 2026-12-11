# OPUS-L5b: fix the staging of the four life picks (11 Dec 2026)

You are Claude Opus 5.5, doing this job because Codex weekly usage is at 90% (owner rule, 10 Dec 2026). Read first:
`AGENTS.md`, `../standby/AGENTS.md` (owner rules; ports, processes, real chat only), `briefs/OPUS-L5-wire-life-picks.md`
(the job you are fixing and every owner decision in it), `NOTES-L5.md` (what was built), and
`drafts/l5/review-opus.md` with the sheets in `drafts/l5/review/` (the independent review: conga FIX minor; spill,
yacht and cart FIX major).

## What to change
Fix every point in the review's ranked list, in `club/index-l3.html`, `club/beach-l3.js` and, if needed,
`club/control-l3.html`:

1. **Spill.** The janny waits beside the puddle with the folded sign, clear of the slip lane, and steps in only after
   the slip. The slipper's path and slip pose must be in clear view (no janny or second janny in front of it; pick
   the slip direction and the janny's waiting spot from the camera's side). The director peek holds from the drop
   until mopping has started (about 15 s), not a fixed 7 s. The mop visibly touches the puddle: mop from beside the
   puddle, at the same depth, and hide the janny's name box while mopping if it still covers it. Make the puddle read at
   wide view **without changing the approved art pack** (`club/art/life-b/` stays byte-identical): page-side only, for
   example a light rim or glint, an additive pass, or a small sheen under it. The shrink must be visible.
2. **Yacht.** No beach show (limbo, volleyball show, anything the beach director runs) may start or take the camera
   while the yacht is boarding, passing or its riders are returning. Make the boarding visible (riders gathered from
   where the camera sees them, or a short peek at the boarding end) or start the recorded pass without the dead
   0-8 s. The aft-deck rider must show above the cover piece. Make the waders' reaction readable at stream size (a wave
   or 👋/🎉 float at bubble-text size) or drop it.
3. **Cart.** The vendor never enters the lifeguard stairs' footprint: going down and up the gap, route the cart further
   west or put the vendor on the west side for that stretch. No pops. The cart must not drive over standing chatters
   (they step aside, or it waits).
4. **Text floats.** "COCO FRÍO!", "+1 🥥" and "¡OLÉ!" at about chat-bubble text size, high contrast (dark outline or
   a small plate like the bubbles), close above the speaker. Replace the 🥥 glyph with a small page-drawn pixel
   coconut (no new art pack).
5. **Cart stop B.** A director peek at B as at A, and/or move B lower so it isn't on the top edge of the wide view (it
   must stay on clear sand, not in the volleyball court or the tower). Shorten the idle at A once nobody has queued for
   20 s.
6. **Conga.** Keep the marquee's conga text up until after the kick, and frame the show camera so the text stays
   readable, or so it holds the whole line. Make the final kick a spread-out pose on open floor, not a scrum by the
   cafe table; keep jannies off the line's path while it runs. Check the tail's path against the walk mask by the
   cafe table and planter.

## What must stay the same
- Every owner decision in the L5 brief (leaders, vendors, triggers, cooldowns, sizes, switches).
- The approved art (`club/art/life-b/`), the live files (`club/index.html`, `club/beach.js`, `club/control.html`,
  `club/server.mjs`), deploy files and git: don't touch, don't commit.
- L3's chat reactions keep working.

## Deliverables
- The fixed `-l3` copies, LF, `node --check` clean (all inline scripts). Back up the current `-l3` copies to
  `drafts/l5b/backup/` first.
- A fresh video of each full event with real chat (`?everyone=1`, never `?demo=1`) at 1920x1080 real speed in
  `drafts/l5b/`: `conga.mp4`, `spill.mp4`, `yacht.mp4` (boarding to riders back on the sand), `cart.mp4` (in to out).
  You may start them with the page's test hooks. If another show steals the camera during a recording, record again.
- A short frame-cost check of index-l3 vs index at 30 fps during each event (headless, as in L5); full A/B only if
  something new could cost frames.
- `NOTES-L5.md`: an "L5b" section saying what changed for each review point and what still differs.

## Rules
- Test server on port 18775 only (`node club/server.mjs 18775`), headless Edge only through `tools/edgeguard.mjs`.
  Git Bash: use `MSYS_NO_PATHCONV=1` with `PAGE=/club/...`. ffmpeg: `logs/m07/tools/ffmpeg.exe`.
- Never touch ports 18770, 18765, 18790 or 18778, or other agents' processes. Stop your own by exact PID (no
  `taskkill /T`); check none are left.
- Add your line to `WORKING-ON.md` at the start and remove it at the end. Don't edit files someone else listed there.
- Write only inside `mrmouton/`. No secrets in files. No computer use.

End with a STATUS line (DONE, or BLOCKED with the reason).
