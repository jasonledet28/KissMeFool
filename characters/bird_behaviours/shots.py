#!/usr/bin/env python3
"""Picture strips of each built bird's behaviour.   usage: shots.py PAGE OUT_DIR [name...]
Ten frames a strip, each labelled with the time and the bird's state. The red ring marks the scribble (it is only a few pixels wide).
Test only: the scribble is walked by setting its position, the camera stands to the side of a clear stretch of sidewalk, other birds and the people are hidden."""
import sys, os
from PIL import Image, ImageDraw
from bdrive import *
page, out = sys.argv[1], sys.argv[2]; only = sys.argv[3:]
W, H = 800, 300; CW, CH = 480, 360
# name: bird, where it stands (units along the stretch), where the scribble starts, [(second, js)], [seconds to shoot], camera
SC = {
 'spike_04': dict(k=4, at=8, scr=1, ev=[(0, "__goto(7.4)"), (9, "__goto(0)")], shots=[1.0, 2.4, 3.1, 3.25, 3.4, 4.3, 5.0, 8.6, 11.2, 12.4], cam=dict(at='bird', fov=17)),
 'ace_19_a_away_and_back': dict(k=19, at=5, scr=0, ev=[(0, "__goto(13)"), (8.6, "__goto(0)")], shots=[0.6, 0.85, 1.0, 1.3, 2.0, 3.2, 4.4, 5.2, 5.7, 6.3], cam=dict(at='bird', fov=50, y=1.6, h=2.2), crop=(360, 270)),
 'ace_19_b_follow_land_salute': dict(k=19, at=5, scr=0, ev=[(0, "__goto(13)"), (8.6, "__goto(0)"), (17.3, "__goto(6)")], shots=[8.0, 10.0, 13.0, 16.0, 18.4, 18.9, 19.6, 20.6, 21.0, 22.5], cam=dict(at='scribble', fov=26, y=0.8), crop=(320, 240)),
 'ace_19_c_you_stop_it_circles': dict(k=19, at=5, scr=0, ev=[(0, "__goto(9)")], shots=[6.5, 7.0, 7.5, 8.0, 8.5, 9.4, 10.0, 12.0, 14.2, 14.6], cam=dict(at='scribble', fov=26, y=0.8), crop=(320, 240)),
 'tuft_13_a_show_hairshake_tada': dict(k=13, at=7, scr=0, q=['hairshake', 'tada', 'sillywalk'], ev=[(0, "__goto(3)")], shots=[2.2, 2.75, 3.1, 3.25, 4.2, 4.7, 6.3, 7.5, 7.75, 8.1], cam=dict(at='mid', fov=17)),
 'tuft_13_b_sillywalk_bow': dict(k=13, at=7, scr=0, q=['hairshake', 'tada', 'sillywalk'], ev=[(0, "__goto(3)")], shots=[10.3, 10.6, 10.9, 11.5, 12.1, 12.7, 14.4, 14.9, 15.9, 17.5], cam=dict(at='mid', fov=17)),
 'tuft_13_c_pratfall_peekaboo': dict(k=13, at=7, scr=0, q=['pratfall', 'peekaboo', 'tada'], ev=[(0, "__goto(3)")], shots=[2.95, 3.15, 3.35, 3.7, 3.95, 4.5, 4.8, 6.9, 7.3, 7.8], cam=dict(at='mid', fov=17)),
 'tuft_13_d_you_leave_it_droops': dict(k=13, at=7, scr=0, q=['hairshake', 'tada', 'sillywalk'], ev=[(0, "__goto(3)"), (3.4, "__goto(-3)")], shots=[2.2, 3.2, 4.2, 5.2, 5.8, 6.4, 7.0, 7.6, 8.6, 10.0], cam=dict(at='bird', fov=17)),
 'flora_12': dict(k=12, at=9, scr=0, ev=[(0, "__goto(6)"), (4.2, "__goto(1)"), (9, "__stop()")], shots=[0.5, 1.5, 3.0, 4.0, 5.5, 7.5, 10.0, 12.0, 14.5, 16.0], cam=dict(at='bird', fov=23)),
 'specs_06': dict(k=6, at=6, scr=1, ev=[], shots=[0.3, 1.2, 3.0, 5.6, 6.0, 6.8, 7.2, 7.75, 8.0, 8.6], cam=dict(at='bird', fov=14)),
 'confetti_14': dict(k=14, at=8, scr=2, ev=[(6.5, "__goto(8)")], shots=[0.2, 1.5, 3.3, 3.75, 4.2, 4.9, 5.5, 6.1, 7.5, 10.8], cam=dict(at='bird', fov=15)),
 'hoot_11': dict(k=11, at=8, scr=-2, ev=[(1, "__goto(4.5)"), (9, "__goto(6.6)"), (17, "__goto(9.4)"), (19, "__goto(1,0,3)")], shots=[0.5, 1.4, 5.07, 5.17, 5.27, 10.5, 14.6, 15.1, 18.5, 21], cam=dict(at='bird', fov=12)),
 'stripes_03': dict(k=3, at=3, scr=5, ev=[(1.5, "__goto(11)"), (5.5, "__stop()"), (8, "__goto(13)"), (9.4, "__stop()"), (11, "__goto(0)")], shots=[1.0, 2.6, 3.0, 4.5, 5.8, 7.5, 8.7, 9.8, 13.6, 14.0], cam=dict(at='bird', fov=23)),
}
os.makedirs(out, exist_ok=True)
with sync_playwright() as pw:
    b, pg, errs = session(pw, page, W, H, 2)
    pg.evaluate("pigeons.forEach(b=>{b.m.visible=false});document.querySelectorAll('body *:not(canvas):not(script)').forEach(e=>{e.style.display='none'})")   # test only: no HUD in the pictures
    import math
    def camfix(c):   # the stretch is clear for 8.5 units on the camera's side, so the camera stands 6 away and the lens widens to keep the framing
        c = dict(c); c['D'] = 6; c.setdefault('h', 1.2); c.setdefault('y', 0.5); return c
    for name, S in SC.items():
        if only and not any(o in name for o in only): continue
        import json
        pg.evaluate("pigeons.forEach(b=>{b.m.visible=false});pigeons[%d].m.visible=true;__S.cam=%s;__place(%d,%s);__scribble(%s);pigeons[%d].bh.queue=%s"
                    % (S['k'], json.dumps(camfix(S['cam'])), S['k'], S['at'], S['scr'], S['k'], json.dumps(S.get('q', []))))
        pg.evaluate("__run(2)")
        ev = sorted(S['ev']); fr = []; f = 0
        for t in S['shots']:
            tf = int(round(t * 30))
            while f < tf:
                while ev and ev[0][0] * 30 <= f: pg.evaluate(ev.pop(0)[1])
                nxt = min([tf] + [int(e[0] * 30) for e in ev if e[0] * 30 > f]); n = min(60, nxt - f); pg.evaluate("__run(%d)" % n); f += n
            st, sx, sy, bx, by, dd = pg.evaluate("(()=>{const b=pigeons[__S.k],s=b.bh;const p=__scr(P.x,surfaceY(P.x,P.z)+0.04,P.z),q=__scr(b.m.position.x,b.m.position.y+0.3,b.m.position.z);return [s.st+(s.st==='gag'?': '+s.gag:''),p[0],p[1],q[0],q[1],Math.hypot(P.x-b.x,P.z-b.z)]})()")
            pg.screenshot(path=out + '/_f.png'); im = Image.open(out + '/_f.png').convert('RGB'); d = ImageDraw.Draw(im)
            d.ellipse((2 * sx - 14, 2 * sy - 14, 2 * sx + 14, 2 * sy + 14), outline=(220, 40, 40), width=3)
            cw, ch = S.get('crop', (240, 180))
            cx = bx + max(-cw * 0.3, min(cw * 0.3, (sx - bx) * 0.5)); x0 = max(0, min(W - cw, cx - cw / 2)); y0 = max(0, min(H - ch, by - ch * 0.55))
            im = im.crop((int(2 * x0), int(2 * y0), int(2 * (x0 + cw)), int(2 * (y0 + ch)))).resize((CW, CH), Image.LANCZOS); d = ImageDraw.Draw(im)
            d.rectangle((0, 0, CW, 28), fill='white'); d.text((4, 2), '%s  %.2f s' % (name, t), fill='black'); d.text((4, 15), '%s    scribble %.1f units away (red ring)' % (st, dd), fill=(170, 0, 0)); fr.append(im)
        sheet = Image.new('RGB', (CW * 5, CH * 2), 'white')
        for i, im in enumerate(fr): sheet.paste(im, ((i % 5) * CW, (i // 5) * CH))
        sheet.save('%s/%s.png' % (out, name)); print('wrote', name, flush=True)
    print('page errors:', errs or 'none'); b.close()
os.remove(out + '/_f.png')
