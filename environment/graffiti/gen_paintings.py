#!/usr/bin/env python3
"""Size the four whole paintings (2 to 5) on their walls from the real geometry: wall extent, roof line and ground line are probed by
raycast. Adds them to placements.json. usage: gen_paintings.py BUILT_BASE_PAGE"""
import sys, json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gdrive import G
raw = json.load(open(HERE + '/work/placements_raw.json'))
JS = """(q)=>{const pt=(a,off)=>q.axis==='x'?[q.c+q.sign*off,a]:[a,q.c+q.sign*off]; const dir=q.axis==='x'?[-q.sign,0,0]:[0,0,-q.sign];
  const on=(a,y)=>{const [x,z]=pt(a,0.5);const hs=__hit([x,y,z],dir,3);if(!hs.length)return false;const p=hs[0].point;return Math.abs((q.axis==='x'?p.x:p.z)-q.c)<0.03};
  const gy=a=>{const [x,z]=pt(a,0.1);return surfaceY(x,z)};
  // the wall's ends: step outward from just inside until the plane is no longer hit, 1.5 above the ground
  let e0=q.a0+0.5,e1=q.a1-0.5; while(on(e0-0.02,gy(e0)+1.5)&&e0>q.a0)e0-=0.02; while(on(e1+0.02,gy(e1)+1.5)&&e1<q.a1)e1+=0.02;   // never past the building's own face (a lower rear extension can share the plane)
  const tops=[],gs=[]; for(let k=0;k<=24;k++){const a=e0+0.15+(e1-e0-0.3)*k/24; const g=gy(a); let y=g+4; while(on(a,y+0.02)&&y<g+20)y+=0.02; tops.push(+(y-g).toFixed(2)); gs.push(+g.toFixed(3))}
  return {e0:+e0.toFixed(2),e1:+e1.toFixed(2),tops,gs,g0:gy(e0),g1:gy(e1)} }"""
SRC = {2: '/tmp/map/fix_graffiti2', 3: '/tmp/map/fix_graffiti3', 4: '/tmp/map/fix_graffiti4', 5: '/tmp/map/fix_graffiti5'}
TRIM = {2: (0, 0, 5, 0), 3: (0, 0, 6, 0), 4: (0, 0, 6, 0), 5: (3, 2, 7, 3)}     # extra pixels trimmed left, top, right, bottom after the alpha bounding box (dark edge lines, paving sliver)
g = G(sys.argv[1]); out = []
for p in raw['paintings']:
    n = p['painting']; a = np.array(Image.open(SRC[n] + '/graffiti.png').convert('RGBA')); H, Wd = a.shape[:2]
    if n == 5: x0, y0, x1, y1 = 0, 0, Wd, H
    else:
        ys, xs = np.where(a[..., 3] > 24); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    t = TRIM[n]; x0 += t[0]; y0 += t[1]; x1 -= t[2]; y1 -= t[3]
    if n != 5: y0 = 0; x0 = max(0, x0 - 0) if x0 > 12 else t[0]   # keep the painting's own top and left margins (only the bottom must sit on the ground line)
    r = g.ev(JS, p); top = min(r['tops']); wall_w = r['e1'] - r['e0']; asp = (x1 - x0) / (y1 - y0)
    if n == 5: w = wall_w - 0.36; h = w / asp; assert h < top - 0.2, (h, top)          # opaque: the full face inside the wall's ink outline
    else: w = min(wall_w - 0.4, (top - 0.25) * asp); h = w / asp
    ac = (r['e0'] + r['e1']) / 2; a_lo, a_hi = ac - w / 2, ac + w / 2
    gl = g.ev("""(q)=>{const f=a=>q.axis==='x'?surfaceY(q.c+q.sign*0.1,a):surfaceY(a,q.c+q.sign*0.1);return [f(q.lo),f((q.lo+q.hi)/2),f(q.hi)]}""", dict(axis=p['axis'], sign=p['sign'], c=p['c'], lo=a_lo, hi=a_hi))
    # which end is the viewer's left: right=+1 means "right" is toward larger a
    yl, yr = (gl[0], gl[2]) if p['right'] > 0 else (gl[2], gl[0])
    out.append(dict(p, crop=[int(x0), int(y0), int(x1), int(y1)], img=[Wd, H], w=round(float(w), 3), h=round(float(h), 3), a=round(ac, 3), y_left=round(yl, 3), y_right=round(yr, 3), ground_mid=round(gl[1], 3),
                    wall_extent=[r['e0'], r['e1']], wall_top_above_ground=[min(r['tops']), max(r['tops'])], px_per_unit=round(float((x1 - x0) / w), 1), opaque=(n == 5)))
    print(n, out[-1])
json.dump(out, open(HERE + '/work/paintings.json', 'w'), indent=1); g.close()
