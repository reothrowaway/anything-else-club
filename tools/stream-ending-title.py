# Renders the "Stream ending" title for the beach ending as a pixel-art neon sign in the style of the club's
# "Anything else?" sign (pack-l, sign box 350,192-761,357): hot-pink tube with a white core, magenta edge and a purple
# glow, tilted up to the right, with an underline swash. Native club pixels (960x540 grid); the page shows it at 2x
# with nearest-neighbor scaling. Colors sampled from the sign in pack-l/lit.png.
# Run: python -I tools/stream-ending-title.py <font.ttf> <out.png> [size] [angle] [text]
# The live titles (12 Dec 2026): Segoe Script Bold (C:/Windows/Fonts/segoescb.ttf), size 54, angle 8:
#   club/assets/stream-ending.png (text 'Stream ending', the default) and club/assets/stream-starting.png
#   ('Stream starting soon'); the panel picks which one the stream ending shows, or none.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

font_path, out = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 46
angle = float(sys.argv[4]) if len(sys.argv) > 4 else 7.0
TEXT = sys.argv[5] if len(sys.argv) > 5 else 'Stream ending'

DEEP = (120, 30, 170)
CORE, TUBE, EDGE, GLOW = (255, 244, 255), (255, 188, 255), (255, 62, 228), (181, 53, 223)

font = ImageFont.truetype(font_path, size)
l, t, r, b = font.getbbox(TEXT)
pad = 24
W, H = r - l + 2 * pad, b - t + 2 * pad + 18
mask = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(mask)
d.text((pad - l, pad - t), TEXT, font=font, fill=255)
# the underline swash, as on the club sign: from under the first letter, dipping, rising past the last one
x0, x1, yb = pad + 4, W - pad + 6, pad + (b - t) + 4
pts = []
for i in range(41):
    u = i / 40
    x = x0 + (x1 - x0) * u
    y = yb + 6 * np.sin(np.pi * u) - 10 * u ** 3
    pts.append((x, y))
d.line(pts, fill=255, width=max(2, size // 16), joint='curve')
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
