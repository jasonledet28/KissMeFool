#!/usr/bin/env python3
"""Choose where the sticker-sheet pieces go (seeded, so the result is fixed) and check every choice against the real game geometry by
raycast in headless Chrome. Writes placements.json, which patch_graffiti_town.py embeds. usage: gen_placements.py BUILT_BASE_PAGE"""
import sys, json, math, random, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gdrive import G
SEED = 20261220
W = json.load(open(HERE + '/work/walls_probed.json')); D = json.load(open(HERE + '/work/dump.json')); F = json.load(open(HERE + '/work/dump2.json'))['FI']
PIECES = json.load(open(HERE + '/pieces/pieces.json')); NAMES = list(PIECES)
SZ, AVE = D['SZ'], D['AVE']
# the four new painted walls (index in walls_probed.json) and the first painting's wall: no scatter on them
PAINT = {2: 2, 137: 3, 108: 4, 34: 5}; FIRST = 87
NO_MIRROR = {'bk', 'tag', 'train', 'skyline', 'boombox', 'ghost_cap', 'sun', 'smiley', 'skull'}
CREAMY = {'ghost', 'skull', 'star_cream', 'arrow_cream', 'star_rays', 'ghost_crown', 'train', 'ghost_cap'}
ORANGEY = {'heart_a', 'heart_b', 'boombox'}
SMALL = ['tag', 'star_gold_a', 'star_gold_b', 'star_cream', 'heart_a', 'heart_b', 'crown_a', 'crown_b', 'smiley', 'skull', 'ghost', 'arrow_cream', 'arrow_gold', 'star_rays', 'star_gold_c', 'ghost_crown']
MEDIUM = ['ghost_cap', 'boombox', 'sun', 'cloud_a', 'cloud_b', 'train', 'smiley', 'skull', 'ghost', 'cloud_e', 'crown_b', 'heart_a', 'skyline']
LARGE = ['bk', 'train', 'skyline', 'sun']
JS_VALID = """(q)=>{ // q: axis,sign,c (wall plane), a (centre along the wall), w,h (units), tilt (rad), hb (bottom above the highest ground under it), out
  const pt=(a,off)=>q.axis==='x'?[q.c+q.sign*off,a]:[a,q.c+q.sign*off]; const dir=q.axis==='x'?[-q.sign,0,0]:[0,0,-q.sign];
  const ct=Math.cos(q.tilt), st=Math.sin(q.tilt), bw=Math.abs(q.w*ct)+Math.abs(q.h*st), bh=Math.abs(q.w*st)+Math.abs(q.h*ct);
  let gmax=-1e9,gmin=1e9; for(let k=0;k<=8;k++){const [x,z]=pt(q.a-bw/2+bw*k/8,0.1);const g=surfaceY(x,z);gmax=Math.max(gmax,g);gmin=Math.min(gmin,g)}
  const yc=(q.yc!==undefined)?q.yc:gmax+q.hb+bh/2; const m=q.margin; let bad=0,n=0,why='';
  for(let i=0;i<=q.nu;i++)for(let j=0;j<=q.nv;j++){ const u=(i/q.nu-0.5)*(q.w+2*m), v=(j/q.nv-0.5)*(q.h+2*m); const du=u*ct-v*st, dv=u*st+v*ct;
    const a=q.a+(q.right*du), y=yc+dv; const [x,z]=pt(a,q.out); const hs=__hit([x,y,z],dir,q.out+3); n++;
    if(!hs.length){bad++;why='miss';continue} const p=hs[0].point, c=q.axis==='x'?p.x:p.z; if(Math.abs(c-q.c)>0.03){bad++;why='other '+(c-q.c).toFixed(2)} }
  return {bad,n,why,yc:+yc.toFixed(3),gmax:+gmax.toFixed(3),gmin:+gmin.toFixed(3)} }"""
JS_FACE = """(q)=>{ // a furniture item at x,z: the flat face seen from direction (dx,dz), and how far it stays flat sideways and up
  const g=surfaceY(q.x,q.z); const o=(l,y)=>[q.x+q.dx*1.2-q.dz*l,g+y,q.z+q.dz*1.2+q.dx*l]; const dir=[-q.dx,0,-q.dz];
  const depth=(l,y)=>{const hs=__hit(o(l,y),dir,2.4);return hs.length?hs[0].distance:null};
  const d0=depth(0,q.y); if(d0===null)return null; let l0=0,l1=0,y0=q.y,y1=q.y;
  while(l1<0.6){const d=depth(l1+0.02,q.y);if(d===null||Math.abs(d-d0)>0.004)break;l1+=0.02}
  while(l0>-0.6){const d=depth(l0-0.02,q.y);if(d===null||Math.abs(d-d0)>0.004)break;l0-=0.02}
  while(y1<2){const d=depth(0,y1+0.02);if(d===null||Math.abs(d-d0)>0.004)break;y1+=0.02}
  while(y0>0.05){const d=depth(0,y0-0.02);if(d===null||Math.abs(d-d0)>0.004)break;y0-=0.02}
  return {d0,l0,l1,y0,y1,g} }"""

def main():
    g = G(sys.argv[1]); rnd = random.Random(SEED); placed = []; log = []; used = {}
    def valid(q):
        try: return g.ev(JS_VALID, q)
        except Exception as e:
            g.close(); g.open(); return g.ev(JS_VALID, q)
    def far_enough(x, z, piece, dmin):
        for p in placed:
            d = math.hypot(p['x'] - x, p['z'] - z)
            if d < dmin or (p['piece'] == piece and d < 70): return False
        return True
    def wall_xy(w, a): return (w['c'], a) if w['axis'] == 'x' else (a, w['c'])
    def try_wall(wi, pool, size_rng, hb_rng, zone, why, klass, dmin=22, tries=14):
        w = W[wi]; cream = w['kind'] in ('flat', 'elev')
        ok = [p for p in dict.fromkeys(pool) if not (cream and p in CREAMY) and not (not cream and p in ORANGEY)]
        for _ in range(tries):
            least = min(used.get(p, 0) for p in ok); piece = rnd.choice([p for p in ok if used.get(p, 0) == least])   # the least used piece first, so the whole sheet gets out
            pw, ph = PIECES[piece]['w'], PIECES[piece]['h']; size = rnd.uniform(*size_rng); s = size / max(pw, ph); qw, qh = pw * s, ph * s
            tilt = math.radians(rnd.uniform(-5, 5)) if klass != 'large' else math.radians(rnd.uniform(-2, 2))
            a = rnd.uniform(zone[0] + qw / 2 + 0.25, zone[1] - qw / 2 - 0.25) if zone[1] - zone[0] > qw + 0.6 else None
            if a is None: continue
            x, z = wall_xy(w, a)
            if not far_enough(x, z, piece, dmin): continue
            mirror = (piece not in NO_MIRROR) and rnd.random() < 0.35
            right = (1 if w['sign'] > 0 else -1) if w['axis'] == 'z' else (-1 if w['sign'] > 0 else 1)   # the along-wall direction that is "right" to someone facing the wall
            q = dict(axis=w['axis'], sign=w['sign'], c=w['probe']['hit0'][0], a=a, w=qw, h=qh, tilt=tilt, hb=rnd.uniform(*hb_rng), out=2.0, margin=0.08 + 0.04 * size, nu=6, nv=6, right=right)
            r = valid(q)
            if r['bad']: log.append((wi, piece, r['why'])); continue
            placed.append(dict(piece=piece, klass=klass, surface='%s wall of a %s (%s), lot %d' % ({('z', 1): 'south', ('z', -1): 'north', ('x', 1): 'east', ('x', -1): 'west'}[(w['axis'], w['sign'])], {'row': 'rowhouse', 'flat': 'flats building', 'shop': 'corner shop building', 'elev': 'elevator building'}[w['kind']], w['faces'], w['lot']),
                               axis=w['axis'], sign=w['sign'], c=q['c'], a=round(a, 3), x=round(x, 3), z=round(z, 3), y=r['yc'], w=round(qw, 3), h=round(qh, 3), tilt=round(math.degrees(tilt), 2), mirror=mirror, ground=r['gmax'], wall=wi, wall_tint=w['tint'], why=why))
            used[piece] = used.get(piece, 0) + 1; return True
        return False
    # ---- the walls, by kind
    def street_end(w): return min(SZ, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1']))) if w['axis'] == 'x' else min(AVE, key=lambda s: min(abs(s - w['a0']), abs(s - w['a1'])))
    gaps = [i for i, w in enumerate(W) if w['faces'] == 'gap' and w['kind'] == 'row']
    ends = [i for i, w in enumerate(W) if w['faces'] == 'street' and i != FIRST and i not in PAINT]
    rears = [i for i, w in enumerate(W) if w['faces'] == 'park']
    rnd.shuffle(gaps); rnd.shuffle(ends); rnd.shuffle(rears)
    # 1. two large pieces on big blank end walls (not the brown park-side row ends, which carry the paintings)
    big = [i for i in ends if W[i]['kind'] in ('flat', 'elev', 'shop')]; n = 0
    for i in big:
        if n >= 2: break
        w = W[i]
        if try_wall(i, LARGE, (3.4, 4.6), (0.7, 1.5), (w['a0'], w['a1']), 'a big blank side wall at a street corner, the kind that gets a large piece', 'large', dmin=110): n += 1
    # 2. medium pieces: end walls and the backs that face the park walk
    n = 0
    for i in ends:
        if n >= 5: break
        w = W[i]
        if try_wall(i, MEDIUM, (1.3, 2.3), (0.5, 1.3), (w['a0'], w['a1']), 'blank side wall facing the street at a block end', 'medium', dmin=60): n += 1
    n = 0
    for i in rears:
        if n >= 2: break
        w = W[i]
        if try_wall(i, MEDIUM, (1.4, 2.0), (1.6, 2.4), (w['a0'], w['a1']), 'blank back wall of a Prospect Park West house, seen from the park walk', 'medium', dmin=45): n += 1
    # 3. small pieces at hand height: party walls beside driveways (near the street end), and low on end walls
    n = 0
    for i in gaps:
        if n >= 9: break
        w = W[i]; se = street_end(w); front = w['a0'] if abs(se - w['a0']) < abs(se - w['a1']) else w['a1']; ins = 1 if front == w['a0'] else -1
        zone = sorted([front + ins * 0.4, front + ins * 3.4])
        if try_wall(i, SMALL, (0.55, 1.15), (0.7, 1.3), zone, 'party wall beside a driveway gap, at hand height near the sidewalk', 'small', dmin=30): n += 1
    n = 0
    for i in ends:
        if n >= 6: break
        w = W[i]
        if try_wall(i, SMALL, (0.5, 1.1), (0.6, 1.3), (w['a0'], w['a1']), 'low on a blank side wall beside the sidewalk, at hand height', 'small', dmin=30): n += 1
    # 4. tiny pieces on street furniture: bins, a vent box, the back of a kiosk, news boxes
    furn = [(t, k) for t in ('wheeled', 'vent', 'kiosk', 'news', 'free', 'mailUS') for k in range(len(F[t]))]; rnd.shuffle(furn); n = 0; fl = []
    for t, k in furn:
        if n >= 5: break
        x, z, ry, h = F[t][k]; sz = min(SZ, key=lambda s: abs(s - z)); toward = 1 if sz > z else -1
        dirs = [(0, toward), (1, 0), (-1, 0)] if t in ('wheeled', 'vent', 'kiosk') else [(1, 0), (-1, 0)]   # boxes with a drawn front: the plain sides only
        rnd.shuffle(dirs)
        for dx, dz in dirs:
            f = g.ev(JS_FACE, dict(x=x, z=z, dx=dx, dz=dz, y=h * 0.5)); fl.append((t, k, dx, dz, f))
            if not f or f['l1'] - f['l0'] < 0.2 or f['y1'] - f['y0'] < 0.2: continue
            pool = [p for p in ('tag', 'star_gold_a', 'star_gold_c', 'heart_b', 'crown_a', 'smiley', 'skull', 'star_gold_d', 'heart_a') if far_enough(x, z, p, 12)]
            if not pool: continue
            least = min(used.get(p, 0) for p in pool); piece = rnd.choice([p for p in pool if used.get(p, 0) == least]); pw, ph = PIECES[piece]['w'], PIECES[piece]['h']
            fw, fh = f['l1'] - f['l0'] - 0.06, f['y1'] - f['y0'] - 0.06; s = min(fw / pw, fh / ph) * rnd.uniform(0.6, 0.85); qw, qh = pw * s, ph * s
            if max(qw, qh) < 0.16: continue
            axis = 'x' if dx else 'z'; sign = dx or dz; c = (x + dx * (1.2 - f['d0'])) if dx else (z + dz * (1.2 - f['d0']))
            lc = (f['l0'] + f['l1']) / 2; a = (z + dx * lc) if dx else (x - dz * lc)     # the face centre along the wall axis
            right = (1 if sign > 0 else -1) if axis == 'z' else (-1 if sign > 0 else 1); tilt = math.radians(rnd.uniform(-7, 7))
            yc = f['g'] + (f['y0'] + f['y1']) / 2 + rnd.uniform(-0.15, 0.15) * (fh - qh)
            q = dict(axis=axis, sign=sign, c=c, a=a, w=qw, h=qh, tilt=tilt, yc=yc, hb=0, out=0.4, margin=0.02, nu=4, nv=4, right=right); r = valid(q)
            if r['bad']: log.append((t, k, piece, r['why'])); continue
            placed.append(dict(piece=piece, klass='tiny', surface='%s side of a %s' % ({(0, 1): 'south', (0, -1): 'north', (1, 0): 'east', (-1, 0): 'west'}[(dx, dz)], {'wheeled': 'wheeled bin', 'vent': 'vent box', 'kiosk': 'kiosk', 'news': 'news box', 'free': 'free-paper box', 'mailUS': 'mailbox'}[t]),
                               axis=axis, sign=sign, c=round(c, 4), a=round(a, 3), x=round(x, 3), z=round(z, 3), y=round(yc, 3), w=round(qw, 3), h=round(qh, 3), tilt=round(math.degrees(tilt), 2), mirror=False, ground=round(f['g'], 3), wall=None, wall_tint='fcfaf4',
                               why='a sticker-size piece on the plain side of street furniture'))
            used[piece] = used.get(piece, 0) + 1; n += 1; break
    # ---- the four whole paintings: bottom edge on the ground line (it follows the slope), sized to stay inside the wall
    paints = []
    for wi, num in PAINT.items():
        w = W[wi]; c = w['probe']['hit0'][0]; right = (1 if w['sign'] > 0 else -1) if w['axis'] == 'z' else (-1 if w['sign'] > 0 else 1)
        paints.append(dict(painting=num, wall=wi, axis=w['axis'], sign=w['sign'], c=c, a0=w['a0'], a1=w['a1'], right=right, lot=w['lot'], kind=w['kind'], tint=w['tint']))
    # removed after looking at the photographs: the two pieces on the park-side back walls sat just above a rear extension's roof,
    # behind a fenced yard, where nobody could reach; the back walls are left clean
    placed = [p for p in placed if not (p['wall'] is not None and W[p['wall']]['faces'] == 'park')]
    for i, p in enumerate(placed): p['n'] = i + 1
    json.dump(dict(seed=SEED, scatter=placed, paintings=paints), open(HERE + '/work/placements_raw.json', 'w'), indent=1)
    print(len(placed), 'placed;', 'rejected tries', len(log)); print([l for l in log if l[0] in rears][:12]); print(sorted(used.items()))
    for p in placed: print(p['n'], p['klass'], p['piece'], p['surface'], p['x'], p['z'], 'y', p['y'], 'w', p['w'], 'tilt', p['tilt'], p['mirror'])
    g.close()
main()
