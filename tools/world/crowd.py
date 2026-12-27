#!/usr/bin/env python3
"""Draws the supporters of the 2D stands as transparent WebP strips (public/crowd) and the index the engine reads.

  python3 tools/world/crowd.py            # every palette used in src/**/*.tsx (colors={[...]} of CrowdW / Stand)
  python3 tools/world/crowd.py '#a50044,#004d98,#edbb00'

Per palette: 3 seat rows x 2 interleaved groups x 2 moods (s = watching, c = cheering) + one far tier.
"""
import io, json, math, random, re, sys, glob, os
import cairocffi as cairo
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'crowd')
W, H, BASE = 2700, 300, 262          # strip size, y of the seat line (hips)
STEP = 75                            # seat pitch
INK = (0.075, 0.055, 0.11)
SKIN = ['#f2c9ae', '#e3b08c', '#c98f66', '#8d5d3f', '#6b4430', '#f0c1a0']
HAIR = ['#2a1b14', '#3c2618', '#5b3a22', '#8a5a2c', '#c79a55', '#1a1414', '#77716c', '#a5402a']

def rgb(h, k=1.0):
    h = h.lstrip('#'); return tuple(min(1, int(h[i:i+2], 16) / 255 * k) for i in (0, 2, 4))

def fill(c, col, k=1.0, lw=4.2, keep=False):
    c.set_source_rgb(*rgb(col, k)); c.fill_preserve()
    c.set_source_rgb(*INK); c.set_line_width(lw); c.stroke()

def limb(c, pts, w, col, k=1.0):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    for ww, cc in ((w + 7, INK), (w, rgb(col, k))):
        c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.set_source_rgb(*cc); c.set_line_width(ww); c.stroke()

def fan(c, r, x, pal, cheer):
    """one supporter, hips at (x, BASE)"""
    y = BASE
    shirt = r.choice(pal) if r.random() < 0.86 else r.choice(['#20242f', '#39414f', '#e9e6df', '#5a4a3c'])
    second = r.choice(pal)
    skin = r.choice(SKIN); hair = r.choice(HAIR)
    sw = r.uniform(33, 40); hr = r.uniform(19.5, 23)
    tall = r.uniform(-8, 12)
    ny = y - 78 - tall; hy = ny - hr * 0.92
    tilt = r.uniform(-0.12, 0.12)
    c.save(); c.translate(x, y); c.rotate(tilt); c.translate(-x, -y)
    sleeve = r.random() < 0.35
    arm = shirt if sleeve else skin
    mode = r.random()
    shY = ny + 15
    behind = []
    if cheer:
        kind = 'up' if mode < .5 else 'one' if mode < .7 else 'scarf' if mode < .87 else 'flag' if mode < .93 else 'clap'
    else:
        kind = 'none' if mode < .62 else 'clap' if mode < .78 else 'scarf' if mode < .84 else 'mouth' if mode < .93 else 'one'
    # raised arms go behind the head
    if kind in ('up', 'one', 'flag'):
        for s in (-1, 1):
            if kind != 'up' and s == 1 and kind == 'one': continue
            if kind == 'flag' and s == -1: continue
            ex = x + s * (sw + r.uniform(4, 14)); ey = shY - r.uniform(16, 26)
            wx = x + s * (sw - r.uniform(-8, 10)); wy = ey - r.uniform(34, 46)
            if kind == 'flag':
                fw, fh = r.uniform(70, 92), r.uniform(44, 56)
                c.set_source_rgb(*INK); c.set_line_width(7); c.move_to(wx, wy + 14); c.line_to(wx + 5, wy - 66); c.stroke()
                fy = max(8, wy - 66)
                for i, col in enumerate((shirt, second)):
                    c.new_path(); y0 = fy + i * fh / 2
                    c.move_to(wx + 5, y0); c.curve_to(wx + 5 + fw * .35, y0 - 12, wx + 5 + fw * .65, y0 + 12, wx + 5 + fw, y0 - 2)
                    c.line_to(wx + 5 + fw, y0 + fh / 2 - 2); c.curve_to(wx + 5 + fw * .65, y0 + fh / 2 + 12, wx + 5 + fw * .35, y0 + fh / 2 - 12, wx + 5, y0 + fh / 2); c.close_path()
                    fill(c, col, .95, 3.6)
            limb(c, [(x + s * (sw - 7), shY + 4), (ex, ey), (wx, wy)], 13, arm)
            c.new_path(); c.arc(wx, wy - 3, 8.8, 0, 7); fill(c, skin, 1, 3.6)
    # torso
    c.new_path(); c.move_to(x - sw * .86, y + 40); c.curve_to(x - sw, y - 20, x - sw * 1.12, shY + 16, x - sw * .98, shY + 2)
    c.curve_to(x - sw * .8, ny - 1, x - 14, ny + 2, x - 9, ny - 3); c.line_to(x + 9, ny - 3)
    c.curve_to(x + 14, ny + 2, x + sw * .8, ny - 1, x + sw * .98, shY + 2); c.curve_to(x + sw * 1.12, shY + 16, x + sw, y - 20, x + sw * .86, y + 40); c.close_path()
    path = c.copy_path(); c.set_source_rgb(*rgb(shirt)); c.fill_preserve(); c.save(); c.clip()
    q = r.random()
    if q < .22:
        c.set_source_rgb(*rgb(second))
        for i in range(-3, 4, 2): c.rectangle(x + i * 10 - 5, ny - 6, 10, 160)
        c.fill()
    elif q < .34:
        c.set_source_rgb(*rgb(second)); c.rectangle(x - 60, ny + 26, 120, 16); c.fill()
    # shade away from the floodlights (light comes from the upper left)
    c.set_source_rgba(.05, .03, .12, .34); c.rectangle(x + sw * .3, ny - 10, 80, 200); c.fill()
    c.restore(); c.new_path(); c.append_path(path); c.set_source_rgb(*INK); c.set_line_width(4.4); c.stroke()
    # hanging arms
    if kind in ('none', 'mouth', 'one', 'flag'):
        for s in (-1, 1):
            if kind == 'one' and s == -1: continue
            if kind == 'flag' and s == 1: continue
            limb(c, [(x + s * (sw - 5), shY + 8), (x + s * (sw + 4), y - 22), (x + s * (sw - 2), y + 20)], 12.5, arm, .92)
    # neck + head
    c.new_path(); c.rectangle(x - 7.5, ny - 10, 15, 14); c.set_source_rgb(*rgb(skin, .74)); c.fill()
    c.new_path(); c.save(); c.translate(x, hy); c.scale(1, 1.13); c.arc(0, 0, hr, 0, 7); c.restore(); path = c.copy_path()
    c.set_source_rgb(*rgb(skin)); c.fill_preserve(); c.save(); c.clip()
    c.set_source_rgba(.25, .06, .10, .30); c.save(); c.translate(x - 9, hy - 6); c.scale(1, 1.15); c.arc(0, 0, hr * 1.12, 0, 7); c.restore()
    c.rectangle(x - 80, hy - 80, 160, 160); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.fill(); c.set_fill_rule(cairo.FILL_RULE_WINDING)
    st = r.random()
    if st < .9:
        c.set_source_rgb(*rgb(hair)); c.new_path()
        if st < .55:                                  # short hair
            c.move_to(x - hr - 3, hy - 2); c.curve_to(x - hr * .8, hy - 9, x - hr * .4, hy - 13, x, hy - 11); c.curve_to(x + hr * .5, hy - 13, x + hr * .8, hy - 8, x + hr + 3, hy - 1)
            c.line_to(x + hr + 6, hy - 50); c.line_to(x - hr - 6, hy - 50); c.close_path(); c.fill()
        elif st < .72:                                # long hair
            c.move_to(x - hr - 6, hy + 40); c.line_to(x - hr * .55, hy + 40); c.curve_to(x - hr * .8, hy, x - hr * .5, hy - 10, x, hy - 14); c.curve_to(x + hr * .5, hy - 10, x + hr * .8, hy, x + hr * .55, hy + 40)
            c.line_to(x + hr + 6, hy + 40); c.line_to(x + hr + 6, hy - 50); c.line_to(x - hr - 6, hy - 50); c.close_path(); c.fill()
        else:                                         # cap or beanie in club colours
            c.set_source_rgb(*rgb(second, .92)); c.rectangle(x - hr - 6, hy - 60, 2 * hr + 12, 54); c.fill()
            c.set_source_rgb(*rgb(shirt, .8)); c.rectangle(x - hr - 6, hy - 11, 2 * hr + 12, 6); c.fill()
    if r.random() < .16:
        c.set_source_rgba(*rgb(hair), .85); c.rectangle(x - 40, hy + hr * .42, 80, 40); c.fill()
    c.restore(); c.new_path(); c.append_path(path); c.set_source_rgb(*INK); c.set_line_width(4.4); c.stroke()
    # light edge on the head and the shoulder
    c.set_source_rgba(1, .97, .86, .55); c.set_line_width(3); c.new_path(); c.arc(x, hy, hr * .93, math.pi * 1.02, math.pi * 1.5); c.stroke()
    # face
    lx = r.uniform(-4, 4); ey = hy + 1
    c.set_source_rgb(*INK)
    for s in (-1, 1):
        if cheer and r.random() < .5:
            c.set_line_width(2.8); c.new_path(); c.arc(x + lx + s * 7, ey + 2, 3.6, math.pi * 1.1, math.pi * 1.9); c.stroke()
        else:
            c.new_path(); c.arc(x + lx + s * 7, ey, 2.3, 0, 7); c.fill()
    my = hy + hr * .56
    if cheer or kind == 'one':
        c.new_path(); c.save(); c.translate(x + lx, my); c.scale(1, r.uniform(.8, 1.15)); c.arc(0, 0, 6.4, 0, 7); c.restore(); c.set_source_rgb(.33, .05, .08); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(2.4); c.stroke()
        c.set_source_rgb(.96, .95, .92); c.rectangle(x + lx - 4.4, my - 5.6, 8.8, 2.8); c.fill()
    else:
        c.set_line_width(2.8); c.new_path(); c.move_to(x + lx - 5, my + r.uniform(-1, 1)); c.line_to(x + lx + 5, my + r.uniform(-1, 1)); c.stroke()
    # things held in front
    if kind == 'scarf':
        sy = hy - hr - r.uniform(16, 24) if cheer else ny + 4
        half = sw + 20 if cheer else 13
        if cheer:
            for s in (-1, 1): limb(c, [(x + s * (sw - 6), shY + 4), (x + s * (sw + 13), shY - 20), (x + s * half, sy + 6)], 13, arm)
        n = 6; ww = 2 * half / n
        for i in range(n):
            c.new_path(); c.rectangle(x - half + i * ww, sy - 9, ww + .6, 18); c.set_source_rgb(*rgb(shirt if i % 2 else second)); c.fill()
        c.new_path(); c.rectangle(x - half, sy - 9, 2 * half, 18); c.set_source_rgb(*INK); c.set_line_width(3.8); c.stroke()
        if cheer:
            for s in (-1, 1): c.new_path(); c.arc(x + s * half, sy, 8.4, 0, 7); fill(c, skin, 1, 3.4)
    if kind == 'clap':
        for s in (-1, 1): limb(c, [(x + s * (sw - 6), shY + 8), (x + s * (sw + 3), shY + 36), (x + s * 5, shY + 20)], 12, arm)
        c.new_path(); c.arc(x, shY + 16, 9.5, 0, 7); fill(c, skin, 1, 3.4)
    if kind == 'mouth':
        limb(c, [(x + sw - 6, shY + 8), (x + sw + 4, shY + 38), (x + lx + 6, my + 6)], 12, arm); c.new_path(); c.arc(x + lx + 5, my + 3, 9, 0, 7); fill(c, skin, 1, 3.4)
    c.restore()

def strip(pal, seed, group, cheer):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    n = W // STEP + 2
    for i in range(n):
        if i % 2 != group: continue
        r = random.Random(f'{seed}-{i}')
        if r.random() < .03: continue
        fan(c, r, i * STEP - 20 + r.uniform(-9, 9), pal, cheer and r.random() < .9)
    b = io.BytesIO(); s.write_to_png(b); b.seek(0)
    return Image.open(b).convert('RGBA')

def key(pal): return ''.join(p.lstrip('#').lower() for p in pal)

def make(pal):
    k = key(pal); os.makedirs(OUT, exist_ok=True)
    rows = {}
    for sd in range(3):
        for g in (0, 1):
            for m in 'sc':
                im = strip(pal, sd, g, m == 'c'); rows[(sd, g, m)] = im
                im.resize((W * 3 // 4, H * 3 // 4), Image.LANCZOS).save(os.path.join(OUT, f'{k}-{sd}{g}{m}.webp'), quality=82, method=5)
    # the far tier: small, soft, six rows deep
    s = .34; fw, fh = 2700, 300
    far = Image.new('RGBA', (fw, fh))
    for row in range(8):
        for g in (0, 1):
            im = rows[(row % 3, g, 'c' if (row + g) % 3 == 0 else 's')].resize((int(W * s), int(H * s)), Image.LANCZOS)
            for q in range(-1, 4): far.alpha_composite(im, (max(0, q * im.width + (row * 37) % 60), row * 30 - 6 if row else 0)) if q * im.width + (row * 37) % 60 >= 0 and q * im.width < fw else None
    far.filter(ImageFilter.GaussianBlur(1.1)).save(os.path.join(OUT, f'{k}-far.webp'), quality=78, method=5)
    return k

def used():
    out = set()
    for f in glob.glob(os.path.join(ROOT, 'src/scenes/**/*.tsx'), recursive=True):
        t = open(f).read()
        for tag in re.finditer(r'<(?:CrowdW|Stand)\b(.*?)/>', t, re.S):
            for arr in re.finditer(r"\[((?:\s*'#[0-9a-fA-F]{6}',?)+)\s*\]", tag.group(1)): out.add(tuple(re.findall(r'#[0-9a-fA-F]{6}', arr.group(1))))
    return sorted(out)

if __name__ == '__main__':
    pals = [tuple(sys.argv[1].split(','))] if len(sys.argv) > 1 else used()
    for p in pals: print(make(p))
    ks = sorted({os.path.basename(f)[:-9] for f in glob.glob(OUT + '/*-far.webp')})
    open(os.path.join(ROOT, 'src/world/crowdIndex.ts'), 'w').write('/** generated by tools/world/crowd.py: palettes that have supporter strips in public/crowd */\nexport const CROWDS: string[] = ' + json.dumps(ks, indent=1) + ';\n')
