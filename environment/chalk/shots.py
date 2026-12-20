#!/usr/bin/env python3
"""Photographs of every chalk drawing (eye height 1.6 units, standing on the walk behind its bottom edge, and from above), the clusters
from a few steps back, contact sheets, and a map of where each number is.  usage: shots.py BUILT_PAGE [n1,n2,...]"""
import sys, json, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE + '/work')
from gdrive import G
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(HERE + '/placements.json'))['placements']; D = json.load(open(HERE + '/work/dump.json'))
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
only = set(int(v) for v in sys.argv[2].split(',')) if len(sys.argv) > 2 else None
os.makedirs(HERE + '/shots/each', exist_ok=True)
SZ, AVE = D['SZ'], D['AVE']
def free(x, z, c):
    """a camera spot with no solid within 0.45, and nothing solid on the sight line to the drawing"""
    for o in D['solids']:
        if abs(o['x'] - x) > 8 or abs(o['z'] - z) > 8: continue
        for t in [i / 10 for i in range(0, 9)]:
            px, pz = x + (c[0] - x) * t, z + (c[1] - z) * t; rr = 0.5 if t == 0 else 0.32
            if 'r' in o:
                if math.hypot(px - o['x'], pz - o['z']) < o['r'] + rr: return False
            elif max(abs(px - o['x']) - o['hx'], 0) ** 2 + max(abs(pz - o['z']) - o['hz'], 0) ** 2 < rr * rr: return False
    for tx, tz in D['trees']:   # a tree's trunk card is far wider than its solid
        if abs(tx - x) > 8 or abs(tz - z) > 8: continue
        for t in [i / 10 for i in range(0, 9)]:
            px, pz = x + (c[0] - x) * t, z + (c[1] - z) * t
            if math.hypot(px - tx, pz - tz) < (1.0 if t == 0 else 0.85): return False
    return True
def cam_spot(c, ux, uz, back):
    for b in [back, back + 0.7, back - 0.4, back + 1.4]:
        for sd in [0, 0.5, -0.5, 0.9, -0.9]:
            x, z = c[0] - ux * b - uz * sd, c[1] - uz * b + ux * sd
            if free(x, z, c): return (x, z)
    return (c[0] - ux * back, c[1] - uz * back)
views = []   # (file, label, camera xz, cam height above ground, look-at xz, look height above ground, fov, scribble xz)
for p in P:
    if only and p['n'] not in only: continue
    ux, uz = math.cos(p['up']), math.sin(p['up']); c = (p['x'], p['z']); back = 1.2 + max(p['w'], p['h'])
    cs = cam_spot(c, ux, uz, back)
    views.append(('each/%02d_eye.png' % p['n'], '%d %s (%s)' % (p['n'], p['piece'], p['area']), cs, 1.6, c, 0.0, 55, (cs[0] - ux * 0.8, cs[1] - uz * 0.8)))
    views.append(('each/%02d_top.png' % p['n'], '%d from above' % p['n'], (c[0] - ux * 0.05, c[1] - uz * 0.05), 3.2, c, 0.0, 50, (c[0] - ux * 3.2, c[1] - uz * 3.2)))
if not only:
    door = D['SCH']['door']; bb = D['BBC']['cx']; fd = D['fdny']['x']
    views += [('cl_school_a.png', 'school: Montgomery Pl sidewalk, looking east', (door - 21, 3.8), 1.6, (door - 6, 3.8), 0.0, 60, (door - 22, 3.8)),
              ('cl_school_b.png', 'school: the gate and the hopscotch', (door, 1.6), 1.7, (door, 8.5), 0.0, 60, (door, 1.0)),
              ('cl_school_c.png', 'school: sidewalk looking west', (door + 16, 3.9), 1.6, (door + 2, 3.9), 0.0, 60, (door + 17, 3.9)),
              ('cl_school_top.png', 'school sidewalk and gate, from over the yard', (door, 11.5), 5.5, (door, 3.8), 0.0, 75, (door, 13)),
              ('cl_fire.png', 'firehouse: from the road', (fd + 1.6, 1.2), 2.6, (fd + 1.6, -3.9), 0.0, 70, (fd + 1.6, 2.0)),
              ('cl_school_road.png', 'school sidewalk from the road', (door - 1, -1.2), 2.8, (door - 1, 4.2), 0.0, 80, (door - 1, -2.0)),
              ('cl_park_a.png', 'park walk at Montgomery Pl, looking east', (76.0, 0.3), 1.7, (88, 0), 0.0, 60, (75.6, 0.3)),
              ('cl_park_b.png', 'basketball court, west half', (bb - 6.0, 6.8), 1.7, (bb, 0), 0.0, 60, (bb - 6.5, 7.2)),
              ('cl_park_top.png', 'park walk from above', (84, -0.3), 9, (84, 0), 0.0, 70, (78, -0.5))]
    for s_, name in [(1, 'Garfield Pl'), (3, '1st St'), (4, '2nd St')]:
        ps = [p for p in P if p['area'] == 'stoops ' + name]; xs = [p['x'] for p in ps]; zc = sum(p['z'] for p in ps) / len(ps)
        xm = (min(xs) + max(xs)) / 2; zr = SZ[s_] - math.copysign(1.0, zc - SZ[s_]); span = max(xs) - min(xs)
        views.append(('cl_stoops_%s.png' % name.split()[0].lower(), 'stoops, %s, from the road' % name, (xm, zr), 2.2 + span * 0.22, (xm, zc), 0.0, 80, (xm, SZ[s_])))
def fix_cluster(v):
    """slide a ground-level cluster camera along its line of sight until no trunk, lamp or post stands right in front of it"""
    f, label, c, ch, l, lh, fov, sx = v
    if ch > 3: return v
    dx, dz = l[0] - c[0], l[1] - c[1]; L = math.hypot(dx, dz); dx, dz = dx / L, dz / L
    for k in [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, -6]:
        for sd in [0, 0.5, -0.5, 0.8, -0.8]:
            cc = (c[0] + dx * k * 0.8 - dz * sd, c[1] + dz * k * 0.8 + dx * sd)
            near_l = (cc[0] + dx * 4, cc[1] + dz * 4)
            if free(cc[0], cc[1], near_l): return (f, label, cc, ch, (cc[0] + dx * L, cc[1] + dz * L), lh, fov, (cc[0] - dx, cc[1] - dz))
    return v
views = [fix_cluster(v) if '/each/' not in '/' + v[0] else v for v in views]
g = G(sys.argv[1], 720, 480); out = []
JS = """V=>{window.__C={p:[V.c[0],surfaceY(V.c[0],V.c[1])+V.ch,V.c[1]],l:[V.l[0],surfaceY(V.l[0],V.l[1])+V.lh,V.l[1]],fov:V.fov};
  P.x=V.s[0];P.z=V.s[1];P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;if(typeof SCR!=='undefined'){SCR.x=P.x;SCR.z=P.z}}"""
for f, label, cxz, ch, lxz, lh, fov, sxz in views:
    path = HERE + '/shots/' + f
    for attempt in range(2):
        try:
            g.ev(JS, {'c': cxz, 'ch': ch, 'l': lxz, 'lh': lh, 'fov': fov, 's': sxz}); g.run(10); g.pg.wait_for_timeout(120); g.pg.screenshot(path=path); break
        except Exception as e:
            print('retry', f, str(e)[:80]); g.close(); g.open()
    out.append((path, label))
print('errors', g.errs[:5], len(out), 'views'); g.close()
# contact sheets: pairs (eye, top) of each drawing, 4 pairs a row
lab = lambda dr, x, y, t: (dr.rectangle([x + 3, y + 3, x + 10 + dr.textlength(t, font=F(16)), y + 25], fill='white', outline='black'), dr.text((x + 6, y + 5), t, fill='black', font=F(16)))
each = [o for o in out if '/each/' in o[0]]
if each:
    tw, th = 360, 240; pairs = [each[i:i + 2] for i in range(0, len(each), 2)]
    for sh in range(0, len(pairs), 20):
        part = pairs[sh:sh + 20]; cols = 4; rows = (len(part) + cols - 1) // cols
        im = Image.new('RGB', (cols * 2 * tw, rows * th), 'white'); dr = ImageDraw.Draw(im)
        for i, pr in enumerate(part):
            x, y = (i % cols) * 2 * tw, (i // cols) * th
            for j, (path, label) in enumerate(pr):
                im.paste(Image.open(path).convert('RGB').resize((tw, th)), (x + j * tw, y))
                if j == 0: lab(dr, x, y, label)
            dr.rectangle([x, y, x + 2 * tw - 1, y + th - 1], outline='black', width=2)
        im.save('%s/shots/contact_placements_%d.jpg' % (HERE, sh // 20 + 1), quality=85)
cl = [o for o in out if '/each/' not in o[0]]
if cl:
    tw, th = 720, 480; cols = 3; rows = (len(cl) + cols - 1) // cols
    im = Image.new('RGB', (cols * tw, rows * th), 'white'); dr = ImageDraw.Draw(im)
    for i, (path, label) in enumerate(cl):
        x, y = (i % cols) * tw, (i // cols) * th; im.paste(Image.open(path).convert('RGB'), (x, y)); lab(dr, x, y, label)
    im.save(HERE + '/shots/contact_clusters.jpg', quality=85)
# the map
S = 4; X0, Z0, X1, Z1 = -190, -102, 140, 150; im = Image.new('RGB', (int((X1 - X0) * S), int((Z1 - Z0) * S)), '#f3eee4'); dr = ImageDraw.Draw(im); T = lambda x, z: ((x - X0) * S, (z - Z0) * S)
for z in SZ: dr.rectangle([T(D['WX0'], z - 4.9), T(D['XE'], z + 4.9)], fill='#e2dccf'); dr.rectangle([T(D['WX0'], z - 2.75), T(D['XE'], z + 2.75)], fill='#bdbdbd')
for a in AVE: dr.rectangle([T(a - 6.75, -98.4), T(a + 6.75, 145)], fill='#e2dccf'); dr.rectangle([T(a - 4.6, -98.4), T(a + 4.6, 145)], fill='#bdbdbd')
dr.rectangle([T(D['PARK_X0'], -102), T(140, 150)], fill='#cfe0b0')
col = {'row': '#d9a070', 'flat': '#f0d8a0', 'shop': '#c87850', 'elev': '#e8c880'}
for L in D['lots']: dr.rectangle([T(L['x'] - L['w'] / 2, L['z'] - L['d'] / 2), T(L['x'] + L['w'] / 2, L['z'] + L['d'] / 2)], fill='#b03020' if L['r2'] == 'fdny' else col.get(L['kind'], '#ccc'))
Sc = D['SCH']; dr.rectangle([T(Sc['X0'], Sc['Z0']), T(Sc['X1'], Sc['Z1'])], fill='#a0522d'); dr.text(T(Sc['X0'] + 4, Sc['Z0'] + 5), 'P.S. 112', fill='white', font=F(16))
B = D['BBC']; dr.rectangle([T(B['cx'] - B['hl'], -B['hw']), T(B['cx'] + B['hl'], B['hw'])], fill='#e9dfc8', outline='black')
for nm, z in zip(['Carroll St', 'Garfield Pl', 'Montgomery Pl', '1st St', '2nd St', '3rd St'], SZ): dr.text(T(-35, z - 1.6), nm, fill='black', font=F(12))
for p in P:
    cx, cy = T(p['x'], p['z']); r = 9; dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill={'single': '#2471a3', 'school': '#c0392b', 'park': '#1e8449', 'firehouse': '#b9770e'}.get(p['area'], '#7d3c98'), outline='black')
    t = str(p['n']); dr.text((cx - dr.textlength(t, font=F(11)) / 2, cy - 7), t, fill='white', font=F(11))
dr.text((8, 6), 'chalk drawings: red school, orange firehouse, green park, purple stoops, blue singles (numbers = placements.json n)', fill='black', font=F(15))
im.save(HERE + '/shots/map.png')
