"""Generate crisp PNG extension icons (pure stdlib zlib/struct) and build Chrome Web Store .zip."""

from __future__ import annotations

import math
import struct
import zipfile
import zlib
from pathlib import Path


ROOT = Path(__file__).resolve().parent
EXT_DIR = ROOT / "extension"
ICONS_DIR = EXT_DIR / "icons"
DIST_DIR = ROOT / "dist"


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack("!I", len(data))
        + tag
        + data
        + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def generate_icon_png(size: int, output_path: Path) -> None:
    """Render a crisp rounded-square shield/no-repeat icon as an RGBA PNG."""
    rows = []
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    radius = size * 0.44
    corner = size * 0.24

    for y in range(size):
        row = bytearray([0])  # filter type 0
        for x in range(size):
            # Signed distance to rounded rectangle background
            dx = abs(x - cx) - (radius - corner)
            dy = abs(y - cy) - (radius - corner)
            outside = math.hypot(max(dx, 0.0), max(dy, 0.0)) + min(max(dx, dy), 0.0) - corner

            if outside > 1.0:
                row.extend((0, 0, 0, 0))
                continue

            alpha = 255 if outside <= 0.0 else int(max(0.0, min(1.0, 1.0 - outside)) * 255)
            # Rich crimson-to-coral gradient background
            t = (x + y) / max(2.0 * size, 1.0)
            r = int(239 * (1 - t) + 220 * t)
            g = int(68 * (1 - t) + 38 * t)
            b = int(68 * (1 - t) + 78 * t)

            # White prohibition circle + slash symbol in center
            dist = math.hypot(x - cx, y - cy)
            ring_outer = size * 0.30
            ring_inner = size * 0.205
            in_ring = ring_inner <= dist <= ring_outer
            # Diagonal slash from top-left to bottom-right inside ring
            slash_dist = abs((x - cx) - (y - cy)) / math.sqrt(2.0)
            in_slash = dist <= ring_outer and slash_dist <= size * 0.052

            if in_ring or in_slash:
                r, g, b = 255, 255, 255

            row.extend((r, g, b, alpha))
        rows.append(bytes(row))

    raw = b"".join(rows)
    ihdr = struct.pack("!IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", zlib.compress(raw, level=9))
        + _png_chunk(b"IEND", b"")
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_bytes(png)


def build_zip() -> Path:
    for sz in (16, 48, 128):
        generate_icon_png(sz, ICONS_DIR / f"icon{sz}.png")

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / "never-buy-again-v1.0.0.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(EXT_DIR.rglob("*")):
            if file_path.is_file():
                rel = file_path.relative_to(EXT_DIR)
                zf.write(file_path, rel.as_posix())
    return zip_path


if __name__ == "__main__":
    out = build_zip()
    print(f"Built icons and Chrome Web Store package: {out}")
