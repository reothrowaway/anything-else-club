# SOL-M19 · Beach props

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

## A. Volleyball

The exact-word Google Images results page was inaccessible through the research tool. The image index found sunset photographs of South Beach’s volleyball courts. Their coral sand, taped nets and long shadows informed the set reference. Mikasa’s size-5 outdoor ball has broad, twisting color panels and a low-sheen cover. The ImageGen concept kept those cues in the existing fixed-camera net crop. [Exact Google Images search](https://www.google.com/search?tbm=isch&q=the+beach+ball+it%27s+always+there+static+baked+in) · [South Beach court at sunset](https://sbv.cc/pic/southbeachvolley.jpg) · [Mikasa ball photographs](https://mikasasports.com/shop/beach-volleyball/bv550c/) · [City of Miami Beach courts](https://www.miamibeachfl.gov/city-hall/parks-and-recreation/sports-centers-fields-and-courts/volleyball/)

The registered source puts the ball at stage (610, 1922) and the sand shadow at (660, 1916). The approved Blender beach source and its original 160-sample optics produced paired landing captures with the volleyball visible and hidden, with the guard and sheep hidden as in beach-b. There are 591 changed native pixels in the sunset base. The net depth rectangle overlaps the audit’s bounds, but its occupied pixels miss the removal. The remaining light, loop and depth assets miss the removal bounds. All 176 unaffected source payloads retain their original SHA-256, including the walk data. [Comparison](drafts/m19/ball/compare.jpg) · [Editable ball](blender/m19/beach-ball.blend) · [Render script](blender/m19/render_ball.py)

The ball uses its original mesh and sunset lights. Sixteen poses at 22.5° increments make one complete spin at 12 FPS. Each 22 × 22 native cell maps to 44 × 44 stage pixels, with a visible diameter around 34 stage pixels and a center anchor at (22, 22). The single 26 × 24 native shadow uses straight alpha fitted to the detached shadow from the render, with a centered (26, 24) stage-pixel anchor. Its offset and scale during the volley belong to the page. The preview places one pose and the shadow at their original stage positions. [Pack manifest](packs/beach-c/manifest.json)

Use the prop IDs `ball` and `ball-shadow` in the page. Treat `w`, `h`, and `anchor` as stage pixels. The image cells are native pixels. The existing generic beach compositor needs to skip entries with `draw: "page"` when Claude integrates the pack.

## B. Lifeguard binoculars

The exact-word Google Images query was followed by an image-index search for real lifeguards holding binoculars on a raised deck. The South Beach photograph shows how far the glass projects from the face. Steiner’s 7×50 photographs show the flared bodies, recessed objectives, textured armor, eyecups and strap. [Exact Google Images search](https://www.google.com/search?tbm=isch&q=binoculars+have+a+more+isometric+perspective+lifeguard+binoculars+look+like+sunglasses) · [South Beach tower photograph](https://www.robertharding.com/preview/1113-84944/lifeguard-binoculars-south-beach-miami-florida-usa/) · [USLA scanning reference](https://cdn.ymaws.com/www.usla.org/resource/resmgr/docs/dayatbeach.pdf#page=4) · [Steiner Marine 7×50, six views](https://www.steiner-optics.com/products/marine-7x50)

The editable model has two tapered armored barrels, coated objectives with separate sunset highlights, a hinge, and a short hanging strap. It uses the original beach camera angle and lights at the deck coordinate. The optics point 11° below level. Side facings turn 40° from front and have independently lit lenses. Visible widths are 22, 20 and 22 stage pixels for left, front and right. Transparent padding surrounds each sprite and its stage-pixel face anchor. [Blender model](blender/m19/marine-binoculars.blend) · [Render script](blender/m19/render_binoculars.py) · [Comparison](drafts/m19/binoculars/compare.jpg)

The Blender preview fits the sprites onto a 50-stage-pixel DGG emote at the surveyed guard’s position, behind the actual tower rail, at the landing’s 1.25× zoom. I used the current FeelsOkayMan emote to show anchoring on a clean face. The generated prop is intentionally larger in its concept, where its objective rims and strap have more room to read. The page can use the optics with any chosen emote and position their `anchor` at the eye midpoint. [DGG preview emote](https://r2cdn.destiny.gg/emotes/5fc8ff44d2854.png)

Beach-c has 152 manifest assets and 183 verified SHA-256 payloads, with 176 payloads matching beach-b byte for byte. The only modified source payloads are the sunset base and manifest. The five added sprites are marked `draw: "page"`. [Stage marker](packs/beach-c/STAGE-READY) · [Checksums](packs/beach-c/checksums.json)

## Opus review revisions

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

- **A, ball.** Thresholded the Blender frames at 50% coverage and added a one-native-pixel navy-plum outline. The 16 cells share the 18 × 18 occupied footprint and original anchor. The pixel finish favors a low-left warm light, reduces the lower-right body by up to 28%, and adds warm sand bounce at the lower edge. The shadow has one connected footprint with a single-pixel falloff and a minimum nonzero alpha of 32. The base’s sole change since the first M19 review is native pixel (328, 50), now `#b67269`. [Ball comparison](drafts/m19/ball/compare.jpg)
- **B, binoculars.** Rebuilt the barrels as a larger, deeper pair with 50° side facings. Visible widths are 18, 16, and 17 native pixels for left, front, and right. The eyecups stay at the face and the side objectives extend beyond it. The model uses charcoal housings, warm upper highlights, brass objective rims, recessed cyan glass and a tan strap. Each sprite uses binary alpha and a one-native-pixel outline. Face anchors in stage pixels are left (30, 8), front (18, 6), and right (8, 8). [Binoculars comparison](drafts/m19/binoculars/compare.jpg)
- **Pack verification.** The updated base, five sprite PNGs and manifest account for all seven payload changes against the first M19 draft. The other 176 payloads match byte for byte and all 183 hashes verify. Claude owns the copy under `club/art/`. [Stage marker](packs/beach-c/STAGE-READY)

## Re-review 2

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

Part A passed. The ball strip, shadow and sunset base match their approved hashes. For Part B, the front optics have separate cyan objectives and a dark gap below a dark hinge. The downward-facing barrels expose six or more native pixels of barrel body above the glass. All three builds use charcoal objective lips and armor, with orange confined to one-pixel-thick rim glints. The strap is a thin dark brown loop. The comparison uses the original face anchors, and the manifest is byte-identical.

Exactly three payloads changed, the binoculars PNGs. All 183 payload hashes verify, with 180 payloads matching the Re-review 2 input pack. [Stage marker](packs/beach-c/STAGE-READY) · [Blender comparison](drafts/m19/binoculars/compare.jpg)
