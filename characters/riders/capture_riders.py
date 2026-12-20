#!/usr/bin/env python3
"""Picture strips of the riders. usage: capture_riders.py BUILT OUTDIR spec [spec ...]
spec = kind:index:view:what[:frames[:every]]   kind bike|board, index in bikes[] / boarders[], view side|front|back,
what = ride | stop (brake to a stop, hold, start again) | act (start a push or kick at the first frame)."""
import sys, io, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rdrive import *
from PIL import Image, ImageDraw

HOOK = """([kind, idx, view]) => {
  const o = kind === 'bike' ? bikes[idx] : boarders[idx], grp = kind === 'bike' ? o.m : o.g;
  window.__o = o; window.__grp = grp;
  if (kind === 'bike') { o.away = false; o.m.visible = true; o.awayT = 0; if (Math.abs(o.s - GZM) > GZH - 20) o.s = GZM; }
  bikes.forEach(b => { if (b !== o) { b.m.visible = false; b.away = true; b.awayT = 1e9; b.col.z = 1e6 } });
  boarders.forEach(r => { if (r !== o) r.g.visible = false });
  people.forEach(p => { p.m.visible = false }); cars.forEach(c => { c.m.visible = false; if (c.m.userData.shadow) c.m.userData.shadow.visible = false });
  P.x = grp.position.x + 40; P.z = grp.position.z + 40;
  for (const e of document.body.children) if (e.tagName !== 'CANVAS' && e.tagName !== 'SCRIPT') e.style.display = 'none';   // test only: no buttons or map over the picture
  updateCam = function () {
    const p = grp.position, hx = kind === 'bike' ? 0 : (o.alongX ? o.dir : 0), hz = kind === 'bike' ? o.dir : (o.alongX ? 0 : o.dir);
    let cx, cz; const D = window.__D || 3.4;
    if (view === 'side') { let sx = -hz, sz = hx; if (window.__side === undefined) { window.__side = 1; for (const s of [1, -1]) { let ok = true; for (let d = 0.6; d <= D + 0.5; d += 0.4) if (blocked(p.x + sx * s * d, p.z + sz * s * d, 0.4)) ok = false; if (ok) { window.__side = s; break } } }
      cx = p.x + sx * window.__side * D; cz = p.z + sz * window.__side * D }
    else { const s = view === 'front' ? 1 : -1; cx = p.x + hx * s * D; cz = p.z + hz * s * D }
    cam.fov = 30; cam.updateProjectionMatrix(); cam.position.set(cx, p.y + 0.8, cz); cam.lookAt(p.x, p.y + 0.5, p.z); if (typeof updateTreeCards === 'function') updateTreeCards(); };
}"""


def main():
    page, outdir, specs = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(outdir, exist_ok=True)
    for spec in specs:
        f = spec.split(':'); kind, idx, view, what = f[0], int(f[1]), f[2], f[3]
        frames = int(f[4]) if len(f) > 4 else 8; every = int(f[5]) if len(f) > 5 else 4
        with sync_playwright() as pw:
            b, pg, errs = session(pw, page, 420, 420)
            pg.evaluate('window.__D=%s' % os.environ.get('CAM_D', '3.4')); pg.evaluate(HOOK, [kind, idx, view]); run(pg, 30)
            name = pg.evaluate("[__grp.userData.ch, __grp.userData.design.name, CH_CAST[__grp.userData.ch].n||'']")
            if what == 'stop':      # test only: the bike brakes as at a red light (boards just stand); the strip starts as it comes to rest
                pg.evaluate("__o.v0s=__o.v; __o.v=0")
                for _ in range(40):
                    if pg.evaluate("__o.vNow===undefined||__o.vNow<0.9"): break
                    run(pg, 5)
            if what == 'act': pg.evaluate("__grp.userData.rider.userData.ride&&(__grp.userData.rider.userData.ride.next=0)")
            tiles = []
            for i in range(frames):
                if what == 'stop' and i == frames * 2 // 3: pg.evaluate("__o.v=__o.v0s")
                run(pg, every)
                im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
                d = ImageDraw.Draw(im); info = pg.evaluate("(()=>{const S=__grp.userData.rider.userData.ride;return S&&S.dbg?JSON.stringify({v:S.dbg.view,stop:S.dbg.stop,g:S.dbg.ground,f:(S.dbg.feet||[]).map(f=>f.claim+(f.miss>0.5?'!'+f.miss.toFixed(0):'')),h:(S.dbg.hands||[]).map(f=>f.miss>0.5?'!'+f.miss.toFixed(0):'ok')}):'flat drawing'})()")
                d.rectangle([0, 0, im.width, 26], fill='white'); d.text((4, 2), '%s %d %s  #%d' % (what, i, view, name[0]), fill='black'); d.text((4, 13), info[:70], fill='black')
                tiles.append(im)
            sheet = Image.new('RGB', (sum(t.width for t in tiles), tiles[0].height + 16), 'white')
            x = 0
            for t in tiles: sheet.paste(t, (x, 16)); x += t.width
            ImageDraw.Draw(sheet).text((4, 2), '%s %d (cast %s, %s) on %s, seen from the %s: %s' % (kind, idx, name[0], name[2], name[1], view, what), fill='black')
            fn = os.path.join(outdir, '%s_%s_%s_%s.png' % (kind, name[0], view, what)); sheet.save(fn); print(fn, 'errors:', errs or 'none')
            b.close()


main()
