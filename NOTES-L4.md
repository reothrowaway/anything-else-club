# NOTES-L4: art for the owner's life picks (yacht, coconut cart, puddle, wet-floor sign)

11 Dec 2026 · Claude Opus 5.5 subagent · brief `briefs/OPUS-L4-life-props-art.md` (Codex at 90%, owner: "Opus now",
no ImageGen). Research, then Blender (background only), then the staging pack. The independent Opus review is Claude's.

[1. Beach today](drafts/l4/beach-1-today.png) · [2. Beach reference](drafts/l4/beach-2-reference.png) ·
[3. Beach render](drafts/l4/beach-3-render.png) · [1. Club today](drafts/l4/club-1-today.png) ·
[2. Club reference](drafts/l4/club-2-reference.png) · [3. Club render](drafts/l4/club-3-render.png) ·
[All frames](drafts/l4/sheets.png) · [Manifest](club/art/life-b/manifest.json) · [SHA-256](club/art/life-b/checksums.json)

## Research

Google Images queries of the owner's words (I could not look at image results, no browser for this job; web search
instead): [party yacht](https://www.google.com/search?tbm=isch&q=party+yacht),
[coconut cart vendor](https://www.google.com/search?tbm=isch&q=coconut+cart+vendor),
[wet floor sign](https://www.google.com/search?tbm=isch&q=wet+floor+sign),
[spilled drink puddle](https://www.google.com/search?tbm=isch&q=spilled+drink+puddle). No photos were downloaded
(a download needs the owner's OK), so plate 2 is a research board, not photos.

- **Party yacht.** Miami party charters are 55-70 ft flybridge motor yachts (Azimut Fly 60, Sea Ray 60 Fly, Prestige
  60) for 12-13 guests out of Miami Beach Marina / Bayfront, with sunset and night cruises, DJ or Bluetooth sound.
  Azimut Fly 60: 18.25 m LOA, 5.05 m beam, open flybridge, hardtop optional, vertical salon glazing, hull windows.
  [Azimut Fly 60](https://azimutyachts.com/en/fly-series/fly-60) ·
  [YachtBuyer Fly 60](https://www.yachtbuyer.com/en-us/azimut/new/azimut-60) ·
  [HMY 60 Flybridge](https://www.hmy.com/yachting/powerboat-guide/azimut-yachts/60-flybridge/) ·
  [Samboat, Azimut 60 Fly, Miami Beach Marina](https://www.samboat.com/boat-rental/miami-beach/yacht/204399) ·
  [Boatsetter, Sea Ray 60 Fly, Miami](https://www.boatsetter.com/boats/pmklqsc) ·
  [Sailo, Azimut 60 Fly, Miami Beach](https://sailo.com/boats/Miami_Beach_/Motor/rental_boat_54029) ·
  [Tagvenue, Azimut Fly 60ft](https://www.tagvenue.com/us/rooms/miami/65362/pearl-yacht-charters/azimut-fly-60ft) ·
  [AAA, Miami party boat](https://www.aaa.com/tripcanvas/thing-to-do/miami-party-boat-with-open-bar-dancing-and-skyline-views-15081P421) ·
  [miami.gov, South Beach party boats](https://www.miami.gov/Government/Buy-Miami/Buy-Miami-Discount-Listings/South-Beach-Party-Boats).
  No listing documents deck LED or string lights; those are the L2 "party lights" read, kept steady (owner: no flicker).
- **Coco frio cart.** Coconut sellers work from a pushcart, cooler or truck of chilled green coconuts and trim the
  top with a machete, then add a straw (Miami's Coconut Grove market, Puerto Rico roadside carts, Houston).
  [Miami New Times, Coconut Grove market](https://www.miaminewtimes.com/food-drink/the-faces-of-the-coconut-grove-farmers-market-8539902/) ·
  [Edible South Florida, Coco Man](https://ediblesouthflorida.ediblecommunities.com/food-thought/coco-man) ·
  [Afar, coconut water, San Juan](https://www.afar.com/places/plaza-las-americas-san-juan) ·
  [Afar, drinks of Puerto Rico](https://www.afar.com/travel-tips/the-fresh-and-natural-drinks-of-puerto-rico) ·
  [Caribbean Trading, coco frio](https://caribbeantrading.com/?p=13146) ·
  [Coco2Go cart](https://marketspread.com/vendor/11661/coco2go/) ·
  [Saveur, Miami juice dispatch](https://www.saveur.com/dispatch-miamis-juice-and-cuban-food-mecca/).
  No source ties a parasol to these carts; the parasol is the owner's brief.
- **Wet-floor sign.** Yellow polypropylene A-frame, about 25 in tall and 11-12 in wide, CAUTION header, slipping
  figure, WET FLOOR, often bilingual.
  [Lavex 25 in A-frame](https://www.webstaurantstore.com/lavex-25-yellow-polypropylene-a-frame-caution-wet-floor-sign/274AFRAMEYL.html) ·
  [Rubbermaid FG611277YEL, 25 x 11 in](https://zoro.com/rubbermaid-commercial-floor-safety-sign-hdpe-caution-wet-floor-25-in-h-11-in-w-not-retroflective-yellow-fg611277yel/i/G0885936) ·
  [Alpine 24 in bilingual](https://lowes.com/pd/Alpine-Industries-24-in-Yellow-Bilingual-Caution-Wet-Floor-Sign-3-Pack/1003170638) ·
  [Office Depot, Boardwalk bilingual](https://www.officedepot.com/a/products/3680601/Boardwalk-Caution-Safety-Sign-For-Wet).
- **Spilled drink.** A spill spreads into an irregular film with a drip; a wet floor mirrors neon as long vertical
  streaks. [Burst, spill reflection](https://burst.shopify.com/photos/beer-can-and-glass-with-spill-reflection) ·
  [Unsplash, wet street neon](https://unsplash.com/photos/wet-street-reflects-neon-lights-outside-theatre-at-night-HVCNM1N5qQU) ·
  [HSE, slips and spills](https://www.hse.gov.uk/cleaning/topics/slips.htm).

## How it was built

Both rooms use the same survey camera: orthographic, 26 degrees above the ground (`blender/build_club.py`,
`blender/m17/beach_pack_render.py`). Each piece is an editable model in meters, rendered in Cycles on the local RTX
3050 at 4x native, reduced with premultiplied box filtering to the native grid, hard alpha, one shared median-cut
palette per piece (no frame flicker), and the rooms' 1 px plum ink (beach `#2a1530` as boombox-a, club `#311d37` as
club-life-a). Light: beach = low warm key from the front left (beach-i's torch shadows fall up-right), violet sky,
magenta back return; club = club-life-a's rig (warm bar key, cyan window rim, pink sign return).

| Piece | Stage size (native) | Frames | Anchor (stage px in the cell) | Model scale |
|---|---|---|---|---|
| B1 yacht | 520x200 (260x100) | hull 4 per facing, cover 1 per facing | (260, 190): near waterline, midships | 10.6 native px/m, ~70 ft |
| B1 wake | 320x80 (160x40) | 6 per facing (left = pixel mirror) | (308, 40): V apex | same |
| B2 cart | 96x96 (48x48) | body 1, wheels 4, handle cover 1, parasol 4, per facing | (48, 82): sand under the axle | 19.1 native px/m (room scale) |
| B2 shadow | 192x96 (96x48) | 1 per facing, alpha 44/72/90 | (48, 60) | |
| C2 puddle | 64x24 (32x12) | splash 3, shimmer 4, mopped 4, gone 1 | (30.3, 12.2): spill centre | |
| C2 sign | 22x34 (11x17) | set down 2, standing 1 | (9.1, 29.3): between the feet | 18.2 native px/m |

**B1 yacht.** Dark navy hull, white bulwark band, steel rub rail with a steady magenta LED under it, white boot
stripe, two tinted hull windows, teak swim platform, aft deck with settee, salon with long dark raked glazing and a
raked windshield, open flybridge with white coaming + smoked glass + steel rail, two party speakers on the aft
corners, helm with raked windscreen, navy bimini top on raked posts, radar dome, string lights (warm bulbs with pink
and cyan ones) from the arch to bow and stern, cyan LED under the flybridge overhang, US ensign. All lights steady.
The left facing is the model turned 180 degrees (not a mirror), so the sunset key still lights the camera side.
Waterline loop: bow wave, broken foam along the hull drifting aft, stern churn (4 frames, 6 fps).
**Deck spots** (feet, stage px from the anchor; right facing, left = x negated):

| Spot | Feet | Cover top above the feet |
|---|---|---|
| aft deck 1 | (-203.2, -34.9) | 23.1 px (45% of a 51 px emote) |
| aft deck 2 | (-165.1, -34.9) | 23.1 px |
| flybridge 1 | (-105.8, -79.2) | 20.8 px (41%) |
| flybridge 2 | (-63.5, -79.2) | 20.8 px |

Order: wake, hull frame, deck chatters (51x51, feet on the spot), cover. The cover is the near aft bulwark and the
near flybridge coaming, cut pixel-for-pixel from hull frame 0 with a holdout mask, plus the ink right above them.
Bob page-side: move hull, riders and cover together (1 px, 2.4 s), never offset the cover. Wake: pin its apex to the
stern at (-222.3, -21.9) from the yacht anchor (right) or (222.3, -21.9) (left). Lane from L2: waterline y 2625,
x -300 to 2220, 65 px/s. The shore wash and the waders' bob stay page-side.

**B2 coconut cart.** Teal two-wheel pushcart with a cream "COCO FRIO" board (red word bars, coconut emblem), a tray
of green coconuts on the west half, white cooler with a blue lid on the east half with one opened coconut and a pink
straw on it (the hand-over point), machete on a board, stand legs, steel push handle, yellow/cream parasol with a
valance clamped at the back. The cart is yawed 20 degrees (handle to the E-NE, or W-NW for the west facing) so the
vendor stands behind the cart's end and the near handle arm crosses in front of them. Layers are disjoint renders
of one model: shadow, body, wheels (8 spokes, 4-frame roll, ~16 fps at 35 px/s), vendor walker, handle cover,
parasol (4-frame sway, edge travel 2 stage px). **Vendor spot**: feet (45.9, -7.3) from the anchor (east) or
(-45.9, -7.3) (west); grip (39.2, -26.0); coconut hand-over (12.3, -56.8). At stop A (900, 2140) that puts the vendor
at x 946, 11 px left of L2's 957, so the bar overlaps the vendor; the cover crosses the vendor at about half height.
Shadow: cast up-right like the torch shadows (key azimuth at 35 degrees, so it stays in its cell), plum at 44/72/90
alpha (the beach-i torch shadows read as ~0.33 of a dark plum).

**C2 puddle.** A cocktail film cut from a fine grid (clean normals) with an irregular outline and a satellite drip.
Camera-invisible neon tubes behind it (pink, cyan, gold, violet, plus a pink band) show only in its reflection, so
it mirrors the club's neon as vertical streaks; a light lavender lip on the far edge and a dark lip on the near edge
make it read as liquid. Shimmer: the bump texture slides per frame. Mopped: shrinks 0.8 / 0.6 / 0.42 / 0.26 and
stretches along the stroke. No ink outline (it is a floor decal). Spots from L2: P1 (955, 560), P2 (1060, 640),
P3 (1385, 612); sign (930, 590); janny mop spot (962, 538).

**C2 wet-floor sign.** (L4 version, superseded by L4b below.) A-frame at 25 x 12 in proportions turned 14 degrees, yellow with darker edges, black CAUTION
band, slipping-figure pictogram, WET FLOOR line, handle. Set down: folded, tipped 14 degrees and 7 cm up; then half
open touching down. At 11x17 native the pictogram shrinks to a dark mark, as L2 expected.

## Files

- Pack: `club/art/life-b/` (yacht.png, yacht-wake.png, coconut-cart.png, coconut-cart-shadow.png, puddle.png,
  wet-floor-sign.png, manifest.json, checksums.json). Not loaded by any page.
- Blender: `blender/l4/yacht.blend` (scenes "B1 | party yacht", "B1 | wake"), `cart.blend` ("B2 | coconut cart",
  "B2 | cart shadow"), `club-props.blend` ("C2 | puddle", "C2 | wet-floor sign"). Every part is a named object;
  loop frames are separate named groups (foam phases, wake phases, puddle frames, sign poses) toggled per render.
- Scripts: `blender/l4/l4lib.py` (camera, lights, guarded renders), `build_yacht.py`, `build_cart.py`,
  `build_club_props.py` (each `-- build` then `-- render`), `run.sh` (background Blender; refuses to start if any
  blender.exe runs), `pixel.py`, `pack.py`, `proofs.py`. Raw 4x renders in `blender/l4/renders/`, logs in
  `blender/l4/logs/`.
- Pillow and numpy came from an existing local Python venv outside this project (read only, nothing
  installed): `.venv-ha/Scripts/python.exe blender/l4/pack.py` then `proofs.py`.

## Checks

- Before every render: no other `blender.exe` (nvidia-smi and the process list; `run.sh` and `l4lib.render_frames`
  check again before each frame). All renders local, background mode, no windows; the live-Blender MCP was not used.
- Pack check: all 7 SHA-256 entries match; sheet sizes = cell x cols/rows; transparent pixels store zero RGB; hard
  alpha everywhere except the shadow (44/72/90); every listed frame is non-empty except `gone`; no paint touches a
  cell edge (only the sign's ink reaches its edge, as in club-life-a's cells).
- Room size (my own look at plates 3): the yacht reads as a white-and-navy flybridge yacht with four real chatters
  from the still standing behind the rails, wake trailing; it covers the waders while it passes (owner accepted).
  The cart reads as a parasol over a teal cart with green coconuts and a big wheel; the stand-in vendor sits behind
  its east end. The puddle reads as a glossy film with neon streaks; the sign as a small yellow A-frame.

## What I could not match or left open

- No ImageGen draft and no reference photos (plate 2 is text); the review compares plate 3 with the research.
- FLIPMYBURGER isn't on this PC, so plate 3's vendor is a stand-in santa-hat Pepe cut from the same still.
- In the club still a speech bubble sits on P1; plate 3 lifts it (that box is filled from pack-m's base plate,
  colour-matched) so the spill can be seen. The page draws bubbles above sprites.
- The yacht at 2.5x is still a little boxy and pink-washed by the sunset key; its string bulbs are 1-2 px dots.
- The cart's handle cover is a thin bar: over a vendor emote it reads as a short dark mark at mid height, not a
  solid block. The vendor spot is 11 px closer to the cart than L2's box.
- The puddle film is only about 9 of its 12 native rows tall at full size; the sign's pictogram is a dark mark.
- Not baked: the sign's floor reflection (page can mirror it), the chatters' coconut prop (22x24, not in this brief).

## L4b: review fixes (11 Dec 2026)

The independent Opus review ([drafts/l4/review-opus.md](drafts/l4/review-opus.md)) returned FIX on all four props.
I took every point, in its order. Values below replace the L4 tables above where they differ. Renders are still
local background Cycles; the exact pixel details the review asked for (LED widths, bulbs, lips, rims, tones) are a
"pixel finish" in `blender/l4/pack.py` on top of the renders, from geometry projected out of Blender.

**B1 yacht**
- Water reflection: new sheet `yacht-reflection.png` (520x68 stage, 4 frames per facing, in step with the hull loop;
  anchor = the yacht pin, top row = waterline). A 5 px #16303a band at alpha 128 that breaks up at its lower rows,
  then broken vertical streaks at alpha 200 under the rub-rail LED (#ff4fd8), the bulbs (#ffd08a) and the cyan trim
  (#5ff0ff), 1-2 native px wide (2-4 stage) and 15-29 native long (30-58 stage); dashes and a 1 px wobble move
  per frame. Draw order: reflection, wake, hull, riders, cover.
- Party lights on the native grid: solid 2 px #ff3fcf rub-rail LED along the hull; 1 px #3a2440 catenary from the
  radar arch to bow and stern with 1 px bulbs every ~3.5 px (#fff2b0, #ff5fd8, #5ff0ff); 1 px #5ff0ff salon-roof
  trim and aft soffit. Paths come from Blender (projected, with a ray test so hidden stretches drop out); the
  rendered bulbs/wire/LED meshes are hidden for the render.
- Hardtop: light #f2e2d6 top with a #2a3350 navy edge (was the navy bimini). Salon glass: 4 panes with white
  mullions, each with a diagonal sky reflection, #e88aa8 then #6a4a8a (exact accent colours).
- Palette: 16 median-cut colours plus 4 exact accents (20), whites lifted to #dec0ae..#f0dccc; 24 colours in the
  sheet with the drawn lights.
- Flybridge spots moved aft: flybridge 1 (-115.4, -79.2), flybridge 2 (-77.3, -79.2) stage px from the anchor
  (were -105.8 / -63.5); the Santa hat clears the hardtop posts. Aft deck spots unchanged. Wake: brightest foam
  now #ffe8e2.

**B2 coconut cart** (cell stays 96x96: the pole fits)
- Body lowered ~15% (box top 0.88 m, was 1.06), cream box with a teal stripe and teal top trim, COCO FRIO
  lettering #ff6a3a on cream. Parasol on a pole at the back middle, canopy raised: 6-7 native px of pole show
  under the canopy in both facings (measured on a pole-only holdout render), drawn as a #4b3d52 / #dcd6e2 pair.
- Coconuts: bright clusters in three tones (#3f7a2a, #7cc04a, #c8f07a), two cut open with #f4f0e0 tops; the
  opened one with the pink straw sits on the cooler.
- Handle: arms run down to a grip at 0.49 m, 2 native px thick, steel top highlight #c9c2cc over #857c8c, a dark
  2x2 knob; the grip sits 10.4 stage px above the vendor's feet in both facings and crosses the emote's lower left
  half. The near arm is chosen per facing (the camera-side flank), the far arm goes to the body layer.
- Contact spots: 3x2 #240e2c at alpha 150 under the near and far wheel and both stand legs, in the shadow sheet.
- Each facing could get its own anchor pixel (`clips[].anchor_stage_px`) so the 96x96 cell holds one facing at a
  time; model scale 18.0 native px/m. (After the L4c handle both facings land on one anchor, (48, 82): see L4d.) Vendor feet (±43.3, -6.9) from the
  facing's anchor (stop A: x 943; L2 drew 957). Parasol sway 2 stage px peak to peak.

**C2 puddle**
- Rounded blob, wider in the middle, one soft lobe and a small drip; no black lip: 1 px #4a2a86 near lip and a
  dashed #ecc4ff far lip. Fill #7a48c0 (far half) / #8c5ad0 (near half), brighter than the floor. Streaks at full
  strength #f959d7 / #73ecf2 / #ecc17a (violet #b48cf0); their breaks step 1 px a frame, and 2-3 specular pixels
  (#ffffff / #ffe8ff) drift 1 px a frame in the shimmer. Splash (droplets #ffe8ff) and mop steps kept.

**C2 wet-floor sign**
- Safety yellow #ffd21a, side strip #e0a800, upper-left highlight #fff27a; trapezoid leaves 4-5 native px at the top
  and 9 at the feet, a 2 px gap between the feet, a 1 px handle notch; black #1a1020 CAUTION band on rows 4-5 and a
  small slip mark; 1 px pink #ff6fd8 rim left/top and cyan #73ecf2 right, then the plum ink. Angle: 14 degrees in
  both this file and the manifest (the old "32" in the manifest is gone).

**Plates**
- Club plate 3: the bubble lift is redone: pack-m's base under the box fitted to the still's lighting on a ring
  around it (gain + offset), a blurred residual for the local glow, base specks removed, a feathered edge, and a
  median clean-up; no rectangle, no dark mark at (990, 580). Beach plate 3 now has the reflection. Plates 1, 2
  and `sheets.png` rebuilt (sheets include the reflection sheet).

**Checks (L4b)**: 8 SHA-256 entries match; sheet sizes, zero RGB under alpha 0, every listed frame non-empty;
hard alpha except the reflection (128/200) and the shadow (44/72/90/150). Paint touches a cell edge only where
meant: the reflection's top row is the waterline, and the puddle's two tips reach the 32 px cell edge. Before
each render: no other blender.exe; nothing left running.

**Still open**: the reviewer's "unreadable at phone size" list for the puddle and sign is improved but at 32x12
and 11x17 native they stay small; the handle covers the vendor's lower left half, not the full width; plate 3's
vendor is still a stand-in Pepe.

## L4c: minor fixes from the re-review (11 Dec 2026)

The re-review (bottom of [drafts/l4/review-opus.md](drafts/l4/review-opus.md)) passed the puddle and the wake; I took
points 1-6 and the optional puddle touch. Values here replace L4b's where they differ.

1. **Yacht reflection** (`yacht-reflection.png`): 7 light columns 3-6 native px wide, built from short horizontal
   dashes that wobble 1 px a frame and taper with depth, 16-28 native long, placed at the weighted quantiles of the
   rub-rail LED run and the bulbs (bulbs count triple), so they bunch under the lights instead of an even barcode;
   pink #ff4fd8, warm #ffd08a under bulbs, one cyan #5ff0ff. A faint broken pale hull reflection #c8a8a0 at alpha 90
   in rows 1-8; the dark #16303a band kept. Alpha levels 90 / 128 / 200.
2. **Yacht hardtop**: a thin 1.0 m-deep roof plate (about 4 rows of light top, 2 rows of navy edge and underside) on
   four slim steel posts; radar dome and antenna removed, so no dark marks on the roof. The lounge under it is navy
   and the wet bar teak, so the space under the roof reads open. The aft soffit stub is gone (only the 1 px cyan
   salon-roof trim stays). The catenary is lighter (#6a4a6a) and each run now starts at the hardtop's own front or
   aft edge, so no line crosses the roof.
3. **Cart handle**: a short handle ending at the vendor's near edge: grip x 29.8 stage px from the facing's anchor
   (east; -29.8 west), grip 7.3 and knob 6.0 stage px above the vendor's feet; only the knob and the last few px
   overlap the emote.
4. **Coconuts**: separate round 3x3 nuts (dark corners, a #c8f07a highlight dot each) with 1 px #2f5a25 gaps,
   staggered rows; the two cut-open tops (#f4f0e0) kept.
5. **Sign**: pink rim only on the top-left corner (4 px), cyan only on the lower right edge; the slip-mark dot is
   replaced by a second black band (WET FLOOR) on rows 9-10; the gap between the feet is transparent on the last two
   rows (ink removed there too).
6. **Manifest**: the cart's top-level `anchor_stage_px` is null with a note: use `clips[].anchor_stage_px`,
   which is (48, 82) for both facings (see L4d). Shadow alignment checked: the wheel and leg contacts sit at the
   same offsets from the cart anchor and from the shadow anchor (48, 60) (e.g. west near wheel (9.9, -7.3) in both),
   recorded as `shadow_alignment`. Beach plate 3: the gull under the cart wheel is lifted (sand from beach-i's plate).
- **Puddle (optional)**: the 1 px tips are rounded off and, on the full-size frames, the drip is a separate 2x2
  blob (#ecc4ff top-left, #8c5ad0). The full-size film still touches the cell's top and bottom rows (no outline, so
  nothing is clipped).

Checks: 8 SHA-256 entries match; sheet sizes, zero RGB under alpha 0, non-empty frames; no paint on cell edges
except the reflection's waterline row and the puddle film's top/bottom rows. Renders local, background only, no
other blender.exe before each; nothing left running. Backups of the L4b scripts: `blender/l4/logs/*.bak-l4b`.

## L4d: cart anchor wording (11 Dec 2026)

The final review passed all the art. Left: the cart's `anchor_is` text and L4c point 6 said east (40, 82) /
west (56, 82), while every cart clip's `anchor_stage_px` is (48, 82). 48 is right: the L4c render meta has native
anchor (24, 41) for both facings (the short L4c handle made the two facings' bounds symmetric), and the sprites,
the grip (x 29.8) and the shadow contacts all measure from (48, 82). `pack.py` now writes the anchor text from the
render meta (`anchor_text`), so it says one anchor (48, 82) for both facings and can't drift from the clips. No art
changes, no renders; manifest and checksums regenerated by `pack.py`.

STATUS: DONE
