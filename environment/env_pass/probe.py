import sys,json
from playwright.sync_api import sync_playwright
path=sys.argv[1]; js=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':900,'height':600}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+path); pg.wait_for_timeout(2000); pg.evaluate("begin()"); pg.wait_for_timeout(1000)
    print(json.dumps(pg.evaluate(js))); print('errs',errs); b.close()
