"""Generate the app icons in icons/ (needs Pillow: pip install pillow).

Run from the repository root:  python3 scripts/generate_icons.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
CANVAS = 1024  # draw large, then scale down for smooth edges

GRADIENT = [(0.0, (77, 171, 247)), (0.5, (132, 94, 247)), (1.0, (240, 101, 149))]
CONFETTI = [
    (255, 212, 59),
    (56, 217, 169),
    (255, 146, 43),
    (255, 255, 255),
    (255, 51, 102),
    (116, 216, 255),
]


def lerp_color(stops, t):
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1:
            f = (t - t0) / (t1 - t0)
            return tuple(round(a + (b - a) * f) for a, b in zip(c0, c1))
    return stops[-1][1]


def gradient(size):
    """Diagonal gradient from the top-left to the bottom-right corner."""
    small = 256
    img = Image.new("RGB", (small, small))
    px = img.load()
    for y in range(small):
        for x in range(small):
            px[x, y] = lerp_color(GRADIENT, (x + y) / (2 * (small - 1)))
    return img.resize((size, size), Image.BICUBIC)


def draw_foreground(draw, scale):
    """A stopwatch with confetti, centered, `scale` = 1 fills the icon."""
    c = CANVAS / 2
    s = lambda v: v * scale  # noqa: E731
    cx, cy = c, c + s(40)
    r = s(270)
    ring = s(54)
    white = (255, 255, 255, 255)

    # Confetti around the stopwatch
    for i in range(14):
        degrees = (i * (360 / 14) + 10) % 360
        if abs(degrees - 270) < 25:
            continue  # keep the area around the crown button clear
        a = math.radians(degrees)
        dist = s(395 + (i % 3) * 22)
        x, y = cx + math.cos(a) * dist, cy + math.sin(a) * dist
        color = CONFETTI[i % len(CONFETTI)] + (255,)
        if i % 2:
            d = s(26)
            draw.ellipse([x - d, y - d, x + d, y + d], fill=color)
        else:
            w, h = s(22), s(44)
            corners = []
            for px, py in [(-w, -h), (w, -h), (w, h), (-w, h)]:
                rot = a + 0.6
                corners.append(
                    (
                        x + px * math.cos(rot) - py * math.sin(rot),
                        y + px * math.sin(rot) + py * math.cos(rot),
                    )
                )
            draw.polygon(corners, fill=color)

    # Crown button and stem on top
    top = cy - r - ring / 2
    draw.rectangle([cx - s(26), top - s(60), cx + s(26), top + s(10)], fill=white)
    draw.rounded_rectangle(
        [cx - s(80), top - s(120), cx + s(80), top - s(52)],
        radius=s(26),
        fill=white,
    )

    # Face and ring
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 70))
    draw.ellipse(
        [cx - r - ring / 2, cy - r - ring / 2, cx + r + ring / 2, cy + r + ring / 2],
        outline=white,
        width=round(ring),
    )

    # Hand pointing to "time's up" (12 o'clock, slightly past)
    a = math.radians(-70)
    hx, hy = cx + math.cos(a) * r * 0.72, cy + math.sin(a) * r * 0.72
    draw.line([cx, cy, hx, hy], fill=white, width=round(s(44)))
    for x, y, d in [(hx, hy, s(22)), (cx, cy, s(44))]:
        draw.ellipse([x - d, y - d, x + d, y + d], fill=white)


def make_icon(size, *, scale, rounded):
    img = gradient(CANVAS).convert("RGBA")
    layer = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    draw_foreground(ImageDraw.Draw(layer), scale)
    img = Image.alpha_composite(img, layer)

    if rounded:
        mask = Image.new("L", (CANVAS, CANVAS), 0)
        ImageDraw.Draw(mask).rounded_rectangle(
            [0, 0, CANVAS - 1, CANVAS - 1], radius=CANVAS * 0.22, fill=255
        )
        img.putalpha(mask)

    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    # Regular icons: rounded corners, transparent outside.
    make_icon(192, scale=0.95, rounded=True).save(OUT / "icon-192.png")
    make_icon(512, scale=0.95, rounded=True).save(OUT / "icon-512.png")
    # Maskable: full bleed, artwork inside the central safe zone (80%).
    make_icon(512, scale=0.78, rounded=False).save(OUT / "icon-maskable-512.png")
    # iOS home screen: full bleed and no transparency (iOS rounds it).
    make_icon(180, scale=0.95, rounded=False).convert("RGB").save(
        OUT / "apple-touch-icon.png"
    )
    make_icon(32, scale=1.0, rounded=True).save(OUT / "favicon-32.png")
    print(f"Icons written to {OUT}")


if __name__ == "__main__":
    main()
