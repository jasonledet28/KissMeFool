#!/usr/bin/env python3
"""Strips of the kit animations on the rigged walkers, in the game. Frames are stepped by hand (fixed 1/30 s); each animation is started
with kitPlay (or by opening the dialogue variable) so the strip does not wait for chance.
usage: capture_kit.py PAGE OUT_DIR NAME...      -> OUT_DIR/kit_<name>.png (20 frames: rest, blink, talk, wave, wave2, point, thumbs, beat, faces, emotes)
"""
import sys, json, os, math
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
KEYS = dict(rabbit=0, man_with_hat=2, cat=3, ghost=5, robot=7, princess=9, girl_with_flower=15)
page, out = sys.argv[1], sys.argv[2]; names = sys.argv[3:]
os.makedirs(out, exist_ok=True)
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
W, H = 1000, 700; BOX = (330, 430)
SETUP = """() => {
  window.__t = 100; window.__key = 0;
  // test only: show cast key K. A walker with a rig is used as it is. A rider's rig (built, not shown in the game) is put on a spare
  // unrigged walker (cast 21), so its walk can be looked at; the game itself never does this.
  window.__host = people.find(p => p.ch === 21); window.__hostCh = 21;
  window.__use = K => { window.__key = K; if (RIGS[K] && people.find(p => p.ch === K && p !== __host)) return 'walker';
    const h = __host; RIGS[K] = RIGS[K] || RIGS_RIDERS[K]; h.ch = K; h.m.geometry = skGeo.person; h.m.scale.set(1,1,1); delete h.m.userData.rig;
    rigAttach(h.m, K); return 'host'; };
  // test only: hold the rig in its rest pose (every channel zero), to compare with pose.png
  window.__rest = on => { const L = __R().m.userData.rig; if (on) L.anim.update = function(){ this.pose = paperZeroPose(); this.flip = 1; return this.pose; }; else delete L.anim.update; };
  window.__R = () => people.find(p => p.ch === window.__key);
  window.__step = (n, dtms) => { for (let k = 0; k < n; k++) { window.__t += dtms || 1000/30; window.__raf(window.__t); } };
  // put the camera D units from the rabbit, at bearing ang from its heading (0 = straight ahead of it, looking back at its face)
  window.__aim = (ang, D, fov) => {
    const p = __R(), x = p.m.position.x, z = p.m.position.z;
    const hx = p.alongX ? p.dir : 0, hz = p.alongX ? 0 : p.dir;
    const c = Math.cos(ang), s = Math.sin(ang);
    const ox = hx*c - hz*s, oz = hx*s + hz*c;            // from the rabbit to the camera
    const fx = -ox, fz = -oz;                            // the look direction
    P.yaw = Math.atan2(-fx, -fz); lookYaw = 0; lookPitch = 0.12;
    P.x = x - fx*(D-2.6); P.z = z - fz*(D-2.6); P.y = surfaceY(P.x, P.z) + BALL_R; P.vy = 0; P.grounded = true;
    camD = 2.6;
    if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  };
  window.__scr = () => { const p = __R(); const v = new THREE.Vector3(p.m.position.x, p.m.position.y + 0.58, p.m.position.z).project(cam);
    return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; };
  // a clear stretch of sidewalk for the rabbit: 9 units with no road, no solid, walking in +dir
  window.__clear = () => { const p = __R();
    const ok = s => { for (let k = -2; k <= 12; k += 0.5) { const q = s + k*p.dir; const x = p.alongX ? q : p.fixed, z = p.alongX ? p.fixed : q;
        if (isRoad(x, z) || blocked(x, z, 0.3)) return false;
        if (p.alongX ? (q < WX0+6 || q > XE-6) : (q < GZ0+2 || q > GZ1-2)) return false; } return true; };
    for (let k = 0; k < 400; k++) { const s = p.s + (k%2 ? 1 : -1) * Math.ceil(k/2) * 0.7; if (ok(s)) { p.s = s; return true; } } return false; };
  // which side of the rabbit's line is open (the street side): +1 or -1 for the bearing's sign
  window.__side = () => { const p = __R(), x = p.m.position.x, z = p.m.position.z, hx = p.alongX ? p.dir : 0, hz = p.alongX ? 0 : p.dir;
    const free = sg => { for (const d of [2, 4.4, 7]) if (blocked(x - hz*sg*d, z + hx*sg*d, 0.4)) return false; return true; };
    return free(1) ? 1 : -1; };
  player.visible = false; if (typeof blob !== 'undefined') blob.visible = false;
}"""


# (label, javascript run before the frames, frames to step before the shot)
SHOTS = [
 ('rest', "", 2),
 ('blink (closed arcs)', "K.play('blink')", 2),
 ('talk: mouth 1', "window.__open=true;K.nextGest=99;K.shape=null;K.syl=9", 3),
 ('talk: mouth 2', "K.shape='open';K.syl=9;K.nextGest=99", 2),
 ('talk: mouth 3', "K.shape='o';K.syl=9;K.nextGest=99", 2),
 ('talk: bent-arm beat', "K.shape='open';K.syl=9;K.startGest('beat','R')", 22),
 ('talk: point', "K.shape=null;K.syl=9;K.gest=null;K.startGest('point','L')", 22),
 ('talk closes: happy, heart, thumbs', "K.gest=null;window.__open=false;K.r=()=>0.2", 22),
 ('...or star and wave', "K.gest=null;K.emote=null;window.__open=true;__step(2);K.r=()=>0.7;window.__open=false", 24),
 ('wave (bent arm) 1', "K.gest=null;K.emote=null;K.expr=null;K.open=false;K.startGest('wave','R')", 16),
 ('wave 2', "", 3),
 ('wave 3', "", 3),
 ('wave2 (raised arm)', "K.gest=null;K.startGest('wave2','L')", 20),
 ('point', "K.gest=null;K.startGest('point','R')", 20),
 ('thumbs up', "K.gest=null;K.startGest('thumbs','R')", 20),
 ('surprised + !', "K.gest=null;K.play('surprised');K.play('emote:exclaim')", 8),
 ('sad + drops', "K.emote=null;K.play('sad');K.play('emote:drops')", 8),
 ('laugh + burst', "K.emote=null;K.play('laugh');K.play('emote:burst')", 8),
 ('asleep + zzz', "K.emote=null;K.expr=null;K.still=99", 10),
 ('? (walked off)', "K.still=0;K.asleep=false;K.emote=null;K.play('emote:question')", 8),
]
with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + page); pg.wait_for_timeout(1500)
    pg.evaluate("begin()"); pg.evaluate(SETUP); pg.evaluate("__step(3)"); pg.wait_for_timeout(400); pg.evaluate("__step(3)")
    pg.evaluate("document.getElementById('bubble')&&(document.getElementById('bubble').style.visibility='hidden')")
    def grab():
        x, y = pg.evaluate("__scr()"); y -= 45
        x0 = max(0, min(W-BOX[0], x-BOX[0]/2)); y0 = max(0, min(H-BOX[1], y-BOX[1]/2))
        pg.screenshot(path=out+'/_f.png', clip=dict(x=x0, y=y0, width=BOX[0], height=BOX[1])); return Image.open(out+'/_f.png').convert('RGB')
    for nm in names:
        key = KEYS[nm]
        pg.evaluate("__use(%d)" % key); pg.wait_for_timeout(200)
        pg.evaluate("__clear(); __R().__v=__R().v; __R().v=0")
        for _ in range(25): pg.evaluate("__aim(0,7,20);__step(1)")
        pg.evaluate("(()=>{const K=__R().m.userData.rig.kit; K.blinkAt=1e9; window.__open=false; K.update=function(dt,c){c.open=window.__open;return RigKit.prototype.update.call(this,dt,c)}; K.gest=null; K.emote=null; K.expr=null; K.pendWave=-1; K.still=0; K.asleep=false; K.noticeAt=1e9; __step(3)})()")
        frames = []; labels = []
        for lab, js, n in SHOTS:
            pg.evaluate("(()=>{const KEY=%d, K=__R().m.userData.rig.kit; %s; K.still=K.still>50?K.still:0; for(let i=0;i<%d;i++){__aim(0,7,20);__step(1)} })()" % (key, js, n))
            frames.append(grab()); labels.append(lab)
        pg.evaluate("__R().v=__R().__v")
        per = 5; rows = (len(frames)+per-1)//per
        im = Image.new('RGB', (BOX[0]*per, (BOX[1]+22)*rows), 'white'); d = ImageDraw.Draw(im)
        for i, f in enumerate(frames):
            x, y = (i % per)*BOX[0], (i//per)*(BOX[1]+22); im.paste(f, (x, y+22)); d.text((x+4, y+5), ('%s: ' % nm if i == 0 else '') + labels[i], fill='black')
        im.save(f'{out}/kit_{nm}.png'); print('wrote', f'{out}/kit_{nm}.png')
    print('page errors:', errs or 'none'); b.close()
