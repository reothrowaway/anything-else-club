"""Read Matroska track metadata from the A18 film without decoding a second stream."""
import json
import re
from pathlib import Path

def vint(stream, size=False):
    first = stream.read(1)[0]
    bit = 0x80
    width = 1
    while not first & bit:
        width += 1
        bit >>= 1
        if width > 8:
            raise ValueError("Invalid EBML integer")
    head = first ^ bit if size else first
    return int.from_bytes(bytes([head]) + stream.read(width - 1), "big")

def elements(stream, end):
    while stream.tell() < end:
        tag = vint(stream)
        length = vint(stream, size=True)
        stop = min(end, stream.tell() + length)
        yield tag, stop
        stream.seek(stop)

def video_track(stream, end):
    result = {}
    for tag, stop in elements(stream, end):
        if tag == 0x86:
            result["codec"] = stream.read(stop - stream.tell()).decode("ascii")
        if tag == 0xE0:
            for field, limit in elements(stream, stop):
                if field in (0xB0, 0xBA):
                    key = "width" if field == 0xB0 else "height"
                    result[key] = int.from_bytes(stream.read(limit - stream.tell()), "big")
    return result if "width" in result else None

def inspect(filename):
    end = filename.stat().st_size
    with filename.open("rb") as stream:
        for top, stop in elements(stream, end):
            if top == 0x18538067:
                for tag, limit in elements(stream, stop):
                    if tag == 0x1654AE6B:
                        for item, bound in elements(stream, limit):
                            if item == 0xAE:
                                track = video_track(stream, bound)
                                if track:
                                    return track
    raise ValueError("Missing video track")

if __name__ == "__main__":
    rig = Path("tools/m13-rig.ps1").read_text()
    film = Path(re.search(r"^\$movie='([^']+)'$", rig, re.M)[1])
    track = inspect(film)
    assert track["width"] == 3840 and track["codec"] == "V_MPEGH/ISO/HEVC", track
    Path("logs/m13/film.json").write_text(json.dumps(track) + "\n", encoding="utf-8")
    print(track)
