#!/usr/bin/env python3
"""Cut the owner's animation asset kit into a clean shared library: lib/<group>/<name>.png + lib/manifest.json + lib_sheet.png.

usage: python3 -I tools/cut_kit.py
Every piece is the kit's own ink at native size. Cleaning: only the ink of that piece is kept (nothing outside its outline);
arms and hands are filled inside with the characters' paper colour; eyes, mouths and extras stay line-only.
Arm tubes are also saved without their ball hand (the ball's disc is removed; the open end is where a hand option goes).
Pivots (px in the piece): arms = shoulder end, hands = wrist, face features and extras = centre.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = '/mnt/user-data/uploads/11664685-image.png'
PAPER = (250, 245, 236)          # the characters' paper (measured from the parts atlas by build_kit.py: same value)
LIB = os.path.join(HERE, 'lib')
A = np.array(Image.open(KIT).convert('RGBA'))
ink_rgb = A[..., :3]; alpha = A[..., 3].astype(np.float32) / 255
lab, n = ndi.label(alpha > 0.39)
objs = ndi.find_objects(lab)
comp = []
for i, s in enumerate(objs):
    area = int((lab[s] == i + 1).sum())
    if area < 6: continue
    comp.append(dict(id=i + 1, x0=s[1].start, y0=s[0].start, x1=s[1].stop, y1=s[0].stop, area=area))
used = set()

def gather(x0, x1, y0, y1, exclude=()):
    ids = [c['id'] for c in comp if x0 <= (c['x0'] + c['x1']) / 2 < x1 and y0 <= (c['y0'] + c['y1']) / 2 < y1 and c['id'] not in exclude]
    assert ids, (x0, x1, y0, y1)
    return ids

def cut(ids, fill):
    for i in ids: assert i not in used, i
    used.update(ids)
    m = np.isin(lab, ids)
    ys, xs = np.where(m); pad = 3
    y0, y1, x0, x1 = ys.min() - pad, ys.max() + 1 + pad, xs.min() - pad, xs.max() + 1 + pad
    near = ndi.binary_dilation(m[y0:y1, x0:x1], iterations=2)      # keep the soft edge of this piece's own ink only
    a = alpha[y0:y1, x0:x1] * near
    inside = np.zeros_like(a)
    if fill:
        solid = ndi.binary_fill_holes(a > 0.39)
        inside = (solid & ~(a > 0.39)).astype(np.float32)
    return a, inside, (int(x0), int(y0))

def compose(a, inside):
    out = np.zeros(a.shape + (4,), np.float32)
    al = np.maximum(a, inside)
    w = np.where(al > 0, a / np.maximum(al, 1e-6), 0)[..., None]
    out[..., :3] = np.array((10, 8, 6)) * w + np.array(PAPER) * (1 - w)
    out[..., 3] = al * 255
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8), 'RGBA')

items = []
def add(name, group, ids, fill=False, pivot=None, note=None, extra=None):
    a, inside, org = cut(ids, fill)
    os.makedirs(os.path.join(LIB, group), exist_ok=True)
    im = compose(a, inside); im.save(os.path.join(LIB, group, name + '.png'))
    h, w = a.shape
    if pivot is None: pivot = [w / 2, h / 2]
    elif isinstance(pivot, tuple): pivot = [pivot[0] * w, pivot[1] * h]          # fractions of the box
    it = dict(name=name, group=group, file='%s/%s.png' % (group, name), size=[w, h], pivot=[round(float(pivot[0]), 1), round(float(pivot[1]), 1)],
              kit_xy=list(org), filled=bool(fill))
    if note: it['note'] = note
    if extra: it.update(extra)
    items.append(it)
    return a, inside, it

R1 = (90, 250); R2 = (330, 475); R3 = (560, 680)
# ---- arms: whole (with the ball hand), and the tube alone ----
ARMS = [('straight_a', 100, 180), ('straight_b', 230, 310), ('bent_a', 420, 520), ('bent_b', 555, 650), ('raised_a', 740, 850), ('raised_b', 860, 965),
        ('extended_ball', 1050, 1200), ('extended_point', 1215, 1390)]
for nm, x0, x1 in ARMS:
    ids = gather(x0, x1, *R1)
    a, inside, org = cut(ids, True); used.difference_update(ids)
    solid = (a > 0.39) | (inside > 0)
    dt = ndi.distance_transform_edt(solid)
    extra = {}
    if nm != 'extended_point':
        cy, cx = np.unravel_index(dt.argmax(), dt.shape); r = float(dt.max())
        yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
        d = np.hypot(xx - cx, yy - cy)
        tube = solid & (d > r + 2.5)
        half = float(np.percentile(dt[tube & (dt > 3)], 90))
        ridge = tube & (dt >= 0.8 * half)
        k = (d * ridge).argmax(); sy, sx = np.unravel_index(k, d.shape)      # the shoulder: the far end of the tube's middle line
        ring = tube & (d < r + 14); ty, tx = np.where(ring)
        ux, uy = tx.mean() - cx, ty.mean() - cy; ul = np.hypot(ux, uy); ux /= ul; uy /= ul
        wrist = [cx + ux * (r + 1), cy + uy * (r + 1)]
        extra = dict(ball_centre=[float(cx), float(cy)], ball_radius=round(r, 1), tube_half_width=round(half, 1), wrist=[round(float(v), 1) for v in wrist],
                     length=round(float(np.hypot(sx - wrist[0], sy - wrist[1])), 1))
        if nm.startswith('bent'):
            # the elbow: the point of the tube's middle line farthest from the shoulder-to-wrist line
            ry, rx = np.where(ridge); px, py = wrist[0] - sx, wrist[1] - sy; pl = np.hypot(px, py)
            off = np.abs((rx - sx) * py - (ry - sy) * px) / pl; j = off.argmax(); extra['elbow'] = [float(rx[j]), float(ry[j])]
        piv = [float(sx), float(sy)]
    else:
        ys, xs = np.where(solid); piv = [float(xs.min() + 12), float(np.where(solid[:, xs.min() + 12])[0].mean())]
    add('arm_' + nm, 'arms', ids, True, piv, 'whole drawing, hand included', extra)
    if nm != 'extended_point':
        # the tube alone: the ball's disc is taken out (ink and paper); the wrist end is left open for a hand option
        keep = d > r + 2.5
        a2 = a * keep; in2 = inside * keep
        l2, n2 = ndi.label((a2 > 0.02) | (in2 > 0)); big = 1 + np.argmax(ndi.sum(np.ones_like(l2), l2, range(1, n2 + 1)))
        a2 = a2 * (l2 == big); in2 = in2 * (l2 == big)                  # only the tube: no soft-edge crumbs of the ball
        ys, xs = np.where((a2 > 0.05) | (in2 > 0)); p = 2
        y0, y1, x0b, x1b = max(ys.min() - p, 0), ys.max() + 1 + p, max(xs.min() - p, 0), xs.max() + 1 + p
        im = compose(a2[y0:y1, x0b:x1b], in2[y0:y1, x0b:x1b]); im.save(os.path.join(LIB, 'arms', 'tube_' + nm + '.png'))
        items.append(dict(name='tube_' + nm, group='arms', file='arms/tube_%s.png' % nm, size=[int(x1b - x0b), int(y1 - y0)],
                          pivot=[piv[0] - x0b, piv[1] - y0], wrist=[round(float(wrist[0] - x0b), 1), round(float(wrist[1] - y0), 1)],
                          **({'elbow': [extra['elbow'][0] - x0b, extra['elbow'][1] - y0]} if 'elbow' in extra else {}),
                          tube_half_width=extra['tube_half_width'], length=extra['length'], kit_xy=[int(org[0] + x0b), int(org[1] + y0)], filled=True,
                          note='the arm without its ball hand; wrist = where a hand option attaches'))
# ---- hands: wrist pivots set by eye (fractions of the box) ----
HANDS = [('open', 1450, 1545, (0.5, 0.93)), ('fist', 1555, 1640, (0.5, 0.95)), ('thumbs_up', 1665, 1745, (0.42, 0.95)), ('point', 1765, 1860, (0.2, 0.68)),
         ('peace', 1875, 1950, (0.5, 0.95)), ('mitten', 1960, 2036, (0.12, 0.6))]
for nm, x0, x1, pv in HANDS:
    add('hand_' + nm, 'hands', gather(x0, x1, *R1), True, pv)
wave_all = gather(2036, 2140, *R1)
hand_id = max(wave_all, key=lambda i: next(c['area'] for c in comp if c['id'] == i))
add('hand_wave', 'hands', [hand_id], True, (0.42, 0.95), 'the waving hand alone')
add('wave_lines_top', 'hands', [i for i in wave_all if i != hand_id and next(c['y0'] for c in comp if c['id'] == i) < 150], False, None, 'motion lines of the waving hand (upper)')
add('wave_lines_bottom', 'hands', [i for i in wave_all if i != hand_id and next(c['y0'] for c in comp if c['id'] == i) >= 150], False, None, 'motion lines of the waving hand (lower)')
# ---- faces: whole circle faces for reference, and each face's own eyes and mouth as pieces ----
FACES = ['neutral', 'smile', 'happy_closed', 'calm_closed', 'surprised', 'open_happy', 'shocked', 'singing', 'laughing', 'sad', 'scared', 'angry']
circles = sorted([c for c in comp if R2[0] - 5 <= c['y0'] and c['y1'] <= R2[1] and c['area'] > 1500 and c['x0'] < 1750], key=lambda c: c['x0'])
assert len(circles) == 12
for nm, C in zip(FACES, circles):
    inner = [c for c in comp if c['id'] != C['id'] and C['x0'] < (c['x0'] + c['x1']) / 2 < C['x1'] and C['y0'] < (c['y0'] + c['y1']) / 2 < C['y1']]
    ids = [C['id']] + [c['id'] for c in inner]
    cutres = cut(ids, False); used.difference_update(ids)
    os.makedirs(os.path.join(LIB, 'faces'), exist_ok=True)
    compose(cutres[0], cutres[1]).save(os.path.join(LIB, 'faces', 'face_' + nm + '.png'))
    items.append(dict(name='face_' + nm, group='faces', file='faces/face_%s.png' % nm, size=[cutres[0].shape[1], cutres[0].shape[0]],
                      pivot=[cutres[0].shape[1] / 2, cutres[0].shape[0] / 2], kit_xy=list(cutres[2]), filled=False, note='whole face, for reference'))
    cx = (C['x0'] + C['x1']) / 2; cy = (C['y0'] + C['y1']) / 2
    up = [c for c in inner if (c['y0'] + c['y1']) / 2 < cy + 4]; lo = [c for c in inner if c not in up]
    L = [c['id'] for c in up if (c['x0'] + c['x1']) / 2 < cx]; Rr = [c['id'] for c in up if c not in [] and (c['x0'] + c['x1']) / 2 >= cx]
    fc = dict(face_centre=[cx, cy], face_radius=(C['x1'] - C['x0']) / 2)
    for side, ids2 in (('L', L), ('R', Rr)):
        if ids2:
            a, ins, it = add('%s_eye%s' % (nm, side), 'face_parts', ids2, False)
            it['in_face'] = [it['kit_xy'][0] + it['pivot'][0] - cx, it['kit_xy'][1] + it['pivot'][1] - cy]; it.update(fc)
    if lo:
        a, ins, it = add('%s_mouth' % nm, 'face_parts', [c['id'] for c in lo], False)
        it['in_face'] = [it['kit_xy'][0] + it['pivot'][0] - cx, it['kit_xy'][1] + it['pivot'][1] - cy]; it.update(fc)
# ---- mouth detail, eyes detail ----
for nm, x0, x1 in [('smile', 1770, 1840), ('open_d', 1860, 1940), ('big_o', 1960, 2035), ('small_o', 2050, 2100)]:
    add('mouth_' + nm, 'mouths', gather(x0, x1, *R2), False)
for nm, x0, xm, x1 in [('dot', 70, 110, 145), ('happy_arc', 185, 235, 285), ('closed_arc', 320, 362, 405), ('squint', 450, 495, 540), ('bar', 590, 612, 640), ('angry', 690, 733, 775)]:
    add('eye_%s_L' % nm, 'eyes', gather(x0, xm, *R3), False); add('eye_%s_R' % nm, 'eyes', gather(xm, x1, *R3), False)
# ---- extras ----
for nm, x0, x1 in [('burst', 845, 950), ('swoosh', 985, 1085), ('speed_lines', 1135, 1205), ('drops', 1255, 1355), ('puff', 1385, 1495), ('zzz', 1530, 1635),
                   ('heart', 1670, 1760), ('star', 1785, 1890), ('exclaim', 1925, 1975), ('question', 2000, 2070)]:
    add('extra_' + nm, 'extras', gather(x0, x1, 560, 690), False)

json.dump(dict(source=KIT, paper=list(PAPER), note='native kit pixels; pivot in px of each piece (arms: shoulder end, hands: wrist, others: centre)', items=items),
          open(os.path.join(LIB, 'manifest.json'), 'w'), indent=1)
# ---- contact sheet (grey ground so the paper fill and anything left outside an outline shows) ----
cols = 10; cw = 190; chh = 190
rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGBA', (cols * cw, rows * chh), (150, 170, 150, 255)); dr = ImageDraw.Draw(sheet)
for k, it in enumerate(items):
    im = Image.open(os.path.join(LIB, it['file']))
    x = (k % cols) * cw; y = (k // cols) * chh
    ox = x + (cw - im.width) // 2; oy = y + 8 + (chh - 30 - im.height) // 2
    sheet.alpha_composite(im, (ox, oy))
    px, py = ox + it['pivot'][0], oy + it['pivot'][1]
    dr.ellipse([px - 3, py - 3, px + 3, py + 3], outline=(220, 30, 30, 255))
    if 'wrist' in it: wx, wy = ox + it['wrist'][0], oy + it['wrist'][1]; dr.ellipse([wx - 3, wy - 3, wx + 3, wy + 3], outline=(30, 60, 230, 255))
    if 'elbow' in it: wx, wy = ox + it['elbow'][0], oy + it['elbow'][1]; dr.ellipse([wx - 3, wy - 3, wx + 3, wy + 3], outline=(30, 160, 60, 255))
    dr.text((x + 4, y + chh - 16), it['name'], fill=(0, 0, 0, 255))
sheet.convert('RGB').save(os.path.join(HERE, 'lib_sheet.png'))
print(len(items), 'pieces; unused ink components (labels):', len([c for c in comp if c['id'] not in used]))
