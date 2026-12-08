# M04 club scene measurements

6 Dec 2026. All coordinates refer to the 1920 × 1080 pixels of `drafts/m03/draft-04.png`, measured from the top left. DGG and Kick walkers share the same floor and feet positions.

I traced the visible props on the original plate, refined their boundaries against the pixel colors, then checked the exported overlay in four native-size crops. The 110 depth masks include separate stools, tables, posts and sections of the sloping west wall. Rail openings and truss openings use reverse-wound contours with retraced joins, compatible with the prototype's Canvas clip. The dark edges where palm fronds overlap masonry or other foliage are the least certain.

The M03 floor and person scale carry forward. The bar landing and stairs, east threshold and west sidewalk have additional walking surfaces. The counter, stool feet and platform rails block walking. Six front-sidewalk exclusions now follow tree and lamp feet so walkers can pass behind them. All five entries and 18 spots connect to the dance floor at 1-, 4- and 8-pixel sampling. Closing the stairs in the test disconnected both bar spots.

The checkerboard has eight columns and six rows. For exact tile lighting, `dancefloor.grid[row][col]` gives intersections from back to front and left to right. The painted rows widen toward the viewer. Five source-color samples passed on each of the 48 tiles. The screen corners follow the dark display inside its neon frame.

Sixteen checks sampled an interior pixel two pixels above a prop's base and inspected it against the original. Examples include the jukebox foot at (666, 515), the west truss foot at (313, 703) and the east booth table foot at (1765, 614). The front rail also passed an opening check at (495, 890) and a metal check at (481, 888).
