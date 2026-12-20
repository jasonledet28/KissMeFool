#!/usr/bin/env python3
"""Choose where the chalk drawings lie (fixed seed; the result is plain data, embedded by patch_chalk.py, so it is the same every load).
Every drawing lies flat on paving: a street or avenue sidewalk (kept off the kerb and the corners), the school yard, the paved walk
between the Prospect Park West rows at Montgomery Place, the park's west walk, or the basketball court (off its painted lines).
Each footprint (the drawing's whole rectangle, sampled every 0.1 units) is checked against every solid of the built game (dumped by
work/survey.py): trunks, lamps, hydrants, bins, signs, stoops, fences, posts all stay a clear margin away; tree pits (their iron guard and
fallen leaves) stay 1.05 units away. No two drawings overlap; the same drawing never repeats within 45 units.
usage: gen_place.py   -> placements.json"""
import json, math, random, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(HERE + '/work/dump.json')); AT = json.load(open(HERE + '/atlas.json'))
SZ, AVE, RA, RS, SW, FACE = D['SZ'], D['AVE'], D['RD_HALF_A'], D['RD_HALF_S'], D['SWALK_W'], D['FACE']
SOL = D['solids']; TREES = D['trees']; LOTS = D['lots']; SCH = D['SCH']; BBC = D['BBC']
XE, PX0 = D['XE'], D['PARK_X0']
rnd = random.Random(112)
WALK_LIFT = D['SWALK_LIFT'] + 0.016          # a hair above the sidewalk (the sidewalk's joint lines sit at +0.006)
PARK_LIFT = D['PARK_LIFT'] + 0.022           # the park walk and court (their pen lines sit at +0.015)
PX_PER_UNIT = 290.0                          # one scale for the whole sheet, so the drawings keep their sizes relative to each other


def size_of(piece, k=1.0):
    w, h = AT['rects'][piece][2:]
    L = max(w, h) / PX_PER_UNIT * k
    L = min(1.4, max(0.7, L))
    s = L / max(w, h)
    return w * s, h * s


def foot(c, up, w, h, step=0.1):
    """sample points over the drawing's rectangle: c centre, up the drawing's up direction (angle in xz), w x h"""
    ux, uz = math.cos(up), math.sin(up); rx, rz = -uz, ux
    nu, nv = max(2, int(w / step) + 1), max(2, int(h / step) + 1)
    return [(c[0] + (i / (nu - 1) - 0.5) * w * rx + (j / (nv - 1) - 0.5) * h * ux, c[1] + (i / (nu - 1) - 0.5) * w * rz + (j / (nv - 1) - 0.5) * h * uz)
            for i in range(nu) for j in range(nv)]


def hits(x, z, o, r):
    if 'r' in o: return math.hypot(x - o['x'], z - o['z']) < o['r'] + r
    dx = max(abs(x - o['x']) - o['hx'], 0); dz = max(abs(z - o['z']) - o['hz'], 0); return dx * dx + dz * dz < r * r


def clear(pts, c, R):
    near = [o for o in SOL if abs(o['x'] - c[0]) < R + 2 + o.get('hx', 0) + o.get('r', 0) and abs(o['z'] - c[1]) < R + 2 + o.get('hz', 0) + o.get('r', 0)]
    tr = [t for t in TREES if abs(t[0] - c[0]) < R + 1.2 and abs(t[1] - c[1]) < R + 1.2]
    for (x, z) in pts:
        for o in near:
            # lamp posts and hydrants (r 0.12) are drawn far wider at the foot than their collider: keep 0.5 clear of the collider
            if hits(x, z, o, (0.5 if abs(o['r'] - 0.12) < 1e-3 else 0.28) if 'r' in o else 0.18): return False
        for t in tr:
            if math.hypot(x - t[0], z - t[1]) < 1.05: return False
    return True


# ---- the paved areas: each a test inside(x,z) for a footprint point, the walker's axis, and its kind of ground
def street_walk(s, sg, x0, x1):
    """street s's sidewalk on side sg (+1 south, -1 north), between x0 and x1; kerb margin 0.3, inner margin 0.15"""
    zk = SZ[s] + sg * RS; zi = SZ[s] + sg * (RS + SW)
    lo, hi = (zk + 0.3, zi - 0.15) if sg > 0 else (zi + 0.15, zk - 0.3)
    return dict(inside=lambda x, z: x0 <= x <= x1 and lo <= z <= hi, axis='x', surf='walk', box=(x0, x1, lo, hi), kerb=zk, inner=zi)


def ave_walk(a, sg, z0, z1):
    xk = AVE[a] + sg * RA; xi = AVE[a] + sg * (RA + SW)
    lo, hi = (xk + 0.3, xi - 0.15) if sg > 0 else (xi + 0.15, xk - 0.3)
    return dict(inside=lambda x, z: z0 <= z <= z1 and lo <= x <= hi, axis='z', surf='walk', box=(lo, hi, z0, z1), kerb=xk, inner=xi)


def block_x(a):   # a street sidewalk's run between the avenue sidewalks, kept 0.6 off each corner square
    return AVE[a] + RA + SW + 0.6, AVE[a + 1] - RA - SW - 0.6


YARD = dict(inside=lambda x, z: SCH['gx0'] + 0.4 <= x <= SCH['gx1'] - 0.4 and SZ[2] + RS + SW + 0.45 <= z <= SCH['Z0'] - 0.6, axis='z', surf='walk',
            box=(SCH['gx0'] + 0.4, SCH['gx1'] - 0.4, SZ[2] + RS + SW + 0.45, SCH['Z0'] - 0.6))
PPW_M = dict(inside=lambda x, z: XE + 0.5 <= x <= PX0 - 0.5 and -RS - SW + 0.3 <= z <= RS + SW - 0.3, axis='x', surf='walk', box=(XE + 0.5, PX0 - 0.5, -4.6, 4.6))
SPINE_X = lambda z: 84 + D['PARK_DX'] + 1.2 * math.sin(z * 0.07)
SPINE = dict(inside=lambda x, z: abs(x - SPINE_X(z)) <= 1.5 - 0.25 and -14 <= z <= 14, axis='z', surf='park', box=(SPINE_X(0) - 1.25, SPINE_X(0) + 1.25, -14, 14))
hoops = [(BBC['cx'] - BBC['hl'] + 1.575 / 1.4, 0), (BBC['cx'] + BBC['hl'] - 1.575 / 1.4, 0)]
COURT = dict(inside=lambda x, z: abs(z) <= BBC['hw'] - 0.15 and abs(x - BBC['cx']) >= 0.15 and math.hypot(x - BBC['cx'], z) >= 1.8 / 1.4 + 0.15
             and all(math.hypot(x - hx, z) >= 6.75 / 1.4 + 0.15 for hx, _ in hoops) and abs(x - BBC['cx']) <= BBC['hl'] - 0.2,
             axis='x', surf='park', box=(BBC['cx'] - 4.2, BBC['cx'] + 4.2, -BBC['hw'], BBC['hw']))

placed = []


def far_from_same(piece, c, d=45):
    return all(p['piece'] != piece or math.hypot(p['x'] - c[0], p['z'] - c[1]) > d for p in placed)


def apart(c, R):
    return all(math.hypot(p['x'] - c[0], p['z'] - c[1]) > R + p['R'] + 0.5 for p in placed)


def put(piece, area, label, near=None, spread=None, k=1.0, up=None, tries=4000, avoid_dup=True, gap=0.5):
    """near: (x,z) to try first (searching outward up to `spread`); up: fixed up angle, else along the walker's axis, either way, +-20 deg"""
    w, h = size_of(piece, k)
    R = 0.5 * math.hypot(w, h)
    bx0, bx1, bz0, bz1 = area['box']
    for t in range(tries):
        if near:
            sp = spread * min(1, 0.15 + t / 400) * (1 if t < 2000 else 2.5)
            c = (near[0] + rnd.uniform(-sp, sp), near[1] + rnd.uniform(-sp, sp))
        else:
            c = (rnd.uniform(bx0, bx1), rnd.uniform(bz0, bz1))
        if up is not None: a = up + math.radians(rnd.uniform(-6, 6))
        else:
            base = 0 if area['axis'] == 'x' else math.pi / 2
            a = base + (math.pi if rnd.random() < 0.5 else 0) + math.radians(rnd.uniform(-20, 20))
        pts = foot(c, a, w, h)
        if not all(area['inside'](x, z) for x, z in pts): continue
        if not apart(c, R): continue
        if avoid_dup and not far_from_same(piece, c): continue
        if not clear(pts, c, R): continue
        p = dict(n=len(placed) + 1, piece=piece, area=label, x=round(c[0], 3), z=round(c[1], 3), up=round(a, 4), w=round(w, 3), h=round(h, 3), R=round(R, 3),
                 surf=area['surf'], lift=WALK_LIFT if area['surf'] == 'walk' else PARK_LIFT)
        placed.append(p); return p
    raise SystemExit('could not place %s in %s' % (piece, label))


# 1. the school, P.S. 112 on Montgomery Place: the hopscotch in the yard just inside the gate (square 1 at the gate, so it reads upright
#    walking in), and seven drawings along the school's sidewalk
door = SCH['door']
w, h = size_of('hopscotch')
hk = 2.56 / AT['rects']['hopscotch'][3]                       # 2.56 units from square 1 to the 8, at the drawing's own aspect
HW, HH = AT['rects']['hopscotch'][2] * hk, AT['rects']['hopscotch'][3] * hk
c = (door, SZ[2] + RS + SW + 0.6 + HH / 2); a = math.pi / 2  # up = +z, into the yard, toward the school door
pts = foot(c, a, HW, HH); assert all(YARD['inside'](x, z) for x, z in pts) and clear(pts, c, 2), 'hopscotch spot'
placed.append(dict(n=1, piece='hopscotch', area='school', x=round(c[0], 3), z=round(c[1], 3), up=a, w=round(HW, 3), h=round(HH, 3), R=round(0.5 * math.hypot(HW, HH), 3), surf='walk', lift=WALK_LIFT))
sch_walk = street_walk(2, 1, SCH['gx0'] + 0.3, SCH['gx1'] - 0.3)
xs = [door - 3.25, door + 2.55, door - 8.65, door + 7.55, door - 13.65, door - 19.45, door + 5.0]
for piece, x in zip(['sun', 'rainbow', 'flower', 'butterfly', 'star_a', 'heart_c', 'cat'], xs):
    put(piece, sch_walk, 'school', near=(x, SZ[2] + RS + SW / 2), spread=1.6)

# 2. the firehouse: Montgomery Place, north side, the first house off 7th Avenue: the car and the robot on its sidewalk
fd = D['fdny']; fire_walk = street_walk(2, -1, *block_x(0))
put('car_puff', fire_walk, 'firehouse', near=(fd['x'] - 0.2, SZ[2] - RS - SW / 2), spread=1.4, k=1.0)
put('robot', fire_walk, 'firehouse', near=(fd['x'] + 3.4, SZ[2] - RS - SW / 2), spread=1.6)

# 3. the park: the paved walk between the PPW rows at Montgomery Place (the way in to the park), the park's west walk there, and the
#    basketball court (the ball on the court, off every painted line)
put('basketball', COURT, 'park', near=(BBC['cx'] - 2.5, 3.2), spread=1.2, up=math.pi)
put('skateboard', COURT, 'park', near=(BBC['cx'] + 2.6, -3.0), spread=1.2)
put('rocket', PPW_M, 'park', near=(80.5, -1.6), spread=1.5)
put('dino', PPW_M, 'park', near=(86.5, 1.9), spread=1.5)
put('heart_b', PPW_M, 'park', near=(90.6, -2.2), spread=1.2)
put('star_b', SPINE, 'park', near=(SPINE_X(5), 5), spread=2.5)

# 4. outside stoops on three quiet side streets (brownstone blocks between 8th Avenue and Prospect Park West)
def stoop_spots(s, sg, a):
    x0, x1 = block_x(a)
    ls = [L for L in LOTS if L['stoop'] and L['nz'] == -sg and L['kind'] == 'row' and x0 + 1 < L['x'] < x1 - 1 and abs(L['z'] + L['nz'] * (L['d'] / 2 + FACE + SW + RS) - SZ[s]) < 0.3]
    return sorted(ls, key=lambda L: L['x'])
for s, sg, a, pieces in [(1, 1, 1, ['ghost_crown', 'crown', 'star_c']), (3, -1, 1, ['skyline', 'heart_a', 'star_d']), (4, 1, 1, ['cloud', 'sun', 'flower'])]:
    wk = street_walk(s, sg, *block_x(a)); ls = stoop_spots(s, sg, a); assert len(ls) > 10, (s, len(ls))
    picks = [ls[int(len(ls) * f)] for f in (0.22, 0.30, 0.39)]
    zin = SZ[s] + sg * (RS + SW * 0.62)
    for piece, L in zip(pieces, picks):
        put(piece, wk, 'stoops %s' % ['Carroll St', 'Garfield Pl', 'Montgomery Pl', '1st St', '2nd St', '3rd St'][s], near=(L['x'] + rnd.uniform(-0.8, 0.8), zin), spread=1.4)

# 5. singles, sparingly: side-street sidewalks elsewhere, and two on the avenues' shop fronts
singles = [('rainbow', street_walk(0, 1, *block_x(1)), (-10, None)), ('rocket', street_walk(3, 1, *block_x(0)), (-150, None)),
           ('butterfly', street_walk(4, -1, *block_x(0)), (-120, None)), ('robot', street_walk(1, -1, *block_x(1)), (20, None)),
           ('heart_c', street_walk(5, -1, *block_x(1)), (30, None)), ('cat', street_walk(4, -1, *block_x(1)), (-25, None)),
           ('skateboard', street_walk(1, 1, *block_x(0)), (-80, None)), ('star_a', street_walk(3, -1, *block_x(1)), (48, None)),
           ('crown', street_walk(5, -1, *block_x(0)), (-95, None)), ('dino', street_walk(0, 1, *block_x(0)), (-140, None)),
           ('car_puff', ave_walk(1, -1, SZ[3] + RS + SW + 1, SZ[4] - RS - SW - 1), (None, 70)),
           ('flower', ave_walk(0, 1, SZ[0] + RS + SW + 1, SZ[1] - RS - SW - 1), (None, -70))]
for piece, area, (nx, nz) in singles:
    bx0, bx1, bz0, bz1 = area['box']
    near = (nx if nx is not None else (bx0 + bx1) / 2, nz if nz is not None else (bz0 + bz1) / 2)
    put(piece, area, 'single', near=near, spread=6)

print(len(placed), 'placements')
from collections import Counter
cnt = Counter(p['piece'] for p in placed); print(sorted(cnt.items()))
assert set(cnt) == set(AT['rects']), set(AT['rects']) - set(cnt)
print(Counter(p['area'] for p in placed))
json.dump({'note': 'up: the angle (radians, in the x-z plane, x = cos, z = sin) the top of the drawing points to; w, h: its size along its own x and y (units); lift: height above the terrain H(x,z)',
           'placements': placed}, open(HERE + '/placements.json', 'w'), indent=1)
