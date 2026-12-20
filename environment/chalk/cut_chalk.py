#!/usr/bin/env python3
"""Cut the owner's chalk sheet into its pieces by alpha, 1:1 (no scaling, no recolouring), pack them in one atlas.
Each piece = its main shape plus its own loose marks (rays, puffs, sparkles, whiskers, motion lines), which are separate alpha islands.
The sheet's faint yellow glow (alpha < 20) is dropped; the anti-aliased edge is kept. Transparent pixels take the colour of the nearest
solid pixel (edge bleed) so filtering never pulls in the sheet's dark/yellow background colour (no halo).
usage: cut_chalk.py   -> pieces/*.png, atlas.webp, atlas.json, shots/pieces_contact.png"""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = '/mnt/user-data/uploads/d84d282d-image.png'
im = np.array(Image.open(SHEET).convert('RGBA')); A = im[..., 3]
lab, n = nd.label(A > 100)
objs = nd.find_objects(lab)
cent = {i + 1: ((s[1].start + s[1].stop) / 2, (s[0].start + s[0].stop) / 2) for i, s in enumerate(objs)}
area = nd.sum(np.ones_like(A), lab, range(1, n + 1))
# the main shapes, named by a point inside them (sheet pixels)
MAIN = {'ghost_crown': (200, 300), 'sun': (610, 150), 'cloud': (940, 90), 'rainbow': (1240, 120), 'rocket': (830, 300),
        'star_a': (450, 320), 'heart_a': (605, 380), 'butterfly': (420, 500), 'basketball': (185, 570), 'crown': (680, 530),
        'flower': (950, 500), 'hopscotch': (1300, 600), 'skyline': (650, 680), 'dino': (200, 800), 'star_b': (410, 850),
        'cat': (585, 800), 'car_puff': (830, 780), 'robot': (1130, 860), 'skateboard': (700, 920), 'star_c': (945, 945),
        'star_d': (1480, 760), 'heart_b': (348, 950), 'heart_c': (1360, 900)}
EXTRA = {'car_puff': [(990, 805)]}       # the puff behind the car is its own island; the owner names "car with puff" as one drawing
owner = {}
for name, (x, y) in MAIN.items():
    k = lab[y, x]
    if k == 0:  # point fell in a hole: take the largest label in a small window
        w = lab[y - 15:y + 15, x - 15:x + 15]; vals, cnt = np.unique(w[w > 0], return_counts=True); k = vals[cnt.argmax()]
    owner[k] = name
for name, pts in EXTRA.items():
    for (x, y) in pts:
        w = lab[y - 25:y + 25, x - 25:x + 25]; vals, cnt = np.unique(w[w > 0], return_counts=True); owner[vals[cnt.argmax()]] = name
# every other island goes to the nearest main shape (by edge distance), unless it is a stray speck
mainmask = np.isin(lab, list(owner))
dist, ind = nd.distance_transform_edt(~mainmask, return_indices=True)
assign = {}
for k in range(1, n + 1):
    if k in owner: continue
    if area[k - 1] < 40: continue
    m = lab == k
    d = np.where(m, dist, 1e9); yx = np.unravel_index(d.argmin(), d.shape)
    ny, nx = ind[0][yx], ind[1][yx]; assign[k] = (owner[lab[ny, nx]], float(dist[yx]))
groups = {name: [k for k, v in owner.items() if v == name] for name in MAIN}
# looked at by eye: the nearest-shape rule gets these islands wrong (label: owner). The flower's sparkle (three marks above its right
# petal), the dino's third roar line, the small heart's left ray, the big heart's "!" and the skateboard's third motion line.
FIX = {(1020, 370): 'flower', (1060, 372): 'flower', (1090, 392): 'flower', (434, 700): 'dino', (250, 957): 'heart_b',
       (1358, 828): 'heart_c', (517, 887): 'skateboard'}
for (x, y), name in FIX.items():
    w = lab[y - 12:y + 12, x - 12:x + 12]; vals, cnt = np.unique(w[w > 0], return_counts=True); k = int(vals[cnt.argmax()])
    assert k in assign, (x, y, k); assign[k] = (name, -1.0)
for k, (name, d) in assign.items(): groups[name].append(k)
log = {name: [] for name in MAIN}
for k, (name, d) in assign.items(): log[name].append([int(k), int(area[k - 1]), round(d, 1)])
# soft mask: all pixels with alpha >= 20 that lie within 5 px of the group's islands (keeps the anti-aliased rim)
os.makedirs(HERE + '/pieces', exist_ok=True)
pieces = {}
for name, ks in groups.items():
    core = np.isin(lab, ks)
    near = nd.binary_dilation(core, iterations=5)
    a = np.where(near & (A >= 20), A, 0).astype(np.uint8)
    ys, xs = np.nonzero(a); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    P = 6
    x0, y0, x1, y1 = max(0, x0 - P), max(0, y0 - P), min(im.shape[1], x1 + P), min(im.shape[0], y1 + P)
    # the piece's own solid colour only: bleed from this piece's solid pixels (not a neighbour's)
    own_solid = core[y0:y1, x0:x1] & (A[y0:y1, x0:x1] >= 200)
    _, oi = nd.distance_transform_edt(~own_solid, return_indices=True)
    crop = im[y0:y1, x0:x1, :3]
    rgb = crop[oi[0], oi[1]]
    rgb = np.where(own_solid[..., None], crop, rgb)
    out = np.dstack([rgb, a[y0:y1, x0:x1]]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save('%s/pieces/%s.png' % (HERE, name))
    pieces[name] = {'sheet': [int(x0), int(y0), int(x1 - x0), int(y1 - y0)], 'marks': log[name]}
# pack (shelf packing, 4 px gutter, pieces at 1:1)
order = sorted(pieces, key=lambda k: -pieces[k]['sheet'][3])
AW = 2048; G = 4; x = y = G; shelf = 0; rects = {}
for k in order:
    w, h = pieces[k]['sheet'][2:]
    if x + w + G > AW: x = G; y += shelf + G; shelf = 0
    rects[k] = [x, y, w, h]; x += w + G; shelf = max(shelf, h)
AH = y + shelf + G; AH = int(np.ceil(AH / 4) * 4)
atl = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
for k, (x, y, w, h) in rects.items(): atl.paste(Image.open('%s/pieces/%s.png' % (HERE, k)), (x, y))
# bleed across the gutters too (colour only), so mip levels do not average in black
arr = np.array(atl); sol = arr[..., 3] > 0
_, gi = nd.distance_transform_edt(~sol, return_indices=True)
arr[..., :3] = np.where(sol[..., None], arr[..., :3], arr[gi[0], gi[1], :3])
Image.fromarray(arr, 'RGBA').save(HERE + '/atlas.png')
Image.fromarray(arr, 'RGBA').save(HERE + '/atlas.webp', 'WEBP', quality=88, method=6, alpha_quality=100)
json.dump({'w': AW, 'h': AH, 'rects': rects, 'pieces': pieces, 'sheet': SHEET}, open(HERE + '/atlas.json', 'w'), indent=1)
print('pieces', len(pieces), 'atlas', AW, AH, os.path.getsize(HERE + '/atlas.webp'), 'bytes')
for k in MAIN: print(k, pieces[k]['sheet'], 'marks', log[k])
# contact sheet on a sidewalk grey
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
cols = 6; cw, ch = 300, 330; rows = (len(pieces) + cols - 1) // cols
cs = Image.new('RGB', (cols * cw, rows * ch), (212, 204, 188)); dr = ImageDraw.Draw(cs)
for i, k in enumerate(MAIN):
    p = Image.open('%s/pieces/%s.png' % (HERE, k)); s = min(1, 280 / p.width, 290 / p.height)
    p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))), Image.LANCZOS)
    cx, cy = (i % cols) * cw, (i // cols) * ch
    cs.paste(p, (cx + (cw - p.width) // 2, cy + 8 + (295 - p.height) // 2), p); dr.text((cx + 6, cy + ch - 24), '%d %s' % (i + 1, k), fill='black', font=F)
    dr.rectangle([cx, cy, cx + cw - 1, cy + ch - 1], outline=(150, 140, 120))
os.makedirs(HERE + '/shots', exist_ok=True); cs.save(HERE + '/shots/pieces_contact.png')
