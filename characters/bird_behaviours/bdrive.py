#!/usr/bin/env python3
"""Shared driver for check_behave.py and shots.py: opens the built page in headless Chrome (swiftshader), steps frames by hand (1/30 s),
walks the scribble by setting its position (test only), and records what one bird does every frame."""
from playwright.sync_api import sync_playwright  # noqa: F401
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
SETUP = """() => {
  window.__t = 100; window.__f = 0;
  BIRD_TUNE.far = 1e9;                                   // test only: parts move however far the camera is
  // test only: a clear stretch of sidewalk: walkable for 17 units along +x, nothing solid for 10 units on the camera's side
  window.__spot = (() => { let s = 12345; const r = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 >>> 0) / 4294967296);
    for (const far of [10, 8.5, 6]) for (let i = 0; i < 3000; i++) { const x = WX0 + 12 + r() * (XE - WX0 - 30), z = GZ0 + 4 + r() * (GZ1 - GZ0 - 8);
      for (const side of [1, -1]) { let ok = true;
        for (let a = -3; a <= 14 && ok; a += 0.5) { if (!walkable(x + a, z) || !walkable(x + a, z - side * 0.8) || !walkable(x + a, z + side * 0.8)) ok = false; for (let d = 0.5; d <= far && ok; d += 0.5) if (blocked(x + a, z + side * d, 0.5)) ok = false; }
        if (ok) return {x, z, side, far}; } }
    return null; })();
  window.__S = {k: -1, goal: null, tr: [], emo: [], cam: null, nan: 0, maxActive: 0};
  const em0 = birdEmote; birdEmote = function (b, name, dur) { __S.emo.push([__f, b.k, name]); return em0(b, name, dur) };
  boarders.forEach(r => { r.v = 0 });                    // test only: no board rolls through the stretch (the dodge has its own test)
  people.forEach(p => { p.m.visible = false });
  // put bird k on the stretch, idle and ready; its home (if it has one) comes with it
  window.__place = (k, dx, dz, keep) => { const b = pigeons[k], s = b.bh; __S.k = k; __S.tr = []; __S.emo = [];
    if (!keep) pigeons.forEach(c => { if (c !== b && c.bh && c.bh.id !== 'hoot') { if (c.bh.on) bhEnd(c, c.bh, 0); c.bh.cool = 1e6; c.h = 0; } });   // test only: the other star birds sit this one out
    b.x = __spot.x + dx; b.z = __spot.z + (dz || 0); b.h = 0; b.flee = 0; b.dir = Math.PI / 2; b.t = 1e9;      // b.t: it does not turn away by itself during the test
    if (b.rg) { b.rg.px = null; b.rg.act = 'walk'; b.rg.actT = 1e9; }                                    // and does not stop to peck before the act
    if (s) { if (s.on) bhEnd(b, s, 0); s.cool = 0; if (s.home) s.home = {x: b.x, z: b.z}; if (s.id === 'hoot') s.st = 'idle'; }
    __S.pin = {x: b.x, z: b.z}; };                       // test only: the bird waits on its mark until its act begins
  window.__scribble = (dx, dz) => { P.x = __spot.x + dx; P.z = __spot.z + (dz || 0); P.y = surfaceY(P.x, P.z) + BALL_R; P.vy = 0; P.grounded = true; SCR.x = P.x; SCR.z = P.z; __S.goal = null; };
  window.__goto = (dx, dz, v) => { __S.goal = {x: __spot.x + dx, z: __spot.z + (dz || 0), v: v || 1.5}; };
  window.__stop = () => { __S.goal = null; };
  // the camera: the game's own, or (shots) a camera to the side of the stretch
  const uc0 = updateCam;
  updateCam = function () { const C = __S.cam; if (!C) return uc0();
    const b = pigeons[__S.k]; let cx = C.at === 'bird' ? b.x : C.at === 'mid' ? (b.x + P.x) / 2 : C.at === 'scribble' ? P.x : __spot.x + C.at;
    C.cx = C.cx === undefined ? cx : C.cx + (cx - C.cx) * 0.15;
    const y = surfaceY(C.cx, __spot.z);
    cam.fov = C.fov; cam.updateProjectionMatrix();
    cam.position.set(C.cx, y + (C.h || 1.0), __spot.z + __spot.side * C.D); cam.lookAt(C.cx, y + (C.y || 0.45), __spot.z); updateTreeCards(); };
  window.__run = n => { for (let i = 0; i < n; i++) {
      const G = __S.goal;
      if (G) { const dx = G.x - P.x, dz = G.z - P.z, d = Math.hypot(dx, dz), st = Math.min(d, G.v / 30); if (d > 1e-6) { P.x += dx / d * st; P.z += dz / d * st; P.yaw = Math.atan2(-dx, -dz); } }
      P.y = surfaceY(P.x, P.z) + BALL_R; P.vy = 0; P.grounded = true;
      const px = P.x, pz = P.z;
      __t += 1000 / 30; __f++; __raf(__t);
      P.x = px; P.z = pz;                                // test only: nothing pushes the scribble off its line
      const b = pigeons[__S.k]; if (!b) continue;
      if (__S.pin) { if (b.bh && b.bh.on && b.bh.id !== 'hoot' || b.flee > 0) __S.pin = null; else if (!(b.bh && b.bh.on)) { b.x = __S.pin.x; b.z = __S.pin.z; } }
      const g = b.rg, s = b.bh, q = g.pr.pose, B = g.B, o = s ? s.o : null;
      const sh = n => q[n] ? q[n].r : 0;
      __S.maxActive = Math.max(__S.maxActive, bhActive);
      if (__f % 5 === 0) for (const c of pigeons) { if (!isFinite(c.x + c.z + c.h + c.dir)) __S.nan++; const p = c.m.geometry.attributes.position.array; for (let j = 0; j < p.length; j++) if (!isFinite(p[j])) __S.nan++; const e = c.m.matrixWorld.elements; for (let j = 0; j < 16; j++) if (!isFinite(e[j])) __S.nan++; }
      __S.tr.push({f: __f, st: s ? s.st : '-', on: s ? s.on : false, gag: s && s.st === 'gag' ? s.gag : '', d: Math.hypot(P.x - b.x, P.z - b.z), x: b.x - __spot.x, z: b.z - __spot.z, h: b.h, flee: b.flee,
        hop: o && s.on ? o.hop : 0, rot: o && s.on ? o.rot : 0, spin: o && s.on ? o.spin : 1,
        w0: B.wings[0] ? q[B.wings[0][0]].r / B.wings[0][1] : 0, w1: B.wings[1] ? q[B.wings[1][0]].r / B.wings[1][1] : 0,
        head: B.head ? q[B.head].r / B.peck : q.body.r / B.peck, legL: (-q[B.legL].y - q.body.y) / B.lift, legR: (-q[B.legR].y - q.body.y) / B.lift,
        hairR: sh('broccoli'), hairY: q.broccoli ? q.broccoli.y : 0, earL: sh('ear_left'), earR: sh('ear_right'),
        px: P.x - __spot.x, pz: P.z - __spot.z, still: SCR.still, sp: SCR.sp, dir: b.dir, cool: s ? s.cool : 0, act: g.act, active: bhActive}); } };
  window.__take = () => { const r = {tr: __S.tr, emo: __S.emo, nan: __S.nan, maxActive: __S.maxActive}; __S.tr = []; __S.emo = []; return r; };
  // where a point is on the screen (shots)
  window.__scr = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
}"""


def session(pw, page, w=480, h=336, scale=1):
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + page); pg.wait_for_timeout(1500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(700)
    pg.evaluate("window.__raf(80)"); pg.evaluate(SETUP)
    assert pg.evaluate("__spot"), 'no clear stretch found'
    assert pg.evaluate("pigeons.every(b=>b.rg)"), 'the bird atlas has not loaded'
    pg.evaluate("document.getElementById('bubble')&&(document.getElementById('bubble').style.visibility='hidden')")
    return b, pg, errs


def run(pg, frames):
    """step frames, at most 60 a call (swiftshader drops the WebGL context on long calls)"""
    while frames > 0:
        n = min(60, frames); pg.evaluate("__run(%d)" % n); frames -= n


def secs(pg, s): run(pg, int(round(s * 30)))
