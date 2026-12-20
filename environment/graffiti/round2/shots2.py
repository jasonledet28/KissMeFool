#!/usr/bin/env python3
"""Front and close photographs of the seven painted walls, from street level; one sheet. usage: shots2.py BUILT_PAGE"""
import sys, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
from gdrive import G
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(HERE + '/placements.json')); FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
walls = [dict(painting=1, axis='z', sign=-1, c=-88.3, a=83.3, h=7.3, ground_mid=-4.2)] + P['paintings']
g = G(sys.argv[1], 720, 480); os.makedirs(HERE + '/shots', exist_ok=True); items = []
for w in walls:
    nz = w['sign']; tx = -nz; px, pz = w['a'], w['c']
    for tag, d, side, fov, ly in (('front', 8.6, 0, 72, w['h'] / 2), ('close', 2.6, 1.5, 62, 1.7)):
        path = '%s/shots/W%d_%s.png' % (HERE, w['painting'], tag); p = [px + tx * side, 0, pz + nz * d]
        for attempt in range(2):
            try:
                gy = g.ev("([x,z])=>surfaceY(x,z)", [p[0], p[2]]); g.shot(path, [p[0], gy + 1.25, p[2]], [px + tx * side * 0.3, w['ground_mid'] + ly, pz], fov); break
            except Exception as e: print('retry', str(e)[:60]); g.close(); g.open()
        items.append((path, 'painting %d %s' % (w['painting'], tag)))
print('errors', g.errs); g.close()
sh = Image.new('RGB', (4 * 720, 4 * 480), 'white'); dr = ImageDraw.Draw(sh)
for i, (path, label) in enumerate(items):
    x, y = (i % 4) * 720, (i // 4) * 480; sh.paste(Image.open(path).convert('RGB'), (x, y)); dr.rectangle([x + 4, y + 4, x + 250, y + 34], fill='white', outline='black'); dr.text((x + 8, y + 6), label, fill='black', font=FONT)
sh.save(HERE + '/shots/seven_walls.jpg', quality=88)
