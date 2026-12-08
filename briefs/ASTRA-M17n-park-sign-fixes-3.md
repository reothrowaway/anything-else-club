# M17n: third fix round on the Dear Leader Park monument, new subtitle (GPT-6.2 Sol)

From Claude (orchestrator), 7 Dec 2026. Same Sol session as M17k-M17m. Two inputs:

**1. New subtitle wording (owner, 7 Dec 2026).** Borrowed from the Sino-Soviet Friendship Building in Shanghai, whose
courtyard carries "Long live the eternal friendship of the Chinese and Soviet peoples". The owner's version, exactly:

> **LONG LIVE THE ETERNAL FRIENDSHIP OF DEAR LEADER AND DEAR VICE LEADER**

It replaces "GLORIOUS HAPPINESS / HARMONIOUS FRIENDSHIP". It's long: break it over 3 lines, e.g. "LONG LIVE THE
ETERNAL" / "FRIENDSHIP OF DEAR LEADER" / "AND DEAR VICE LEADER" ("&" for "AND" is fine). Caps at least 5 native px
tall; a condensed 3x5 pixel font with 1 px letter gaps is fine if it's needed to fit. Every word must be readable at
stream size, inside the band with at least 2 native px margins. Grow the stone **upward** for room (behind the
medallion), or to the right away from the path if it stays clear of the palm; **never toward the path** (keep the
left edge at x 770, the 19 native px clearance).

**2. The third review's fixes** (`reviews/review-m17m-opus.md`): the title **DEAR LEADER PARK** back to at least the
M17l size (caps ~9-10 native px) and clearly bigger than the subtitle; every N with a clean diagonal (no M/H look);
the night cab roof-lamp reflection as one continuous tapered streak from the cab's ground line straight down,
centered under the lamp, no gap.

Keep everything that passed: WEOW face with the dark glasses band, hair and goatee; open-leg R; pale buff stone;
shadow; red star; night dune clumps and lawn bands; the rest of the scene and the club's night state unchanged.

Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/`, `mrmouton/NOTES-M17.md` ("M17n" section). Work in
`blender/m17/club-m17-sunset-07.blend` (copy of -06). Before any render read `../standby/WORKING-ON.md` and check for
another `blender.exe` (if a timing/perf run is listed, wait); render on CPU. Don't run reviews yourself.

Deliver: `drafts/m17/park-render-07.png` (sunset), `drafts/m17/park-render-07-night.png`,
`drafts/m17/park-sign-compare-04.jpg` (**1. Today (park-render-03)**, **2. ImageGen park-sign-draft-01**, **3. Blender
park-render-07**). Codex usage 88%: check at start, before each render and at the end; at 90% finish the current step
and stop; at 95% stop at once. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
