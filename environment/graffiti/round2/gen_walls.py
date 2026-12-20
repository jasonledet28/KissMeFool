#!/usr/bin/env python3
"""placements.json for round 2: scatter and paintings 2-5 exactly as before (same walls, same sizes, same UV crop: the new textures are in
the same frame), plus paintings 6 and 7 sized on their walls from the built game by raycast. usage: gen_walls.py BUILT_PAGE WALL6 WALL7"""
import sys, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP)
from gdrive import G
P = json.load(open(UP + '/placements.json')); W = json.load(open(UP + '/work/walls_probed.json')); info = json.load(open(HERE + '/webp_info.json'))
JS = """(q)=>{const pt=(a,off)=>q.axis==='x'?[q.c+q.sign*off,a]:[a,q.c+q.sign*off]; const dir=q.axis==='x'?[-q.sign,0,0]:[0,0,-q.sign];
  const on=(a,y)=>{const [x,z]=pt(a,0.5);const hs=__hit([x,y,z],dir,3);if(!hs.length)return false;const p=hs[0].point;return Math.abs((q.axis==='x'?p.x:p.z)-q.c)<0.03};
  const gy=a=>{const [x,z]=pt(a,0.1);return surfaceY(x,z)};
  let e0=q.a0+0.5,e1=q.a1-0.5; while(on(e0-0.02,gy(e0)+1.5)&&e0>q.a0)e0-=0.02; while(on(e1+0.02,gy(e1)+1.5)&&e1<q.a1)e1+=0.02;
  const tops=[]; for(let k=0;k<=24;k++){const a=e0+0.15+(e1-e0-0.3)*k/24; const g=gy(a); let y=g+4; while(on(a,y+0.02)&&y<g+20)y+=0.02; tops.push(+(y-g).toFixed(2))}
  const f=a=>gy(a); return {e0:+e0.toFixed(2),e1:+e1.toFixed(2),tops} }"""
CROP = {6: [12, 8, 1390, 989], 7: [16, 22, 1382, 1003]}           # inside the mock-up's wall outline; 6 also loses the pavement line at the bottom
g = G(sys.argv[1]); paints = [p for p in P['paintings']]
# re-check 2-5 on this build: the wall is still there, as wide and at least as tall
for p in paints:
    r = g.ev(JS, p); assert abs(r['e0'] - p['wall_extent'][0]) < 0.05 and abs(r['e1'] - p['wall_extent'][1]) < 0.05 and min(r['tops']) > p['h'] + 0.1, (p['painting'], r)
    print('painting', p['painting'], 'wall unchanged', r['e0'], r['e1'], 'top', min(r['tops']))
for n, wi in ((6, int(sys.argv[2])), (7, int(sys.argv[3]))):
    w = W[wi]; c = w['probe']['hit0'][0]; right = (1 if w['sign'] > 0 else -1) if w['axis'] == 'z' else (-1 if w['sign'] > 0 else 1)
    p = dict(painting=n, wall=wi, axis=w['axis'], sign=w['sign'], c=c, a0=w['a0'], a1=w['a1'], right=right, lot=w['lot'], kind=w['kind'], tint=w['tint'])
    r = g.ev(JS, p); top = min(r['tops']); ww = r['e1'] - r['e0']; x0, y0, x1, y1 = CROP[n]; asp = (x1 - x0) / (y1 - y0)
    wd = min(ww - (0.36 if n == 7 else 0.4), (top - 0.25) * asp); h = wd / asp; ac = (r['e0'] + r['e1']) / 2
    gl = g.ev("(q)=>{const f=a=>q.axis==='x'?surfaceY(q.c+q.sign*0.1,a):surfaceY(a,q.c+q.sign*0.1);return [f(q.lo),f((q.lo+q.hi)/2),f(q.hi)]}", dict(axis=p['axis'], sign=p['sign'], c=c, lo=ac - wd / 2, hi=ac + wd / 2))
    yl, yr = (gl[0], gl[2]) if right > 0 else (gl[2], gl[0])
    p.update(crop=CROP[n], img=info[str(n)]['size'], w=round(wd, 3), h=round(h, 3), a=round(ac, 3), y_left=round(yl, 3), y_right=round(yr, 3), ground_mid=round(gl[1], 3), wall_extent=[r['e0'], r['e1']],
             wall_top_above_ground=[min(r['tops']), max(r['tops'])], px_per_unit=round((x1 - x0) / wd, 1), opaque=(n == 7)); paints.append(p); print(p)
for p in paints: p['px_per_unit'] = round(p['px_per_unit'] * (1400 / 1070 if p['painting'] <= 5 else 1), 1)
json.dump(dict(seed=P['seed'], scatter=P['scatter'], paintings=paints), open(HERE + '/placements.json', 'w'), indent=1); g.close()
