#!/usr/bin/env python3
"""Build the game rigs of the 18 approved characters from /tmp/map/agent_parts2 (read only).

usage: python3 -I tools/build_rigs.py            (writes rig/<name>_rig.json, rig/all_atlas.png, rig/rest/<name>.png)

Differences from agent_rig_game/tools/build_rig.py (the rabbit's builder):
- the REST POSE is the owner's: every part sits at sheet_box + rest_offset_from_sheet (exactly as tools/pose_any.py draws pose.png).
  attach points are derived from that, so the json's own attach_in_parent_local (often stale) is not used.
- draw order = the json's draw_order; optional_spare parts are left out.
- one atlas for all characters; a drawing that is pixel-identical to one already packed (shared hands, arms, legs, feet), or to its
  mirror image (the other side of a pair), is packed once. No pixel is changed.
- extra parts (hat, crown, antenna, belt, skirt, pelvis) have no role: they ride their parent rigidly.
- roles shinL/R (lower_leg_*, leg_lower_*) and foreL/R (forearm_*); legL/R = leg_* or leg_upper_*.
- ground_y = the lowest inked row of the rest pose; height = ground to the highest inked row (what the baked sprite's silhouette measures).
- ankle_len = hip joint to ankle joint (the gait's pendulum length); knee = [thigh, shin] lengths where the leg has two bones.
- float: true for a character with no legs (the ghost): it bobs and sways instead of walking.
Each rest pose is rendered from the finished rig data and compared with the parts agent's pose.png, pixel for pixel.
"""
import json, os, sys, hashlib
import numpy as np
from PIL import Image

HERE = '/tmp/map/agent_parts3/game_ready/_build_check'   # COPY of agent_rig_all/tools/build_rigs.py for validation only; changes are marked 'parts3'
SRC = '/tmp/map/agent_parts3/game_ready'
INDEX = json.load(open(SRC + '/index.json'))   # parts3
NAMES = ['%02d_%s_%s' % (e['cast_key'], e['name'], e['view']) for e in INDEX]; ENT = dict(zip(NAMES, INDEX))   # parts3
OUT = os.path.join(HERE, 'rig'); os.makedirs(os.path.join(OUT, 'rest'), exist_ok=True)
G = 4; AW = 2048   # parts3: more drawings
cells = {}      # pixel hash -> image
cell_order = []
def key(im): return hashlib.sha1(im.tobytes() + bytes(str(im.shape), 'ascii')).hexdigest()

def role_of(n, names):
    side = 'L' if n.endswith('_left') else 'R' if n.endswith('_right') else ''
    base = n[:-5] if side == 'L' else n[:-6] if side == 'R' else n
    m = {'arm': 'arm', 'hand': 'hand', 'foot': 'foot', 'leg': 'leg', 'leg_upper': 'leg', 'lower_leg': 'shin', 'leg_lower': 'shin', 'forearm': 'fore'}
    if n in ('body', 'head'): return n
    return m[base] + side if base in m and side else None

rigs = {}; report = []
for cid in NAMES:
    D = os.path.dirname(os.path.join(SRC, ENT[cid]['json'])); J = json.load(open(os.path.join(SRC, ENT[cid]['json']))); P = J['parts']   # parts3
    order = [n for n in J['draw_order'] if not P[n].get('optional_spare')]
    assert set(order) == {n for n in P if not P[n].get('optional_spare')}, (cid, 'draw_order does not list every part')
    img = {}; org = {}; parts = {}; shared = 0
    for n in order:
        p = P[n]
        im = np.array(Image.open(os.path.join(D, p['file'])).convert('RGBA'))
        img[n] = im
        org[n] = np.array([p['sheet_box']['x'] + p['rest_offset_from_sheet']['dx'], p['sheet_box']['y'] + p['rest_offset_from_sheet']['dy']], float)
    for n in order:
        p = P[n]; im = img[n]; k = key(im); kf = key(np.ascontiguousarray(im[:, ::-1]))
        flip = False
        if k in cells: shared += 1
        elif kf in cells: k = kf; flip = True; shared += 1
        else: cells[k] = im; cell_order.append(k)
        piv = np.array([p['joint_local']['x'], p['joint_local']['y']], float)
        par = p['parent']
        if J.get('one_piece'):   # parts3 (was: cid == 'ghost')      # one piece: it sways about the top of the head, so the hem trails (cloth hanging from the head)
            piv = np.array([im.shape[1] / 2.0, round(im.shape[0] * 0.22)])
        assert par is None or par in order, (cid, n, par)
        parts[n] = dict(cell=k, flip=flip, pivot=piv, parent=par, size=[im.shape[1], im.shape[0]],
                        attach=None if par is None else (org[n] + piv - org[par]))
    root = [n for n in order if parts[n]['parent'] is None]; assert len(root) == 1, (cid, root)
    o0 = org[root[0]] + parts[root[0]]['pivot']             # rig origin = root pivot
    def ink_rows(n):
        a = img[n][..., 3]; rows = np.where(a.max(1) > 127)[0]; return org[n][1] + rows.min() - o0[1], org[n][1] + rows.max() + 1 - o0[1]
    top = min(ink_rows(n)[0] for n in order); ground = max(ink_rows(n)[1] for n in order)
    lo = np.min([org[n] - o0 for n in order], 0); hi = np.max([org[n] - o0 + parts[n]['size'] for n in order], 0)
    roles = {}
    for n in order:
        r = role_of(n, order)
        if r: assert r not in roles; roles[r] = n
    wp = lambda n: org[n] + parts[n]['pivot'] - o0            # a part's joint at rest, rig px
    rig = dict(id=cid, spec=1, atlas=dict(file='all_atlas.png', w=AW, h=0), ground_y=float(ground), height=float(ground - top),
               bounds=[float(lo[0]), float(lo[1]), float(hi[0]), float(hi[1])])
    if 'legL' in roles:
        hip = wp(roles['legL']); ank = wp(roles['footL']) if 'footL' in roles else np.array([hip[0], ground])   # parts3: mice have leg+shoe as one drawing
        rig['leg_len'] = float(ground - hip[1]); rig['ankle_len'] = float(ank[1] - hip[1])
        if 'shinL' in roles:
            kn = wp(roles['shinL']); rig['knee'] = [float(kn[1] - hip[1]), float(ank[1] - kn[1])]
    else:
        rig['leg_len'] = 0.0; rig['float'] = True
    rig['parts'] = {n: dict(uv=None, pivot=[float(v) for v in parts[n]['pivot']], parent=parts[n]['parent'],
                            attach=None if parts[n]['attach'] is None else [float(v) for v in parts[n]['attach']], z=i,
                            **({'flip_x': True} if parts[n]['flip'] else {})) for i, n in enumerate(order)}
    rig['roles'] = roles
    rig['limits'] = {'arm': [-170, 60], 'hand': [-35, 35], 'leg': [-35, 35], 'foot': [-25, 25], 'head': [-10, 10], 'body': [-8, 8]}
    rig['views'] = dict(front=dict(order=order, mirror=False), side=dict(from_view='front', mode='paper_doll', order=order), back=None)
    rigs[cid] = (rig, parts, img, org)
    report.append((cid, len(order), shared, rig['height'], rig.get('ankle_len'), rig.get('knee')))

# pack every distinct drawing once (shelf packer, tallest first)
uv = {}; x = y = sh = 0
for k in sorted(cell_order, key=lambda k: -cells[k].shape[0]):
    h, w = cells[k].shape[:2]
    if x + w + G > AW: x = 0; y += sh + G; sh = 0
    uv[k] = [x, y, w, h]; x += w + G; sh = max(sh, h)
AH = 1
while AH < y + sh: AH *= 2
atlas = np.zeros((AH, AW, 4), np.uint8)
for k, (ux, uy, w, h) in uv.items(): atlas[uy:uy + h, ux:ux + w] = cells[k]
Image.fromarray(atlas, 'RGBA').save(os.path.join(OUT, 'all_atlas.png'), optimize=True)

bad = []
for cid, (rig, parts, img, org) in rigs.items():
    rig['atlas']['h'] = AH
    for n, q in rig['parts'].items(): q['uv'] = uv[parts[n]['cell']]
    json.dump(rig, open(os.path.join(OUT, cid + '_rig.json'), 'w'), indent=1)
    # rest pose from the rig data alone (attach chain + atlas cells), on pose.png's green, then compared with pose.png
    def origin(n):
        q = rig['parts'][n]
        if q['parent'] is None: return -np.array(q['pivot'])
        return origin(q['parent']) + np.array(q['attach']) - np.array(q['pivot'])
    os_ = {n: origin(n) for n in rig['parts']}
    x0 = min(o[0] for o in os_.values()); y0 = min(o[1] for o in os_.values())
    x1 = max(os_[n][0] + rig['parts'][n]['uv'][2] for n in os_); y1 = max(os_[n][1] + rig['parts'][n]['uv'][3] for n in os_)
    c = Image.new('RGBA', (int(x1 - x0) + 8, int(y1 - y0) + 8), (214, 226, 200, 255))
    for n in rig['views']['front']['order']:
        ux, uy, w, h = rig['parts'][n]['uv']; im = atlas[uy:uy + h, ux:ux + w]
        if rig['parts'][n].get('flip_x'): im = im[:, ::-1]
        c.alpha_composite(Image.fromarray(np.ascontiguousarray(im), 'RGBA'), (int(round(os_[n][0] - x0)) + 4, int(round(os_[n][1] - y0)) + 4))
    c = c.convert('RGB'); c.save(os.path.join(OUT, 'rest', cid + '.png'))
    ref = Image.open(os.path.join(SRC, ENT[cid]['pose'])).convert('RGB'); S = ref.width // c.width   # parts3
    same = ref.size == (c.width * S, c.height * S) and np.array_equal(np.array(ref)[::S, ::S], np.array(c))
    if not same: bad.append(cid)
for r in report: print('%-17s parts %2d  reused cells %2d  height %.0f  ankle_len %s  knee %s' % r)
print('atlas', AW, AH, 'distinct drawings', len(cells), 'of', sum(r[1] for r in report), 'parts')
print('REST POSE vs pose.png:', 'ALL %d IDENTICAL' % len(NAMES) if not bad else 'DIFFERENT: %s' % bad)
sys.exit(1 if bad else 0)
