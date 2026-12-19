#!/usr/bin/env python3
"""Load a built page in headless Chrome, run a few seconds of play, report errors and counts.

Usage: smoke.py /path/to/park_index.html [seconds]
"""
import sys
from playwright.sync_api import sync_playwright

path = sys.argv[1]
secs = float(sys.argv[2]) if len(sys.argv) > 2 else 3

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path='/usr/bin/google-chrome',
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
              '--ignore-gpu-blocklist', '--no-sandbox'])
    pg = b.new_page(viewport={'width': 1000, 'height': 700})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    # three.js from the CDN is served from the local copy
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + path)
    pg.wait_for_timeout(1500)
    pg.evaluate("typeof begin==='function' && begin()")
    pg.wait_for_timeout(int(secs * 1000))
    info = pg.evaluate("""() => ({
        AVE, STREETS, ZEXT,
        lots: typeof lots !== 'undefined' ? lots.length : null,
        people: typeof people !== 'undefined' ? people.length : null,
        bikes: typeof bikes !== 'undefined' ? bikes.length : null,
        cars: typeof cars !== 'undefined' ? cars.length : null,
        pigeons: typeof pigeons !== 'undefined' ? pigeons.length : null,
        player: typeof P !== 'undefined' ? {x: +P.x.toFixed(2), z: +P.z.toFixed(2)} : null,
    })""")
    b.close()

print('info:', info)
print('page errors:', errors if errors else 'none')
