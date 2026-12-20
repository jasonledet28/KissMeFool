import sys, time, json
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
def run(page):
    with sync_playwright() as p:
        b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':900,'height':600})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
        pg.goto('file://'+page); pg.wait_for_timeout(6000); pg.keyboard.press('Space'); pg.wait_for_timeout(2500)
        out={}
        for name,x,z,sx,sz in [('start',None,None,0,0),('junction',-54.1,-46.75,-1,0),('street',-110,-46.75,-1,0),('cemetery',8,150,0,-1)]:
            if x is not None:
                pg.evaluate("""([x,z,sx,sz])=>{updateCam=()=>{cam.position.set(x+sx*17,surfaceY(x,z)+3,z+sz*17);cam.lookAt(x,surfaceY(x,z)+1,z);updateTreeCards();if(typeof bbPick==='function')bbPick()}}""",[x,z,sx,sz])
            pg.wait_for_timeout(1500)
            r=pg.evaluate("""()=>new Promise(res=>{renderer.info.autoReset=false;let n=0,t0=performance.now(),calls=0;const f=()=>{n++; if(n===1){renderer.info.reset()} if(n<25)requestAnimationFrame(f); else {const c=renderer.info.render.calls/24; renderer.info.autoReset=true; res({ms:(performance.now()-t0)/24,calls:c,tex:renderer.info.memory.textures,geo:renderer.info.memory.geometries})}};requestAnimationFrame(f)})""")
            out[name]=r
        b.close(); return out,errs
for attempt in range(2):
    try: o,e=run(sys.argv[1]); print(json.dumps(o),'errors',e); break
    except Exception as ex: print('retry',ex)
