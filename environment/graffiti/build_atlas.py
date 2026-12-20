#!/usr/bin/env python3
"""Pack the cut pieces into one atlas (WebP). Pieces keep their sheet pixels 1:1; the colour under transparent pixels is bled from the
nearest solid pixel so texture filtering never pulls in a halo. usage: build_atlas.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); man = json.load(open(HERE + '/pieces/pieces.json'))
AW, GAP = 2048, 6; names = sorted(man, key=lambda n: -man[n]['h']); x = y = GAP; rowh = 0; rects = {}
for n in names:
    w, h = man[n]['w'], man[n]['h']
    if x + w + GAP > AW: x = GAP; y += rowh + GAP; rowh = 0
    rects[n] = [x, y, w, h]; x += w + GAP; rowh = max(rowh, h)
AH = y + rowh + GAP; AH = (AH + 3) // 4 * 4
at = np.zeros((AH, AW, 4), np.uint8)
for n, (x, y, w, h) in rects.items(): at[y:y + h, x:x + w] = np.array(Image.open('%s/pieces/%s.png' % (HERE, n)))
solid = at[..., 3] >= 235; _, (iy, ix) = ndi.distance_transform_edt(~solid, return_indices=True); at[..., :3] = at[..., :3][iy, ix]
Image.fromarray(at).save(HERE + '/atlas.png'); Image.fromarray(at).save(HERE + '/atlas.webp', quality=82, method=6, exact=True, alpha_quality=90)
json.dump(dict(w=AW, h=AH, rects={n: rects[n] for n in man}), open(HERE + '/atlas.json', 'w'))
print(AW, AH, 'webp bytes', os.path.getsize(HERE + '/atlas.webp'))
