#!/usr/bin/env python3
"""Draw calls and frame time in fixed views, for two builds. usage: perf.py PAGE_BEFORE PAGE_AFTER"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gdrive import G
VIEWS = [('start', None), ('painting 2 wall', [-165, 1.3, -43.5, -165, 3.5, -51.65]), ('BK piece, 8 Av at Carroll', [-66, 1.3, -96, -69.6, 3, -88.6]), ('painting 4 wall', [83, 1.3, -3, 83.3, 3, 5.2]), ('8 Av looking south', [-54.1, 1.3, -60, -54.1, 2, 40])]
res = {}
for page in sys.argv[1:3]:
    g = G(page, 1000, 700); out = []
    for name, v in VIEWS:
        if v: g.ev("v=>{const gy=surfaceY(v[0],v[2]);window.__C={p:[v[0],gy+v[1],v[2]],l:[v[3],surfaceY(v[3],v[5])+v[4],v[5]],fov:60};P.x=v[0];P.z=v[2]}", v)
        g.run(20)
        r = g.ev("()=>{const t=[];let calls=0,tris=0;renderer.info.autoReset=false;for(let i=0;i<30;i++){renderer.info.reset();const a=performance.now();__run(1);t.push(performance.now()-a);calls=renderer.info.render.calls;tris=renderer.info.render.triangles}t.sort((a,b)=>a-b);return {calls,tris,ms:+t[15].toFixed(1)}}")
        out.append((name, r))
    res[page] = out; g.close()
a, b = res[sys.argv[1]], res[sys.argv[2]]
for (n, x), (_, y) in zip(a, b): print('%-28s calls %d -> %d   triangles %d -> %d   frame %.1f -> %.1f ms (software renderer)' % (n, x['calls'], y['calls'], x['tris'], y['tris'], x['ms'], y['ms']))
