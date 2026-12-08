# ASTRA-M17e: beach render, fixes from the independent review

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17d. Same write limits as M17d (`blender/m17/`,
`drafts/m17/`, `NOTES-M17.md` "M17e" section); same render check (no other blender.exe or OBS/browser perf run, else
CPU). An independent Opus review compared render-01 with the approved draft-02: **FIX**. Full text:
`reviews/review-m17d-opus.md`. Do **all eight** fixes there, ranked; the biggest is #1: the render must be the club's
pixel art, not a smooth 3D render. Use the club's own native-resolution pipeline and settings from
`blender/club.blend` / `blender/build_club.py` and the M10 reflections look (`blender/m10_reflections.py`) so the beach
and today's club are the same art when the camera pans between them. Keep the layout and the ten light-to-reflection
pairs exactly; no new streaks without a light.

Deliver `drafts/m17/render-02.png` (same view, 1920x1080) and `drafts/m17/compare-02.jpg` (1. approved blockout,
2. ImageGen draft-02, 3. Blender render-02, labeled, same size). Notes: what changed per fix, what still differs.
Check Codex weekly usage at start, before the render and at the end; at 95% used, stop at a clean point. End with one
line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
