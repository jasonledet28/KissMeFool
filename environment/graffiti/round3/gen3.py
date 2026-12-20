#!/usr/bin/env python3
"""Round 3: every blank side wall a player can walk past gets at least one small sticker-sheet piece. The 27 earlier pieces and the seven
murals stay; this adds pieces (numbered from 28) on every other end wall and party wall. Seeded; each quad raycast-checked in the built
game. usage: gen3.py BUILT_PAGE"""
import sys, json, math, random, os
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP)
src = open(UP + '/gen_placements.py').read(); exec(src[src.index('JS_VALID'):src.index('def main')])        # JS_VALID (the raycast check), as in round 1
from gdrive import G
SEED = 20261221
W = json.load(open(UP + '/work/walls_probed.json')); R2 = json.load(open(UP + '/round2/placements.json')); PIECES = json.load(open(UP + '/pieces/pieces.json'))
D = json.load(open(HERE + '/dump41.json')); SZ, AVE = D['SZ'], D['AVE']
NO_MIRROR = {'bk', 'tag', 'train', 'skyline', 'boombox', 'ghost_cap', 'sun', 'smiley', 'skull'}
CREAMY = {'ghost', 'skull', 'star_cream', 'arrow_cream', 'star_rays', 'ghost_crown', 'train', 'ghost_cap', 'bk'}
ORANGEY = {'heart_a', 'heart_b', 'boombox'}
ALL = list(PIECES)
DETAILED = {'train', 'skyline', 'boombox', 'bk', 'sun', 'ghost_cap', 'cloud_a'}      # too fine to read under about 1.3 units: kept for the larger sizes
used_walls = {q['wall'] for q in R2['scatter'] if q['wall'] is not None} | {p['wall'] for p in R2['paintings']} | {87}
placed = [dict(q) for q in R2['scatter']]; new = []; used = {}
for q in placed: used[q['piece']] = used.get(q['piece'], 0) + 1
g = G(sys.argv[1]); rnd = random.Random(SEED); fails = []; relaxed = []
def valid(q):
    try: return g.ev(JS_VALID, q)
    except Exception: g.close(); g.open(); return g.ev(JS_VALID, q)
def pick(w, x, z, pool, near=42):
    cream = w['kind'] in ('flat', 'elev')
    ok = [p for p in pool if not (cream and p in CREAMY) and not (not cream and p in ORANGEY)]
    nb = {p['piece'] for p in placed + new if math.hypot(p['x'] - x, p['z'] - z) < near}
    ok2 = [p for p in ok if p not in nb] or ok
    least = min(used.get(p, 0) for p in ok2); return rnd.choice([p for p in ok2 if used.get(p, 0) == least])
def put(wi, zone, size_rng, hb_rng, klass, why, pool=ALL, avoid=(), tries=40):
    w = W[wi]; right = (1 if w['sign'] > 0 else -1) if w['axis'] == 'z' else (-1 if w['sign'] > 0 else 1)
    for t in range(tries):
        out = 2.0 if t < tries * 0.6 else 0.6                       # after many tries, only the wall itself must be clear (a tree may stand in front)
        a0 = rnd.uniform(*zone); x, z = (w['c'], a0) if w['axis'] == 'x' else (a0, w['c'])
        piece = pick(w, x, z, pool if size_rng[1] > 1.3 else [p for p in pool if p not in DETAILED]); pw, ph = PIECES[piece]['w'], PIECES[piece]['h']; size = rnd.uniform(*size_rng); s = size / max(pw, ph); qw, qh = pw * s, ph * s
        if a0 - qw / 2 < w['a0'] + 0.35 or a0 + qw / 2 > w['a1'] - 0.35: continue
        if any(abs(a0 - b['a']) < (qw + b['w']) / 2 + 0.35 for b in avoid): continue
        tilt = math.radians(rnd.uniform(-5, 5)); hb = rnd.uniform(*hb_rng)
        q = dict(axis=w['axis'], sign=w['sign'], c=w['c'], a=a0, w=qw, h=qh, tilt=tilt, hb=hb, out=out, margin=0.08 + 0.04 * size, nu=6, nv=6, right=right); r = valid(q)
        if r['bad']: continue
        if r['yc'] + qh / 2 - r['gmin'] > 0.55 * w['h']: continue                                               # never above about half-way up
        if out < 1: relaxed.append(wi)
        p = dict(piece=piece, klass=klass, surface='%s wall of a %s (%s), lot %d' % ({('z', 1): 'south', ('z', -1): 'north', ('x', 1): 'east', ('x', -1): 'west'}[(w['axis'], w['sign'])], {'row': 'rowhouse', 'flat': 'flats building', 'shop': 'corner shop building', 'elev': 'elevator building'}[w['kind']], w['faces'], w['lot']),
                 axis=w['axis'], sign=w['sign'], c=w['c'], a=round(a0, 3), x=round(x, 3), z=round(z, 3), y=r['yc'], w=round(qw, 3), h=round(qh, 3), tilt=round(math.degrees(tilt), 2),
                 mirror=(piece not in NO_MIRROR) and rnd.random() < 0.35, ground=r['gmax'], wall=wi, wall_tint=w['tint'], why=why, round=3)
        new.append(p); used[piece] = used.get(piece, 0) + 1; return p
    fails.append(wi); return None
todo = [i for i, w in enumerate(W) if w['faces'] in ('gap', 'street') and i not in used_walls]
nbig = 0
for i in todo:
    w = W[i]
    if w['faces'] == 'gap':
        se = min(SZ, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1']))) if w['axis'] == 'x' else min(AVE, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1'])))
        front = w['a0'] if abs(se - w['a0']) < abs(se - w['a1']) else w['a1']; ins = 1 if front == w['a0'] else -1
        put(i, sorted([front + ins * 0.9, front + ins * 3.6]), (0.5, 1.05), (0.7, 1.3), 'small', 'party wall beside a driveway gap, at hand height near the sidewalk')
    elif w['kind'] == 'row':        # the big plain end walls of the Prospect Park West rows: a loose group of three
        mid = (w['a0'] + w['a1']) / 2 + rnd.uniform(-1.2, 1.2); grp = []
        p = put(i, (mid - 0.6, mid + 0.6), (1.7, 2.0), (0.8, 1.3), 'medium', 'big plain end wall of a Prospect Park West row: the main piece of a loose group')
        if p: grp.append(p)
        for k, (sr, hr) in enumerate((((0.8, 1.2), (0.6, 1.1)), ((0.55, 0.9), (1.4, 2.3)))):
            p = put(i, (w['a0'] + 0.8, w['a1'] - 0.8), sr, hr, 'small', 'same wall: a smaller piece beside the main one', avoid=grp)
            if p: grp.append(p)
    else:
        nbig += 1; bigone = nbig % 4 == 0
        put(i, (w['a0'] + 1.0, w['a1'] - 1.0), (1.6, 2.0) if bigone else (0.7, 1.3), (0.7, 1.4), 'medium' if bigone else 'small', 'blank side wall at a block end, beside the sidewalk')
# the two Prospect Park West end walls that had a single small piece from round 1: two companions each, so it is not lost on the wall
for q in R2['scatter']:
    if q['wall'] is not None and W[q['wall']]['faces'] == 'street' and W[q['wall']]['kind'] == 'row':
        w = W[q['wall']]; grp = [q]
        for sr, hr in (((1.3, 1.8), (0.8, 1.3)), ((0.6, 0.9), (1.3, 2.2))):
            p = put(q['wall'], (w['a0'] + 0.8, w['a1'] - 0.8), sr, hr, 'small' if sr[1] < 1 else 'medium', 'same wall as piece %d: a companion, so the group reads on the big wall' % q['n'], avoid=grp)
            if p: grp.append(p)
for k, p in enumerate(new): p['n'] = len(placed) + k + 1
json.dump(dict(seed=[R2['seed'], SEED], scatter=placed + new, paintings=R2['paintings']), open(HERE + '/placements.json', 'w'), indent=1)
import collections
print('walls to cover', len(todo), collections.Counter(W[i]['faces'] + '/' + W[i]['kind'] for i in todo)); print('new pieces', len(new), 'total', len(placed) + len(new))
print('walls with no piece', fails, [(W[i]['faces'], W[i]['kind'], W[i]['c'], W[i]['a0']) for i in fails]); print('placed with only the wall clear (something stands in front)', relaxed); print(sorted(used.items(), key=lambda t: -t[1]))
g.close()
