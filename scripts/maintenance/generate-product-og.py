"""Render the BreachKit and CyberKit link previews: the name and one line, beside the site's own artwork.

og/breach.png and og/cyber.png are frames of the sites' scenes at their original dots.
Requires Pillow and fonttools[woff]. Run: python scripts/maintenance/generate-product-og.py
"""

from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[2]
ART = Path(__file__).resolve().parent / "og"
FONTS = ROOT / "public" / "opencode" / "fonts"
WIDTH, HEIGHT = 1200, 630
INK, PAPER, SOFT, MUTED = "#0c0c0c", "#fafafa", "#d3d3d3", "#8c8c8c"
BAYER = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)


def font(weight, size):
    source = TTFont(next(FONTS.glob(f"opentui-mono-{weight}-latin-*.woff2")))
    source.flavor = None
    buffer = BytesIO()
    source.save(buffer)
    buffer.seek(0)
    return ImageFont.truetype(buffer, size)


def render(folder, name, accent, lines, crop, dot, left, top, fade):
    """lines: (text, highlighted). crop: the part of the frame used. fade: columns that dissolve on the left."""
    image = Image.new("RGB", (WIDTH, HEIGHT), INK)
    art = Image.open(ART / f"{folder}.png").convert("RGBA").crop(crop)
    pixels = art.load()
    for y in range(art.height):
        for x in range(min(fade, art.width)):
            if x / fade < (BAYER[y % 4][x % 4] + .5) / 16:
                pixels[x, y] = (0, 0, 0, 0)
    art = art.resize((art.width * dot, art.height * dot), Image.NEAREST)
    image.paste(art, (left, top), art)

    draw = ImageDraw.Draw(image)
    draw.text((66, 150), name, font=font("bold", 92), fill=PAPER)
    body = font("regular", 30)
    for row, (text, highlighted) in enumerate(lines):
        y = 290 + row * 48
        if highlighted:
            draw.rectangle((70, y - 5, 70 + draw.textlength(text, font=body) + 20, y + 38), fill=accent)
        draw.text((80 if highlighted else 70, y), text, font=body, fill=INK if highlighted else SOFT)
    draw.text((70, 530), f"{folder}.cheatingkit.com", font=font("regular", 22), fill=MUTED)

    output = ROOT / folder / "og.png"
    image.save(output, optimize=True)
    print(f"Rendered {output} ({WIDTH}x{HEIGHT})")


render("breach", "BreachKit", "#5b9dff",
       (("know which of your people", False), ("are in a data breach", True), ("and how to fix it", False)),
       crop=(120, 20, 275, 230), dot=4, left=600, top=-30, fade=60)
render("cyber", "CyberKit", "#ff8a3d",
       (("we open the app you ship", False), ("find the problems inside", True), ("and show you the fix", False)),
       crop=(77, 32, 318, 296), dot=2, left=670, top=51, fade=1)
