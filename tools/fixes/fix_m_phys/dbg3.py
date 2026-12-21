from playwright.sync_api import sync_playwright
OUT='/tmp/map/fix_m_phys/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append(m.type+' '+m.text[:300]) if 'GL' not in m.text else None)
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+OUT+'out/park_index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("begin()"); pg.wait_for_timeout(500)
    pg.evaluate("missionStart('sports.soccer')"); pg.wait_for_timeout(2500)
    try: pg.evaluate("MISSIONS.byId['sports.soccer'].frame(0.05,MH)")
    except Exception as e: print('frame err',str(e)[:400])
    print(errs[:8])
    b.close()
