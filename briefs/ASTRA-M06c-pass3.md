# ASTRA-M06c: pass 3 (owner's wall textures + second review)

From Claude (orchestrator), 6 Dec 2026. Same session as M06/M06b. **Write only inside `mrmouton/`.**

Goal unchanged (owner): the Blender render must really look like draft 04. Two inputs this time:

1. **Owner** (`reviews/owner-m06b/`, his two crops and notes): wall textures are missing or barely there compared
   with the ImageGen draft: the round bar's back wall and the drum above the bottles are flat, and the club's left
   side wall is flat between its windows. Draft 04 has brick courses, tiles and panel detail there. **The "Anything
   else?" sign wall is fine: use its brick as the reference** and give every wall surface the draft's texture
   (bar back wall, drum tiers, left side wall, return walls, parapet, the stage front where the draft has it).
2. **Second independent review** `reviews/review-m06b-opus.md` (PASS WITH FIXES): fix its top 5 and its "next in line"
   list: overall colour greyer and less violet than the draft (match saturation and violet); the left parapet and side
   facade (thick lit stepped ledge, tower behind the sign, lavender stone not navy); outlines too light (near-black,
   heavier on major shapes: 2 px at 960); arched windows' pink/cyan streaks too low and dim; the sign's white core too
   wide (hot magenta, thin highlight); jukebox too yellow, DJ stage too pale, drum tiers grey, city too dark with
   black blob palms, solid-gold posts, busy rail pattern, and the stray marks (flag glyph near 1815,175, door handles
   reading as "[ ]", dark vents).

Keep: everything both reviews called fine, the camera match, the animatable structure from M06b (re-run your rig
checks after the changes).

Render both sizes again (`render-03-960.png`, `render-03-640.png`, natives) — the review recommends 960x540; the owner
has not picked yet. `compare-03.jpg`: draft 04 | render-02-960 | render-03-960 | render-03-640, with 100% crops of the
owner's two areas (bar back wall, left side wall) and of each review item. Check them yourself against draft 04 before
handing back. Notes and a PROGRESS.md entry as before.

Before rendering: `../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe`. Codex usage check; stop at 95%.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
