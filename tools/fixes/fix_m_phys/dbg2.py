from playwright.sync_api import sync_playwright
OUT='/tmp/map/fix_m_phys/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='warning' and 'GL' not in m.text else None)
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+OUT+'out/park_index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("begin()"); pg.wait_for_timeout(500)
    pg.evaluate("missionStart('subway.explore')"); pg.wait_for_timeout(800)
    print(pg.evaluate("JSON.stringify(SUBWAY_ENTRANCE)"))
    pg.evaluate("inp.F=true")
    for i in range(10):
        pg.wait_for_timeout(500)
        print(pg.evaluate("[P.x.toFixed(2),P.z.toFixed(2),INTERIOR.on,INTERIOR.busy,[...document.querySelectorAll('div')].filter(d=>d.textContent==='Walk into the entrance to go down to the subway').map(d=>d.style.display).join()]"))
    print(errs[:6])
    b.close()
