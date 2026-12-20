#!/usr/bin/env python3
"""shoot.py PAGE OUTDIR VIEWS_JS [name_filter]  -- photograph spots from street level.
VIEWS_JS is a file holding a JS function body that returns [{name, t:[x,z], D, h, look, fov, side, ax}] ; the camera stands D away from
the target on its street side (or `side`: [dx,dz] unit vector), h above the ground, and looks at the target `look` above the ground."""
import sys, json, time, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
page, out, vjs = sys.argv[1:4]
flt = sys.argv[4] if len(sys.argv)>4 else ''
os.makedirs(out, exist_ok=True)
def run():
    with sync_playwright() as p:
        b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':900,'height':600})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
        pg.goto('file://'+page); pg.wait_for_timeout(6000); pg.keyboard.press('Space'); pg.wait_for_timeout(2500)
        views=pg.evaluate('()=>{'+open(vjs).read()+'}')
        views=[v for v in views if flt in v['name']]
        print(len(views),'views')
        for v in views:
            pg.evaluate("""(v)=>{const [x,z]=v.t; let sx,sz;
              if(v.side){[sx,sz]=v.side}else{const zk=SZ.reduce((b,q)=>Math.abs(q-z)<Math.abs(b-z)?q:b); sx=0; sz=Math.sign(zk-z)||1;}
              const y=surfaceY(x,z);
              window.__uc=()=>{cam.fov=v.fov||40;cam.updateProjectionMatrix();cam.position.set(x+sx*v.D+(v.ax||0),y+(v.h||1.2),z+sz*v.D);cam.lookAt(x,y+(v.look===undefined?1:v.look),z);
                if(typeof updateTreeCards==='function')updateTreeCards(); if(typeof bbPick==='function')bbPick();};
              updateCam=window.__uc; }""",v)
            pg.wait_for_timeout(v.get('wait',700))
            pg.screenshot(path=f"{out}/{v['name']}.png")
        print('errors',errs); b.close()
for attempt in range(3):
    try: run(); break
    except Exception as e: print('retry',e); time.sleep(3)
