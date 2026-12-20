import json,sys
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
page=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':320,'height':220}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://'+page); pg.wait_for_timeout(4000); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(500); pg.evaluate("window.__raf(80)")
    pg.evaluate("""()=>{P.x=-300;P.z=-300;window.__t=0;
      window.__snap=()=>({c:cars.map(c=>[c.m.position.x,c.m.position.z]),b:bikes.map(c=>[c.m.position.x,c.m.position.z]),p:people.map(p=>[p.m.position.x,p.m.position.z,p.dir]),m:CEMETERY_MICE.map(m=>[m.x,m.z])});
      window.__flips=people.map(()=>0);
      window.__sim=(n)=>{const dt=1/30;for(let k=0;k<n;k++){__t+=dt;SIM.t+=dt;const d0=people.map(p=>p.dir);
        for(const p of people)updatePerson(p,dt);for(const m of CEMETERY_MICE)updateMouse(m,dt);for(const c of cars)updateCar(c,dt);for(const q of bikes)updateBike(q,dt);
        people.forEach((p,i)=>{if(p.dir!==d0[i])__flips[i]++})}}}""")
    snaps=[]
    for i in range(60):          # 600 s
        pg.evaluate("__sim(300)")
        if i in (47,59): snaps.append(pg.evaluate("__snap()"))
    a,c=snaps
    mv=lambda k,th:sum(1 for u,v in zip(a[k],c[k]) if abs(u[0]-v[0])+abs(u[1]-v[1])>th)
    print(page.split('/')[-2],'in the last 2 of 10 minutes: cars moving',mv('c',3),'/',len(a['c']),' bikes moving',mv('b',3),'/',len(a['b']),' walkers moving',mv('p',2),'/',len(a['p']),' mice moved',mv('m',0.5),'/',len(a['m']),' most direction flips by one walker in 10 min',max(pg.evaluate("__flips")),'errors',errs[:2]); b.close()
