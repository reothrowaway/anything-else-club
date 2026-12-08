# ASTRA-M07c: street markings that make sense (after part B)

From Claude (orchestrator), 6 Dec 2026. Same session as M06/M07. **Write only inside `mrmouton/`.** Do this only after
part B is finished and handed back.

## Owner, 6 Dec 2026

"the street lines dont make sense" (his crop: the bottom-left corner, where the side street meets Ocean Drive).

Today both roads carry white dashes that run straight into the corner, the side street's line ends in the crosswalk,
and the crosswalk sits at an odd angle in a junction that isn't drawn as one. See `logs/pack-qa/crop-street.png`.

## What to do

1. **Research** real markings there (photos and street view of Ocean Drive and its side streets in South Beach, e.g.
   Ocean Dr at 8th-14th St; US MUTCD basics): two-way centre lines are yellow, crosswalks are white ladder stripes
   across the road at the corner, a stop bar on the side street, no centre line inside the junction. Link sources.
2. In `blender/club.blend` / `build_club.py`, redo the markings on both roads as one believable T-junction: Ocean Drive's
   centre line runs along it and breaks at the junction; the side street's centre line stops at a stop bar; ladder
   crosswalks across the side street's mouth and across Ocean Drive, each square to the road it crosses; lane edges
   and parking lines only if the research shows them. Keep the wet-road reflections, the lamps, the curbs, the camera.
3. Re-render the affected pack pieces (base, lit, any rest/light/loop layer that covers the road) at 960x540, update
   `club/art/m07/manifest.json` and `checksums.json`, and re-run the rest-composite check (must still rebuild
   the new lit render exactly).

Deliver: the three labeled images (1. today's corner, 2. ImageGen draft of the corrected corner from the research,
3. the Blender render) as `drafts/m07/street-compare.jpg`, plus notes in `NOTES-M07.md` and a PROGRESS.md entry.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
