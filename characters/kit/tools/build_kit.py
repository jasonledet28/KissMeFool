#!/usr/bin/env python3
"""Adapt the kit library (lib/) to the rigged characters: one kit atlas, appended to both part atlases, and every rig json extended with
swappable kit parts (hidden until the animation shows them) plus a `kit` block of per-character numbers.

usage: python3 -I tools/build_kit.py      (reads lib/, /tmp/map/agent_rig_all/rig; writes rig/<name>_rig.json, rig/all_atlas_kit.png,
                                           rig/rabbit_atlas_kit.png, rig/kit_atlas.png, kit_sheet.png)
Adaptations of the owner's drawings (allowed: "edit as needed"): scaled; ink re-weighted to the characters' 3 px line; arms and hands filled
with the characters' paper; an arm tube separated from its ball hand; the straight tube lengthened by repeating its middle rows; mirrored
for the other side; eyes and mouths taken out of the circle faces. Nothing is redrawn.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.join(HERE, 'lib'); SRC = '/tmp/map/agent_rig_all/rig'; OUT = os.path.join(HERE, 'rig'); os.makedirs(OUT, exist_ok=True)
MAN = {it['name']: it for it in json.load(open(os.path.join(LIB, 'manifest.json')))['items']}
PAPER = np.array((250, 245, 236), np.float32); INK = np.array((14, 12, 10), np.float32)
SS = 4; PAD = 3; KIT_STROKE = 5.0      # the kit's own line weight, native px (measured)
ARM_S = 0.61       # kit tube 25 px wide -> the characters' 15.2 px arm; the 5 px line becomes 3.05 px = the characters' ink
HAND_S = 0.46      # kit hands are drawn large next to the ball; at this scale a hand is about the size of the characters' own (36 px)
FACE_S = 0.5       # eye spacing 40 px in the kit faces -> 20 px, the usual spacing on the heads; fine-tuned per head at run time
EMOTE_S = 0.5
LINE = 3.0         # the characters' line weight in the part atlas

def load(name):
    it = MAN[name]; a = np.asarray(Image.open(os.path.join(LIB, it['file'])).convert('RGBA'), np.float32)
    al = a[..., 3] / 255; w = np.clip((PAPER[0] - a[..., 0]) / (PAPER[0] - 10), 0, 1)
    ink = al * w if it['filled'] else al
    return ink, np.clip(al - ink, 0, 1), it

def render(ink, inside, scale, line=None, fill_closed=False, grow=0.0):
    """native float masks -> RGBA at `scale`, the line re-weighted to `line` px, antialiased. Returns image and the offset of native (0,0)."""
    h, w = ink.shape; W = int(np.ceil(w * scale)) + 2 * PAD; H = int(np.ceil(h * scale)) + 2 * PAD
    def up(m):
        im = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((max(1, round(w * scale * SS)), max(1, round(h * scale * SS))), Image.LANCZOS)
        c = np.zeros((H * SS, W * SS), np.float32); a = np.asarray(im, np.float32) / 255
        c[PAD * SS:PAD * SS + a.shape[0], PAD * SS:PAD * SS + a.shape[1]] = a; return c
    B = up(ink) > 0.5; I = up(inside) > 0.5
    d = ((line or 0) - KIT_STROKE * scale) / 2 * SS if line else 0
    d += grow * SS
    if d > 0.3: B2 = ndi.distance_transform_edt(~B) <= d
    else: B2 = B
    if fill_closed: I = I | ndi.binary_fill_holes(B2)
    I = (I | (B2 & ~B)) & ~B2 if not fill_closed else I & ~B2
    if not fill_closed and not inside.any(): I[:] = False
    box = lambda m: m.reshape(H, SS, W, SS).mean((1, 3))
    a_ink = box(B2.astype(np.float32)); a_in = box(I.astype(np.float32))
    al = np.clip(a_ink + a_in, 0, 1); wgt = np.where(al > 0, a_ink / np.maximum(al, 1e-6), 0)[..., None]
    out = np.zeros((H, W, 4), np.float32); out[..., :3] = INK * wgt + PAPER * (1 - wgt); out[..., 3] = al * 255
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)

cells = {}    # name -> dict(img, pivot, + extra points) in atlas px of the cell
def cell(name, img, pivot, **pts): cells[name] = dict(img=img, pivot=[float(pivot[0]), float(pivot[1])], **{k: [float(v[0]), float(v[1])] for k, v in pts.items()})
pt = lambda p, s: (p[0] * s + PAD, p[1] * s + PAD)

# ---- arms (masters are the screen-right arm) ----
# straight tube: turned upright (shoulder up), lengthened to the characters' arm (53 px shoulder to wrist) by repeating its middle rows
ink, ins, it = load('tube_straight_a')
ang = np.degrees(np.arctan2(it['wrist'][0] - it['pivot'][0], it['wrist'][1] - it['pivot'][1]))      # axis off vertical
ink = np.clip(ndi.rotate(ink, -ang, reshape=True, order=3), 0, 1); ins = np.clip(ndi.rotate(ins, -ang, reshape=True, order=3), 0, 1)
solid = (ink + ins) > 0.5; ys, xs = np.where(solid); top, bot = ys.min(), ys.max()
half = it['tube_half_width'] if False else (solid[(top + bot) // 2].sum() / 2)
bot_full = max(y for y in range(top, bot + 1) if solid[y].sum() > 1.6 * half)          # the last full-width row: the wrist cut
need = int(round(53 / ARM_S - (bot_full - (top + half)))); mid = (top + bot) // 2
ink = np.insert(ink, [mid] * need, ink[mid], axis=0); ins = np.insert(ins, [mid] * need, ins[mid], axis=0)
cxm = np.where(solid[mid])[0].mean()
cell('arm_straight', render(ink, ins, ARM_S, LINE), pt((cxm, top + half), ARM_S), wrist=pt((cxm, bot_full + need), ARM_S))
# bent tube: the kit's right-hand bent arm, mirrored: shoulder up, elbow outward when the forearm is raised
ink, ins, it = load('tube_bent_a')
cell('arm_bent', render(ink, ins, ARM_S, LINE), pt(it['pivot'], ARM_S), wrist=pt(it['wrist'], ARM_S), elbow=pt(it['elbow'], ARM_S))
# the extended arm that ends in a pointing hand: one piece, as drawn
ink, ins, it = load('arm_extended_point')
cell('arm_point', render(ink, ins, ARM_S, LINE), pt(it['pivot'], ARM_S))
# ---- hands ----
for nm in ('wave', 'open', 'thumbs_up'):
    ink, ins, it = load('hand_' + nm)
    cell('hand_' + nm, render(ink, ins, HAND_S, LINE), pt(it['pivot'], HAND_S))
hw = MAN['hand_wave']
for nm in ('wave_lines_top', 'wave_lines_bottom'):
    ink, ins, it = load(nm)
    rel = [(it['kit_xy'][0] + it['pivot'][0] - hw['kit_xy'][0]) * HAND_S + PAD, (it['kit_xy'][1] + it['pivot'][1] - hw['kit_xy'][1]) * HAND_S + PAD]
    cell(nm, render(ink, ins, HAND_S, 2.4), pt(it['pivot'], HAND_S), in_hand=rel)
# ---- face features (line only) ----
EYES = {'closed': 'eye_closed_arc', 'happy': 'eye_happy_arc', 'squint': 'eye_squint'}
for k, src in EYES.items():
    for sd in 'LR':
        ink, ins, it = load('%s_%s' % (src, sd)); cell('eye_%s_%s' % (k, sd), render(ink, ins, FACE_S, 2.6), pt(it['pivot'], FACE_S))
# mouths come from the circle faces (drawn in proportion to the eyes); the small o is the detail drawing
MOUTHS = {'smile': ('smile_mouth', 'c'), 'open': ('open_happy_mouth', 't'), 'oh': ('surprised_mouth', 'c'), 'sad': ('sad_mouth', 'c'), 'laugh': ('laughing_mouth', 't'),
          'o': ('mouth_small_o', 'c')}
for k, (src, anchor) in MOUTHS.items():
    ink, ins, it = load(src); sc = FACE_S * (0.62 if k == 'o' else 1)
    piv = it['pivot'] if anchor == 'c' else [it['pivot'][0], 4]            # 't': hung from its top edge (the own mouth line)
    cell('mouth_' + k, render(ink, ins, sc, 2.6), pt(piv, sc))
# a patch of the head's own paper, to cover a drawn eye or mouth (scaled per feature)
yy, xx = np.mgrid[:16 * SS, :16 * SS]; rr = np.hypot((xx - 8 * SS + .5) / (6.5 * SS), (yy - 8 * SS + .5) / (6.5 * SS)) ** 1.0
m = ((np.abs(xx - 8 * SS + .5) / (6.5 * SS)) ** 4 + (np.abs(yy - 8 * SS + .5) / (6.5 * SS)) ** 4 <= 1).astype(np.float32).reshape(16, SS, 16, SS).mean((1, 3))
pimg = np.zeros((16, 16, 4), np.uint8); pimg[..., :3] = PAPER; pimg[..., 3] = (m * 255 + .5).astype(np.uint8)
cell('patch', pimg, (8, 8)); PATCH_SOLID = 13.0     # px of the 16 px cell that are solid paper
# ---- emotes: the extras, closed shapes filled with paper so they read against trees and brick ----
EMOTES = {'exclaim': True, 'question': True, 'heart': True, 'star': True, 'zzz': False, 'drops': True, 'burst': False, 'puff': True, 'swoosh': False, 'speed_lines': False}
for k, fc in EMOTES.items():
    ink, ins, it = load('extra_' + k); cell('em_' + k, render(ink, ins, EMOTE_S, LINE, fill_closed=fc), pt(it['pivot'], EMOTE_S))

# ---- pack the kit atlas (512 wide) ----
KW = 512; G = 4; uv = {}; x = y = sh = 0
for k in sorted(cells, key=lambda k: -cells[k]['img'].shape[0]):
    h, w = cells[k]['img'].shape[:2]
    if x + w + G > KW: x = 0; y += sh + G; sh = 0
    uv[k] = [x, y, w, h]; x += w + G; sh = max(sh, h)
KH = y + sh; assert KH <= 512, KH
kit = np.zeros((512, KW, 4), np.uint8)
for k, (ux, uy, w, h) in uv.items(): kit[uy:uy + h, ux:ux + w] = cells[k]['img']
Image.fromarray(kit, 'RGBA').save(os.path.join(OUT, 'kit_atlas.png'))
# the two part atlases, each with the kit to its right (x offset 512); sizes stay powers of two
KX = 512
def widen(src, H):
    a = np.array(Image.open(os.path.join(SRC, src)).convert('RGBA')); c = np.zeros((H, 1024, 4), np.uint8)
    c[:a.shape[0], :a.shape[1]] = a; c[:512, KX:KX + KW] = kit; return c
Image.fromarray(widen('all_atlas.png', 1024), 'RGBA').save(os.path.join(OUT, 'all_atlas_kit.png'), optimize=True)
Image.fromarray(widen('rabbit_atlas.png', 512), 'RGBA').save(os.path.join(OUT, 'rabbit_atlas_kit.png'), optimize=True)

# ---- per character ----
# faces: which interior ink blobs of the head are the eyes and the mouth (indices into the blob list printed by --survey; looked at by eye).
# eyes: [left blobs], [right blobs]; mouth: [blobs] or None. A head not listed gets no face swap (reason in README).
FACE = {
    'rabbit': ([3], [4], None), 'man_with_hat': ([2], [3], [6]), 'cat': ([0], [1], None), 'ghost': ([0], [1], None),
    'princess': ([0], [1], [2]), 'girl_with_flower': ([0, 1], [2, 3], [5]),
    'curly_girl': ([1], [0], [2]), 'striped_kid': ([0], [1], [2]), 'dog': ([0], [1], None), 'duck': ([0], [1], None),
    'star_head': ([1], [0], [3]), 'cowboy': ([2], [3], [5]), 'bear': ([2], [3], None),
}
PLAIN_ARMS = ['rabbit', 'man_with_hat', 'cat', 'princess', 'girl_with_flower', 'curly_girl', 'hoodie_kid', 'dog', 'mushroom', 'star_head', 'cowboy', 'alien', 'bear']
ALL = "rabbit man_with_hat cat ghost robot princess girl_with_flower curly_girl striped_kid hoodie_kid dog mushroom duck astronaut star_head skeleton cowboy alien bear".split()

def blobs(im):
    lum = im[..., :3].mean(2); ink = (im[..., 3] > 128) & (lum < 110); lab, k = ndi.label(ink); out = []
    for i, s in enumerate(ndi.find_objects(lab)):
        ar = int((lab[s] == i + 1).sum())
        if 3 <= ar <= 400:
            soft = ndi.binary_dilation(lab[s[0].start - 2:s[0].stop + 2, s[1].start - 2:s[1].stop + 2] == i + 1, iterations=2)
            out.append([s[1].start, s[0].start, s[1].stop, s[0].stop])
    return out

summary = []
for cid in ALL:
    J = json.load(open(os.path.join(SRC, cid + '_rig.json'))); P = J['parts']; order = list(J['views']['front']['order'])
    at = np.array(Image.open(os.path.join(SRC, J['atlas']['file'])).convert('RGBA'))
    J['atlas'] = dict(file=('rabbit' if cid == 'rabbit' else 'all') + '_atlas_kit.png', w=1024, h=512 if cid == 'rabbit' else 1024)
    K = {}; note = []
    def part(name, cellname, parent, attach, flip=False, kz=0.5, pivot=None):
        ux, uy, w, h = uv[cellname]; pv = list(pivot or cells[cellname]['pivot'])
        if flip: pv[0] = w - pv[0]
        P[name] = dict(uv=[ux + KX, uy, w, h], pivot=pv, parent=parent, attach=[float(attach[0]), float(attach[1])], z=-1, k=kz, **({'flip_x': True} if flip else {}))
        return name
    head = J['roles'].get('head', 'body')
    # rest origin of each part in rig px (to place things above the whole character)
    def origin(n):
        q = P[n]
        if q['parent'] is None: return -np.array(q['pivot'])
        return origin(q['parent']) + np.array(q['attach']) - np.array(q['pivot'])
    # ---- face ----
    if cid in FACE:
        hx, hy, hw_, hh = P[head]['uv']; B = blobs(at[hy:hy + hh, hx:hx + hw_]); eL, eR, mo = FACE[cid]
        box = lambda ids: [min(B[i][0] for i in ids), min(B[i][1] for i in ids), max(B[i][2] for i in ids), max(B[i][3] for i in ids)]
        bl, br = box(eL), box(eR); cl = [(bl[0] + bl[2]) / 2, (bl[1] + bl[3]) / 2]; cr = [(br[0] + br[2]) / 2, (br[1] + br[3]) / 2]
        assert cl[0] < cr[0], cid
        fs = round((cr[0] - cl[0]) / 40 / FACE_S, 3)
        face = dict(fs=fs, eyes=True, mouth=bool(mo), kinds=list(EYES), mouths=list(MOUTHS) if mo else [])
        new = []
        for sd, b, c in (('L', bl, cl), ('R', br, cr)):
            new.append(part('k_pe' + sd, 'patch', head, c, kz=0.3)); face['pe' + sd] = [round((b[2] - b[0] + 4.5) / PATCH_SOLID, 3), round((b[3] - b[1] + 4.5) / PATCH_SOLID, 3)]
            for k in EYES: new.append(part('k_e%s_%s' % (sd, k), 'eye_%s_%s' % (k, sd), head, c, kz=0.6))
        if mo:
            b = box(mo); c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
            new.append(part('k_pm', 'patch', head, c, kz=0.3)); face['pm'] = [round((b[2] - b[0] + 4.5) / PATCH_SOLID, 3), round((b[3] - b[1] + 4.5) / PATCH_SOLID, 3)]
            for k, (src, anchor) in MOUTHS.items(): new.append(part('k_m_' + k, 'mouth_' + k, head, c if anchor == 'c' else [c[0], b[1]], kz=0.6))
        i = order.index(head) + 1; order[i:i] = new; K['face'] = face
        note.append('eyes' + (' + mouth' if mo else ' (no mouth swap)'))
    else: note.append('no face swap')
    # ---- arms ----
    if cid in PLAIN_ARMS:
        new = []; arms = {}
        for sd, role, hrole, flip in (('R', 'armR', 'handR', False), ('L', 'armL', 'handL', True)):
            own = P[J['roles'][role]]; oh = P[J['roles'][hrole]]
            ln = float(np.hypot(oh['attach'][0] - own['pivot'][0], oh['attach'][1] - own['pivot'][1])); kk = round(ln / 53.0, 3)
            hang = float(np.degrees(np.arctan2(oh['attach'][0] - own['pivot'][0], oh['attach'][1] - own['pivot'][1])))     # the own arm's lean off straight down
            arms[sd] = dict(k=kk, own=J['roles'][role], hang=round(hang, 1))
            for arm in ('arm_straight', 'arm_bent', 'arm_point'):
                an = part('k_%s_%s' % (arm, sd), arm, own['parent'], own['attach'], flip=flip, kz=0.25); new.append(an)
                if arm == 'arm_point': continue
                w = uv[arm][2]; wr = list(cells[arm]['wrist']); wr[0] = w - wr[0] if flip else wr[0]
                for hnd in (('wave', 'open', 'thumbs_up') if arm == 'arm_bent' else ('wave',)):
                    hn = part('k_h_%s_%s_%s' % (hnd, arm[4:], sd), 'hand_' + hnd, an, wr, flip=flip, kz=0.5); new.append(hn)
                    if hnd == 'wave':
                        for ln_ in ('wave_lines_top', 'wave_lines_bottom'):
                            rel = list(cells[ln_]['in_hand']); rel[0] = uv['hand_wave'][2] - rel[0] if flip else rel[0]
                            new.append(part('k_%s_%s_%s' % (ln_[5:], arm[4:], sd), ln_, hn, rel, flip=flip, kz=0.7))
        i = max(order.index(J['roles']['armR']), order.index(J['roles']['armL'])) + 1; order[i:i] = new; K['arms'] = arms
        note.append('arms + hands (scale %.2f)' % arms['R']['k'])
    else: note.append('no kit arms')
    # ---- emotes: beside the top of the head ----
    ho = origin(head); top = J['bounds'][1]; hw2 = P[head]['uv'][2]
    ex, ey = hw2 * 0.5 + 54, (top - ho[1]) - 4.0                       # no face found: beside the very top
    if cid in FACE: ey = max(ey, (cl[1] + cr[1]) / 2 - 31)              # beside the top of the face (clear of long ears; beside a hat or crown)
    new = [part('k_em_' + k, 'em_' + k, head, [ex, ey], kz=0.9) for k in EMOTES]
    order.extend(new); K['emotes'] = list(EMOTES); K['em_hide'] = round(float(P[head]['uv'][3] * 0.5 - ey), 1)
    J['kit'] = K
    for i, n in enumerate(order): P[n]['z'] = i
    J['views']['front']['order'] = order; J['views']['side']['order'] = order
    json.dump(J, open(os.path.join(OUT, cid + '_rig.json'), 'w'), indent=1)
    summary.append('%-17s %2d parts (+%2d kit)  %s' % (cid, len(order), sum(1 for n in order if 'k' in P[n]), '; '.join(note)))
print('kit atlas %dx%d used, %d cells' % (KW, KH, len(cells))); print('\n'.join(summary))
json.dump({k: dict(uv=uv[k], **{a: b for a, b in cells[k].items() if a != 'img'}) for k in cells}, open(os.path.join(OUT, 'kit_cells.json'), 'w'), indent=1)
# sheet of the adapted cells, 3x, on green
big = Image.new('RGBA', (KW * 3, KH * 3), (150, 170, 150, 255)); big.alpha_composite(Image.fromarray(kit[:KH], 'RGBA').resize((KW * 3, KH * 3), Image.NEAREST))
d = ImageDraw.Draw(big)
for k, (ux, uy, w, h) in uv.items():
    px, py = (ux + cells[k]['pivot'][0]) * 3, (uy + cells[k]['pivot'][1]) * 3; d.ellipse([px - 3, py - 3, px + 3, py + 3], outline=(230, 30, 30, 255))
    if 'wrist' in cells[k]: px, py = (ux + cells[k]['wrist'][0]) * 3, (uy + cells[k]['wrist'][1]) * 3; d.ellipse([px - 3, py - 3, px + 3, py + 3], outline=(30, 60, 230, 255))
big.convert('RGB').save(os.path.join(HERE, 'kit_sheet.png'))
