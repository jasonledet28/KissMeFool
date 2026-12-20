#!/usr/bin/env python3
"""Draw calls and frame time in the cemetery (all 30 mice gathered in view), swiftshader.   usage: perf.py PAGE [PAGE...]"""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
JS = """()=>{ window.__t=100; const step=()=>{window.__t+=1000/30;window.__raf(window.__t)};
  cemWalkable=()=>true;
  // the 30 mice in a 6 x 5 block in front of the camera, all walking
  CEMETERY_MICE.forEach((m,i)=>{m.x=CEM_CX-5+(i%6)*2;m.z=CEM_Z+24+Math.floor(i/6)*2;m.hx=i%2?1:-1;m.hz=0});
  const hold=()=>{CEMETERY_MICE.forEach(m=>{m.wait=0;m.tx=m.x+m.hx*50;m.tz=m.z;});P.x=CEM_CX;P.z=CEM_Z+16;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.yaw=Math.PI;lookYaw=0;camD=4};
  for(let k=0;k<30;k++){hold();step()}
  const out={}; let calls=0,tris=0,upd=0; const N=150; const u0=updateMouse; let acc=0;
  updateMouse=function(m,dt){const a=performance.now();u0(m,dt);acc+=performance.now()-a};
  renderer.info.autoReset=false; const fr=[];
  for(let k=0;k<N;k++){hold();renderer.info.reset();const a=performance.now();step();fr.push(performance.now()-a);calls+=renderer.info.render.calls;tris+=renderer.info.render.triangles}
  fr.sort((a,b)=>a-b);
  out.frame_ms_median=fr[N>>1]; out.calls=calls/N; out.tris=tris/N; out.mice_ms=acc/N;
  out.rigged=CEMETERY_MICE.filter(m=>m.m.userData.rig&&m.m.userData.rig.on).length; out.inView=CEMETERY_MICE.filter(m=>{const v=m.m.position.clone().project(cam);return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1}).length;
  out.textures=renderer.info.memory.textures; out.geometries=renderer.info.memory.geometries;
  return out }"""
for page in sys.argv[1:]:
    res = []
    for rep in range(3):
        with sync_playwright() as pw:
            b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700})
            pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
            pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
            pg.goto('file://' + page); pg.wait_for_timeout(1500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(600)
            res.append(pg.evaluate(JS)); b.close()
    print(page); [print('  ', json.dumps({k: round(v, 3) for k, v in r.items()})) for r in res]
