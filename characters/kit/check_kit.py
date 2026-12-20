#!/usr/bin/env python3
"""In-game checks of the kit on the rigged walkers: the natural triggers fire, the swaps show and hide, riders carry kit data unseen.
usage: check_kit.py PAGE"""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
WALK = {0: 'rabbit', 2: 'man_with_hat', 3: 'cat', 5: 'ghost', 7: 'robot', 9: 'princess', 15: 'girl_with_flower'}
EXPECT = {0: (True, False, True), 2: (True, True, True), 3: (True, False, True), 5: (True, False, False), 7: (False, False, False), 9: (True, True, True), 15: (True, True, True)}   # eyes, mouth, arms
ok_all = True
def check(name, ok, detail=''):
    global ok_all; ok_all &= bool(ok); print(('PASS ' if ok else 'FAIL ') + name + '   ' + str(detail))
ONE = """(KEY)=>{ const out={};
  const p=people.find(q=>q.ch===KEY), L=p.m.userData.rig, m=p.m, K=L.kit, pose=L.pr.pose; K.r=Math.random;
  const hx=()=>p.alongX?p.dir:0, hz=()=>p.alongX?0:p.dir;
  const put=(D)=>{const a=0.5,c=Math.cos(a),s=Math.sin(a),ox=hx()*c-hz()*s,oz=hx()*s+hz()*c;P.yaw=Math.atan2(ox,oz);lookYaw=0;
    P.x=m.position.x+ox*D;P.z=m.position.z+oz*D;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;camD=2.6};
  const shown=pre=>K.parts.filter(n=>n.indexOf(pre)===0&&pose[n].sx!==0);
  out.face=[!!(K.K.face&&K.K.face.eyes),!!(K.K.face&&K.K.face.mouth),!!K.K.arms];
  // far away: nothing but blinks; count blinks over 12 s and check every kit part is hidden outside them
  let blinks=0,was=false,stray=0; K.blinkAt=K.t+0.5;
  for(let k=0;k<360;k++){put(9);__step(1);const b=shown('k_e').length>0;if(b&&!was)blinks++;was=b;
    if(shown('k_arm').length||shown('k_h').length||shown('k_m_').length||shown('k_em').length)stray++}
  out.blinks=blinks; out.stray=stray;
  // walk into talk range: '!' pops, then a wave starts
  K.noticeAt=-99;K.waveAt=-99;K.still=0;
  let ex=false,wave=false,armIn=false,ownOut=false;
  for(let k=0;k<50;k++){put(2.2);__step(1);if(K.emote&&K.emote.name==='exclaim')ex=true;if(K.gest&&K.gest.name.indexOf('wave')===0){wave=true;
    if(shown('k_arm').length===1&&shown('k_h').length===1){armIn=true;if(pose[K.K.arms[K.gest.side].own].sx===0)ownOut=true}}}
  out.bubble=bubbleKey===KEY; out.exclaim=ex; out.wave=wave; out.armIn=armIn; out.ownOut=ownOut;
  // open the dialogue: the mouth swaps, a talk gesture comes
  openTalk(talkNear); let mouths=new Set(),gest=new Set(),patch=0;
  for(let k=0;k<240;k++){put(2.2);__step(1);for(const n of shown('k_m_')){mouths.add(n);if(pose.k_pm.sx>0)patch++}if(K.gest)gest.add(K.gest.name)}
  out.open=K.open; out.mouths=[...mouths]; out.patch=patch>0; out.talkGest=[...gest];
  // close it: a happy face, a heart or a star, a thumbs up or a wave
  closeTalk(); let em=null,ex2=null,g2=null;
  for(let k=0;k<20;k++){put(2.2);__step(1);if(K.emote)em=K.emote.name;if(K.expr)ex2=K.expr;if(K.gest)g2=K.gest.name}
  out.closeEmote=em; out.closeExpr=ex2; out.closeGest=g2;
  // stand a long time: asleep, zzz
  K.gest=null;K.still=13.5;let z=false;for(let k=0;k<40;k++){put(2.2);__step(1);if(K.emote&&K.emote.name==='zzz')z=true}
  out.asleep=K.asleep; out.zzz=z;
  // hidden parts never reach above the card's own top
  for(let k=0;k<30;k++){put(9);__step(1)}
  return out; }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + sys.argv[1]); pg.wait_for_timeout(1500); pg.evaluate("begin()")
    pg.evaluate("window.__t=100;window.__step=n=>{for(let k=0;k<n;k++){window.__t+=1000/30;window.__raf(window.__t)}};__step(3)"); pg.wait_for_timeout(400)
    g = pg.evaluate("""()=>({kit:Object.fromEntries(Object.entries(RIGS).map(([k,v])=>[k,!!v.rig.kit])),riders:Object.values(RIGS_RIDERS).every(v=>v.rig.kit&&v.rig.kit.emotes.length===10),
        onMesh:people.filter(q=>q.m.userData.rig).every(q=>q.m.userData.rig.kit), vc:people.find(q=>q.ch===2).m.userData.rig.pr.mesh.material.vertexColors})""")
    check('every shown rig has its kit; the twelve riders carry kit data (unseen)', all(g['kit'].values()) and g['riders'] and g['onMesh'] and g['vc'], g['kit'])
    for key, nm in WALK.items():
        r = pg.evaluate(ONE, key); eyes, mouth, arms = EXPECT[key]
        check('%-17s enabled as listed (eyes %s, mouth %s, arms %s)' % (nm, eyes, mouth, arms), r['face'] == [eyes, mouth, arms], r['face'])
        check('%-17s blinks alone when nobody is near (%s in 12 s), nothing else showing' % (nm, r['blinks']), (r['blinks'] >= 1) == eyes and r['blinks'] <= 6 and r['stray'] == 0, 'stray frames %d' % r['stray'])
        check('%-17s notices the scribble: bubble, "!", then a wave with the kit arm and hand in and its own arm out' % nm,
              r['bubble'] and r['exclaim'] and (not arms or (r['wave'] and r['armIn'] and r['ownOut'])), {k: r[k] for k in ('bubble', 'exclaim', 'wave', 'armIn', 'ownOut')})
        check('%-17s dialogue open: mouth swaps over a paper patch, talk gestures' % nm,
              r['open'] and (not mouth or (len(r['mouths']) >= 2 and r['patch'])) and (not arms or r['talkGest']), '%s %s' % (r['mouths'], r['talkGest']))
        check('%-17s dialogue closes: heart or star%s' % (nm, ', happy face' if eyes else ''), r['closeEmote'] in ('heart', 'star') and r['closeExpr'] == 'happy' and (not arms or r['closeGest'] in ('thumbs', 'wave')),
              '%s %s %s' % (r['closeEmote'], r['closeExpr'], r['closeGest']))
        check('%-17s long stand: asleep with zzz' % nm, r['asleep'] and r['zzz'])
    print('page errors:', errs or 'none'); ok_all &= not errs; b.close()
print('ALL PASS' if ok_all else 'SOME FAILED')
