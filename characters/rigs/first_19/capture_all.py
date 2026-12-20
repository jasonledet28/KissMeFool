#!/usr/bin/env python3
"""Contact sheets and walk strips of the rigged characters in the game. Frames are stepped by hand (fixed 1/30 s).

usage: capture_all.py PAGE OUT_DIR rest NAME...          rest pose in the game (baked sprite | rig | pose.png), one row per character
       capture_all.py PAGE OUT_DIR walk[:VIEW] NAME...    walk strip, VIEW = side (default), front, threeq, back
       capture_all.py PAGE OUT_DIR idle|talk|turn|slide NAME...
Riders (not shown in the game) are put on a spare walker for the shot: test only.
"""
import sys, json, os, math
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

KEYS = dict(rabbit=0, curly_girl=1, man_with_hat=2, cat=3, striped_kid=4, ghost=5, robot=7, hoodie_kid=8, princess=9, dog=10, mushroom=11,
            duck=12, astronaut=13, star_head=14, girl_with_flower=15, skeleton=16, cowboy=17, alien=18, bear=19)
page, out, mode = sys.argv[1], sys.argv[2], sys.argv[3]; names = sys.argv[4:]
os.makedirs(out, exist_ok=True)
LAUNCH = dict(executable_path='/usr/bin/google-chrome',
              args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
W, H = 1000, 700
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

def strip(frames, labels, path, title, per=4):
    w, h = frames[0].size; rows = (len(frames)+per-1)//per
    im = Image.new('RGB', (w*per, (h+22)*rows), 'white'); d = ImageDraw.Draw(im)
    for i, f in enumerate(frames):
        x, y = (i % per)*w, (i//per)*(h+22)
        im.paste(f, (x, y+22)); d.text((x+4, y+5), labels[i] + ('   ' + title if i == 0 else ''), fill='black')
    im.save(path); print('wrote', path)

with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH)
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + page); pg.wait_for_timeout(1500)
    pg.evaluate("begin()"); pg.evaluate(SETUP)
    pg.evaluate("__step(3)"); pg.wait_for_timeout(400); pg.evaluate("__step(3)")

    def grab(box=(380, 420)):
        x, y = pg.evaluate("__scr()")
        x0 = max(0, min(W-box[0], x-box[0]/2)); y0 = max(0, min(H-box[1], y-box[1]/2))
        pg.screenshot(path=out+'/_f.png', clip=dict(x=x0, y=y0, width=box[0], height=box[1]))
        return Image.open(out+'/_f.png').convert('RGB')
    def settle(ang, D, fov, n=20, clear=True):
        if clear: pg.evaluate("__clear()")
        for _ in range(n): pg.evaluate("([a,D,f])=>{__aim(a,D,f);__step(1);}", [ang, D, fov])
    def use(nm):
        r = pg.evaluate("__use(%d)" % KEYS[nm]); pg.wait_for_timeout(250); pg.evaluate("__step(2)"); return r

    view = 'side'
    if ':' in mode: mode, view = mode.split(':')
    if mode == 'rest':
        rows = []
        for nm in names:
            how = use(nm)
            pg.evaluate("__clear(); __R().__v=__R().v; __R().v=0")
            settle(0.0, 7, 20, n=6, clear=False)
            # the baked sprite: the rig is taken off for one shot
            pg.evaluate("(()=>{const m=__R().m; window.__L=m.userData.rig; delete m.userData.rig; m.geometry=skGeo.person; m.scale.set(1,1,1); __aim(0,7,20); __step(2);})()")
            baked = grab()
            pg.evaluate("(()=>{const m=__R().m; m.userData.rig=window.__L; __L.on=false; __rest(true); __aim(0,7,20); __step(2);})()")
            rig = grab()
            info = pg.evaluate("""(()=>{const p=__R(),L=p.m.userData.rig,g=L.pr.mesh.geometry.attributes.position.array;let y1=-9,y0=9;
               for(let i=1;i<g.length;i+=3){y1=Math.max(y1,g[i]);y0=Math.min(y0,g[i])}
               return {on:L.on,H:+L.H.toFixed(4),sprite:+rigSpriteHeight(p.ch).toFixed(4),inkTop:+((L.pr.rig.height)/L.P).toFixed(4),quadTop:+y1.toFixed(4),quadBottom:+y0.toFixed(4)}})()""")
            pg.evaluate("__rest(false); __R().v=__R().__v")
            print(nm, how, info)
            ref = Image.open('/tmp/map/agent_parts2/%s/pose.png' % nm).convert('RGB') if nm != 'rabbit' else Image.open('/tmp/map/agent_rabbit_parts/pose.png').convert('RGB')
            # pose.png scaled so its figure is as tall as the rig in the shot: 283 px per unit at this camera (700 px / (2*7*tan 10 deg))
            J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rig', nm + '_rig.json')))
            S = ref.height / (J['bounds'][3]-J['bounds'][1]+8)          # pose.png px per sheet px
            k = info['H']*283.5 / (J['height']*S)
            ref = ref.resize((max(1, round(ref.width*k)), max(1, round(ref.height*k))), Image.LANCZOS)
            cell = Image.new('RGB', (380, 420), (214, 226, 200)); cell.paste(ref, ((380-ref.width)//2, max(0, (420-ref.height)//2)))
            row = Image.new('RGB', (380*3, 442), 'white'); d = ImageDraw.Draw(row)
            for i, (im, lab) in enumerate(((baked, 'baked sprite in the game (H %.3f units)' % info['sprite']), (rig, 'RIG in the game, rest pose (H %.3f)' % info['inkTop']), (cell, 'pose.png (approved)'))):
                row.paste(im, (380*i, 22)); d.text((380*i+4, 5), (nm + ' [cast %d, %s]:  ' % (KEYS[nm], how) if i == 0 else '') + lab, fill='black')
            rows.append(row)
        sheet = Image.new('RGB', (380*3, 442*len(rows)), 'white')
        for i, r in enumerate(rows): sheet.paste(r, (0, 442*i))
        tag = names[0] if len(names) == 1 else '%s_to_%s' % (names[0], names[-1])
        sheet.save(f'{out}/rest_{tag}.png'); print('wrote', f'{out}/rest_{tag}.png')
    else:
        for nm in names:
            how = use(nm)
            if mode == 'walk':
                ang = dict(side=math.pi/2, front=0.0, threeq=math.pi/3.4, back=math.pi)[view]
                settle(ang, 7, 20); sg = pg.evaluate("__side()")
                if view in ('side', 'threeq'): ang *= sg
                settle(ang, 7, 20, n=14)
                frames, labels = [], []
                for k in range(8):
                    pg.evaluate("([a])=>{__aim(a,7,20);__step(2);}", [ang]); frames.append(grab()); labels.append('t=%.2fs' % (k*2/30))
                st = pg.evaluate("(()=>{const p=__R(),L=p.m.userData.rig;return {v:+p.v.toFixed(2),on:L.on,view:L.view,g:L.anim.g}})()")
                print(nm, how, view, json.dumps(st))
                strip(frames, labels, f'{out}/walk_{view}_{nm}.png', f'{nm} [{how}] walk, camera {view}, v={st["v"]}')
            elif mode == 'idle':
                settle(math.pi/2, 7, 20); a = pg.evaluate("__side()")*math.pi/2.5; settle(a, 7, 20, n=14)
                pg.evaluate("__R().__v=__R().v; __R().v=0")
                frames, labels = [], []
                for k in range(8):
                    pg.evaluate("([a])=>{__aim(a,7,20);__step(12);}", [a]); frames.append(grab()); labels.append('t=%.2fs' % (k*12/30))
                strip(frames, labels, f'{out}/idle_{nm}.png', f'{nm} stop, then idle'); pg.evaluate("__R().v=__R().__v")
            elif mode == 'talk':
                settle(0.5, 7, 20)
                frames, labels = [], []
                for k in range(8):
                    pg.evaluate("""(k)=>{const p=__R();const x=p.m.position.x,z=p.m.position.z;
                        const hx=p.alongX?p.dir:0,hz=p.alongX?0:p.dir; const a=0.35*__side(), c=Math.cos(a), s=Math.sin(a);
                        const ox=hx*c-hz*s, oz=hx*s+hz*c; P.x=x+ox*2.4;P.z=z+oz*2.4;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;
                        P.yaw=Math.atan2(ox,oz);lookYaw=0;lookPitch=0.2;camD=2.6;cam.fov=38;cam.updateProjectionMatrix();
                        __step(k==0?4:10); if(k==1&&talkNear)openTalk(talkNear); }""", k)
                    pg.screenshot(path=out+'/_f.png', clip=dict(x=250, y=40, width=500, height=560))
                    frames.append(Image.open(out+'/_f.png').convert('RGB').resize((375, 420), Image.LANCZOS)); labels.append('t=%.2fs' % (k*10/30))
                print(nm, 'talk', pg.evaluate("({talk, bubbleKey, wTalk:__R().m.userData.rig.anim.wTalk})"))
                strip(frames, labels, f'{out}/talk_{nm}.png', f'{nm} talk: bubble + dialogue open'); pg.evaluate("closeTalk()")
            elif mode == 'turn':
                settle(math.pi/2, 7, 20); sg = pg.evaluate("__side()"); settle(sg*math.pi/2, 7, 20, n=14)
                frames, labels = [], []
                for k in range(8):
                    pg.evaluate("(k)=>{ if(k==1)__R().dir*=-1; __aim((k>=1?-1:1)*SG*Math.PI/2,7,20); __step(1); }".replace('SG', str(sg)), k)
                    frames.append(grab()); labels.append('t=%.2fs' % (k/30))
                strip(frames, labels, f'{out}/turn_{nm}.png', f'{nm} turn flip on reverse')
            elif mode == 'slide':
                settle(math.pi/2, 7, 20, n=30)
                res = pg.evaluate("""()=>{const p=__R(),L=p.m.userData.rig,rig=L.pr.rig;const out={v:p.v,maxDrift:0,stances:0,samples:0};
                  if(!rig.roles.footL)return {float:true};
                  const legs=[[rig.roles.footL,0],[rig.roles.footR,0.5]], tr=[null,null], ax=new THREE.Vector3();
                  for(let k=0;k<180;k++){ __aim(Math.PI/2,7,20); __step(1,1000/60);
                    const hx=p.alongX?p.dir:0,hz=p.alongX?0:p.dir; const along=p.m.position.x*hx+p.m.position.z*hz;
                    ax.set(1,0,0).applyQuaternion(p.m.quaternion); const sx=(ax.x*hx+ax.z*hz)*p.m.scale.x;
                    const D=L.anim.g.D;
                    legs.forEach(([nm,off],i)=>{ const pv=rig.parts[nm].pivot, q=L.pr.point(nm,pv[0],pv[1]);
                      const ph=(((L.anim.st.phase+off)%1)+1)%1, planted=ph<D; const a=along+sx*q[0]/L.P;
                      if(planted){ if(!tr[i]){tr[i]={a0:a};out.stances++} out.maxDrift=Math.max(out.maxDrift,Math.abs(a-tr[i].a0)); out.samples++; } else tr[i]=null; }); }
                  out.g=L.anim.g; out.view=L.view; out.sheetPxPerUnit=L.P; out.maxDriftSheetPx=out.maxDrift*L.P; return out; }""")
                print(nm, how, 'slide', json.dumps(res))
    print('page errors:', errs or 'none')
    b.close()
