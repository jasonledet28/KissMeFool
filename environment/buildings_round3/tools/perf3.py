import sys, json, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
V={'carroll_north':(-100,-91.9,1.7,-87,-100,3.6,62),'third_south':(-140,138.65,1.7,-127,147,3.6,62),'seventh_west':(-175.8,60,1.7,-187,73,4.6,64),'start':(-116.15,3.8,1.7,-100,3.8,3,60)}
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':900,'height':600})
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+os.path.abspath(sys.argv[1]),timeout=120000); pg.wait_for_timeout(5000); pg.keyboard.press('Space')
    pg.wait_for_function('()=>window.BS_READY===true',timeout=120000); pg.wait_for_timeout(1500); out={}
    for n,v in V.items():
        pg.evaluate("""(v)=>{const [cx,cz,ch,lx,lz,lh,fov]=v;updateCam=()=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(cx,surfaceY(cx,cz)+ch,cz);cam.lookAt(lx,surfaceY(cx,cz)+lh,lz); if(typeof updateTreeCards==='function')updateTreeCards();};P.x=cx;P.z=cz;}""",list(v))
        pg.wait_for_timeout(800)
        out[n]=pg.evaluate("""()=>new Promise(res=>{renderer.info.autoReset=false;let calls=0,tris=0,n=0;
          function f(){calls=Math.max(calls,renderer.info.render.calls);tris=Math.max(tris,renderer.info.render.triangles);renderer.info.reset();
            if(++n<20)requestAnimationFrame(f);else{renderer.info.autoReset=true;res({calls,tris})}}
          renderer.info.reset();requestAnimationFrame(f)})""")
    print(json.dumps(out)); b.close()
