#!/usr/bin/env python3
"""Draw calls and frame time with all 20 birds gathered in view (swiftshader).   usage: perf_birds.py PAGE [PAGE...]"""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
JS = """()=>{ window.__t=100; const step=()=>{window.__t+=1000/30;window.__raf(window.__t)};
  const x0=P.x, z0=P.z;
  // the 20 birds in a 5 x 4 block 6 to 12 units ahead of the scribble (outside the scatter radius), every frame
  const hold=()=>{pigeons.forEach((b,i)=>{b.x=x0-4+(i%5)*2;b.z=z0-6-Math.floor(i/5)*2;b.dir=i%2?1.57:-1.57;b.t=9;b.flee=0;b.h=0;if(b.rg){b.rg.px=b.x-0.0233;b.rg.act='walk';b.rg.actT=9}});P.x=x0;P.z=z0;P.yaw=0;lookYaw=0};
  for(let k=0;k<30;k++){hold();step()}
  let calls=0,tris=0,acc=0; const N=150, u0=updatePigeon;
  updatePigeon=function(b,dt){const a=performance.now();u0(b,dt);acc+=performance.now()-a};
  renderer.info.autoReset=false; const fr=[];
  for(let k=0;k<N;k++){hold();renderer.info.reset();const a=performance.now();step();fr.push(performance.now()-a);calls+=renderer.info.render.calls;tris+=renderer.info.render.triangles}
  fr.sort((a,b)=>a-b);
  return {frame_ms_median:fr[N>>1],calls:calls/N,tris:tris/N,birds_ms:acc/N,rigged:pigeons.filter(b=>b.rg).length,
    inView:pigeons.filter(b=>{const v=b.m.position.clone().project(cam);return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1}).length,
    textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries} }"""
for page in sys.argv[1:]:
    res = []
    for rep in range(3):
        with sync_playwright() as pw:
            b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': 1000, 'height': 700})
            pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
            pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
            pg.goto('file://' + page); pg.wait_for_timeout(1500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(700)
            res.append(pg.evaluate(JS)); b.close()
    print(page); [print('  ', json.dumps({k: round(v, 3) for k, v in r.items()})) for r in res]
