#!/usr/bin/env python3
"""Gameplay placement checks: walkers on sidewalks, cars and bikes in lanes, start point walkable.

Usage: test_lead.py /path/to/park_index.html
"""
import sys
from playwright.sync_api import sync_playwright

path = sys.argv[1]
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path='/usr/bin/google-chrome',
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
              '--ignore-gpu-blocklist', '--no-sandbox'])
    pg = b.new_page(viewport={'width': 1000, 'height': 700})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + path)
    pg.wait_for_timeout(1200)
    pg.evaluate("typeof begin==='function' && begin()")
    pg.wait_for_timeout(500)
    res = pg.evaluate("""() => {
        const out = {};
        // walkers: x,z from s and fixed, must not be on a road
        // walkers keep to their sidewalk line; passing through a crossing road is allowed
        out.peopleOffSidewalkLine = people.filter(p => {
            if (p.alongX) return Math.abs(Math.abs(p.fixed - SZ.reduce((a, b) => Math.abs(b - p.fixed) < Math.abs(a - p.fixed) ? b : a)) - SW_OFF_S) > 0.01;
            return Math.abs(Math.abs(p.fixed - AVE.reduce((a, b) => Math.abs(b - p.fixed) < Math.abs(a - p.fixed) ? b : a)) - SW_OFF_A) > 0.01;
        }).length;
        out.peopleCrossingNow = people.filter(p => {
            const x = p.alongX ? p.s : p.fixed, z = p.alongX ? p.fixed : p.s;
            return isRoad(x, z);
        }).length;
        out.peopleOutside = people.filter(p => {
            const x = p.alongX ? p.s : p.fixed;
            return p.alongX ? (x < WX0 || x > WX1) : (p.s < GZ0 - 1 || p.s > GZ1 + 1);   // the grid now runs from Carroll to 3rd St
        }).length;
        // cars and bikes must be on the road
        out.carsOffRoad = cars.filter(c => {
            const x = c.alongX ? c.s : c.fixed, z = c.alongX ? c.fixed : c.s;
            return !isRoad(x, z);
        }).length;
        out.bikesOffRoad = bikes.filter(b => !isRoad(b.fixed, b.s)).length;
        out.pigeonsOutside = pigeons.filter(b => b.x < WX0 || b.x > WX1 || b.z < GZ0 - 2 || b.z > GZ1 + 2).length;
        out.startWalkable = walkable(START.x, START.z);
        out.startBlocked = blocked(START.x, START.z, 0.4);
        out.pieceSpots = pieceSpots.map(s => ({name: s[2], road: isRoad(s[0], zOf(s[2].split(' & ')[1].split(' ')[0] === 'Garfield' ? 'Garfield' : 'Garfield'))}));
        out.pieceOnIntersection = pieceSpots.map(s => {
            // the spot must be on the road grid: on an avenue line and a street line
            const onAve = AVE.some(a => Math.abs(s[0] - a) < 0.01);
            const onSt = SZ.some(z => Math.abs(s[1] - z) < 0.01);
            return onAve && onSt;
        });
        return out;
    }""")
    b.close()

print('results:', res)
print('page errors:', errors if errors else 'none')
ok = (res['peopleOffSidewalkLine'] == 0 and res['peopleOutside'] == 0 and res['carsOffRoad'] == 0
      and res['bikesOffRoad'] == 0 and res['pigeonsOutside'] == 0 and res['startWalkable']
      and not res['startBlocked'] and all(res['pieceOnIntersection']) and not errors)
print('ALL PASS' if ok else 'FAIL')
