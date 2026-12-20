#!/usr/bin/env python3
"""Build the game rigs of the 64 new rigs/views (14 townspeople, 30 cemetery mice; mice 33-42 in three views) from
/tmp/map/agent_parts3/game_ready (read only), with the kit on them, in ONE shared atlas.

usage: python3 -I tools/build_more.py [--survey]     (writes rig/<id>_rig.json, rig/more_atlas.png, rig/rest/<id>.png, rig/faces_survey.png)

This is agent_parts3/tools/build_rigs_copy.py (itself agent_rig_all/tools/build_rigs.py with the four 'parts3' changes) plus, marked MORE:
- a `tail` role (the part of kind 'tail'): the runtime sways it about its root;
- the json's anim hints are carried into the rig (`anim`: walk leg_lift | none, arms swing | fixed, tail, one_piece);
  a rig with no legs floats only when it is one piece (the ghost); otherwise (the king's front, cloak to the ground) it `waddle`s;
- the kit cells (agent_kit/rig/kit_atlas.png + kit_cells.json, read only, pixels unchanged) are packed into the same atlas, and the kit
  parts are added by agent_kit/tools/build_kit.py's rules: faces and arms on the townspeople where the head allows (FACE, below),
  emotes on everyone (on the mice: the front view only, drawn larger because a mouse is small).
Each rest pose is rendered from the finished rig data (kit parts hidden) and compared with the parts agent's pose image, pixel for pixel.
"""
import json, os, sys, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = '/tmp/map/agent_parts3/game_ready'
KIT = '/tmp/map/agent_kit/rig'
INDEX = json.load(open(SRC + '/index.json'))
NAMES = ['%02d_%s_%s' % (e['cast_key'], e['name'], e['view']) for e in INDEX]; ENT = dict(zip(NAMES, INDEX))
NAMES.sort()
OUT = os.path.join(HERE, 'rig'); os.makedirs(os.path.join(OUT, 'rest'), exist_ok=True)
G = 4; AW = 2048
cells = {}; cell_order = []
def key(im): return hashlib.sha1(im.tobytes() + bytes(str(im.shape), 'ascii')).hexdigest()

def role_of(n, kind):
    side = 'L' if n.endswith('_left') else 'R' if n.endswith('_right') else ''
    base = n[:-5] if side == 'L' else n[:-6] if side == 'R' else n
    m = {'arm': 'arm', 'hand': 'hand', 'foot': 'foot', 'leg': 'leg', 'leg_upper': 'leg', 'lower_leg': 'shin', 'leg_lower': 'shin', 'forearm': 'fore'}
    if n in ('body', 'head'): return n
    if kind == 'tail': return 'tail'                      # MORE
    return m[base] + side if base in m and side else None

rigs = {}; report = []
for cid in NAMES:
    D = os.path.dirname(os.path.join(SRC, ENT[cid]['json'])); J = json.load(open(os.path.join(SRC, ENT[cid]['json']))); P = J['parts']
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
        if J.get('one_piece') and par is None:      # one piece: it sways about the top of the head, so the hem trails (cloth hanging from the head)
            piv = np.array([im.shape[1] / 2.0, round(im.shape[0] * 0.22)])
        assert par is None or par in order, (cid, n, par)
        parts[n] = dict(cell=k, flip=flip, pivot=piv, parent=par, size=[im.shape[1], im.shape[0]])
    for n in order:
        par = parts[n]['parent']
        parts[n]['attach'] = None if par is None else (org[n] + parts[n]['pivot'] - org[par])
    root = [n for n in order if parts[n]['parent'] is None]; assert len(root) == 1, (cid, root)
    o0 = org[root[0]] + parts[root[0]]['pivot']             # rig origin = root pivot
    def ink_rows(n):
        a = img[n][..., 3]; rows = np.where(a.max(1) > 127)[0]; return org[n][1] + rows.min() - o0[1], org[n][1] + rows.max() + 1 - o0[1]
    # MORE: the height is measured without the 'mark' parts (the ticks drawn above a mouse's head): the baked sprite's silhouette, which sets the size in the game, leaves them out too
    top = min(ink_rows(n)[0] for n in order if P[n].get('kind') != 'mark'); ground = max(ink_rows(n)[1] for n in order)
    lo = np.min([org[n] - o0 for n in order], 0); hi = np.max([org[n] - o0 + parts[n]['size'] for n in order], 0)
    roles = {}
    for n in order:
        r = role_of(n, P[n].get('kind'))
        if r: assert r not in roles; roles[r] = n
    wp = lambda n: org[n] + parts[n]['pivot'] - o0            # a part's joint at rest, rig px
    rig = dict(id=cid, spec=1, atlas=dict(file='more_atlas.png', w=AW, h=0), ground_y=float(ground), height=float(ground - top),
               bounds=[float(lo[0]), float(lo[1]), float(hi[0]), float(hi[1])])
    rig['anim'] = dict(J['anim'])                             # MORE
    if 'legL' in roles:
        hip = wp(roles['legL']); ank = wp(roles['footL']) if 'footL' in roles else np.array([hip[0], ground])
        rig['leg_len'] = float(ground - hip[1]); rig['ankle_len'] = float(ank[1] - hip[1])
    else:
        rig['leg_len'] = 0.0
        if J.get('one_piece'): rig['float'] = True            # MORE: only a one-piece character floats
        else: rig['waddle'] = True                            # MORE: no legs drawn (cloak to the ground): it rocks from side to side as it goes
    rig['parts'] = {n: dict(uv=None, pivot=[float(v) for v in parts[n]['pivot']], parent=parts[n]['parent'],
                            attach=None if parts[n]['attach'] is None else [float(v) for v in parts[n]['attach']], z=i,
                            **({'flip_x': True} if parts[n]['flip'] else {})) for i, n in enumerate(order)}
    rig['roles'] = roles
    rig['views'] = dict(front=dict(order=order, mirror=False), side=dict(from_view='front', mode='paper_doll', order=order), back=None)
    rigs[cid] = (rig, parts, img, org)
    report.append((cid, len(order), shared, rig['height'], rig.get('leg_len'), 'tail' in roles))

# ---- MORE: the kit cells, cut from agent_kit's kit atlas unchanged ----
KC = json.load(open(os.path.join(KIT, 'kit_cells.json'))); katlas = np.array(Image.open(os.path.join(KIT, 'kit_atlas.png')).convert('RGBA'))
kcell = {}
for k, c in KC.items():
    ux, uy, w, h = c['uv']; im = np.ascontiguousarray(katlas[uy:uy + h, ux:ux + w]); kk = 'kit:' + k; cells[kk] = im; cell_order.append(kk); kcell[k] = kk

# pack every distinct drawing once (skyline packer, tallest first: the shelf packer of the earlier builders does not leave room for the kit in 2048 x 1024)
uv = {}
sky = np.zeros(AW, np.int32)
for k in sorted(cell_order, key=lambda k: (-cells[k].shape[0], -cells[k].shape[1])):
    h, w = cells[k].shape[:2]; W = w + G
    # the lowest position along the skyline where a w-wide box fits
    win = np.array([sky[x:x + W].max() for x in range(0, AW - W + 1, 2)])
    xi = int(np.argmin(win)) * 2; y = int(win[xi // 2])
    uv[k] = [xi, y, w, h]; sky[xi:xi + W] = y + h + G
AH = 1
while AH < sky.max(): AH *= 2
atlas = np.zeros((AH, AW, 4), np.uint8)
for k, (ux, uy, w, h) in uv.items():
    assert not atlas[uy:uy + h, ux:ux + w, 3].any(); atlas[uy:uy + h, ux:ux + w] = cells[k]
Image.fromarray(atlas, 'RGBA').save(os.path.join(OUT, 'more_atlas.png'), optimize=True)

# ---- rest pose check (before the kit parts are added) ----
bad = []
for cid, (rig, parts, img, org) in rigs.items():
    rig['atlas']['h'] = AH
    for n, q in rig['parts'].items(): q['uv'] = uv[parts[n]['cell']]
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
    ref = Image.open(os.path.join(SRC, ENT[cid]['pose'])).convert('RGB'); S = ref.width // c.width
    same = ref.size == (c.width * S, c.height * S) and np.array_equal(np.array(ref)[::S, ::S], np.array(c))
    if not same: bad.append(cid)

# ---- MORE: the kit on the new rigs (rules of agent_kit/tools/build_kit.py) ----
# faces: which interior ink blobs of the head are the eyes and the mouth (indices into the blob list drawn by --survey; looked at by eye).
# Only simple dot eyes on plain paper get the blink; only a clean separate mouth gets the talking mouth.
FACE = {
}
FACE_FILE = os.path.join(HERE, 'tools', 'faces.json')
if os.path.exists(FACE_FILE): FACE = {k: tuple(v) for k, v in json.load(open(FACE_FILE)).items() if not k.startswith('_')}
NO_ARMS = []                                   # every townsperson carries the shared plain arm and hand
EYES = ['closed', 'happy', 'squint']; MOUTHS = {'smile': 'c', 'open': 't', 'oh': 'c', 'sad': 'c', 'laugh': 't', 'o': 'c'}
EMOTES = ['exclaim', 'question', 'heart', 'star', 'zzz', 'drops', 'burst', 'puff', 'swoosh', 'speed_lines']
FACE_S = 0.5; PATCH_SOLID = 13.0
MOUSE_EM = 1.2                                 # emotes on a mouse are drawn this much larger (a mouse stands 0.36 of a person)

def blobs(im):
    lum = im[..., :3].mean(2); ink = (im[..., 3] > 128) & (lum < 110); lab, k = ndi.label(ink); out = []
    for i, s in enumerate(ndi.find_objects(lab)):
        ar = int((lab[s] == i + 1).sum())
        if 3 <= ar <= 400: out.append([s[1].start, s[0].start, s[1].stop, s[0].stop])
    return out

survey = []; summary = []
for cid, (J, parts, img, org) in rigs.items():
    ck = ENT[cid]['cast_key']; name = ENT[cid]['name']; view = ENT[cid]['view']; mouse = ck >= 33
    P = J['parts']; order = list(J['views']['front']['order']); K = {}; note = []
    if mouse and view != 'front':                # side and back views of a mouse: no kit parts (emotes play on the front view, where it stands and talks)
        json.dump(J, open(os.path.join(OUT, cid + '_rig.json'), 'w'), indent=1); summary.append('%-34s %2d parts' % (cid, len(order))); continue
    def part(pname, cellname, parent, attach, flip=False, kz=0.5):
        ux, uy, w, h = uv[kcell[cellname]]; pv = list(KC[cellname]['pivot'])
        if flip: pv[0] = w - pv[0]
        P[pname] = dict(uv=[ux, uy, w, h], pivot=pv, parent=parent, attach=[float(attach[0]), float(attach[1])], z=-1, k=kz, **({'flip_x': True} if flip else {}))
        return pname
    head = J['roles'].get('head', J['roles']['body'])
    def origin(n):
        q = P[n]
        if q['parent'] is None: return -np.array(q['pivot'])
        return origin(q['parent']) + np.array(q['attach']) - np.array(q['pivot'])
    him = img[head]
    if not mouse:
        B = blobs(him); survey.append((cid, him, B))
    cl = cr = None
    if not mouse and name in FACE:
        eL, eR, mo = FACE[name]
        box = lambda ids: [min(B[i][0] for i in ids), min(B[i][1] for i in ids), max(B[i][2] for i in ids), max(B[i][3] for i in ids)]
        bl, br = box(eL), box(eR); cl = [(bl[0] + bl[2]) / 2, (bl[1] + bl[3]) / 2]; cr = [(br[0] + br[2]) / 2, (br[1] + br[3]) / 2]
        assert cl[0] < cr[0], cid
        fs = round((cr[0] - cl[0]) / 40 / FACE_S, 3)
        face = dict(fs=fs, eyes=True, mouth=bool(mo), kinds=EYES, mouths=list(MOUTHS) if mo else [])
        new = []
        for sd, b, c in (('L', bl, cl), ('R', br, cr)):
            new.append(part('k_pe' + sd, 'patch', head, c, kz=0.3)); face['pe' + sd] = [round((b[2] - b[0] + 4.5) / PATCH_SOLID, 3), round((b[3] - b[1] + 4.5) / PATCH_SOLID, 3)]
            for k in EYES: new.append(part('k_e%s_%s' % (sd, k), 'eye_%s_%s' % (k, sd), head, c, kz=0.6))
        if mo:
            b = box(mo); c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
            new.append(part('k_pm', 'patch', head, c, kz=0.3)); face['pm'] = [round((b[2] - b[0] + 4.5) / PATCH_SOLID, 3), round((b[3] - b[1] + 4.5) / PATCH_SOLID, 3)]
            for k, anchor in MOUTHS.items(): new.append(part('k_m_' + k, 'mouth_' + k, head, c if anchor == 'c' else [c[0], b[1]], kz=0.6))
        i = order.index(head) + 1; order[i:i] = new; K['face'] = face
        note.append('eyes' + (' + mouth' if mo else ' (no mouth swap)'))
    elif not mouse: note.append('no face swap')
    if not mouse and name not in NO_ARMS:
        new = []; arms = {}
        for sd, role, hrole, flip in (('R', 'armR', 'handR', False), ('L', 'armL', 'handL', True)):
            own = P[J['roles'][role]]; oh = P[J['roles'][hrole]]
            ln = float(np.hypot(oh['attach'][0] - own['pivot'][0], oh['attach'][1] - own['pivot'][1])); kk = round(ln / 53.0, 3)
            hang = float(np.degrees(np.arctan2(oh['attach'][0] - own['pivot'][0], oh['attach'][1] - own['pivot'][1])))
            arms[sd] = dict(k=kk, own=J['roles'][role], hang=round(hang, 1))
            for arm in ('arm_straight', 'arm_bent', 'arm_point'):
                an = part('k_%s_%s' % (arm, sd), arm, own['parent'], own['attach'], flip=flip, kz=0.25); new.append(an)
                if arm == 'arm_point': continue
                w = KC[arm]['uv'][2]; wr = list(KC[arm]['wrist']); wr[0] = w - wr[0] if flip else wr[0]
                for hnd in (('wave', 'open', 'thumbs_up') if arm == 'arm_bent' else ('wave',)):
                    hn = part('k_h_%s_%s_%s' % (hnd, arm[4:], sd), 'hand_' + hnd, an, wr, flip=flip, kz=0.5); new.append(hn)
                    if hnd == 'wave':
                        for ln_ in ('wave_lines_top', 'wave_lines_bottom'):
                            rel = list(KC[ln_]['in_hand']); rel[0] = KC['hand_wave']['uv'][2] - rel[0] if flip else rel[0]
                            new.append(part('k_%s_%s_%s' % (ln_[5:], arm[4:], sd), ln_, hn, rel, flip=flip, kz=0.7))
        i = max(order.index(J['roles']['armR']), order.index(J['roles']['armL'])) + 1; order[i:i] = new; K['arms'] = arms
        note.append('arms + hands (scale %.2f)' % arms['R']['k'])
    # emotes: beside the top of the head, clear of its ink on the right
    ho = origin(head); hw2 = him.shape[1]; hh = him.shape[0]
    es = MOUSE_EM if mouse else 1.0
    a = him[..., 3] > 127; rows = np.where(a.any(1))[0]; band = a[rows.min():rows.min() + max(8, int(hh * 0.45))]
    right = np.where(band.any(0))[0].max()                                   # the right edge of the head's upper part
    ex = max(hw2 * 0.5 + 54, right + 14 * es) if not mouse else right + 6 + 16 * es
    ey = (J['bounds'][1] - ho[1]) - 4.0 if not mouse else rows.min() + 20.0
    if cl: ey = max(ey, (cl[1] + cr[1]) / 2 - 31)
    new = [part('k_em_' + k, 'em_' + k, head, [ex, ey], kz=0.9) for k in EMOTES]
    order.extend(new); K['emotes'] = EMOTES; K['em_hide'] = round(float(hh * 0.5 - ey), 1)
    if es != 1: K['em_s'] = es
    J['kit'] = K
    for i, n in enumerate(order): P[n]['z'] = i
    J['views']['front']['order'] = order; J['views']['side']['order'] = order
    json.dump(J, open(os.path.join(OUT, cid + '_rig.json'), 'w'), indent=1)
    summary.append('%-34s %2d parts (+%2d kit)  %s' % (cid, len(order), sum(1 for n in order if 'k' in P[n]), '; '.join(note) or 'emotes'))

# survey sheet: every townsperson head at 3x with its interior ink blobs numbered (to fill tools/faces.json by eye)
if survey:
    S = 3; W = sum(h.shape[1] * S + 20 for _, h, _ in survey); Hh = max(h.shape[0] for _, h, _ in survey) * S + 30
    sh = Image.new('RGB', (W, Hh), (214, 226, 200)); d = ImageDraw.Draw(sh); x = 10
    for cid, him, B in survey:
        im = Image.fromarray(him, 'RGBA').resize((him.shape[1] * S, him.shape[0] * S), Image.NEAREST); sh.paste(im, (x, 24), im); d.text((x, 4), cid[:22], fill=(0, 0, 0))
        for i, b in enumerate(B):
            d.rectangle([x + b[0] * S, 24 + b[1] * S, x + b[2] * S, 24 + b[3] * S], outline=(230, 30, 30)); d.text((x + b[2] * S + 1, 24 + b[1] * S - 4), str(i), fill=(20, 60, 230))
        x += him.shape[1] * S + 20
    sh.save(os.path.join(OUT, 'faces_survey.png'))
for r in report: print('%-34s parts %2d  reused %2d  height %.0f  leg_len %s  tail %s' % r)
print('\n'.join(summary))
print('atlas', AW, AH, 'used rows', int(sky.max()), 'distinct drawings', len(cells), '(31 kit cells)')
print('REST POSE vs pose image:', 'ALL %d IDENTICAL' % len(NAMES) if not bad else 'DIFFERENT: %s' % bad)
sys.exit(1 if bad else 0)
