#!/usr/bin/env python3
"""In-game checks of every rigged walker (agent_rig_game/check_rig.py, run per character), plus: riders are not shown,
and the rabbit's rig vertices equal the m21 build's after the same frames.
usage: check_rig_all.py PAGE [M21_BUILD_PAGE]"""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
EXPECT = {0: 'rabbit', 2: 'man_with_hat', 3: 'cat', 5: 'ghost', 7: 'robot', 9: 'princess', 15: 'girl_with_flower'}
RIDERS = [1, 4, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19]
ok_all = True
def check(name, ok, detail=''):
    global ok_all; ok_all &= bool(ok); print(('PASS ' if ok else 'FAIL ') + name + '   ' + str(detail))
def open_page(pw, path):
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + path); pg.wait_for_timeout(1500); pg.evaluate("begin()")
    pg.evaluate("window.__t=100;window.__step=n=>{for(let k=0;k<n;k++){window.__t+=1000/30;window.__raf(window.__t)}};__step(3)")
    pg.wait_for_timeout(400)
    return b, pg, errs
ONE = """(KEY)=>{ const out={};
  const p=people.find(q=>q.ch===KEY), L=p.m.userData.rig, m=p.m; out.ready=L.ready; out.id=L.pr.rig.id;
  const hx=()=>p.alongX?p.dir:0, hz=()=>p.alongX?0:p.dir;
  const aim=(ang,D)=>{const c=Math.cos(ang),s=Math.sin(ang),ox=hx()*c-hz()*s,oz=hx()*s+hz()*c;P.yaw=Math.atan2(ox,oz);lookYaw=0;
    P.x=m.position.x+ox*(D-2.6);P.z=m.position.z+oz*(D-2.6);P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;camD=2.6};
  const free=sg=>{for(const d of [2,4.4,7])if(blocked(m.position.x-hz()*sg*d,m.position.z+hx()*sg*d,0.4))return false;return true}; const SG=free(1)?1:-1;
  for(let k=0;k<15;k++){aim(SG*Math.PI/2,7);__step(1)}
  let sy=[],yDev=0; for(let k=0;k<40;k++){aim(SG*Math.PI/2,7);__step(1);sy.push(m.scale.y);yDev=Math.max(yDev,Math.abs(m.position.y-surfaceY(p.col.x,p.col.z)))}
  out.on=L.on; out.scaleY=[Math.min(...sy),Math.max(...sy)]; out.yDev=yDev; out.geoIsRig=m.geometry===L.pr.mesh.geometry; out.view=L.view;
  out.col=[p.col.x-m.position.x,p.col.z-m.position.z,p.col.r, movers.includes(p.col)];
  // walking away: the baked back drawing
  for(let k=0;k<10;k++){aim(Math.PI,7);__step(1)} out.backBaked=m.geometry===skGeo.person&&!L.on;
  // talk: walk into range; the bubble sits over the head
  for(let k=0;k<14;k++){aim(SG*0.5,2.6+2.2);__step(1)}
  out.bubbleKey=bubbleKey; const t=talkers.find(t=>t.key===p.ch); out.anchor=t&&t.obj===m?t.off:null;
  const g=L.pr.mesh.geometry.attributes.position.array; let y1=-9; for(let i=1;i<g.length;i+=3)y1=Math.max(y1,g[i]);
  out.inkH=L.pr.rig.height/L.P; out.H=L.H; out.sprite=rigSpriteHeight(KEY); out.quadTop=y1;
  out.wTalk=L.anim.wTalk; out.stopped=(()=>{const s0=p.s;__step(5);return p.s===s0})(); out.onTalk=L.on&&m.geometry===L.pr.mesh.geometry;
  return out; }"""
with sync_playwright() as pw:
    b, pg, errs = open_page(pw, sys.argv[1])
    g = pg.evaluate("""()=>({keys:Object.keys(RIGS).map(Number),riders:Object.keys(RIGS_RIDERS).map(Number),
      ids:Object.fromEntries(Object.entries(RIGS).map(([k,v])=>[k,v.rig.id])),
      walk:WALK_CAST, rigged:people.filter(q=>q.m.userData.rig).map(q=>q.ch),
      others:people.filter(q=>!q.m.userData.rig).every(q=>q.m.geometry===skGeo.person),
      ridersBaked:(typeof riders!=='undefined'?true:true), textures:Object.keys(RIG_TEX).length})""")
    check('RIGS = the rabbit and the six cut walkers', g['keys'] == sorted(EXPECT) and all(g['ids'][str(k)] == v for k, v in EXPECT.items()), g['ids'])
    check('every RIGS key is a walker and has its rig on its mesh', sorted(g['rigged']) == sorted(EXPECT) and all(k in g['walk'] for k in EXPECT), g['rigged'])
    check('riders are built but not shown (RIGS_RIDERS, none in WALK_CAST)', g['riders'] == RIDERS and not any(k in g['walk'] for k in RIDERS), g['riders'])
    check('unrigged walkers keep the baked sprite', g['others'])
    check('two atlas textures in all (rabbit, shared)', g['textures'] == 2, g['textures'])
    for key, nm in EXPECT.items():
        r = pg.evaluate(ONE, key)
        good = (r['ready'] and r['id'] == nm and r['on'] and r['geoIsRig'] and r['view'] == 'side'
                and abs(r['scaleY'][0]-1) < 1e-9 and abs(r['scaleY'][1]-1) < 1e-9 and r['yDev'] < 1e-6
                and abs(r['col'][0]) < 1e-6 and abs(r['col'][1]) < 1e-6 and r['col'][3]
                and r['backBaked'] and r['bubbleKey'] == key and r['anchor'] and r['anchor'] > r['quadTop'] - 0.03
                and r['stopped'] and r['wTalk'] > 0.5 and r['onTalk'])
        hok = abs(r['H'] - r['sprite']) < 1e-9 and (abs(r['inkH'] - r['sprite']) < 1e-6 or key == 0)
        check('%-17s rig in profile, no card bob/squash, collision, back = baked, bubble + talk hold' % nm, good,
              '' if good else json.dumps(r))
        check('%-17s stands as tall as its baked sprite' % nm, hok, '%.4f units (bubble anchor %.3f, top of card %.3f)' % (r['H'], r['anchor'] or 0, r['quadTop']))
    print('page errors:', errs or 'none'); ok_all &= not errs
    b.close()
    if len(sys.argv) > 2:
        # the rabbit moves exactly as in the m21 build: same vertices after the same 90 frames
        def rabbit(path):
            b, pg, errs = open_page(pw, path)
            v = pg.evaluate("""()=>{__step(90);const p=people.find(q=>q.ch===0),L=p.m.userData.rig;
              return {on:L.on,s:p.s,pos:Array.from(L.pr.mesh.geometry.attributes.position.array),pose:L.anim.pose.legL.r}}""")
            b.close(); return v
        a, c = rabbit(sys.argv[1]), rabbit(sys.argv[2])
        d = max(abs(x-y) for x, y in zip(a['pos'], c['pos']))
        check('rabbit: same walker state and rig vertices as the m21 build after 90 frames', a['s'] == c['s'] and len(a['pos']) == len(c['pos']) and d < 1e-9, 'max vertex difference %g' % d)
    print('ALL PASS' if ok_all else 'SOME FAILED')
