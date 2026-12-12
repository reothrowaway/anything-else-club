# Renders the "Stream ending" title for the beach ending as a pixel-art neon sign in the style of the club's
# "Anything else?" sign (pack-l, sign box 350,192-761,357): hot-pink tube with a white core, magenta edge and a purple
# glow, tilted up to the right, with an underline swash. The original 960x540 grid defines the proportions.
# Colors sampled from the sign in pack-l/lit.png.
# Run: python -I tools/stream-ending-title.py <font.ttf> <out.png> [size] [angle] [text] [stageWidthxHeight]
# For club-life-b append 870x248 or 1220x276. Export two samples per stage pixel for 4K.
# Segoe Script Bold (C:/Windows/Fonts/segoescb.ttf), size 54, angle 8:
#   stream-ending.png (text 'Stream ending', the default) and stream-starting.png
#   ('Stream starting soon'); the panel picks which one the stream ending shows, or none.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

font_path, out = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 46
angle = float(sys.argv[4]) if len(sys.argv) > 4 else 7.0
TEXT = sys.argv[5] if len(sys.argv) > 5 else 'Stream ending'
stage = tuple(map(int, sys.argv[6].split('x'))) if len(sys.argv) > 6 else None
scale = 4 if stage else 1

DEEP = (120, 30, 170)
CORE, TUBE, EDGE, GLOW = (255, 244, 255), (255, 188, 255), (255, 62, 228), (181, 53, 223)

font = ImageFont.truetype(font_path, size * scale)
l, t, r, b = font.getbbox(TEXT)
pad = 24 * scale
W, H = r - l + 2 * pad, b - t + 2 * pad + 18 * scale
mask = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(mask)
d.text((pad - l, pad - t), TEXT, font=font, fill=255)
# the underline swash, as on the club sign: from under the first letter, dipping, rising past the last one
x0, x1, yb = pad + 4 * scale, W - pad + 6 * scale, pad + (b - t) + 4 * scale
pts = []
for i in range(41):
    u = i / 40
    x = x0 + (x1 - x0) * u
    y = yb + scale * (6 * np.sin(np.pi * u) - 10 * u ** 3)
    pts.append((x, y))
d.line(pts, fill=255, width=max(2, size // 16) * scale, joint='curve')
# italic slant like the sign's script (shear), then tilt the whole line up to the right
k = 0.32
mask = mask.transform((W + int(k * H), H), Image.AFFINE, (1, k, -k * H, 0, 1, 0), resample=Image.BICUBIC)
mask = mask.rotate(angle, resample=Image.BICUBIC, expand=True)
m = np.asarray(mask) > 110
M = Image.fromarray((m * 255).astype(np.uint8))

def grow(img, n):
    return img.filter(ImageFilter.MaxFilter(2 * n + 1)) if n else img

def shrink(img, n):
    return img.filter(ImageFilter.MinFilter(2 * n + 1))

if stage:
    # Keep fractional coverage through tilt and dilation. The glow falls off continuously
    # inside the previous outer contour, so faint pixels don't change the visible padding.
    edge = grow(mask, scale)
    rim = grow(mask, 2 * scale)
    core = shrink(mask, 2 * scale)
    glow = grow(mask, 3 * scale).filter(ImageFilter.GaussianBlur(4 * scale))
    img = Image.new('RGBA', mask.size, GLOW)
    # Taper the faint outer band to zero instead of cutting straight from 11% opacity to clear.
    img.putalpha(glow.point(lambda v: round(v * .9 * min(1, max(0, (v - 31) / 32)))))
    for sel, col in ((rim, DEEP), (edge, EDGE), (mask, TUBE), (core, CORE)):
        img.paste(col + (255,), (0, 0, *mask.size), sel)
    img = img.crop(img.getbbox()).resize(tuple(2 * v for v in stage), Image.Resampling.BOX)
    img.save(out)
    print(out, img.size)
    sys.exit(0)

edge = np.asarray(grow(M, 1)) > 0
rim = np.asarray(grow(M, 2)) > 0
core = np.asarray(shrink(M, 2)) > 0
glow = np.asarray(grow(M, 3).filter(ImageFilter.GaussianBlur(4))).astype(float) / 255
glow = np.round(glow * 4) / 4 * 0.9   # a few hard steps, so the glow stays pixel art

h, w = m.shape
rgba = np.zeros((h, w, 4), np.uint8)
rgba[..., :3] = GLOW
rgba[..., 3] = (glow * 255).astype(np.uint8)
for sel, col in ((rim, DEEP), (edge, EDGE), (m, TUBE), (core, CORE)):
    rgba[sel, :3] = col
    rgba[sel, 3] = 255
img = Image.fromarray(rgba, 'RGBA')
img = img.crop(img.getbbox())
img.save(out)
print(out, img.size)
