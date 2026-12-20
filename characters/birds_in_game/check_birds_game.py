#!/usr/bin/env python3
"""Checks on the rigged birds in the built page.   usage: check_birds_game.py PAGE
Frames are stepped by hand (1/30 s). The page is played for 40 s with the scribble walked into the flock three times."""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
JS = """()=>{ window.__t=100; const step=()=>{window.__t+=1000/30;window.__raf(window.__t)};
  for(let i=0;i<5;i++)step();
  BIRD_TUNE.far=1e9;   // test only: every bird's parts move, however far it is from the camera
  const out={n:pigeons.length, rigged:pigeons.filter(b=>b.rg).length, oneMesh:pigeons.every(b=>b.m.isMesh&&b.m.children.length===0),
    oneMat:new Set(pigeons.map(b=>(b.m.material.userData.occBase||b.m.material).uuid)).size, oneTex:pigeons.every(b=>b.m.material.map===birdRigMat.map)};
  // rest: every rig stands as tall as today's sprite and has its feet on the ground line
  const ext=b=>{const p=b.m.geometry.attributes.position;let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i))}return [y0,y1]};
  out.rest=pigeons.map(b=>{const R=BIRD_RIGS[b.k].rig;const J=b.rg.pr;for(const n in J.pose){const q=J.pose[n];q.r=q.x=q.y=0}J.apply();const e=ext(b);return {k:b.k,H:BIRD_RIGS[b.k].H,y0:e[0],y1:e[1]}});
  // play: limits of every channel, feet, bounds, facing
  const lim={}; pigeons.forEach(b=>lim[b.k]={nw:b.rg.B.wings.length,cap:BIRD_TUNE.wingCap[b.k]||1,pcap:BIRD_TUNE.peckCap[b.k]||1,head:0,wing:0,body:0,lift:0,footLow:0,acts:{}});
  let bad=0, facingBad=0, facingN=0, outside=0, flew=0, nan=0; const _a=new THREE.Vector3();
  window.__play=(f0,f1)=>{ for(let f=f0;f<f1;f++){
    if(f===200||f===600||f===1000){const b=pigeons[(f/200)|0];P.x=b.x+1;P.z=b.z;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0}
    if(f%300===150)pigeons.forEach((b,i)=>{if(i%3===(f/300|0)%3){b.flee=1.2}});          // and some take off by themselves, so every bird flies
    step();
    for(const b of pigeons){const g=b.rg,B=g.B,q=g.pr.pose,L=lim[b.k];
      if(b.flee>0)flew++;
      L.acts[g.act]=1;
      if(B.head)L.head=Math.max(L.head,Math.abs(q[B.head].r)/Math.abs(B.peck));
      else L.body=Math.max(L.body,Math.abs(q.body.r)/8);
      for(const w of B.wings)L.wing=Math.max(L.wing,Math.abs(q[w[0]].r)/Math.abs(w[1]));
      L.lift=Math.max(L.lift,(-q[B.legL].y-q.body.y)/B.lift,(-q[B.legR].y-q.body.y)/B.lift);
      const p=b.m.geometry.attributes.position.array;for(let i=0;i<p.length;i++)if(!isFinite(p[i]))nan++;
      const flying=b.flee>0||b.h>0.05;
      if(!flying&&g.land>=1){const e=ext(b);L.footLow=Math.min(L.footLow,e[0])}
      if(b.x<WX0||b.x>XE||b.z<GZ0-2||b.z>GZ1+2)outside++;
      // facing: a bird drawn in profile that has walked the same way for a while looks where it goes
      if(B.faces&&!flying&&g.act==='walk'&&Math.abs(g.flip)===1&&g.ww>0.9){facingN++;
        _a.set(1,0,0).applyQuaternion(b.m.quaternion);const hd=(Math.sin(b.dir)*_a.x+Math.cos(b.dir)*_a.z)>=0?1:-1;
        if(Math.sign(b.m.scale.x)*B.faces!==hd)facingBad++}
    }
  }
  };
  window.__done=()=>{ out.lim=lim; out.facingN=facingN; out.facingBad=facingBad; out.outside=outside; out.flew=flew; out.nan=nan; return out };
  return true }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + sys.argv[1]); pg.wait_for_timeout(1500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(700)
    pg.evaluate(JS)
    for f in range(0, 1200, 60): pg.evaluate("__play(%d,%d)" % (f, f + 60))      # in short runs: swiftshader drops the WebGL context when 1200 frames are rendered in one call
    r = pg.evaluate("__done()"); b.close()
res = []
def chk(name, ok, info=''): res.append(ok); print('PASS' if ok else 'FAIL', name, info)
chk('20 birds, all rigged', r['n'] == 20 and r['rigged'] == 20, '%d/%d' % (r['rigged'], r['n']))
chk('one mesh per bird, no children', r['oneMesh'])
chk('one shared material and atlas', r['oneMat'] == 1 and r['oneTex'], 'materials %d' % r['oneMat'])
worst = max(abs((e['y1'] - e['y0']) / e['H'] - 1) for e in r['rest'])
chk('rest height = today\'s sprite height (within 2%)', worst < 0.02, 'worst %.3f' % worst)
chk('rest feet on the ground line (within 0.006 units)', all(abs(e['y0']) < 0.006 for e in r['rest']), 'lowest %.4f' % min(e['y0'] for e in r['rest']))
L = r['lim']
chk('head never past the pose-test peck angle', all(v['head'] <= v['pcap'] + 0.0001 for v in L.values()), 'max share %.2f' % max(v['head'] for v in L.values()))
chk('fused body never past 8 degrees (+ walk rock 1.6)', all(v['body'] <= 1.21 for v in L.values()), 'max share %.2f' % max(v['body'] for v in L.values()))
chk('wings never past the pose-test raise', all(v['wing'] <= v['cap'] + 0.0001 for v in L.values()), 'max share %.2f' % max(v['wing'] for v in L.values()))
chk('legs never lifted past the pose-test lift (relative to the ground)', all(v['lift'] <= 1.0001 for v in L.values()), 'max share %.2f' % max(v['lift'] for v in L.values()))
chk('every bird walked, and stopped to peck or look', all('walk' in v['acts'] and ('peck' in v['acts'] or 'look' in v['acts']) for v in L.values()),
    'pecked %d, looked %d' % (sum('peck' in v['acts'] for v in L.values()), sum('look' in v['acts'] for v in L.values())))
chk('every bird with a wing beat it to its full allowed raise', all(v['wing'] > 0.9 * v['cap'] for v in L.values() if v['nw']), str({k: round(v['wing'], 2) for k, v in L.items() if v['nw'] and v['wing'] <= 0.9 * v['cap']}))
chk('every head pecked to its angle; every fused body tipped', all((v['head'] / v['pcap'] if v['head'] else v['body']) > 0.95 for k, v in L.items() if 'peck' in v['acts']), str({k: (round(v['head'], 2), round(v['body'], 2)) for k, v in L.items()}))
chk('feet never sink under the ground on the ground (0.012 units)', all(v['footLow'] > -0.012 for v in L.values()), 'lowest %.4f' % min(v['footLow'] for v in L.values()))
chk('profile birds face the way they walk', r['facingN'] > 500 and r['facingBad'] == 0, '%d samples, %d wrong' % (r['facingN'], r['facingBad']))
chk('birds flew (scatter) and none left the map', r['flew'] > 100 and r['outside'] == 0, 'flee frames %d, outside %d' % (r['flew'], r['outside']))
chk('no NaN in any vertex', r['nan'] == 0)
chk('no page errors', not errs, str([e[:160] + ' ... ' + e[-300:] for e in errs[:3]]))
print('ALL PASS' if all(res) else 'SOME FAILED', len(res), 'checks')
