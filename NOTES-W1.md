# W1 · Yee wheelchair flag

20 Dec 2026 · astra-w1 · 3D club, beach and live Sunset

## References

The owner's picture descriptions in [the brief](briefs/ASTRA-W1-yee-flag.md) set the wording, three lines, navy cloth and rear mount. I started with Google Images for [please be patient I have autism flag](https://www.google.com/search?tbm=isch&q=please+be+patient+I+have+autism+flag) and [wheelchair flag](https://www.google.com/search?tbm=isch&q=wheelchair+flag). The image results were inaccessible here. I checked the [blue-and-white meme reference](https://knowyourmeme.com/memes/please-be-patient-i-have-autism), [backrest and frame attachment](https://www.ecomedical.ca/wheelchair-flag) and [safety flag clamp](https://htmia.com/products/safety-flag-scooters) through web search.

The texture uses [Comic Neue Bold](https://github.com/google/fonts/tree/main/ofl/comicneue), copyright 2014 The Comic Neue Project Authors, [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/comicneue/OFL.txt). I baked the white lettering onto #1f2a8a once in a 192 × 128 canvas. Only the resulting PNG ships. The page uses nearest-neighbor sampling.

## Design and rendering

I used the original room crop for the ImageGen draft and built the attachment directly in the editable U6 mesh pack, skipping Blender for this small piece. The left rear grip puts the pole outside the face in the comparison view. The flag is slightly smaller and higher than the draft to clear the rider. The pole reaches 155 model units above the floor, compared with 91 for the seat plus a full-height emote. I turned the cloth farther back after checking the first Sunset still so the final line is wider in the close-up.

The extra 132 triangles include a clamp, staff, two ties and 12 strips of cloth. A vertex wave starts at zero at the staff and increases with rolling speed. The shader reverses the back UVs and accounts for reflection winding. The attachment shares the frame's instance matrices, cover lines, floor heights and fades. Each pass draws one additional batch for all riders. Both rooms and Sunset share the static attributes and one texture. The pool reuses its flutter buffer and updates three numbers per rider.

The cover map now considers the full reach of the flag. At a door the existing wall art ends below the top of the extended staff. The staff retracts and the cloth folds down at the threshold, then extends smoothly over the next 34 stage pixels. In rear views the flag's depth stays behind the rider. A flag can turn edge-on during a spin or be hidden by foreground objects and chat overlays.

`?yeeflag=0` keeps the U6 chair without the attachment or texture request. The People checkbox and `?wheelchair=0` remove both. The camera, close-up fade, emote lighting, routes, wheel and caster integration, chat overlays and classic page are unchanged.

## Local review

Open [the labeled comparison](qa/w1/W1-comparison.png) or [the review page](qa/w1/review.html) in this worktree. The pictures are private and ignored by Git. Each comparison uses the same 640 × 360 region of the stage, at the same mark and 1.25× wide zoom. I hid labels and bubbles for the art comparison. Live guests and lighting vary between frames.

1. [Today](qa/w1/1-today.png) · U6 with `?yeeflag=0` at 1080p.
2. [ImageGen draft](qa/w1/2-imagegen.png) · the original input capture was the 960 × 540 render upscaled to the 1920 × 1080 stage. The final before and after renders both use `?px=1`.
3. [In-page render](qa/w1/3-in-page.png) · default flag at 1080p.

See the [director close-up](qa/w1/17-director.png), [other side](qa/w1/18-back.png), [Sunset](qa/w1/27-sunset.png), [couple detail](qa/w1/27-pair.png), [beach](qa/w1/29-beach.png), [door](qa/w1/23-door.png), [emergence](qa/w1/24-opening.png), [DJ](qa/w1/25-dj.png) and [bar](qa/w1/26-bar.png).

## Checks and limits

Muted headless Edge through edgeguard, local ports 18780 and 18781, isolated state in `qa/w1/state`. Real chat with `?everyone=1`. I used Make someone talk with YEE on real chatters when needed and placed riders at repeatable marks for the stills. The short samples below are from `stats()`, counting all walkers.

| Scene | Render | Walkers | fps |
| --- | --- | ---: | ---: |
| Club | 1080p | 76 | 30 |
| Club | 1440p | 68 | 30 |
| Club | 4K | 70 | 30 |
| Club | 960 × 540 | 75 | 30 |
| Beach | 1080p | 88 | 30 |
| Sunset hold | 1080p | 89 | 30 |

During loading I saw 23–29 fps and immediately after returning to the beach I saw 29 before it settled at 30. No page errors observed. The live toggle took both frame and flag counts from two to zero and back to two. The chair rollback produced zero meshes with YEE present. The flag rollback kept the four original batches and their reflections. I checked Sunset with diNoThanks and peepoHug, and earlier with YeeMODS and nathanPEPE. The motion test covered 15 scale and heading combinations, parked wheels with continued flutter, pivot travel and caster settling. Syntax, pack SHA-256 and whitespace checked. Edge and the server stopped. Ports 18780–18782 free.

No long performance run, exhaustive camera or route sweep, dedicated wheelie sequence, hosted test or OBS check. Independent Opus review is with the Claude orchestrator. The local Claude CLI was signed out. No push, merge or deployment.
- 20 Dec 2026 · W1 fix 1 after the independent Opus PASS WITH NITS on ecc1522. Enlarged the cloth 10% in both dimensions from the fixed lower tie, raised the pole tip to 159.3 units and added a one-pixel dark navy hem for contrast. Real-chat 1080p stills in [comparison](qa/w1/W1-comparison-fix1.png), [director](qa/w1/17-director-fix1.png) and [doorway](qa/w1/23-door-fix1.png).
