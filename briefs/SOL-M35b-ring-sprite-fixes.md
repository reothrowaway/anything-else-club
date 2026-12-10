# SOL-M35b: two sprite fixes to the admission ring (independent review of M35)

For **GPT-6.2 Sol, high effort, normal speed**. New Codex session; a small follow-up to Astra's M35 (read `NOTES-M35.md`,
`club/art/armband-a/manifest.json` and `rings.png`, `tools/m35-art.py`). Write only `club/art/armband-a/rings.png`, its
`manifest.json` (update the SHA-256), `tools/m35-art.py` if that is how the sheet is made, `drafts/m35b/` and a short
`NOTES-M35b.md`. Don't touch `club/armband.js` (Claude rewrote it), `club/index.html` or any other file.

## The review's two fixes (taken as written)

1. **Phone visibility, 1x front cells.** At 640x360 the DGG ring shrinks to a faint pale sliver because the 1x front
   wings are mostly highlight (`#B8FF8C` / `#9CCBFF`). In the three 1x front cells, fill each wing's lower colour row with
   the base colour (`#53FC18` Kick / `#3D8BFF` DGG) and keep the highlight on the top row only, as the 1.5x and 2x cells
   already do.
2. **1x DGG clasp.** The 5x5 D fills about 16 of the 21 inner pixels with `#3D8BFF`, so it reads as a blue blob with
   white flecks instead of a white disc. Redraw the D with 1 px strokes in `#1C3F9E`: column 1 for rows 1-5, the top and
   bottom rows across columns 1-3, and column 4 for rows 2-4; leave the rest white, as the 1.5x and 2x clasps already do.

Nothing else changes: cell sizes, anchors, ids and the other cells stay byte-identical (check and say so).

## Deliver

`drafts/m35b/before-after.png`: the changed cells before and after at 8x, plus the M35 phone frame (`drafts/m35/phone.jpg`
method: a 640x360 low-quality JPEG of a club still with rings) before and after. `NOTES-M35b.md`: what changed, the new
SHA-256, the byte-identical check. No server, no browser run needed beyond the still for the phone check (real chat,
your ports 18780-18789, stop what you start). No commit, push or deploy. **Stop at 90% Codex weekly usage.**

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
