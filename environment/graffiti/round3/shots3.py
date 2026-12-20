#!/usr/bin/env python3
"""Round 3 photographs (a sample of walls, plus the owner's standpoint on 2nd Street) and the numbered map. usage: shots3.py BUILT_PAGE"""
import sys, json, os, random
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP)
from gdrive import G
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(HERE + '/placements.json')); W = json.load(open(UP + '/work/walls_probed.json')); D = json.load(open(HERE + '/dump41.json')); SZ, AVE = D['SZ'], D['AVE']
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
new = [q for q in P['scatter'] if q.get('round') == 3]; byw = {}
for q in new: byw.setdefault(q['wall'], []).append(q)
rnd = random.Random(3); ppw = [w for w in byw if W[w]['faces'] == 'street' and W[w]['kind'] == 'row']; ends = [w for w in byw if W[w]['faces'] == 'street' and W[w]['kind'] != 'row']; gaps = [w for w in byw if W[w]['faces'] == 'gap']
rnd.shuffle(ends); rnd.shuffle(gaps); views = [('owner\'s standpoint, 2nd St looking west', [97, 1.25, 93.5], [70, 2.6, 93.5], 62), ('same, turned to the north wall', [95, 1.25, 94.5], [84, 2.0, 88.3], 62), ('same, turned to the south wall', [95, 1.25, 92.5], [84, 2.0, 98.7], 62)]
for wi in ppw + ends[:9] + gaps[:9]:
    w = W[wi]; qs = byw[wi]; nx, nz = (w['sign'], 0) if w['axis'] == 'x' else (0, w['sign']); label = 'wall %d: pieces %s' % (wi, ', '.join(str(q['n']) for q in qs))
    if w['faces'] == 'gap':
        q = qs[0]; se = min(SZ, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1']))); front = w['a0'] if abs(se - w['a0']) < abs(se - w['a1']) else w['a1']; outw = -1 if front == w['a0'] else 1
        views.append((label, [w['c'] + w['sign'] * min(w['gap'] - 0.8, 2.6), 1.25, front + outw * 2.3], [q['x'], q['y'], q['z']], 50))
    else:
        a = (w['a0'] + w['a1']) / 2; d = 8.4; views.append((label, [a + (-nz) * 2.5, 1.25, w['c'] + nz * d], [a, qs[0]['ground'] + 2.4, w['c']], 62))
g = G(sys.argv[1], 720, 480); os.makedirs(HERE + '/shots', exist_ok=True); ims = []
for k, (label, p, l, fov) in enumerate(views):
    path = '%s/shots/s%02d.png' % (HERE, k)
    for attempt in range(2):
        try:
            gy = g.ev("([x,z])=>surfaceY(x,z)", [p[0], p[2]]); ly = l[1] if k >= 3 else g.ev("([x,z])=>surfaceY(x,z)", [l[0], l[2]]) + l[1]; g.shot(path, [p[0], gy + p[1], p[2]], [l[0], ly, l[2]], fov); break
        except Exception as e: print('retry', str(e)[:50]); g.close(); g.open()
    ims.append((path, label))
print('errors', g.errs, len(ims), 'views'); g.close()
for s in range(0, len(ims), 12):
    part = ims[s:s + 12]; sh = Image.new('RGB', (4 * 720, ((len(part) + 3) // 4) * 480), 'white'); dr = ImageDraw.Draw(sh)
    for i, (path, label) in enumerate(part):
        x, y = (i % 4) * 720, (i // 4) * 480; sh.paste(Image.open(path).convert('RGB'), (x, y)); dr.rectangle([x + 4, y + 4, x + 14 + dr.textlength(label, font=F(20)), y + 32], fill='white', outline='black'); dr.text((x + 8, y + 6), label, fill='black', font=F(20))
    sh.save('%s/shots/contact_%d.jpg' % (HERE, s // 12 + 1), quality=86)
# map
S = 6; X0, Z0, X1, Z1 = -195, -105, 150, 160; im = Image.new('RGB', (int((X1 - X0) * S), int((Z1 - Z0) * S)), '#f3eee4'); dr = ImageDraw.Draw(im); T = lambda x, z: ((x - X0) * S, (z - Z0) * S)
col = {'row': '#d9a070', 'flat': '#f0d8a0', 'shop': '#c87850', 'elev': '#e8c880'}
for z in SZ: dr.rectangle([T(-185, z - 2.75), T(75, z + 2.75)], fill='#cfcfcf')
for a in AVE: dr.rectangle([T(a - 4.6, -100), T(a + 4.6, 150)], fill='#cfcfcf')
dr.rectangle([T(93, -100), T(150, 150)], fill='#dec36b')
for L in D['lots']: dr.rectangle([T(L['x'] - L['w'] / 2, L['z'] - L['d'] / 2), T(L['x'] + L['w'] / 2, L['z'] + L['d'] / 2)], fill=col.get(L['kind'], '#ccc'), outline='#806040')
for nm, z in zip(['Carroll St', 'Garfield Pl', 'Montgomery Pl', '1st St', '2nd St', '3rd St'], SZ): dr.text(T(-120, z - 1.2), nm, fill='black', font=F(13))
def dot(x, z, label, fill, r=10):
    cx, cy = T(x, z); dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline='black'); f = F(11 if len(label) > 2 else 12); tw = dr.textlength(label, font=f); dr.text((cx - tw / 2, cy - 7), label, fill='white', font=f)
dot(83.3, -88.3, 'P1', '#222', 13)
for w in P['paintings']: dot(w['a'], w['c'], 'P%d' % w['painting'], '#222', 13)
seen = {}
for q in P['scatter']:
    nx, nz = (q['sign'], 0) if q['axis'] == 'x' else (0, q['sign']); k = (round(q['x']), round(q['z'])); j = seen.get(k, 0); seen[k] = j + 1
    dot(q['x'] + nx * 1.8, q['z'] + nz * 1.8, str(q['n']), '#2471a3' if q.get('round') == 3 else '#c0392b')
dr.text((10, 8), 'red = the first 27 pieces, blue = round 3 (28 to %d), black P = wall painting. Dots sit just outside the wall they are on.' % len(P['scatter']), fill='black', font=F(15))
im.save(HERE + '/shots/map.png')
