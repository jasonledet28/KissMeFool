#!/usr/bin/env python3
"""Trim the frame lines by clearing alpha at the margins (keyed) and write the WebPs. usage: finish.py"""
import numpy as np, os, json
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
# keyed paintings: pixels to clear at left, top, right, bottom (the mock-up's wall outline / paper / pavement, read off the edge profiles)
MARG = {1: (0, 4, 3, 0), 2: (4, 6, 8, 0), 3: (6, 16, 6, 0), 4: (8, 14, 14, 0), 6: (12, 8, 10, 0)}
out = {}
for n in range(1, 8):
    if n in MARG:
        a = np.array(Image.open('%s/key%d.png' % (HERE, n))); l, t, r, b = MARG[n]; H, W = a.shape[:2]
        a[:t, :, 3] = 0; a[:, :l, 3] = 0; a[:, W - r:, 3] = 0
        if b: a[H - b:, :, 3] = 0
        im = Image.fromarray(a); kw = dict(quality=84, method=6, exact=True, alpha_quality=92)
    else: im = Image.open('%s/flat%d.png' % (HERE, n)).convert('RGB'); kw = dict(quality=84, method=6)
    p = '%s/%s' % (HERE, 'graffiti.webp' if n == 1 else 'paint%d.webp' % n); im.save(p, **kw); out[n] = dict(file=os.path.basename(p), size=list(im.size), bytes=os.path.getsize(p))
json.dump(out, open(HERE + '/webp_info.json', 'w'), indent=1); print(out)
