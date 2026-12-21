from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file:///tmp/map/final56/park_index.html'); pg.wait_for_timeout(3000)
    print(pg.evaluate("""JSON.stringify({c0:Object.keys(CH_CAST[0]),c0v:CH_CAST[0].v&&CH_CAST[0].v.length,names:Object.values(CH_CAST).map(c=>c.name||c.n||c.label).slice(0,60),
      t0:Object.keys(talkers[0]), drawCharView:typeof drawCharView, rigAttach:typeof rigAttach})"""))
    b.close()
