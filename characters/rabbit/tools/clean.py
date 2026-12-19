#!/usr/bin/env python3
"""Rabbit parts: (1) nothing outside the outer ink line (no cream glow, no specks);
(2) every pixel inside the lines filled (sheet's own paper colour where the cut left a hole).
Art inside is kept as the sheet drew it; the outer edge is antialiased in the ink colour."""
import sys, os, glob, cv2, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
E = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
def fill_holes(m):
    h, w = m.shape; pad = np.full((h + 2, w + 2), 255, np.uint8); pad[1:-1, 1:-1] = np.where(m, 0, 255)
    cv2.floodFill(pad, None, (0, 0), 0)          # outside becomes 0; holes stay 255
    return m | (pad[1:-1, 1:-1] > 0)
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    im = np.array(Image.open(f).convert('RGBA'))
    a0 = im[..., 3] > 0
    g = cv2.cvtColor(np.ascontiguousarray(im[..., :3]), cv2.COLOR_RGB2GRAY)
    strong = (g < 110) & a0
    soft = (g < 215) & a0
    n, lab = cv2.connectedComponents(soft.astype(np.uint8), connectivity=8)
    ok = np.zeros(n, bool); ok[np.unique(lab[strong])] = True; ok[0] = False
    ink = ok[lab]                                   # ink lines, with smudges/specks not touching a line dropped
    core = ink & (g < 150)                          # the solid part of the lines
    # inside test: a pixel is inside when a line lies on at least three of its four sides (left, right, up, down) in this part.
    # This fills open shapes (the chin, leg tops, a broken line) without leaking into gaps beside them.
    c = core.astype(np.int32)
    left = np.cumsum(c, 1) > 0; right = np.cumsum(c[:, ::-1], 1)[:, ::-1] > 0
    up = np.cumsum(c, 0) > 0; down = np.cumsum(c[::-1, :], 0)[::-1, :] > 0
    inside = left & right & (up | down)            # a line on both sides, and above or below: keeps the fill from leaking past an outline
    # a broken outline (legs only: tubes with no gaps between protrusions): between the leftmost and rightmost line within 12 rows counts as inside
    span = np.zeros_like(inside)
    if os.path.basename(f).startswith('leg_'):
      pass
    H_, W_ = core.shape; xs = np.arange(W_)
    lo = np.full(H_, W_, int); hi = np.full(H_, -1, int)
    for y in range(H_):
        r = np.nonzero(core[y])[0]
        if len(r): lo[y], hi[y] = r.min(), r.max()
    for y in range(H_):
        a_, b_ = max(0, y - 12), min(H_, y + 13)
        L_, R_ = lo[a_:b_].min(), hi[a_:b_].max()
        isleg = os.path.basename(f).startswith('leg_'); ischin = os.path.basename(f).startswith('head') and y >= int(H_ * 0.78)
        if R_ > L_ and ischin: span[y] |= (xs >= L_) & (xs <= R_)   # the lower head: open chin down to the mouth
    if os.path.basename(f).startswith('leg_'):
        # legs: between the two side lines, taken from the nearest row where both are drawn (no paper wider than the tube at its open top or a break)
        both = [y for y in range(H_) if hi[y] > lo[y] and (~core[y, lo[y]:hi[y] + 1]).any() and hi[y] - lo[y] >= 6]   # two separate line runs in the row
        for y in range(H_):
            if both:
                yb = min(both, key=lambda t: abs(t - y)); span[y] |= (xs >= lo[yb]) & (xs <= hi[yb])
    inside = cv2.morphologyEx(inside.astype(np.uint8), cv2.MORPH_OPEN, E(3)) > 0      # no 1-px slivers out along a line
    # openings (leg tops, wrists, the neck, the chin) close with a straight edge between the line ends: the fill stays inside the convex shape around the lines
    ys, xs_ = np.nonzero(core)
    hullm = np.zeros(core.shape, np.uint8)
    if len(xs_) > 2: cv2.fillConvexPoly(hullm, cv2.convexHull(np.stack([xs_, ys], 1).astype(np.int32)), 1)
    sil = fill_holes(((inside | span) & (hullm > 0)) | core)
    if os.path.basename(f).startswith('head'):
        # the gap between the ears runs open into the face: seal it with an unseen straight line between the bottom ends of the two inner ear lines,
        # then everything reachable from the top edge without crossing a line or that seal is outside
        Hh, Wh = core.shape; top = core[: Hh // 2]
        mid = [x for x in range(Wh // 3, 2 * Wh // 3) if not top[Hh // 8: Hh * 2 // 5, x].any()]
        if mid:
            xc = mid[len(mid) // 2]
            def lowest(x0, x1):
                pts = np.argwhere(top[:, max(0, x0):min(Wh, x1)]); 
                if not len(pts): return None
                y, x = pts[pts[:, 0].argmax()]; return int(x + max(0, x0)), int(y)
            A, B = lowest(xc - 8, xc), lowest(xc + 1, xc + 9)
            if A and B:
                wall = core.astype(np.uint8).copy(); cv2.line(wall, A, B, 1, 2)
                wall |= (hullm == 0).astype(np.uint8)          # outside the shape around the lines is a wall too, so the fill cannot run round to the open chin
                pad = np.full((Hh + 2, Wh + 2), 1, np.uint8); pad[1:-1, 1:-1] = wall
                ys0 = [y for y in range(Hh // 8, Hh * 2 // 5) if not wall[y, xc]]
                sky = np.zeros_like(core)
                if ys0:
                    cv2.floodFill(pad, None, (xc + 1, ys0[0] + 1), 2, flags=4)
                    sky = pad[1:-1, 1:-1] == 2
                sil &= ~sky
                print('   head ear-gap seal', A, B, 'removed', int(sky.sum()))
    n2, lab2, st, _ = cv2.connectedComponentsWithStats(sil.astype(np.uint8), connectivity=8)
    for i in range(1, n2):
        if st[i, cv2.CC_STAT_AREA] < 8: sil[lab2 == i] = False
    light = (im[..., :3][a0 & (g > 225)])
    paper = np.median(light, axis=0).astype(np.uint8) if len(light) else np.array([246, 240, 230], np.uint8)
    inkcol = np.median(im[..., :3][strong], axis=0).astype(np.uint8)
    out = np.zeros_like(im)
    out[sil] = im[sil]; out[sil, 3] = 255
    edge = sil & ~ink & ~(cv2.erode(sil.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)   # paper meeting nothing (chin, open ends): a soft one-pixel edge
    hole = sil & ~ink & ((g >= 236) | ~a0)           # inside the lines: pale patches and empty pixels become even sheet paper; every visible mark (faint pocket curve too) is kept
    out[hole, :3] = paper
    out[edge, 3] = 150
    rim = ink & ~sil                                  # soft outer edge of the line
    out[rim, :3] = inkcol
    out[rim, 3] = (np.clip((235 - g[rim].astype(float)) / 175, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(dst, os.path.basename(f)))
    print(f"{os.path.basename(f):16s} inside {int(sil.sum()):5d}  filled {int(hole.sum()):4d}  rim {int(rim.sum()):4d}  dropped {int((a0 & ~sil & ~rim).sum()):4d}")
