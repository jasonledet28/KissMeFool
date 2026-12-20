#!/usr/bin/env python3
"""Draw calls, triangles and frame time with all 15 riders in view. usage: perf_riders.py BUILT [BUILT ...]
Test only: the nine bikes and six boards are lined up in front of a side camera and kept rolling; 150 frames are timed, three runs."""
import sys, os, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rdrive import *

SETUP = """() => {
  const x0 = AVE[0] - 3.4, z0 = GZM;
  window.__line = () => { bikes.forEach((b, i) => { b.away = false; b.m.visible = true; b.fixed = x0 + (i % 3) * 0.9; b.s = z0 - 6 + i * 1.4 + ((__f * 0.02) % 1); b.vNow = b.v; });
    boarders.forEach((r, i) => { r.alongX = false; r.fixed = x0 + 3; r.s = z0 - 5 + i * 1.6; r.dir = 1; }); };
  window.__f = 0;
  updateCam = function () { cam.fov = 40; cam.updateProjectionMatrix(); const gy = surfaceY(x0, z0); cam.position.set(x0 + 16, gy + 3, z0); cam.lookAt(x0, gy + 0.6, z0); if (typeof updateTreeCards === 'function') updateTreeCards(); };
  window.__perf = n => { const ts = []; let calls = 0, tris = 0, upd = 0;
    renderer.info.autoReset = false; P.x = x0 + 6; P.z = z0; P.y = surfaceY(P.x, P.z) + BALL_R;
    for (let i = 0; i < n; i++) { __f++; __line(); __t += 1000 / 30; renderer.info.reset(); const t0 = performance.now(); __raf(__t); gl_finish(); ts.push(performance.now() - t0); calls += renderer.info.render.calls; tris += renderer.info.render.triangles;
      const u0 = performance.now(); for (let k = 0; k < 20; k++) { for (const b of bikes) animBike(b, 0, 1 / 30); } upd += (performance.now() - u0) / 20; }
    return {ts, calls: calls / n, tris: tris / n, upd: upd / n}; };
  window.gl_finish = () => { const g = renderer.getContext(); g.finish(); };
}"""
for page in sys.argv[1:]:
    meds = []; info = None
    for runi in range(3):
        with sync_playwright() as pw:
            b, pg, errs = session(pw, page, 1000, 700)
            pg.evaluate(SETUP); pg.evaluate("__perf(30)")
            ts = []
            for k in range(5): r = pg.evaluate("__perf(30)"); ts += r['ts']; info = r
            vis = pg.evaluate("(()=>{let n=0;cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();const f=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(const g of [...bikes.map(b=>b.m),...boarders.map(r=>r.g)])if(f.containsPoint(g.position))n++;return n})()")
            meds.append(statistics.median(ts)); b.close()
    print('%s\n  riders in view %d of 15; draw calls %.1f; triangles %.0f; frame ms (median of 150, three runs) %s; animBike x9 %.3f ms a frame; errors %s' % (page, vis, info['calls'], info['tris'], ' / '.join('%.1f' % m for m in meds), info['upd'], errs or 'none'))
