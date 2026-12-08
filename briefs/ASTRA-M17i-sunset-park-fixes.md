# ASTRA-M17i: fix round on the club sunset and the park strip

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17h. An independent Opus review of M17h asked for fixes:
**read `reviews/review-m17h-opus.md` and do all ten points.** The club got FIX, the park FIX(small). Keep everything
the review lists under "Passes" (light and shadow direction, the crossing corridor, Beach Walk width, pixel scale,
neon strength, the club-park join).

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** ("M17i" section).
Same limits as M17h: no `blender/club.blend`, packs, page, server or look-01 files; no RunPod; drafts only.
**The night state must stay exactly as it is** (re-check it against the night control as in M17h).

Notes on the points:

- Point 1 (windows) is the most important: the arches must read as the sunset afterglow over the bay of the approved
  draft `drafts/m17/club-sunset-01.png` (sky bands in the top 40-50%, low skyline, rippled violet sea), not a lit city.
- Point 2: sheep white/cream, cat eyes white, in the sunset state (as at night and in the draft).
- Point 6: every street streak needs a visible light at its root on the curb, else remove it.

Work in a copy `blender/m17/club-m17-sunset-02.blend`. Before any render, read `../standby/WORKING-ON.md` and check for
another `blender.exe`; if a timing/perf run is listed, don't render, wait. Render on CPU.

Deliver (same views and settings as M17h, no chatters):
- `drafts/m17/club-sunset-render-02.png` and `drafts/m17/club-sunset-compare-02.jpg` (**1. Today (night)**,
  **2. ImageGen club-sunset-01**, **3. Blender sunset render-02**)
- `drafts/m17/park-render-02.png`

"M17i" section: what changed per review point, what still differs, render times, Codex usage. Check Codex weekly usage
at start, before each render and at the end; at 90% used finish the current step and stop; at 95% stop at once. End
with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
