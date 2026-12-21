from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file:///tmp/map/final56/park_index.html'); pg.wait_for_timeout(3000)
    print(pg.evaluate("""JSON.stringify({PARK_DX,PARK_X0,PARK_X1,PARK_Z0,PARK_Z1,PARK_XW,
      subway:(FI.subway||[]).map(o=>[+o.x.toFixed(1),+o.z.toFixed(1),o.ry]),
      skate:EDGE_PLOTS.filter(p=>p.name==='skate'),
      parkTrees:TREE_CARDS.filter(c=>c.pit&&c.pit[0]>PARK_X0).length,
      talkers:talkers.slice(0,80).map(t=>t.key+':'+(t.name||'')).join(' '),
      rope:{c:ROPE.c,len:ROPE.len,holders:ROPE.holders,best:ROPE.best},
      cast:(typeof CH_CAST!=='undefined')?Object.keys(CH_CAST).slice(0,60):null})"""))
    print(pg.evaluate("JSON.stringify(Object.keys(globalThis).filter(k=>/CAST|RIG|KID|NAMES|WALK_CAST/.test(k)).slice(0,40))"))
    print(pg.evaluate("typeof parkClear!=='undefined'?JSON.stringify(parkClear.map(r=>[r.x0,r.x1,r.z0,r.z1].map(v=>+v.toFixed(0)))):'none'"))
    b.close()
