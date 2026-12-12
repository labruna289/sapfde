#!/usr/bin/env python3
"""Generates every favicon and app icon from one pixel-grid design.

The mark is the site's layered-architecture logo simplified for small sizes: a dark tile with
a blue and a white block on top, a teal bar and a grey bar. It is drawn on a 16-unit grid so
that at 16, 32 and 48 px every edge falls on a whole pixel (no blur). Larger sizes are scaled
from the same geometry. Run: python3 scripts/favicons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public"
TILE, BLUE, WHITE, TEAL, GREY = "#0b1220", "#60a5fa", "#ffffff", "#2dd4bf", "#94a3b8"

# 16-unit grid: (x0, y0, x1, y1, colour). Bars 3 units tall with 1-unit gaps.
SHAPES = [
    (3, 3, 7, 6, BLUE),
    (9, 3, 13, 6, WHITE),
    (3, 7, 13, 10, TEAL),
    (3, 11, 13, 14, GREY),
]
TILE_RADIUS = 3      # units; small enough that the tile still fills Google's round crop
SHAPE_RADIUS = 0.5   # units; square at 16 px, softly rounded at large sizes


def draw(size: int, rounded_tile: bool = True, inset: float = 0.0) -> Image.Image:
    """Renders the mark at `size` px. `inset` (0..1) shrinks the shapes toward the centre (maskable)."""
    ss = 8 if size < 64 else 4
    S = size * ss
    u = S / 16
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded_tile:
        d.rounded_rectangle((0, 0, S - 1, S - 1), radius=round(TILE_RADIUS * u), fill=TILE)
    else:
        d.rectangle((0, 0, S - 1, S - 1), fill=TILE)
    scale, off = 1 - inset, inset * 8
    for x0, y0, x1, y1, c in SHAPES:
        box = [round((v * scale + off) * u) for v in (x0, y0, x1, y1)]
        box[2] -= 1; box[3] -= 1
        r = 0 if size <= 16 else round(SHAPE_RADIUS * u * scale)
        d.rounded_rectangle(box, radius=r, fill=c)
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    sizes = {16: None, 32: "favicon-32x32.png", 48: "favicon-48x48.png", 96: "favicon-96x96.png",
             192: "favicon-192x192.png"}
    imgs = {s: draw(s) for s in sizes}
    for s, name in sizes.items():
        if name:
            imgs[s].save(OUT / name)
    imgs[48].save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)],
                  append_images=[imgs[16], imgs[32]])
    # Apple touch icon: opaque, square (iOS rounds the corners itself).
    draw(180, rounded_tile=False).convert("RGB").save(OUT / "apple-touch-icon.png")
    draw(512).save(OUT / "icon-512.png")
    # Maskable: full-bleed tile, shapes inside the 80 % safe zone.
    draw(512, rounded_tile=False, inset=0.2).convert("RGB").save(OUT / "icon-maskable-512.png")

    shapes = "\n".join(
        f'  <rect x="{x0 * 2}" y="{y0 * 2}" width="{(x1 - x0) * 2}" height="{(y1 - y0) * 2}" rx="1" fill="{c}"/>'
        for x0, y0, x1, y1, c in SHAPES)
    (OUT / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">\n'
        '  <title>SAPFDE</title>\n'
        f'  <rect width="32" height="32" rx="{TILE_RADIUS * 2}" fill="{TILE}"/>\n{shapes}\n</svg>\n')
    print("favicons written to", OUT)


if __name__ == "__main__":
    main()
