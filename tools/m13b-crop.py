"""Verify that the prop conceals some, but not all, of the chatter's pixels."""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image

prefix, folder, kind, info = sys.argv[1:]
box = json.loads(info)["emote"]
images = [Image.open(prefix + "-" + name + ".png").convert("RGB")
          for name in ("normal", "without", "empty", "prop")]
x = max(0, int(box["x"]))
y = max(0, int(box["y"]))
rect = (x, y, min(images[0].width, int(box["x"] + box["w"])),
        min(images[0].height, int(box["y"] + box["h"])))
normal, without, empty, prop = [np.asarray(im.crop(rect), dtype=np.int16) for im in images]
dist = lambda a, b: np.abs(a - b).max(axis=2)
walker = dist(without, empty) >= 30
concealed = int((walker & (dist(normal, prop) <= 5) & (dist(normal, without) >= 25)).sum())
visible = int((walker & (dist(normal, prop) >= 25) & (dist(normal, without) <= 6)).sum())
passed = concealed >= 25 and visible >= 25
if passed:
    im = images[0]
    im.resize((im.width * 2, im.height * 2), Image.Resampling.NEAREST).save(Path(folder) / (kind + "-2x.png"))
print(json.dumps({"pass": passed, "concealedPixels": concealed, "visiblePixels": visible,
                  "sourceCrop": images[0].size, "scale": 2}))
