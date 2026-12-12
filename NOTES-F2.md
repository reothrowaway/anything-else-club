# F2 · Staff, records and ending signs

12 Dec 2026 · Codex session `01a26b74-9f94-7262-8add-b05d02130c73` · `astra-f2` from `95f447c`

## Art direction and sources

The camera, color, clothing and pose come from the club. The references below informed details at that scale. Direct Google Images pages were inaccessible. I used image search and the photo sources below. No outside photo is in the delivered art.

- **Sheep** — [wool and ears](https://www.pexels.com/photo/close-up-photo-of-a-sheep-13279188/), [headphone fit and mixing stance](https://www.pexels.com/photo/dj-using-turntable-12390210/), [turntable and mixer hand positions](https://www.pexels.com/photo/mixing-music-dj-hands-on-turntable-31827066/) and [sheep DJ staging](https://coloringcircus.com/coloring-page/space-sheep-suit/). Shorter tufts break up the existing white forelock and shoulders. The near cup has separate housing, cyan ring, inset and center. The arch is a little thicker. Both ivory eyes sit clear of the muzzle.
- **Bartender** — [black cat beside a drink](https://pixabay.com/photos/black-cat-animal-cafe-playful-3524160/) and [Miami bar lighting and shelves](https://www.miaminewtimes.com/food-drink/this-hidden-miami-cocktail-bar-is-the-coolest-new-spot-to-know-40571942/). The eyes retain their blink pivots. Narrower pupils, a light nose, whiskers and catchlights separate the face from the dark fur. The red bow, steel shaker, glass and striped towel use the existing actions.
- **Vendor** — [Versailles coffee window](https://www.versaillesbakery.com/la-ventanita), [small serving cups](https://www.miamiandbeaches.com/restaurants/best-cuban-coffee-shops-in-miami) and [Cuban coffee service](https://volcanicacoffee.com/blogs/news/what-is-cuban-coffee-guide-cafe-cubano). The coral shirt, hat band, striped canopy and teal cart carry over. New details include the roast in the badge, saucer, moka knob, moustache and sideburns.
- **Bouncer** — [club admission at a velvet rope](https://www.gettyimages.co.uk/photos/velvet-rope-nightclub). Keep the club's alligator and the original folded arms and invitation gesture. Larger gold eyes, the lower jaw, teeth, small back ridges, bow and brass studs clarify the silhouette and jacket.

The local four-panel camera reference is `qa-out/reference.png`. The built-in ImageGen draft is `qa-out/draft.png` with its exact prompt in `qa-out/prompt.txt`. The draft is a design reference only. Every moving character is a fresh Cycles render of editable geometry.

## Initial F2 build and integration

- `qa-out/staff.blend` (9,124,383 bytes) is the M11 white-fleece club with both rigs, keyed actions and markers. `qa-out/detail.py` adapts M11's capture pass. The original camera, counter and console holdouts, sampled worktop reflections, fur edge treatment and fixed pose clock carry over. The first 24-frame groove was viewed in the room and DJ peek before rendering scratch, hype, idle, shake, pour, wipe and cheer.
- `qa-out/street.blend` (9,432,876 bytes) retains the M15 vendor and alligator phase and state drivers. `qa-out/street.py` uses the room as a holdout so the cards do not include stray changes on the pavement. The 3D page still trims the old reflection area. The idle loops have 32 frames and serve and wave have 24 each. The bouncer's head retraces its turn, with 17 distinct idle poses.
- `qa-out/vinyl.blend` holds the editable records. The bare model at `qa-out/pbare.png` has clean rims. `qa-out/vinyl.py` isolates the rotating vinyl, center label, pin, reflection and pink cue mark. The sheets use 54 × 27 cells and sample depth at the records. The original music clock advances both through 24 frames per four beats. The two tight crops remove 9,274,176 bytes of empty RGBA texture space.
- `qa-out/pack.py` uses the M11 EXR reader and pixel finish. All character cells are 3× the original pixels per axis, or 1.5× stage size. That gives about two display pixels per sample at the 3× DJ peek in 1080p. No filtering, grade, walker mask, action selection, event, camera, crowd or lighting changes. The L1 cue can still request the same hype state. F1 and L1 were outside this checkout.
- `tools/stream-ending-title.py` accepts a final stage size. With Segoe Script Bold, 54, 8 degrees, use `Stream ending` and `870x248` or `Stream starting soon` and `1220x276`. The masks are generated at four times the original density, preserving fractional coverage and continuous glow. The page fixes both dimensions at (120, 200) and keeps the strike and buzz. Omitting size preserves the legacy generator.
- Default `/` loads `club/art/club-life-b/`. Use `/?everyone=1&staffart=old` for all original sheets and both original titles. Pack M still supplies clocks, cell grids and state metadata. The 3D life loader falls back to original sheets if a replacement is missing. **Claude must include club-life-b in the deploy script's art copy list when integrating.** This brief excludes deployment, the allow-list, main and PROGRESS.md.

## Initial F2 size and checks

| Content | Previous bytes | F2 bytes | Previous decoded RGBA8 | F2 decoded RGBA8 |
|---|---:|---:|---:|---:|
| 14 loop sheets | 620,917 | 3,767,707 | 5,787,200 | 42,810,624 |
| Stream ending | 7,039 | 424,638 | 215,760 | 3,452,160 |
| Stream starting soon | 9,939 | 616,745 | 336,720 | 5,387,520 |

Pack total including JSON is 4,813,933 bytes. All loop sheets together cost about 35.31 MiB more per decoded copy, without mipmaps. Browser image memory and GPU textures can coexist. Only one title is shown at a time. These are estimates. Process memory was not measured.

The packer checked each atlas after saving, each of the 14 separately rendered endpoints against its first frame, and the per-character state handoffs. All 400 frames are present. `qa-out/verify.py` checked cell dimensions and grids, both title sizes, the 17 new hashes and all 895 unchanged pack-m hashes.

## Initial F2 page evidence and limits

The local server on port 18786 connected to DGG and subscribed to Kick. The main Q1 driver ran headless Edge through edgeguard with `everyone=1`. No fake chatter or stepped clocks. The harness selected the existing mascot actions using `life.want`. It held the room at 1.25×, used DJ and bar peeks and the full street at 1×. The street has no named peek, so the two close street views used the director's spot at 3×. People and lighting continue moving between exposures.

- `qa-out/f2-sheep-3up.png`, `f2-cat-3up.png`, `f2-vendor-3up.png` and `f2-bouncer-3up.png` show native room crops on either side of the draft. The comparisons in `qa-out/comparisons/` use suffix 1 for 1080p and 2 for 4K. `rollback/` used the old flag. `pairs/` gives additional unobstructed real-chat views. The final sheets are in the page captures under `final/`. These images and recordings stay local.
- The first 4K vinyl pass covered a sliver of the far rim. I added a fixed elliptical opening inside each rim. The two pink dots change position on the same frame clock in `qa-out/discs.png`. Both stationary rings stay visible at 4K in `comparisons/dj-2.png`.
- `qa-out/final/staff.mp4` is the real-time 1920 × 1080 recording (32.8 seconds, 998 source frames, 13,521,377 bytes). `final/trace.json` logs the states. `check-final.png` shows eight decoded moments. The two counters still cover some of the paws and towel, and a raised hype arm can pass behind the sign trim. The draft has more separated wool tufts, darker jacket seams and a larger moka pot. I kept the original rig proportions, booth registration and counter masks.
- The legacy generator reproduced both original title hashes. The first dense render still showed a hard edge at the faintest glow. The revised generator tapers that band to zero. See `qa-out/titles/` for the live switch through ending, soon and none.

Both runtime files passed `node --check`. The Python generator parsed and ran in both modes. The pilot, rollback, first full pass, final motion pass, matched poses and final title run all have empty error and warning logs. The test server was stopped by exact PID. Zero port 18786 listeners or guarded Q1 Edge processes remained. Last weekly reading was 13% used.

Claude committed the initial pass as `f38baf0`. Independent read-only Opus 5.5 review returned PASS WITH NITS. The section below supersedes the earlier sizes and the raised-arm limitation.

## Fix round 1

12 Dec 2026 · Codex session `01a26b74-9f94-7262-8add-b05d02130c73` · `astra-f2` · pack revision `F2.1`

- In `qa-out/staff.blend` (9,134,613 bytes), both ear shells and pink-gray insets now use opaque shading outside the stippled fleece treatment. Across all 72 sheep frames, 36,365 samples with at least half ear coverage had full alpha and cleared the fur mask. The far ear stays dark against the sign.
- I bent the elbows and widened the two hype beats. The closest projected arm or hoof vertex stayed 3.856 stage pixels below the estimated trim edge at frames 9 and 15, about 12 display pixels at the 3× 1080p peek. See `qa-out/r1/hype-clearance.json` for both arms through the repeat frame. The 24-frame clock and state name are unchanged.
- In `qa-out/street.blend` (9,515,914 bytes), the bouncer has separately shaded ivory and lavender sleeves with dark piping, cuff seams and smaller hands. The vendor has a faceted steel-gray pot with a restrained highlight and a deeper pink and turquoise striped canopy. Both keep their original idle and action timing.
- The editable scenes and capture scripts `fixstaff.py` and `fixstreet.py` are local under `qa-out/`. Original scenes are under `qa-out/r1/before/`. Local Blender renders checked for another Blender process with `nvidia-smi` before each frame.

### Pack and memory

Seven sheets covering 184 frames changed, plus the manifest and checksums. The cat, records, titles, runtime, `pack-m` and `club/assets` are unchanged. The 14 sheets now occupy 3,672,867 bytes. The entire pack including JSON is 4,719,116 bytes, down 94,817 bytes from the first pass.

For the loops, budget **about 70.6 MiB extra in total** over Pack M with no mipmaps. The decoded RGBA8 increase is 42,810,624 − 5,787,200 bytes, or 35.31 MiB. A decoded browser image plus its GPU texture can cost about twice that increase. The full F2 sheets take about 40.83 MiB per copy. This is a memory estimate, not a VRAM measurement. Title costs remain as listed above.

The packer read back all 400 frames and checked loop endpoints and state handoffs. The vendor idle entry differed from its repeat render by one blue level at one pixel with identical alpha. I used the matching repeat render for the first cell so idle and serve meet byte for byte. All 17 replacement hashes and all 895 original Pack M hashes verified, along with grids and title sizes. Both runtime files and the two QA scenarios passed `node --check`.

### Review evidence

- Updated `qa-out/f2-sheep-3up.png`, `qa-out/f2-bouncer-3up.png` and `qa-out/f2-vendor-3up.png` show the original room, draft and revised room. `qa-out/comparisons/` compares Pack M with F2.1. The corresponding pairs under `qa-out/r1/` compare initial F2 with F2.1 at 1080p and 4K.
- `qa-out/f2-hype-strip.png` samples the rise, two beats and return from the real-time recording `qa-out/r1/page/staff.mp4` (1920 × 1080, 34.6 seconds, 1,048 source frames, 15,146,912 bytes). Both hands stay below the trim. `qa-out/f2-vendor-crop.png` uses the unobstructed serving pose from the second street run. See also `qa-out/r1/wave-page.png` and `qa-out/r1/serve-page.png`.
- Both runs used the Q1 driver, guarded headless Edge, port 18786 and real DGG and Kick chat with `everyone=1`. Both error logs are empty. The driver requested hype through `life.want`. The integrated L1 `sheepCue` hook, F1 lighting, hosted clubs and OBS were outside this checkout. The server was stopped by exact PID and no listener or guarded driver browser remained. Weekly usage was 15%.
