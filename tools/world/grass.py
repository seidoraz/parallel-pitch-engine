#!/usr/bin/env python3
"""Grass texture for the 2D pitch: thousands of blades, tiny at the far edge, long near the camera -> public/crowd/grass.webp"""
import io, os, random
import cairocffi as cairo
from PIL import Image
W, H = 2600, 560
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND)
r = random.Random(7)
y = 2.0
while y < H + 20:
    k = y / H; size = 2.5 + 21 * k ** 1.25; n = int(W / (5 + 15 * k))
    for _ in range(n):
        x = r.uniform(0, W); yy = y + r.uniform(-size, size) * .6; l = size * r.uniform(.5, 1.15); b = r.uniform(-.45, .45) * l
        dark = r.random() < .56
        c.set_source_rgba(*((.02, .16, .05) if dark else (.80, 1, .52)), r.uniform(.05, .17) if dark else r.uniform(.04, .15))
        c.set_line_width(.9 + 2.6 * k); c.move_to(x, yy); c.curve_to(x + b * .2, yy - l * .5, x + b * .6, yy - l * .8, x + b, yy - l); c.stroke()
    y += 1.6 + size * .42
b = io.BytesIO(); s.write_to_png(b); b.seek(0)
out = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'public/crowd/grass.webp')
Image.open(b).save(out, quality=62, method=5); print(os.path.getsize(out))
