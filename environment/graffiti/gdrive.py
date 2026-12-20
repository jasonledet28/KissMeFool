#!/usr/bin/env python3
"""Headless driver for the graffiti survey and photographs. Frames are stepped by hand."""
import sys, json
from playwright.sync_api import sync_playwright
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
SETUP = """()=>{ window.__t=100; window.__C=null; const uc0=updateCam;
  updateCam=function(){const C=window.__C; if(!C) return uc0(); cam.fov=C.fov||55; cam.near=0.05; cam.updateProjectionMatrix(); cam.position.set(C.p[0],C.p[1],C.p[2]); cam.lookAt(C.l[0],C.l[1],C.l[2]); updateTreeCards();};
  window.__run=n=>{for(let i=0;i<n;i++){__t+=1000/30; __raf(__t);}};
  window.__rc=new THREE.Raycaster(); __rc.camera=cam;
  window.__hit=(o,d,max)=>{__rc.set(new THREE.Vector3(o[0],o[1],o[2]),new THREE.Vector3(d[0],d[1],d[2]).normalize()); __rc.far=max||60; if(!window.__objs){window.__objs=scene.children.filter(c=>{if(c.isLine||c.isLineSegments||c.isPoints||c.isLight)return false;let t=0;c.traverse(o=>{if(o.geometry&&!o.isInstancedMesh){const g=o.geometry;t+=(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3}});return t<40000||c.isInstancedMesh})} const hs=__rc.intersectObjects(window.__objs,true).filter(i=>{let v=true;for(let q=i.object;q;q=q.parent)if(!q.visible)v=false;return v&&i.distance>0.01&&!i.object.isLine&&!i.object.isLineSegments&&!i.object.isPoints&&!i.object.isSprite}); return hs;};
}"""
class G:
    def __init__(self, page, w=900, h=600):
        self.pw = sync_playwright().start(); self.page = page; self.w = w; self.h = h; self.open()
    def open(self):
        self.b = self.pw.chromium.launch(**LAUNCH); pg = self.pg = self.b.new_page(viewport={'width': self.w, 'height': self.h}); self.errs = []
        pg.on('pageerror', lambda e: self.errs.append(str(e)))
        pg.on('console', lambda m: self.errs.append('console: ' + m.text) if m.type == 'error' else None)
        pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
        pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
        pg.goto('file://' + self.page); pg.wait_for_timeout(2500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(1200)
        pg.evaluate("window.__raf(80)"); pg.evaluate(SETUP)
        pg.add_style_tag(content="body > *:not(canvas){visibility:hidden !important}")
    def ev(self, js, arg=None): return self.pg.evaluate(js, arg)
    def run(self, n):
        while n > 0:
            k = min(60, n); self.pg.evaluate("__run(%d)" % k); n -= k
    def shot(self, path, p, l, fov=55, frames=12, clip=None):
        self.pg.evaluate("C=>{window.__C=C; P.x=C.p[0]; P.z=C.p[2]; P.y=surfaceY(P.x,P.z)+BALL_R; P.vy=0; if(typeof SCR!=='undefined'){SCR.x=P.x;SCR.z=P.z}}", {'p': p, 'l': l, 'fov': fov}); self.run(frames); self.pg.wait_for_timeout(150)
        self.pg.screenshot(path=path, clip=clip)
    def close(self): self.b.close(); self.pw.stop()
