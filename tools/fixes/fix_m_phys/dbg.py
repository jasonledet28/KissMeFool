from playwright.sync_api import sync_playwright
OUT='/tmp/map/fix_m_phys/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+OUT+'out/park_index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("begin()"); pg.wait_for_timeout(500)
    pg.evaluate("missionStart('phys.skatepark')"); pg.wait_for_timeout(800)
    pg.evaluate("const R=M_PHYS.RAMPS[1];P.x=R.ox-1.5;P.z=R.oz;P.y=surfaceY(P.x,P.z)+BALL_R;P.grounded=true;P.vy=0;P.yaw=-Math.PI/2;lookYaw=0;inp.F=true")
    for i in range(16):
        pg.wait_for_timeout(200)
        print(pg.evaluate("[P.x.toFixed(2),P.y.toFixed(3),P.grounded,(surfaceY(P.x,P.z)).toFixed(3),state,inp.F]"))
    print(errs[:3])
    b.close()
