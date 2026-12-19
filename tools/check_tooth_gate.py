#!/usr/bin/env python3
"""The tooth pick-up is locked until the talk with its giver opens, and the giver's dot stays on."""
import sys
from playwright.sync_api import sync_playwright
path = sys.argv[1]
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome',
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg = b.new_page(viewport={'width':1000,'height':700})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + path)
    pg.wait_for_timeout(1500)
    pg.evaluate("typeof begin==='function' && begin()")
    pg.wait_for_timeout(1500)
    to_tooth = """() => { P.x=QUEST.toothX; P.z=QUEST.toothZ; P.y=toothMesh.position.y; }"""
    state = "() => ({stage: questStage, asked: questAsked})"
    pg.evaluate(to_tooth); pg.wait_for_timeout(600)
    before = pg.evaluate(state)
    pg.evaluate("""() => { const t = talkers.find(t=>t.key===QUEST.giver); openTalk(t); closeTalk(); }""")
    asked = pg.evaluate(state)
    pg.evaluate(to_tooth); pg.wait_for_timeout(600)
    after = pg.evaluate(state)
    dot = pg.evaluate("""() => { drawMap(); const d = hc.getImageData(0,0,hud.width,hud.height).data; let n=0;
        for(let i=0;i<d.length;i+=4){ if(d[i]>240 && d[i+1]>60 && d[i+1]<100 && d[i+2]>150 && d[i+2]<180) n++; } return n; }""")
    b.close()
print('at tooth, before talk :', before, '(expect stage 0, asked false)')
print('after talk with Iris  :', asked, '(expect asked true)')
print('at tooth, after talk  :', after, '(expect stage 1)')
print('pink dot pixels       :', dot, '(expect > 0)')
print('page errors:', errors if errors else 'none')
