#!/usr/bin/env python3
"""Read the starting layout out of a built game and (re)build the layout tool around it.

usage: python3 extract_layout.py [BUILT_PAGE] [TEMPLATE_NAME]
  BUILT_PAGE     the built game (default /tmp/map/publish/next/final44/park_index.html)
  TEMPLATE_NAME  the template it was built from, for the version stamp (default m45.html)
Writes work/layout_data.json (the data) and tool/index.html (the tool, one self-contained page).
       python3 extract_layout.py --tool-only   rebuilds tool/index.html from tool_src.html and the saved data (no browser).
Everything is read from the running game in headless Chrome, so a newer build only needs this one command."""
import sys, os, re, json, io, base64, hashlib, math
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/map/publish/next/final44/park_index.html'
TPL = sys.argv[2] if len(sys.argv) > 2 else 'm45.html'
MAP_PNG = '/tmp/map/fix_ui/map_cut.png'
WALLS = '/tmp/map/agent_graffiti/work/walls_probed.json'
STICKER_NAMES = '/tmp/map/agent_graffiti/atlas.json'
ART = '/tmp/map/agent_art_buildings'
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])


def webp_uri(im, q=82):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def icon_from_file(path, maxpx, key_blue=False, crop=None):
    im = Image.open(path).convert('RGBA')
    if crop: im = im.crop(crop)
    if key_blue:   # the school drawing sits on a flat blue card: make the blue see-through
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                if b > 150 and r < 110 and g < 120: px[x, y] = (0, 0, 0, 0)
    bb = im.getbbox()
    if bb: im = im.crop(bb)
    s = min(1, maxpx / max(im.size)); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    return {'uri': webp_uri(im, 86), 'w': im.width, 'h': im.height}


def icon_keyed(path, maxpx):
    """a drawing on a flat card: the card colour, reached from the edges, becomes see-through"""
    from PIL import ImageDraw
    im = Image.open(path).convert('RGBA'); w, h = im.size
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (0, h // 2), (w - 1, h // 2), (w // 2, h - 1)]:
        if im.getpixel(p)[3]: ImageDraw.floodfill(im, p, (0, 0, 0, 0), thresh=40)
    bb = im.getbbox()
    if bb: im = im.crop(bb)
    s = min(1, maxpx / max(im.size)); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    return {'uri': webp_uri(im, 86), 'w': im.width, 'h': im.height}


def main():
    html = open(PAGE, encoding='utf-8').read()
    sha = hashlib.sha256(html.encode('utf-8')).hexdigest()
    m = re.search(r'const GT_AW=(\d+), GT_AH=(\d+), GT_R=(\[\[.*?\]\]);', html)
    arg = {'GT_AW': int(m.group(1)), 'GT_AH': int(m.group(2)), 'GT_R': json.loads(m.group(3))} if m else {'GT_AW': 1, 'GT_AH': 1, 'GT_R': []}
    del html
    with sync_playwright() as pw:
        b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 800, 'height': 600}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + PAGE); pg.wait_for_timeout(1500); pg.evaluate("typeof begin==='function'&&begin()"); pg.wait_for_timeout(2500)
        D = pg.evaluate(open(os.path.join(HERE, 'extract_page.js')).read(), arg); b.close()
    if errs: print('page errors while reading the game:', errs[:3])
    K, I, items = D['K'], D['icons'], D['items']
    name = os.path.basename(os.path.dirname(PAGE)) or os.path.basename(PAGE)
    D['build'] = {'name': name, 'template': TPL, 'sha256': sha[:16], 'page': PAGE}

    # ---- blank side walls (probed against the built town by the graffiti agent), checked against this build's buildings
    lots = D['lots']; walls = []
    def lot_edge_ok(w):
        if w['lot'] >= len(lots): return False
        x, z, lw, ld = lots[w['lot']][:4]
        if w['axis'] == 'z': return abs(abs(w['c'] - z) - ld / 2) < 0.5 and w['a0'] >= x - lw / 2 - 0.5 and w['a1'] <= x + lw / 2 + 0.5
        return abs(abs(w['c'] - x) - lw / 2) < 0.5 and w['a0'] >= z - ld / 2 - 0.5 and w['a1'] <= z + ld / 2 + 0.5
    stale = 0
    if os.path.exists(WALLS):
        for w in json.load(open(WALLS)):
            if not lot_edge_ok(w): stale += 1; continue
            g = w.get('probe', {}).get('g') or [0]
            walls.append({'axis': 0 if w['axis'] == 'z' else 1, 'sign': w['sign'], 'c': w['c'], 'a0': w['a0'], 'a1': w['a1'], 'lot': w['lot'], 'kind': w['kind'], 'faces': w.get('faces', ''), 'ht': w.get('h', 8)})
    def find_wall(axis, c, a, make=None):
        for i, w in enumerate(walls):
            if w['axis'] == axis and abs(w['c'] - c) < 0.45 and w['a0'] - 0.3 <= a <= w['a1'] + 0.3: return i
        if make: walls.append(make); return len(walls) - 1
        return None
    SIDE = {(0, -1): 'north', (0, 1): 'south', (1, -1): 'west', (1, 1): 'east'}
    KIND = {'shop': 'shop building', 'flat': 'flats', 'row': 'rowhouse', 'elev': 'elevator building'}

    # ---- wall paintings
    for M in D.pop('murals'):
        wi = find_wall(M['axis'], M['c'], M['a'], {'axis': M['axis'], 'sign': M['sign'], 'c': M['c'], 'a0': M['a'] - M['w'] / 2 - 0.2, 'a1': M['a'] + M['w'] / 2 + 0.2, 'lot': -1, 'kind': 'row', 'faces': 'street', 'ht': M['h'] + 1})
        walls[wi]['mural'] = 1
        x, z = (M['a'], M['c']) if M['axis'] == 0 else (M['c'], M['a'])
        items.append({'id': 'mural:%d' % M['n'], 'src': 'mural', 'v': 'm%d' % M['n'], 'x': x, 'z': z, 'wall': wi, 'w': M['w'], 'h': M['h']})
    # ---- sticker pieces: on a wall, or on a piece of street furniture
    furn = [it for it in items if it['src'] == 'furn']
    for qi, q in enumerate(D.pop('quads')):
        it = {'id': 'graf:%d' % qi, 'src': 'graf', 'v': 'g%d' % q['pi'], 'x': q['x'], 'z': q['z'], 'w': q['w'], 'h': q['h'], 'hgt': q['hgt'], 'ax': q['axis'], 'sg': q['sign']}
        wi = find_wall(q['axis'], q['c'], q['a'])
        if wi is None:
            near = min(furn, key=lambda f: math.hypot(f['x'] - q['x'], f['z'] - q['z'])) if furn else None
            if near and math.hypot(near['x'] - q['x'], near['z'] - q['z']) < 0.8: it['on'] = near['id']
            else:   # a wall that was not in the probed list: add it so the piece has a home
                wi = find_wall(q['axis'], q['c'], q['a'], {'axis': q['axis'], 'sign': q['sign'], 'c': q['c'], 'a0': q['a'] - 2.5, 'a1': q['a'] + 2.5, 'lot': -1, 'kind': 'row', 'faces': 'gap', 'ht': 8})
        if wi is not None: it['wall'] = wi
        items.append(it)
    for i, w in enumerate(walls):
        w['name'] = '%s wall of %s' % (SIDE[(w['axis'], w['sign'])], KIND.get(w['kind'], 'a building')) + (' (lot %d)' % w['lot'] if w['lot'] >= 0 else '')
        for k in ('c', 'a0', 'a1', 'ht'): w[k] = round(w[k], 3)
    D['walls'] = walls

    # ---- chalk drawings (flat on the ground: placed by middle, up angle and size) and crosswalks
    CK=D.pop('chalk',None)
    if CK:
        D['chalk_names']=CK['names']
        for i,q in enumerate(CK['list']):
            pi,cx,cz,up,w,h,lift=q
            items.append({'id':'chalk:%d'%i,'src':'chalk','v':'k%d'%pi,'x':round(cx,3),'z':round(cz,3),'up':round(up,4),'w':w,'h':h,'lift':lift})
        for pi,nm in enumerate(CK['names']):
            f='/tmp/map/agent_graffiti/round4/pieces/%s.png'%nm
            if os.path.exists(f):
                im=Image.open(f).convert('RGBA'); s_=min(1,160/max(im.size)); im2=im.resize((max(1,round(im.width*s_)),max(1,round(im.height*s_))),Image.LANCZOS)
                I['k:%d'%pi]={'uri':webp_uri(im2,85),'w':im2.width,'h':im2.height,'asp':im.width/im.height}
    for c in D.pop('cross',None) or []:
        items.append({'id':c['id'],'src':'cross','v':c['t'],'x':c['x'],'z':c['z'],'span':c['span'],'len':c['len'],'n':c['n']})

    # ---- special buildings
    sch, ch = K['SCH'], K['CH']
    items.append({'id': 'special:school', 'src': 'special', 'v': 'school', 'x': round((sch[0] + sch[1]) / 2, 3), 'z': round((sch[2] + sch[3]) / 2, 3), 'rect': [round(v, 3) for v in sch]})
    items.append({'id': 'special:church', 'src': 'special', 'v': 'church', 'x': round((ch[0] + ch[1]) / 2, 3), 'z': round((ch[2] + ch[3]) / 2, 3), 'rect': [round(v, 3) for v in ch]})
    for li, L in enumerate(lots):
        if L[6] in ('fdny', 'factory'): items.append({'id': 'special:' + L[6], 'src': 'special', 'v': L[6], 'x': L[0], 'z': L[1], 'lot': li})
    try:
        I['x:fdny'] = icon_from_file(ART + '/work/tiles/fdny.png', 128); I['x:factory'] = icon_from_file(ART + '/work/tiles/factory.png', 128)
        I['x:church'] = icon_from_file(ART + '/work/tiles/church.png', 128); I['x:school'] = icon_from_file(ART + '/round2/work/p_school.png', 150, key_blue=True, crop=(0, 0, 1570, 420))
    except Exception as e: print('special building pictures not found:', e)

    # ---- characters, birds and the mouse: the rest-pose drawings (on a flat green card, which is made see-through)
    P2, P3 = '/tmp/map/agent_parts2/', '/tmp/map/agent_parts3/people/'
    CAST = {0: '/tmp/map/agent_rabbit_parts/pose.png', 1: P2 + 'curly_girl', 2: P2 + 'man_with_hat', 3: P2 + 'cat', 4: P2 + 'striped_kid', 5: P2 + 'ghost', 6: P3 + 'curly_boy', 7: P2 + 'robot', 8: P2 + 'hoodie_kid',
            9: P2 + 'princess', 10: P2 + 'dog', 11: P2 + 'mushroom', 12: P2 + 'duck', 13: P2 + 'astronaut', 14: P2 + 'star_head', 15: P2 + 'girl_with_flower', 16: P2 + 'skeleton', 17: P2 + 'cowboy', 18: P2 + 'alien', 19: P2 + 'bear',
            20: P3 + 'flower_cloud_girl', 21: P3 + 'robot_tv', 22: P3 + 'cap_boy', 23: P3 + 'flower_face', 24: P3 + 'one_eye', 25: P3 + 'cloud_cry', 26: P3 + 'fish_head', 27: P3 + 'broccoli_head', 28: P3 + 'monster_horns',
            29: P3 + 'planet_head', 30: P3 + 'house_head', 31: P3 + 'hand_head', 32: P3 + 'dinosaur'}
    def pose(path, maxpx):
        for f in ([path] if path.endswith('.png') else [path + '/pose.png', path + '/pose_1x.png']):
            if os.path.exists(f): return icon_keyed(f, maxpx)
        return None
    for ch, path in CAST.items():
        ic = pose(path, 96)
        if ic and 'c:%d' % ch in I: I['c:%d' % ch] = ic
    D['bird_names'] = {}
    import glob
    for d in sorted(glob.glob('/tmp/map/agent_birds/bird_[0-9][0-9]_*')):
        k = int(os.path.basename(d)[5:7]); ic = pose(d, 80); D['bird_names']['b%d' % k] = os.path.basename(d)[8:].replace('_', ' ')
        if ic and 'b:%d' % k in I: I['b:%d' % k] = ic
    ic = pose('/tmp/map/agent_parts3/mice/artist/pose_front.png', 80)
    if ic: I['mouse'] = ic

    # ---- names
    names = {}
    if os.path.exists(STICKER_NAMES):
        r = json.load(open(STICKER_NAMES))['rects']
        for nm, rect in r.items():
            for i, R in enumerate(arg['GT_R']):
                if R == rect: names['g%d' % i] = nm.replace('_', ' ')
    D['sticker_names'] = names

    # ---- his map drawing
    im = Image.open(MAP_PNG).convert('RGBA'); D['map'] = {'uri': webp_uri(im, 80), 'w': im.width, 'h': im.height}

    os.makedirs(os.path.join(HERE, 'work'), exist_ok=True); os.makedirs(os.path.join(HERE, 'tool'), exist_ok=True)
    json.dump(D, open(os.path.join(HERE, 'work', 'layout_data.json'), 'w'), separators=(',', ':'))
    from collections import Counter
    print('read from', PAGE); print('  items by source:', dict(Counter(it['src'] for it in items)))
    print('  buildings %d, fence runs %d, blank walls %d (%d old wall records did not match this build and were left out), pictures %d' % (len(lots), len(D['fences']), len(walls), stale, len(I)))
    build_tool(D)


def build_tool(D=None):
    D = D or json.load(open(os.path.join(HERE, 'work', 'layout_data.json')))
    src = open(os.path.join(HERE, 'tool_src.html'), encoding='utf-8').read()
    assert src.count('/*LAYOUT_DATA*/null') == 1
    out = src.replace('/*LAYOUT_DATA*/null', json.dumps(D, separators=(',', ':')).replace('</', '<\\/'))
    p = os.path.join(HERE, 'tool', 'index.html'); open(p, 'w', encoding='utf-8').write(out)
    print('wrote', p, '%.2f MB' % (len(out.encode('utf-8')) / 1e6))


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--tool-only': build_tool()
    else: main()
