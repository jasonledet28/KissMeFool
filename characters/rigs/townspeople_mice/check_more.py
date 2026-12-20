#!/usr/bin/env python3
"""In-game checks of the new rigs (townspeople walkers and the 30 cemetery mice).   usage: check_more.py PAGE"""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
ok_all = True
def check(name, ok, detail=''):
    global ok_all; ok_all &= bool(ok); print(('PASS ' if ok else 'FAIL ') + name + '   ' + str(detail))
SETUP = """()=>{ window.__fv=-1; const wv0=walkerView; walkerView=function(a,b,c,d){return window.__fv>=0?window.__fv:wv0(a,b,c,d)}; cemWalkable=()=>true;
  window.__far=()=>{P.x=CEM_CX-30;P.z=CEM_Z+5;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0};
  window.__walk=(m)=>{m.wait=0;m.tx=m.x+m.hx*50;m.tz=m.z+m.hz*50};
  // the rig's drawn extent (units, mesh space, base parts only) in its current pose
  window.__ext=(A)=>{const pos=A.pr.mesh.geometry.attributes.position.array,rig=A.pr.rig;let y0=1e9,y1=-1e9;
    A.pr.order.forEach((n,i)=>{if(rig.parts[n].k!==undefined)return;for(let k=0;k<4;k++){const y=pos[i*12+k*3+1];y0=Math.min(y0,y);y1=Math.max(y1,y)}});return [y0,y1]};
}"""
STATIC = """()=>{ const out={};
  out.walkRigs=WALK_CAST.map(k=>[k,!!RIGS[k],!!(people.find(p=>p.ch===k).m.userData.rig)]);
  out.riders=[...BOARD_CAST,...RIDE_CAST].map(k=>[k,!!RIGS[k],!!RIGS_RIDERS[k],!!(RIGS_RIDERS[k]&&RIGS_RIDERS[k].rig.kit)]);
  out.mice=CEMETERY_MICE.map(m=>{const L=m.m.userData.rig;return [m.ch,L?Object.keys(L.V).join('+'):null,L&&L.baseS,!!(L&&L.kit),!!(L&&L.kit&&(L.kit.K.face||L.kit.K.arms))]});
  out.atlas=[...new Set([...Object.values(RIGS_MICE).map(r=>r.atlas),...[21,23,24,25,26,27,28,29,30,31,32].map(k=>RIGS[k].atlas)])].length;
  out.tex=Object.keys(RIG_TEX).length;
  out.kit=[21,23,24,25,26,27,28,29,30,31,32].map(k=>{const K=RIGS[k].rig.kit;return [k,!!(K.face&&K.face.eyes),!!(K.face&&K.face.mouth),!!K.arms,K.emotes.length]});
  return out }"""
# one mouse: sizes, views, walk, tail, talk
MOUSE = """(KEY)=>{ const out={}; const m=CEMETERY_MICE.find(q=>q.ch===KEY), L=m.m.userData.rig; __far();
  for(const o of CEMETERY_MICE)if(o!==m){o.wait=1e9;o.x=CEM_CX+20;o.z=CEM_Z+50}
  m.x=CEM_CX;m.z=CEM_Z+30;m.hx=1;m.hz=0;m.wait=1e9; __step(40);
  // at rest: the rig stands as tall as the baked silhouette and its feet are on the ground
  const zero=function(){this.pose=paperZeroPose();this.flip=this.flipTo;return this.pose};
  L.V.front.anim.update=zero; __step(2); const e=__ext(L.V.front), J=L.V.front.pr.rig;
  out.on=L.on; out.h=(J.ground_y-J.bounds[1])/L.V.front.P; out.rigH=J.height/L.V.front.P; out.spriteH=rigSpriteHeight(KEY,0); out.y0=e[0]; out.scale=[m.m.scale.x,m.m.scale.y];
  delete L.V.front.anim.update;
  // walking, each view forced in turn: which rig draws, legs, tail
  out.views={};
  for(const [vn,fv] of [['front',0],['side',1],['back',2]]){
    window.__fv=fv; let la=0,lb=0,both=0,tmin=9,tmax=-9,zc=0,prev=0,bmin=9,bmax=-9,ymax=-9,n=0,geo=null,name=null,baked=0,bob=0;
    for(let k=0;k<20;k++){__walk(m);__step(1)}
    for(let k=0;k<90;k++){__walk(m);__step(1);const A=L.cur,q=A.pr.pose,R=A.pr.rig.roles;
      if(!L.on){baked++;if(m.m.userData.bob>0)bob++;continue}
      name=A.name;geo=m.m.geometry===A.pr.mesh.geometry;n++;
      if(R.legL){const a=-q[R.legL].y-q[R.body].y,b=-q[R.legR].y-q[R.body].y;la=Math.max(la,a);lb=Math.max(lb,b);if(a>1&&b>1)both++}
      if(R.tail){const t=q[R.tail].r;tmin=Math.min(tmin,t);tmax=Math.max(tmax,t);if(prev*t<0)zc++;prev=t||prev}
      bmin=Math.min(bmin,q[R.body].r);bmax=Math.max(bmax,q[R.body].r);ymax=Math.max(ymax,-q[R.body].y)}
    out.views[vn]={name,geo,n,baked,bob,la,lb,both,tail:[tmin,tmax,zc],rock:bmax-bmin,rise:ymax,flip:L.cur.anim.flip,isFloat:L.cur.anim.isFloat,userBob:m.m.userData.bob};
  }
  window.__fv=-1;
  // standing: tail still sways, more slowly
  m.wait=1e9; __step(30); let zc=0,prev=0,tmin=9,tmax=-9; const Rr=L.V.front.pr.rig.roles;
  for(let k=0;k<90;k++){__step(1);if(Rr.tail){const t=L.V.front.pr.pose[Rr.tail].r;tmin=Math.min(tmin,t);tmax=Math.max(tmax,t);if(prev*t<0)zc++;prev=t||prev}}
  out.idleTail=[tmin,tmax,zc]; out.idleView=L.cur.name;
  // the scribble comes near: bubble, the mouse stops, the head bobs; emote
  let hmin=9,hmax=-9,ex=false,moved=0; const x0=m.x; m.wait=0; L.kit.noticeAt=-99;
  for(let k=0;k<60;k++){P.x=m.x+1.5;P.z=m.z+1.2;P.y=surfaceY(P.x,P.z)+BALL_R;__walk(m);__step(1);
    if(k>10){const hd=Rr.head||Rr.body, r=L.V.front.pr.pose[hd].r;hmin=Math.min(hmin,r);hmax=Math.max(hmax,r)} if(L.kit.emote&&L.kit.emote.name==='exclaim')ex=true}
  out.talk={bubble:bubbleKey===KEY,head:hmax-hmin,exclaim:ex,view:L.cur.name,stopped:Math.abs(m.x-x0)<0.3};
  __far(); __step(5);
  return out }"""
PERSON = """(KEY)=>{ const p=people.find(q=>q.ch===KEY), L=p.m.userData.rig; let out={}; __far(); window.__fv=1;
  let la=0,lb=0,both=0,n=0,tz=0,prev=0; const R=L.pr.rig.roles;
  for(let k=0;k<150;k++){__step(1);if(!L.on)continue;n++;const q=L.pr.pose,a=-q[R.legL].y-q[R.body].y,b=-q[R.legR].y-q[R.body].y;la=Math.max(la,a);lb=Math.max(lb,b);if(a>1&&b>1)both++;
    if(R.tail){const t=q[R.tail].r;if(prev*t<0)tz++;prev=t||prev}}
  const J=L.pr.rig; out={n,la,lb,both,tz,bob:p.m.userData.bob,H:L.H,spriteH:rigSpriteHeight(KEY,0),rigH:J.height/L.P,sy:p.m.scale.y};
  window.__fv=-1; return out }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + sys.argv[1]); pg.wait_for_timeout(1500); pg.evaluate("begin()")
    pg.evaluate("window.__t=100;window.__step=n=>{for(let k=0;k<n;k++){window.__t+=1000/30;window.__raf(window.__t)}};__step(3)"); pg.wait_for_timeout(500); pg.evaluate(SETUP)
    s = pg.evaluate(STATIC)
    check('every walker in WALK_CAST has its rig (18)', all(a and c for _, a, c in s['walkRigs']) and len(s['walkRigs']) == 18, [k for k, a, c in s['walkRigs'] if not (a and c)])
    check('the 15 riders are built with kit data and not shown', all((not a) and r and kk for _, a, r, kk in s['riders']) and len(s['riders']) == 15, [x[0] for x in s['riders']])
    check('all 30 mice have a rig at the mouse scale; 33-42 have front+side+back, 43-62 front only',
          len(s['mice']) == 30 and all(v == ('front+side+back' if k <= 42 else 'front') and abs(bs - 0.36) < 1e-9 for k, v, bs, _, _ in s['mice']))
    check('mice: emotes only (own drawn faces, fixed arms)', all(kit and not fa for _, _, _, kit, fa in s['mice']))
    check('one shared atlas for the new set; three atlas textures in all', s['atlas'] == 1 and s['tex'] == 3, s['tex'])
    EXP = {21: (1, 1, 1), 23: (1, 0, 1), 24: (0, 0, 1), 25: (1, 0, 1), 26: (0, 0, 1), 27: (1, 0, 1), 28: (1, 0, 1), 29: (1, 0, 1), 30: (0, 0, 1), 31: (1, 0, 1), 32: (0, 0, 1)}
    check('townspeople kit as listed (eyes, mouth, arms), 10 emotes each', all((int(e), int(m), int(a)) == EXP[k] and n == 10 for k, e, m, a, n in s['kit']), s['kit'])
    for k in (21, 26, 29, 32):
        r = pg.evaluate(PERSON, k)
        check('person %d: march (each leg lifts in turn; both off the rest line only during the 0.22 s turn hop), old bob off, height = baked sprite' % k,
              r['n'] > 100 and r['la'] > 4 and r['lb'] > 4 and r['both'] <= 8 and r['bob'] == 0 and abs(r['rigH'] - r['spriteH']) < 1e-6 and abs(r['sy'] - 1) < 1e-9, {a: round(v, 3) for a, v in r.items()})
        if k == 32: check('person 32 (Rex): tail sways', r['tz'] >= 3, r['tz'])
    for k in (33, 37, 40, 45, 49, 55, 62):
        r = pg.evaluate(MOUSE, k); V = r['views']; three = k <= 42
        check('mouse %d: at rest the rig is as tall as the baked silhouette, feet on the ground (within the soft edge of the line), scale 0.36' % k,
              r['on'] and abs(r['rigH'] - r['spriteH']) < 1e-6 and abs(r['y0']) < 0.02 and abs(abs(r['scale'][0]) - 0.36) < 1e-6 and abs(r['scale'][1] - 0.36) < 1e-6, '%.3f %.3f y0 %.4f' % (r['rigH'], r['spriteH'], r['y0']))
        check('mouse %d: views: front rig from the front; %s' % (k, 'real side and back rigs' if three else 'paper-doll front from the side, baked drawing (with its bob) walking away'),
              V['front']['name'] == 'front' and V['front']['geo'] and (V['side']['name'] == ('side' if three else 'front')) and
              ((V['back']['name'] == 'back' and V['back']['baked'] == 0) if three else (V['back']['n'] == 0 and V['back']['baked'] == 90 and V['back']['bob'] > 0)),
              {v: (V[v]['name'], V[v]['n'], V[v]['baked']) for v in V})
        legs = [v for v in ('front', 'side', 'back') if V[v]['n'] and V[v]['la'] > 0]
        if k == 62: check('mouse 62 (ghost): floats, no legs', V['front']['isFloat'] and V['front']['la'] == 0 and V['front']['rise'] > 1, V['front'])
        elif k == 37: check('mouse 37 (king): front waddles (rocks, never sinks), side and back march', V['front']['la'] == 0 and V['front']['rock'] > 3 and not V['front']['isFloat'] and V['side']['la'] > 4 and V['back']['la'] > 4 and V['side']['both'] == 0, {v: round(V[v]['rock'], 2) for v in V})
        else: check('mouse %d: march in every rig view (each leg lifts in turn, never both)' % k, all(V[v]['la'] > 4 and V[v]['lb'] > 4 and V[v]['both'] == 0 for v in legs) and len(legs) == (3 if three else 2), {v: (round(V[v]['la'], 1), round(V[v]['lb'], 1), V[v]['both']) for v in legs})
        if k not in (49, 55, 62):
            check('mouse %d: tail sways standing and faster while walking' % k, r['idleTail'][1] - r['idleTail'][0] > 6 and V['front']['tail'][1] - V['front']['tail'][0] > 8 and V['front']['tail'][2] > r['idleTail'][2] and r['idleTail'][2] >= 1,
                  'idle %s walk %s' % ([round(x, 1) for x in r['idleTail']], [round(x, 1) for x in V['front']['tail']]))
        T = r['talk']
        check('mouse %d: talk: bubble up, it stops, front view, head bobs, "!"' % k, T['bubble'] and T['stopped'] and T['view'] == 'front' and T['head'] > 0.8 and T['exclaim'] and r['idleView'] == 'front', T)
    print('page errors:', errs or 'none'); ok_all &= not errs; b.close()
print('ALL PASS' if ok_all else 'SOME FAILED')
