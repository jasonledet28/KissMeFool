#!/usr/bin/env python3
"""shots.py BUILT_HTML OUTDIR PREFIX [view names...]  : screenshots at the changed places."""
import sys, json
from playwright.sync_api import sync_playwright
path, outdir, prefix = sys.argv[1:4]
only = sys.argv[4:]
VIEWS = json.load(open('/tmp/map/agent_env/views.json'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':900,'height':600})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: '+m.text) if m.type=='error' else None)
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+path); pg.wait_for_timeout(2500)
    pg.evaluate("typeof begin==='function' && begin()"); pg.wait_for_timeout(1200)
    for n,x,z,yaw,pitch in VIEWS:
        if only and n not in only: continue
        pg.evaluate("""([x,z,yaw,pitch])=>{P.x=x;P.z=z;P.yaw=yaw;lookYaw=0;lookPitch=pitch;P.y=surfaceY(x,z)+BALL_R;P.vy=0;}""",[x,z,yaw,pitch])
        pg.wait_for_timeout(700)
        pg.screenshot(path='%s/%s_%s.png'%(outdir,prefix,n))
    print('page errors:',errs if errs else 'none')
    b.close()
