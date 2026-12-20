#!/usr/bin/env python3
"""Flatten the owner's full-size mural mock-ups (1414 x 1113, one view) to the wall, in the SAME frame as the first, low-resolution
flattening (so the game's placement data still fits), at 1400 px wide. Paintings 1-5: the full-size image is registered to the old
flattened image (SIFT + RANSAC homography). Paintings 6 and 7 (new): the same wall quad as painting 4.
Then the wall orange is keyed to transparent (1-4, 6); 5 and 7 are opaque. No pixel is repainted. usage: flatten.py"""
import cv2, numpy as np, json, os
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); U = '/mnt/user-data/uploads/'
SRC = {1: '8b96ba88', 2: '1248786b', 3: '51990b09', 4: 'd27ccab7', 5: '0779a0f7', 6: '44cc50a1', 7: '8d641af3'}
HG = json.load(open(HERE + '/homog.json')); OUT_W = 1400
OPAQUE = {5, 7}
def flat(n):
    ref = str(n) if str(n) in HG else '4'
    H = np.array(HG[ref]['H']); w, h = HG[ref]['size']; S = OUT_W / w; ow, oh = OUT_W, int(round(h * S))
    a = cv2.imread(U + SRC[n] + '-image.png'); M = np.diag([S, S, 1.0]) @ H
    return cv2.cvtColor(cv2.warpPerspective(a, M, (ow, oh), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE), cv2.COLOR_BGR2RGB)
def key(f):
    """alpha from the distance to the wall colour. The wall colour is the image's commonest colour; it is tracked locally (the mock-up's
    wall has a soft gradient and paper grain), so the thresholds can stay tight."""
    F = f.astype(np.float32); q = (f // 8).astype(np.int32); code = q[..., 0] * 1024 + q[..., 1] * 32 + q[..., 2]
    mode = np.bincount(code.ravel()).argmax(); wall = np.array([mode // 1024, (mode // 32) % 32, mode % 32], np.float32) * 8 + 4
    d0 = np.linalg.norm(F - wall, axis=2); near = d0 < 26
    # local wall colour: mean of nearby wall-like pixels
    k = 61; cnt = cv2.blur(near.astype(np.float32), (k, k)); loc = np.dstack([cv2.blur(F[..., c] * near, (k, k)) for c in range(3)]) / np.maximum(cnt, 1e-3)[..., None]
    loc = np.where((cnt > 0.08)[..., None], loc, wall)
    d = np.linalg.norm(F - loc, axis=2)
    T0, T1 = 20.0, 46.0
    al = np.clip((d - T0) / (T1 - T0), 0, 1)
    # keep whole any closed shape whose fill is wall-like but is NOT wall: not connected to the open wall, and measurably off the wall colour
    wl = al < 0.5; lab, k2 = ndi.label(wl); 
    if k2:
        idx = np.arange(1, k2 + 1); area = ndi.sum(wl, lab, idx); md = ndi.mean(d0, lab, idx); big = area.max()
        keep = (area < 0.2 * big) & (area > 150) & (md > 13)
        al[np.isin(lab, idx[keep])] = 1.0
    # un-mix the soft edge: a half-transparent pixel is ink over wall; take the wall's share out of its colour
    a3 = np.maximum(al, 1e-3)[..., None]; C = np.clip((F - (1 - a3) * loc) / a3, 0, 255); C = np.where((al > 0.02)[..., None], C, F)
    # bleed solid colour under the transparent pixels, so filtering never brings in orange
    solid = al > 0.9; _, (iy, ix) = ndi.distance_transform_edt(~solid, return_indices=True); C = np.where(solid[..., None], C, C[iy, ix])
    return np.dstack([C, al * 255]).astype(np.uint8), wall
info = {}
for n in SRC:
    f = flat(n); Image.fromarray(f).save('%s/flat%d.png' % (HERE, n))
    if n in OPAQUE: info[n] = dict(size=[f.shape[1], f.shape[0]], opaque=True); continue
    rgba, wall = key(f); Image.fromarray(rgba).save('%s/key%d.png' % (HERE, n)); info[n] = dict(size=[f.shape[1], f.shape[0]], opaque=False, wall=[int(v) for v in wall], cover=round(float((rgba[..., 3] > 127).mean()), 3))
    for nm, bg in (('brick', (218, 147, 100)), ('cream', (247, 218, 173))):
        im = Image.new('RGB', (f.shape[1], f.shape[0]), bg); im.paste(Image.fromarray(rgba), (0, 0), Image.fromarray(rgba[..., 3])); im.save('%s/prev%d_%s.jpg' % (HERE, n, nm), quality=85)
json.dump(info, open(HERE + '/flat_info.json', 'w'), indent=1); print(info)
