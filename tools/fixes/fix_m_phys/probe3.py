from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file:///tmp/map/final56/park_index.html'); pg.wait_for_timeout(3000)
    d=pg.evaluate("""JSON.stringify({trees:TREE_CARDS.filter(c=>c.pit&&c.pit[0]>PARK_XW).map(c=>[+c.pit[0].toFixed(1),+c.pit[1].toFixed(1)]),
      solids:solids.filter(o=>o.x>PARK_XW&&o.z>-150&&o.z<145).map(o=>[+o.x.toFixed(1),+o.z.toFixed(1),o.r||Math.max(o.hx,o.hz)]),
      rigs:[4,8,22,41,54].map(i=>!!RIGS[i]), people:typeof people, peopleCh:people.map(p=>p.ch)})""")
    open('/tmp/map/fix_m_phys/park.json','w').write(d)
    j=json.loads(d);print(len(j['trees']),len(j['solids']),j['rigs'],j['peopleCh'])
    b.close()
