#!/usr/bin/env python3
"""Shots of the rigged birds in the game (frames stepped by hand, 1/30 s; headless Chrome, swiftshader).
usage: capture_birds.py PAGE OUT_DIR MODE [BIRD...]
  rest  OLD_PAGE     contact sheet of all 20: today's sprite (OLD_PAGE = the m25 build) | rig at rest in the game | the bird agent's pose image
  walk | peck | look | fly   one strip per bird     -> <mode>_<nn>_<name>.png
The bird is held on a clear stretch, heading to screen right; the camera stands 7 units to its side. Test-only overrides are marked.
"""
import sys, json, os, math
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
page, out, mode = sys.argv[1], sys.argv[2], sys.argv[3]
rest_old = sys.argv[4] if mode == 'rest' else None
keys = [int(k) for k in sys.argv[(5 if mode == 'rest' else 4):]] or list(range(20))
os.makedirs(out, exist_ok=True)
SRC = '/tmp/map/agent_birds'
INDEX = json.load(open(SRC + '/index.json'))
NAME = {e['bird_index']: e['name'] for e in INDEX}; POSE = {e['bird_index']: SRC + '/' + e['pose'] for e in INDEX}
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
W, H = 1000, 700
SETUP = """() => {
  window.__t = 100; window.__k = 0; window.__hcap = 1e9;
  window.__B = () => pigeons[__k];
  window.__step = (n, dtms) => { for (let i = 0; i < n; i++) { window.__t += dtms || 1000/30; window.__raf(window.__t); } };
  // test only: a clear stretch: walkable for 16 units along +x or -x, nothing solid on the camera's side
  window.__spot = (() => { let s = 12345; const r = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 >>> 0) / 4294967296);
    for (const far of [14, 6, 0]) for (let i = 0; i < 3000; i++) { const x = WX0 + 12 + r() * (XE - WX0 - 24), z = GZ0 + 4 + r() * (GZ1 - GZ0 - 8);
      for (const side of [1, -1]) { let ok = true;
        for (let a = -3; a <= 14 && ok; a += 0.5) { if (!walkable(x + a, z)) ok = false; for (let d = 0.5; d <= 8.5 && ok; d += 0.5) if (blocked(x + a, z + side * d, 0.5)) ok = false;
          for (let d = 0.5; d <= far && ok; d += 1) if (blocked(x + a, z - side * d, 0.5)) ok = false; }
        if (ok) return [x, z, side, far]; } }
    return null; })();
  window.__use = k => { window.__k = k; pigeons.forEach((b, i) => { b.m.visible = i === k; }); const b = __B(); b.x = __spot[0]; b.z = __spot[1]; b.h = 0; b.flee = 0; };
  // test only: every frame the other birds are parked far off, and the shown bird keeps its heading (+x) and never turns by itself
  window.__hold = () => { pigeons.forEach((b, i) => { if (i !== __k) { b.x = __spot[0] + 60 + i; b.z = __spot[1]; b.flee = 0; b.h = 0; } });
    const b = __B(); b.dir = Math.PI / 2; b.t = 1e9; b.h = Math.min(b.h, window.__hcap); if (b.x > __spot[0] + 12) { b.x = __spot[0]; if (b.rg) b.rg.px = null; } };
  // the camera D units to the side of the bird, looking across its path so that +x is screen right
  window.__aim = (D, fov) => { const b = __B(), side = __spot[2];
    const fx = 0, fz = -side;                         // the camera looks along (fx,fz)
    P.yaw = Math.atan2(-fx, -fz); lookYaw = 0; lookPitch = 0.12;
    P.x = b.x - fx * (D - 2.6); P.z = b.z - fz * (D - 2.6) ; P.y = surfaceY(P.x, P.z) + BALL_R; P.vy = 0; P.grounded = true; camD = 2.6;
    if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };
  window.__scr = () => { const b = __B(); const v = new THREE.Vector3(b.x, surfaceY(b.x, b.z) + b.h + 0.28, b.z).project(cam);
    const v2 = new THREE.Vector3(b.x + 1, surfaceY(b.x, b.z) + b.h + 0.28, b.z).project(cam);
    return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v2.x > v.x ? 1 : -1]; };
  window.__still = on => { window.__stillOn = on; };
  const bp0 = typeof birdPace === 'function' ? birdPace : null;
  if (bp0) birdPace = function (b, dt) { const g = b.rg; if (!g || b !== __B() || !window.__force) return bp0(b, dt);     // test only: the capture picks what the bird does
    const F = window.__force; if (F === 'walk') { g.act = 'walk'; g.actT = 9; g.pace = 1; return 1 }
    if (F === 'stand') { g.act = 'walk'; g.actT = 9; g.pace = 0; return 0 }
    g.at += dt; g.pace = Math.max(0, g.pace - dt * 6); return g.pace; };
  window.__act = (what, n) => { const g = __B().rg; window.__force = 'act'; g.act = what; g.at = 0; g.n = n || 1; g.dur = 1.4; g.actT = 9; g.twitch = true; };
  if (!bp0) { const up0 = updatePigeon; const an0 = animPigeon;                      // the m25 page: a still sprite for the rest sheet
    animPigeon = function (b, dt) { if (window.__stillOn) { b.m.scale.y = 1; return } an0(b, dt) };
    updatePigeon = function (b, dt) { if (window.__stillOn && b === __B()) { const x = b.x, z = b.z; up0(b, dt); b.x = x; b.z = z; b.m.position.set(x, surfaceY(x, z), z); return } up0(b, dt) }; }
  player.visible = false; if (typeof blob !== 'undefined') blob.visible = false;
}"""


def session(pw, pg_path):
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mode == 'fly' else 1); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + pg_path); pg.wait_for_timeout(1500)
    pg.evaluate("begin()"); pg.evaluate(SETUP); pg.evaluate("__step(3)"); pg.wait_for_timeout(600); pg.evaluate("__step(3)")
    assert pg.evaluate("__spot"), 'no clear stretch found'
    pg.evaluate("document.getElementById('bubble')&&(document.getElementById('bubble').style.visibility='hidden')")
    return b, pg, errs


def grab(pg, box, dy=0):
    sc = 2 if mode == 'fly' else 1; box = (box[0] / sc, box[1] / sc)
    x, y, right = pg.evaluate("__scr()"); y += dy / sc
    x0 = max(0, min(W - box[0], x - box[0] / 2)); y0 = max(0, min(H - box[1], y - box[1] / 2))
    pg.screenshot(path=out + '/_f.png', clip=dict(x=x0, y=y0, width=box[0], height=box[1])); return Image.open(out + '/_f.png').convert('RGB')


def tick(pg, n=1, fov=13):
    for _ in range(n): pg.evaluate("__hold();__aim(7,%f);__step(1)" % fov)


def fit(path, box):
    im = Image.open(path).convert('RGB'); s = min(box[0] / im.width, (box[1] - 16) / im.height); im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    c = Image.new('RGB', box, (214, 226, 200)); c.paste(im, ((box[0] - im.width) // 2, box[1] - im.height - 8)); return c


with sync_playwright() as pw:
    if mode == 'rest':
        BOX = (230, 330); cols = {}
        for tag, path in (('old', rest_old), ('new', page)):
            b, pg, errs = session(pw, path)
            for k in keys:
                pg.evaluate("__use(%d);window.__force='stand';__still(true)" % k); tick(pg, 12)
                cols[(tag, k)] = grab(pg, BOX, -25)
                if tag == 'new': cols[('info', k)] = pg.evaluate("(()=>{const b=__B(),g=b.rg;b.m.geometry.computeBoundingBox;const p=b.m.geometry.attributes.position;let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i))}return {rig:!!g,y0,y1,sx:b.m.scale.x}})()")
            print(tag, 'page errors:', errs or 'none'); b.close()
        per = 4; cw = BOX[0] * 3 + 10; rows = (len(keys) + per - 1) // per
        im = Image.new('RGB', (cw * per, (BOX[1] + 20) * rows), 'white'); d = ImageDraw.Draw(im)
        for i, k in enumerate(keys):
            x, y = (i % per) * cw, (i // per) * (BOX[1] + 20)
            im.paste(cols[('old', k)], (x, y + 20)); im.paste(cols[('new', k)], (x + BOX[0], y + 20)); im.paste(fit(POSE[k], BOX), (x + 2 * BOX[0], y + 20))
            d.text((x + 4, y + 4), '%d %s:  sprite today | rig in the game | pose image' % (k, NAME[k]), fill='black')
        fn = out + '/rest_all.png'; im.save(fn); print('wrote', fn)
        for k in keys: print(k, cols[('info', k)])
    else:
        b, pg, errs = session(pw, page)
        for k in keys:
            pg.evaluate("__use(%d);window.__force='walk';window.__hcap=1e9" % k); tick(pg, 20)
            fr = []
            if mode == 'walk':
                BOX = (230, 330)
                for i in range(10): tick(pg, 2); fr.append(('', grab(pg, BOX, -25)))
                note = 'walk, 1/15 s between frames'
            elif mode == 'peck':
                BOX = (230, 330); pg.evaluate("window.__force='stand'"); tick(pg, 8); pg.evaluate("__act('peck',1)")
                for i in range(10): tick(pg, 2); fr.append(('', grab(pg, BOX, -25)))
                note = 'stop and peck once, 1/15 s between frames'
            elif mode == 'look':
                BOX = (230, 330); pg.evaluate("window.__force='stand'"); tick(pg, 8); pg.evaluate("__act('look',1)")
                for i in range(10): tick(pg, 4); fr.append(('', grab(pg, BOX, -25)))
                note = 'look around with a wing twitch, 2/15 s between frames'
            elif mode == 'fly':
                BOX = (260, 430); tick(pg, 3, 20); pg.evaluate("window.__hcap=0.45")          # test only: the climb is capped at 0.45 units so the camera holds the bird
                fr.append(('%d %s walking' % (k, NAME[k]), grab(pg, BOX, -25)))
                pg.evaluate("(()=>{const b=__B();b.flee=1.0})()")
                for i in range(7): tick(pg, 1, 20); fr.append(('take-off %d' % (i + 1), grab(pg, BOX, -25)))
                for i in range(6): tick(pg, 1, 20); fr.append(('flying', grab(pg, BOX, -25)))
                pg.evaluate("(()=>{const b=__B();b.flee=0})()")
                for i in range(4): tick(pg, 3, 20); fr.append(('landing %d' % (i + 1), grab(pg, BOX, -25)))
                note = 'take-off (every frame, 1/30 s), flight, landing (1/10 s)'
            per = 10 if len(fr) <= 10 else 9; rows = (len(fr) + per - 1) // per
            im = Image.new('RGB', (BOX[0] * per, (BOX[1] + 20) * rows), 'white'); d = ImageDraw.Draw(im)
            for i, (lab, f) in enumerate(fr):
                f = f.resize(BOX); x, y = (i % per) * BOX[0], (i // per) * (BOX[1] + 20); im.paste(f, (x, y + 20))
                d.text((x + 4, y + 4), lab if mode == 'fly' else ('%d %s: %s' % (k, NAME[k], note) if i == 0 else ''), fill='black')
            fn = '%s/%s_%02d_%s.png' % (out, mode, k, NAME[k]); im.save(fn); print('wrote', fn)
        print('page errors:', errs or 'none'); b.close()
