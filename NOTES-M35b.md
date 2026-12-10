# M35b · Admission ring sprite fixes

10 Dec 2026 · Codex session `01a26110-db4e-70d2-87ec-ab0c1ab9262a`

- Kick and DGG now use their base colors on the lower wing rows of all three 1× front widths. The wing highlights sit on the upper row.
- The 1× DGG clasp uses the specified one-pixel `#1C3F9E` D on white, both on the ring and in the seated clasp.
- `rings.png` SHA-256 `fa23a1a274ff86b319c4707e2c59daec2491a664e9db2120ffb37b7d37278093`.
- Compared all 54 decoded RGBA cells against M35. The six 1× fronts and three 1× DGG clasps account for every changed pixel. The other 45 cells and atlas padding are byte-identical. Every cell's alpha mask matches M35, and the manifest differs only in the SHA-256. Cell IDs, sizes, positions, and anchors all match.

The [before-and-after sheet](drafts/m35b/before-after.png) shows all nine cells at 8× and the same club still at 640×360. The before panel uses M35's original `phone.jpg`. The after panel is an offline composite of 13 matched sprite placements in the same full-size still, then a Lanczos downscale and a quality-35 JPEG with 4:2:0 chroma subsampling. The DGG wings retain more blue at phone size. The clasp letters are clearest in the enlarged cells.
