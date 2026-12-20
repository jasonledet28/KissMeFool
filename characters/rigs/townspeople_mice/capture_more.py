#!/usr/bin/env python3
"""Shots of the new rigs in the game (frames stepped by hand, 1/30 s).
usage: capture_more.py PAGE OUT_DIR MODE KEY...
  rest             one row per character: baked sprite | rig at rest | the parts agent's pose image   -> rest_<first>_<last>.png
  rest:side|back   the same for a real side or back rig (mice 33-42), view forced                      -> rest_<view>_<first>_<last>.png
  walk:front|side|back   8 frames of the walk, 3 steps apart                                           -> walk_<view>_<key>.png
  talk             bubble up, dialogue open, close (emote)                                             -> talk_<key>.png
"""
import sys, json, os, math
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
page, out, mode = sys.argv[1], sys.argv[2], sys.argv[3]; keys = [int(k) for k in sys.argv[4:]]
os.makedirs(out, exist_ok=True)
INDEX = json.load(open('/tmp/map/agent_parts3/game_ready/index.json'))
POSE = {(e['cast_key'], e['view']): '/tmp/map/agent_parts3/game_ready/' + e['pose'] for e in INDEX}
NAME = {e['cast_key']: e['name'] for e in INDEX}
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
W, H = 1000, 700; BOX = (300, 400)
SETUP = """() => {
  window.__t = 100; window.__key = 0; window.__fv = -1;
  const wv0 = walkerView; walkerView = function(hx,hz,x,z){ return window.__fv >= 0 ? window.__fv : wv0(hx,hz,x,z) };   // test only: force a view
  cemWalkable = () => true;                                                                                           // test only: the shown mouse walks where it is told
  window.__R = () => people.find(p => p.ch === __key) || CEMETERY_MICE.find(p => p.ch === __key);
  window.__mouse = () => __key >= 33;
  window.__use = K => { window.__key = K; const e = __R();
    for (const m of CEMETERY_MICE) { m.m.visible = m === e; if (m !== e) { m.wait = 1e9; m.x = CEM_CX + 20; m.z = CEM_Z + 50 } }
    if (__mouse()) { e.x = __spot[0]; e.z = __spot[1]; e.hx = 0; e.hz = -1; e.wait = 1e9; e.v0 = e.v0 || e.v } };
  // an open spot in the cemetery: nothing solid within 9 units along z and 7 across
  window.__spot = (() => { for (let z = CEM_Z + 14; z < CEM_Z + 60; z += 1) for (const dx of [0, 3, -3, 6, -6, 9, -9, 12, -12]) { const x = CEM_CX + dx; let ok = true;
      for (let a = -8; a <= 8 && ok; a += 0.5) for (let b = -8; b <= 8 && ok; b += 0.5) if (blocked(x + a, z + b, 0.4) || CEM_MICE_TREES.some(t => Math.hypot(x + a - t.x, z + b - t.z) < 1.5)) ok = false;
      if (ok) return [x, z]; } return [CEM_CX, CEM_Z + 30]; })();
  window.__head = () => { const e = __R(); return __mouse() ? [e.hx, e.hz] : [e.alongX ? e.dir : 0, e.alongX ? 0 : e.dir] };
  window.__rest = on => { const L = __R().m.userData.rig; for (const v of Object.values(L.V)) { if (on) v.anim.update = function(){ this.pose = paperZeroPose(); this.flip = this.flipTo; return this.pose; }; else delete v.anim.update; }
    if (L.kit) L.kit.blinkAt = 1e9; };
  window.__baked = on => { for (const T of Object.values(RIG_TEX)) T.ready = !on; const L = __R().m.userData.rig; if (on && L.on) { L.on = false; __R().m.geometry = skGeo.person } };
  window.__step = (n, dtms) => { for (let k = 0; k < n; k++) { window.__t += dtms || 1000/30; window.__raf(window.__t); } };
  // mouse: hold still (go = 0), or walk on along its heading (go = 1), or stand but count as moving so a forced view shows (go = 2)
  window.__go = go => { const e = __R(); if (!__mouse()) { if (go === 0) { if (e.__v === undefined) e.__v = e.v; e.v = 0 } else if (e.__v !== undefined) { e.v = e.__v } return }
    if (go === 0) e.wait = 1e9; else { e.wait = 0; e.v = go === 2 ? 3e-4 : e.v0; e.tx = e.x + e.hx * 50; e.tz = e.z + e.hz * 50 } };
  // the camera D units from the character, at bearing ang from its heading (0 = straight ahead of it, looking back at its face)
  window.__aim = (ang, D, fov) => {
    const p = __R(), x = p.m.position.x, z = p.m.position.z, [hx, hz] = __head();
    const c = Math.cos(ang), s = Math.sin(ang), ox = hx*c - hz*s, oz = hx*s + hz*c, fx = -ox, fz = -oz;
    P.yaw = Math.atan2(-fx, -fz); lookYaw = 0; lookPitch = 0.12;
    P.x = x - fx*(D-2.6); P.z = z - fz*(D-2.6); P.y = surfaceY(P.x, P.z) + BALL_R; P.vy = 0; P.grounded = true; camD = 2.6;
    if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };
  window.__scr = () => { const p = __R(), k = __mouse() ? 0.36 : 1; const v = new THREE.Vector3(p.m.position.x, p.m.position.y + 0.58*k, p.m.position.z).project(cam);
    return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; };
  window.__clear = () => { const p = __R(); if (__mouse()) return true;
    const ok = s => { for (let k = -2; k <= 12; k += 0.5) { const q = s + k*p.dir; const x = p.alongX ? q : p.fixed, z = p.alongX ? p.fixed : q;
        if (isRoad(x, z) || blocked(x, z, 0.3)) return false;
        if (p.alongX ? (q < WX0+6 || q > XE-6) : (q < GZ0+2 || q > GZ1-2)) return false; } return true; };
    for (let k = 0; k < 400; k++) { const s = p.s + (k%2 ? 1 : -1) * Math.ceil(k/2) * 0.7; if (ok(s)) { p.s = s; return true; } } return false; };
  window.__side = () => { const p = __R(), x = p.m.position.x, z = p.m.position.z, [hx, hz] = __head();
    const free = sg => { for (const d of [2, 4.4, 7]) if (blocked(x - hz*sg*d, z + hx*sg*d, 0.4)) return false; return true; };
    return free(1) ? 1 : -1; };
  player.visible = false; if (typeof blob !== 'undefined') blob.visible = false;
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + page); pg.wait_for_timeout(1500)
    pg.evaluate("begin()"); pg.evaluate(SETUP); pg.evaluate("__step(3)"); pg.wait_for_timeout(600); pg.evaluate("__step(3)")
    hide = "document.getElementById('bubble')&&(document.getElementById('bubble').style.visibility='%s')"
    pg.evaluate(hide % 'hidden')
    def fov(k): return 7.5 if k >= 33 else 20
    def grab(k, box=BOX):
        x, y = pg.evaluate("__scr()"); y -= 45 if k < 33 else 30
        x0 = max(0, min(W-box[0], x-box[0]/2)); y0 = max(0, min(H-box[1], y-box[1]/2))
        pg.screenshot(path=out+'/_f.png', clip=dict(x=x0, y=y0, width=box[0], height=box[1])); return Image.open(out+'/_f.png').convert('RGB')
    def fit(path, box=BOX):
        im = Image.open(path).convert('RGB'); s = min(box[0]/im.width, (box[1]-20)/im.height); im = im.resize((int(im.width*s), int(im.height*s)), Image.LANCZOS)
        c = Image.new('RGB', box, (214, 226, 200)); c.paste(im, ((box[0]-im.width)//2, box[1]-im.height-10)); return c
    m = mode.split(':'); view = m[1] if len(m) > 1 else 'front'
    if m[0] == 'rest':
        fvn = {'front': -1, 'side': 1, 'back': 2}[view]; ang = {'front': 0, 'side': 1, 'back': math.pi}[view]
        rows = []
        for k in keys:
            pg.evaluate("__use(%d)" % k); pg.evaluate("__clear();__go(%d);window.__fv=%d;__rest(true)" % (0 if view == 'front' else 2, fvn))
            a = ang if view != 'side' else pg.evaluate("__step(1),__side()") * math.pi/2
            cells = []
            for baked in (True, False):
                pg.evaluate("__baked(%s)" % ('true' if baked else 'false'))
                for _ in range(3): pg.evaluate("__go(%d);__aim(%f,7,%f);__step(1)" % (0 if view == 'front' else 2, a, fov(k)))
                cells.append(grab(k))
            pg.evaluate("__rest(false);window.__fv=-1;__go(1)")
            cells.append(fit(POSE[(k, view)]) if (k, view) in POSE else Image.new('RGB', BOX, 'white'))
            rows.append((k, cells))
        per = 3 if len(rows) > 4 else 1
        cw = BOX[0]*3 + 12; n = (len(rows)+per-1)//per
        im = Image.new('RGB', (cw*per, (BOX[1]+22)*n), 'white'); d = ImageDraw.Draw(im)
        for i, (k, cells) in enumerate(rows):
            x, y = (i % per)*cw, (i//per)*(BOX[1]+22)
            for j, c in enumerate(cells): im.paste(c, (x+j*BOX[0], y+22))
            d.text((x+4, y+5), '%d %s %s:  baked sprite | rig at rest | pose image' % (k, NAME.get(k, ''), view), fill='black')
        fn = '%s/rest_%s%d_%d.png' % (out, '' if view == 'front' else view + '_', keys[0], keys[-1]); im.save(fn); print('wrote', fn)
    elif m[0] == 'walk':
        ang0 = {'front': 0.0, 'side': math.pi/2, 'back': math.pi}[view]
        for k in keys:
            pg.evaluate("__use(%d)" % k); pg.evaluate("__clear();__go(1)")
            sg = pg.evaluate("__step(1),__side()") if view == 'side' else 1
            for _ in range(20): pg.evaluate("__go(1);__aim(%f,7,%f);__step(1)" % (ang0*sg, fov(k)))
            fr = []
            for i in range(8):
                for _ in range(3): pg.evaluate("__go(1);__aim(%f,7,%f);__step(1)" % (ang0*sg, fov(k)))
                fr.append(grab(k))
            info = pg.evaluate("(()=>{const L=__R().m.userData.rig;return [L.on,L.cur.name]})()")
            im = Image.new('RGB', (BOX[0]*8, BOX[1]+22), 'white'); d = ImageDraw.Draw(im)
            for i, f in enumerate(fr): im.paste(f, (i*BOX[0], 22))
            d.text((4, 5), '%d %s walk seen from the %s (rig on: %s, rig view: %s); 0.1 s between frames' % (k, NAME.get(k, ''), view, info[0], info[1]), fill='black')
            fn = '%s/walk_%s_%d.png' % (out, view, k); im.save(fn); print('wrote', fn, info)
    elif m[0] == 'talk':
        for k in keys:
            pg.evaluate("__use(%d)" % k); pg.evaluate("__clear();__go(0)")
            for _ in range(6): pg.evaluate("__aim(0,7,%f);__step(1)" % fov(k))
            fr = [('standing', grab(k))]
            # the scribble comes into talk range: the camera stays where it is, only the scribble's position moves
            near = "(()=>{const p=__R(),[hx,hz]=__head();P.x=p.m.position.x+hx*2.2;P.z=p.m.position.z+hz*2.2;camD=4.8;})()"
            for i in range(3):
                for _ in range(5): pg.evaluate(near + ";__step(1)")
                fr.append(('noticed %d' % (i+1), grab(k)))
            pg.evaluate("openTalk(talkNear)")
            for i in range(5):
                for _ in range(4): pg.evaluate(near + ";__step(1)")
                fr.append(('talking %d' % (i+1), grab(k)))
            pg.evaluate("closeTalk()")
            for i in range(3):
                for _ in range(6): pg.evaluate(near + ";__step(1)")
                fr.append(('closed %d' % (i+1), grab(k)))
            pg.evaluate("__go(1)")
            im = Image.new('RGB', (BOX[0]*6, (BOX[1]+22)*2), 'white'); d = ImageDraw.Draw(im)
            for i, (lab, f) in enumerate(fr): x, y = (i % 6)*BOX[0], (i//6)*(BOX[1]+22); im.paste(f, (x, y+22)); d.text((x+4, y+5), ('%d %s: ' % (k, NAME.get(k, '')) if i == 0 else '') + lab, fill='black')
            fn = '%s/talk_%d.png' % (out, k); im.save(fn); print('wrote', fn)
    print('page errors:', errs or 'none'); b.close()
