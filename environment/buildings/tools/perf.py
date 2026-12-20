import sys, json, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
V={'7th':(-183.5,-80,1.7,-168,-63,4.5,60),'8th':(-51,-66,1.7,-66,-50,5,60),'ppw':(73,-23,1.7,58,-7,6,62),'street':(-150,-46.75,2.2,-110,-46.75,3,50)}
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':900,'height':600})
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+os.path.abspath(sys.argv[1]),timeout=120000); pg.wait_for_timeout(5000); pg.keyboard.press('Space')
    pg.wait_for_function('()=>window.BS_READY===true',timeout=120000); pg.wait_for_timeout(1500)
    out={}
    for n,v in V.items():
        pg.evaluate("""(v)=>{const [cx,cz,ch,lx,lz,lh,fov]=v;updateCam=()=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(cx,surfaceY(cx,cz)+ch,cz);cam.lookAt(lx,surfaceY(cx,cz)+lh,lz); if(typeof updateTreeCards==='function')updateTreeCards();};P.x=cx;P.z=cz;}""",list(v))
        pg.wait_for_timeout(800)
        r=pg.evaluate("""()=>new Promise(res=>{renderer.info.autoReset=false;const ts=[];let calls=0,tris=0,n=0;let last=performance.now();
          function f(){const t=performance.now();ts.push(t-last);last=t;calls=Math.max(calls,renderer.info.render.calls);tris=Math.max(tris,renderer.info.render.triangles);renderer.info.reset();
            if(++n<45)requestAnimationFrame(f);else{ts.sort((a,b)=>a-b);renderer.info.autoReset=true;res({calls,tris,ms_med:+ts[ts.length>>1].toFixed(1),tex:renderer.info.memory.textures,geo:renderer.info.memory.geometries})}}
          renderer.info.reset();requestAnimationFrame(f)})""")
        out[n]=r
    print(json.dumps(out)); b.close()
