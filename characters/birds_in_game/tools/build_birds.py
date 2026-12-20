#!/usr/bin/env python3
"""Build the 20 bird rigs (agent_birds) into one atlas and one json for the game.

usage: python3 -I tools/build_birds.py [TEMPLATE]      (TEMPLATE = /tmp/map/publish/next/m25.html: today's bird sprites are measured from it)
writes rig/birds_atlas.png, rig/birds_rigs.json, rig/rest_sheet.png (every rig at rest, composed from the atlas by the same maths as the game)

Nothing is drawn. Every part is the bird agent's PNG; its grey is mapped onto the game's ink and paper colours (as today's bird cells are).
Rig format = paper_rig.js: parts {uv, pivot, parent, attach, flip_x}, origin at the root pivot, ground_y, height, bounds.
"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = '/tmp/map/agent_birds'
TEMPLATE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/map/publish/next/m25.html'
INK = np.array([26, 26, 26], float); PAPER = np.array([252, 250, 244], float)     # SK_INK, SK_PAPER as the bird cells are painted today
SRC_INK = 21.0; SRC_PAPER = 244.0                                                 # the parts' own ink and paper (luma)
AW = 1024; GUT = 2


def recolour(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    lum = a[..., :3] @ np.array([0.299, 0.587, 0.114])
    d = np.clip((SRC_PAPER - lum) / (SRC_PAPER - SRC_INK), 0, 1)[..., None]
    rgb = PAPER + (INK - PAPER) * d
    out = np.dstack([rgb, a[..., 3:]]).round().astype(np.uint8)
    return out


def sprite_heights():
    """today's sprite of each bird: silhouette height and width in 256 px cells (the plane is 0.6 units for 256 px)"""
    html = open(TEMPLATE, encoding='utf-8').read()
    m = re.search(r'const BIRD_ATLAS="data:image/png;base64,([^"]+)"', html)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
    a = np.asarray(im)[..., 3]
    out = []
    for k in range(20):
        c = a[(k // 5) * 256:(k // 5) * 256 + 256, (k % 5) * 256:(k % 5) * 256 + 256] > 12
        ys = np.where(c.any(1))[0]; xs = np.where(c.any(0))[0]
        out.append(dict(h=int(ys[-1] - ys[0] + 1), bottom=int(ys[-1]), w=int(xs[-1] - xs[0] + 1)))
    im.save(os.path.join(HERE, 'rig', 'sprites_today.png'))
    return out


def main():
    index = json.load(open(os.path.join(SRC, 'index.json')))
    today = sprite_heights()
    cells = {}      # file -> rgba array
    birds = []
    for e in index:
        J = json.load(open(os.path.join(SRC, e['json'])))
        d = os.path.dirname(os.path.join(SRC, e['json']))
        for nm, p in J['parts'].items():
            f = os.path.join(d, p['file'])
            if f not in cells: cells[f] = recolour(Image.open(f))
            assert cells[f].shape[1] == p['size'][0] and cells[f].shape[0] == p['size'][1], (f, p['size'])
        birds.append((e, J, d))
    # shelf packing, tallest first
    order = sorted(cells, key=lambda f: -cells[f].shape[0])
    pos = {}; x = y = GUT; rowh = 0
    for f in order:
        h, w = cells[f].shape[:2]
        if x + w + GUT > AW: x = GUT; y += rowh + GUT; rowh = 0
        pos[f] = (x, y); x += w + GUT; rowh = max(rowh, h)
    used = y + rowh + GUT
    AH = 1
    while AH < used: AH *= 2
    atlas = np.zeros((AH, AW, 4), np.uint8); atlas[..., :3] = PAPER.astype(np.uint8)
    for f, (x, y) in pos.items():
        h, w = cells[f].shape[:2]; atlas[y:y + h, x:x + w] = cells[f]
    # colour under fully transparent pixels: paper, so linear filtering never pulls a dark fringe in from nowhere
    Image.fromarray(atlas).save(os.path.join(HERE, 'rig', 'birds_atlas.png'), optimize=True)

    rigs = []
    for e, J, d in birds:
        k = e['bird_index']; P = J['parts']
        root = [n for n, p in P.items() if p['parent'] is None]; assert root == ['body'], root

        def box(n):
            p = P[n]; return p['sheet_box']['x'] + p['rest_offset_from_sheet']['dx'], p['sheet_box']['y'] + p['rest_offset_from_sheet']['dy']
        rx, ry = box('body'); rpx, rpy = rx + P['body']['joint_local']['x'], ry + P['body']['joint_local']['y']
        parts = {}; x0 = y0 = 1e9; x1 = y1 = -1e9; ink_top = 1e9; ink_bot = -1e9
        for n in J['draw_order']:
            p = P[n]; f = os.path.join(d, p['file']); ax, ay = pos[f]; w, h = p['size']
            bx, by = box(n)
            q = dict(uv=[ax, ay, w, h], pivot=[p['joint_local']['x'], p['joint_local']['y']], parent=p['parent'])
            if p['parent']:
                px, py = box(p['parent']); q['attach'] = [bx + p['joint_local']['x'] - px, by + p['joint_local']['y'] - py]
            else: q['attach'] = None
            if p['flip_x']: q['flip_x'] = True
            parts[n] = q
            al = cells[f][..., 3] > 12
            if p['flip_x']: al = al[:, ::-1]
            ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]
            x0 = min(x0, bx + xs[0] - rpx); x1 = max(x1, bx + xs[-1] + 1 - rpx)
            ink_top = min(ink_top, by + ys[0] - rpy); ink_bot = max(ink_bot, by + ys[-1] + 1 - rpy)
        M = J['motion']; A = J['anim']
        f = {'right': 1, 'left': -1, 'front': 0}[J['facing']]
        wings = [[n, deg] for n, deg in M['wing_raise_deg'].items()]
        assert all(n in parts for n, _ in wings)
        head = 'head' if 'head' in parts else None
        assert (A['head'] == 'fused') == (head is None)
        b = dict(legL='leg_left', legR='leg_right', head=head, wings=wings, lift=M['leg_lift_px'],
                 peck=M['head_peck_deg'] if head else 8 * (f or 1),      # fused: the pose test tips the whole body 8 degrees (tools/rig.py test_pose)
                 bob=M['head_bob_px'] or 0, faces=f, fly=A['fly'])
        H = today[k]['h'] * 0.6 / 256
        rig = dict(id='bird_%02d_%s' % (k, J['character']), spec=1, atlas=dict(file='birds_atlas.png', w=AW, h=AH), ground_y=ink_bot,
                   height=ink_bot - ink_top, bounds=[x0, ink_top, x1, ink_bot], parts=parts, views=dict(front=dict(order=J['draw_order'])), bird=b)
        rigs.append(dict(rig=rig, H=round(H, 4), today_px=today[k]['h'], sheet_px=J['standing_height_px']))
    json.dump(rigs, open(os.path.join(HERE, 'rig', 'birds_rigs.json'), 'w'), separators=(',', ':'))
    print('atlas', AW, 'x', AH, 'rows used', used, 'cells', len(cells), 'png bytes', os.path.getsize(os.path.join(HERE, 'rig', 'birds_atlas.png')))
    for r in rigs:
        print('%-26s rig px %5.0f  today px %3d  scale %.3f  H %.3f units  parts %d' % (r['rig']['id'], r['rig']['height'], r['today_px'], r['today_px'] / r['rig']['height'], r['H'], len(r['rig']['parts'])))
    rest_sheet(rigs, atlas)


def rest_sheet(rigs, atlas):
    """compose every rig at rest from the atlas, with paper_rig.js's placement maths (no rotation): a check on uv, pivot, attach and flips"""
    A = Image.fromarray(atlas); tiles = []
    for r in rigs:
        R = r['rig']; b = R['bounds']; W = int(b[2] - b[0]) + 8; Hh = int(b[3] - b[1]) + 8
        im = Image.new('RGBA', (W, Hh), (214, 224, 200, 255)); org = {}
        def origin(n):
            if n in org: return org[n]
            p = R['parts'][n]
            if p['parent'] is None: o = (-p['pivot'][0], -p['pivot'][1])
            else:
                po = origin(p['parent']); o = (po[0] + p['attach'][0] - p['pivot'][0], po[1] + p['attach'][1] - p['pivot'][1])
            org[n] = o; return o
        for n in R['views']['front']['order']:
            p = R['parts'][n]; x, y, w, h = p['uv']; c = A.crop((x, y, x + w, y + h))
            if p.get('flip_x'): c = c.transpose(Image.FLIP_LEFT_RIGHT)
            o = origin(n); im.alpha_composite(c, (int(round(o[0] - b[0])) + 4, int(round(o[1] - b[1])) + 4))
        tiles.append(im)
    W = max(t.width for t in tiles); Hh = max(t.height for t in tiles)
    sheet = Image.new('RGBA', (W * 10, Hh * 2), (214, 224, 200, 255))
    for i, t in enumerate(tiles): sheet.paste(t, ((i % 10) * W + (W - t.width) // 2, (i // 10) * Hh + Hh - t.height))
    sheet.convert('RGB').save(os.path.join(HERE, 'rig', 'rest_sheet.png'))


main()
