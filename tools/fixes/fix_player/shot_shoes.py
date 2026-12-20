import sys
from playwright.sync_api import sync_playwright
path=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else '/tmp/shoes/game'
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':1000,'height':700})
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+path); pg.wait_for_timeout(1500)
    pg.evaluate("typeof begin==='function' && begin()"); pg.wait_for_timeout(2500)
    pg.screenshot(path=out+'_idle.png')
    # walk forward
    pg.evaluate("inp.F=true"); pg.wait_for_timeout(1200)
    for i in range(6):
        pg.screenshot(path=f'{out}_walk{i}.png'); pg.wait_for_timeout(37)
    pg.evaluate("inp.F=false"); pg.wait_for_timeout(800)
    # poses: phase stepped by hand, then drawn once each
    info=pg.evaluate("""()=>{const r=[];shoeWalk=1;
      for(let i=0;i<12;i++){shoePh=i/12;shoeWalk=1;
        const dist=Math.hypot(cam.position.x-P.x,cam.position.y-P.y,cam.position.z-P.z);
        const ppu=innerHeight/(2*dist*Math.tan(cam.fov*Math.PI/360));
        shoesFrame(0,1e-4,ppu);renderer.render(scene,cam);r.push(renderer.domElement.toDataURL('image/png'))}
      return r}""")
    import base64
    for i,d in enumerate(info): open(f'{out}_pose{i:02d}.png','wb').write(base64.b64decode(d.split(',')[1]))
    print('errors',errors or 'none')
    b.close()
