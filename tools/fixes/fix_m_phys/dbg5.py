from playwright.sync_api import sync_playwright
OUT='/tmp/map/fix_m_phys/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':1000,'height':700})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+OUT+'out/park_index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("begin()"); pg.wait_for_timeout(500)
    print(pg.evaluate("JSON.stringify(M_PHYS.RAMPS.map(R=>[R.kind,R.ox.toFixed(1),R.oz.toFixed(1),R.y0.toFixed(2),R.w.toFixed(1)]))"))
    for i,(x,z,yaw,pit) in enumerate([(-112,153.5,3.14159+0.5,0.1),(-126,148.5,-1.2,0.25),(-106,148.5,1.2,0.25)]):
        pg.evaluate(f"P.x={x};P.z={z};P.y=surfaceY({x},{z})+BALL_R;P.grounded=true;P.vy=0;P.yaw={yaw};lookYaw=0;lookPitch={pit}")
        pg.wait_for_timeout(1500); pg.screenshot(path=OUT+f'q{i}.png')
    b.close()
