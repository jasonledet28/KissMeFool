#!/usr/bin/env python3
"""Photograph every placement from street level (sidewalk or roadway), make the numbered contact sheets and the map.
usage: shots.py BUILT_PAGE [only numbers...]"""
import sys, json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gdrive import G
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(HERE + '/placements.json')); D = json.load(open(HERE + '/work/dump.json')); WL = json.load(open(HERE + '/work/walls_probed.json'))
SZ, AVE = D['SZ'], D['AVE']; only = set(sys.argv[2:])
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: FONT = None
def cam_for(q):
    nx, nz = (q['sign'], 0) if q['axis'] == 'x' else (0, q['sign']); tx, tz = (-nz, nx)      # normal and along-wall direction
    size = max(q['w'], q['h']); px, pz = (q['c'], q['a']) if q['axis'] == 'x' else (q['a'], q['c'])
    if q.get('wall') is not None and WL[q['wall']]['faces'] == 'gap':
        w = WL[q['wall']]; se = min(SZ, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1']))) if w['axis'] == 'x' else min(AVE, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1'])))
        front = w['a0'] if abs(se - w['a0']) < abs(se - w['a1']) else w['a1']; outw = -1 if front == w['a0'] else 1     # along-wall direction toward the street
        out = min(w['gap'] - 0.8, 2.6); al = front + outw * 2.3                                                         # on the sidewalk in front of the gap
        cx, cz = (q['c'] + q['sign'] * out, al) if q['axis'] == 'x' else (al, q['c'] + q['sign'] * out)
        return [cx, 1.25, cz], [px, q['y'], pz], 50
    if q['klass'] == 'tiny': d = 1.5; side = 0.5
    else: d = min(8.4, 2.2 + 2.4 * size); side = 0.35 * d
    if q.get('wall') is not None and WL[q['wall']]['faces'] == 'park': d = 9.5; side = 2
    return [px + nx * d + tx * side, 1.25, pz + nz * d + tz * side], [px, q['y'], pz], (38 if q['klass'] == 'tiny' else 55)
def main():
    g = G(sys.argv[1], 720, 480); os.makedirs(HERE + '/shots', exist_ok=True)
    def snap(path, p, l, fov):
        for attempt in range(2):
            try:
                gy = g.ev("([x,z])=>surfaceY(x,z)", [p[0], p[2]]); g.shot(path, [p[0], gy + p[1], p[2]], l, fov); return
            except Exception as e:
                print('retry', path, str(e)[:60]); g.close(); g.open()
    items = []
    for q in P['scatter']:
        name = '%02d' % q['n']; path = '%s/shots/%s.png' % (HERE, name); items.append((name, path, '%d %s' % (q['n'], q['piece'])))
        if only and name.lstrip('0') not in only and name not in only: continue
        p, l, fov = cam_for(q); snap(path, p, l, fov)
    for w in P['paintings']:
        nx, nz = (w['sign'], 0) if w['axis'] == 'x' else (0, w['sign']); tx, tz = (-nz, nx); px, pz = (w['c'], w['a']) if w['axis'] == 'x' else (w['a'], w['c'])
        yc = w['ground_mid'] + w['h'] / 2
        for tag, d, side, fov in (('front', 8.5, 0, 72), ('side', 6.5, 7.5, 62), ('close', 3.0, -3.2, 60)):
            name = 'W%d_%s' % (w['painting'], tag); path = '%s/shots/%s.png' % (HERE, name); items.append((name, path, 'painting %d %s' % (w['painting'], tag)))
            if only and name not in only and 'W%d' % w['painting'] not in only: continue
            snap(path, [px + nx * d + tx * side, 1.25, pz + nz * d + tz * side], [px, yc if tag != 'close' else w['ground_mid'] + 1.4, pz], fov)
    print('errors', g.errs); g.close()
    # contact sheets
    cols, cw, ch = 3, 720, 480
    for k in range(0, len(items), 9):
        part = items[k:k + 9]; sh = Image.new('RGB', (cols * cw, ((len(part) + cols - 1) // cols) * ch), 'white'); dr = ImageDraw.Draw(sh)
        for i, (name, path, label) in enumerate(part):
            if not os.path.exists(path): continue
            sh.paste(Image.open(path).convert('RGB'), ((i % cols) * cw, (i // cols) * ch)); x, y = (i % cols) * cw + 8, (i // cols) * ch + 6
            dr.rectangle([x - 4, y - 2, x + 16 + 13 * len(label), y + 28], fill='white', outline='black'); dr.text((x, y), label, fill='black', font=FONT)
        sh.save('%s/shots/contact_%d.jpg' % (HERE, k // 9 + 1), quality=88)
    # the map
    S = 4; X0, Z0, X1, Z1 = -195, -105, 150, 160; im = Image.new('RGB', (int((X1 - X0) * S), int((Z1 - Z0) * S)), '#f3eee4'); dr = ImageDraw.Draw(im); T = lambda x, z: ((x - X0) * S, (z - Z0) * S)
    col = {'row': '#d9a070', 'flat': '#f0d8a0', 'shop': '#c87850', 'elev': '#e8c880'}
    for z in SZ: dr.rectangle([T(-185, z - 2.75), T(75, z + 2.75)], fill='#cfcfcf')
    for a in AVE: dr.rectangle([T(a - 4.6, -100), T(a + 4.6, 150)], fill='#cfcfcf')
    dr.rectangle([T(93, -100), T(150, 150)], fill='#dec36b'); dr.text(T(112, -60), 'PROSPECT PARK', fill='black')
    for L in D['lots']: dr.rectangle([T(L['x'] - L['w'] / 2, L['z'] - L['d'] / 2), T(L['x'] + L['w'] / 2, L['z'] + L['d'] / 2)], fill=col.get(L['kind'], '#ccc'), outline='#806040')
    for nm, z in zip(['Carroll St', 'Garfield Pl', 'Montgomery Pl', '1st St', '2nd St', '3rd St'], SZ): dr.text(T(-120, z - 1.5), nm, fill='black')
    for nm, a in zip(['7 Av', '8 Av', 'PPW'], AVE): dr.text(T(a - 3, -103), nm, fill='black')
    f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15) if FONT else None
    def dot(x, z, label, fill):
        cx, cy = T(x, z); r = 12; dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline='black'); tw = dr.textlength(label, font=f2); dr.text((cx - tw / 2, cy - 8), label, fill='white', font=f2)
    dot(83.3, -88.3, 'P1', '#444')
    for w in P['paintings']: x, z = (w['c'], w['a']) if w['axis'] == 'x' else (w['a'], w['c']); dot(x, z, 'P%d' % w['painting'], '#444')
    for q in P['scatter']: dot(q['x'], q['z'], str(q['n']), {'large': '#c0392b', 'medium': '#d35400', 'small': '#2471a3', 'tiny': '#1e8449'}[q['klass']])
    dr.text((10, 10), 'red = large, orange = medium, blue = small, green = tiny (street furniture), grey P = whole wall painting', fill='black', font=f2)
    im.save(HERE + '/shots/map.png')
main()
