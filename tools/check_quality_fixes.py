#!/usr/bin/env python3
"""Checks for the quality fixes: camera never inside a boxed solid, mice keep their scale, title text, tooth on the ground."""
import sys
from playwright.sync_api import sync_playwright
path=sys.argv[1]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':900,'height':600}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+path); pg.wait_for_timeout(1800)
    title=pg.evaluate("({txt:document.getElementById('txt').textContent.length, hint:document.getElementById('hint').textContent})")
    pg.screenshot(path='/tmp/map/qf_title.png')
    pg.evaluate("begin()"); pg.wait_for_timeout(1500)
    cam=pg.evaluate("""()=>{
      const inside=(x,z)=>solids.some(s=>s.r===undefined&&Math.abs(x-s.x)<s.hx&&Math.abs(z-s.z)<s.hz);
      const PLAYER_TEST_R=0.02; let tested=0,bad=0,worst=null; const sx=P.x,sz=P.z,sy=P.yaw;
      // spots beside every 6th lot: just outside each of its four faces, eight headings each
      for(let i=0;i<lots.length;i+=6){const L=lots[i];
        for(const [ux,uz] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const x=L.x+ux*(L.w/2+0.08), z=L.z+uz*(L.d/2+0.08); if(inside(x,z)||blocked(x,z,PLAYER_TEST_R))continue;
          for(let k=0;k<8;k++){P.x=x;P.z=z;P.yaw=k*Math.PI/4;lookYaw=0;camD=2.6;P.y=surfaceY(x,z)+BALL_R;updateCam();
            tested++; if(inside(cam.position.x,cam.position.z)){bad++;worst=worst||{x:+x.toFixed(2),z:+z.toFixed(2),yaw:k}}}}}
      P.x=sx;P.z=sz;P.yaw=sy;camD=2.6;updateCam();
      return {tested,bad,worst,startInside:inside(cam.position.x,cam.position.z)};}""")
    pg.wait_for_timeout(6000)   # let the mice walk
    mice=pg.evaluate("()=>{const ys=CEMETERY_MICE.map(m=>Math.abs(m.m.scale.y));return {n:ys.length,minY:+Math.min(...ys).toFixed(3),maxY:+Math.max(...ys).toFixed(3)}}")
    tooth=pg.evaluate("()=>({gap:+(toothMesh.position.y-TOOTH_T/2-surfaceY(QUEST.toothX,QUEST.toothZ)).toFixed(3)})")
    # the reviewer's worst case: on the building half of a sidewalk, facing the street
    pg.evaluate("()=>{const L=lots[40];P.x=L.x;P.z=L.z+(L.d/2+0.08);P.yaw=Math.PI;lookYaw=0;lookPitch=0;P.y=surfaceY(P.x,P.z)+BALL_R;}")
    pg.wait_for_timeout(700); pg.screenshot(path='/tmp/map/qf_wall_a.png')
    pg.evaluate("()=>{P.yaw=0;}"); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/map/qf_wall_b.png')
    b.close()
print('title text chars:',title['txt'],'| hint:',repr(title['hint']))
print('camera inside a building:',cam)
print('mice scale.y after walking:',mice,'(expect about 0.36)')
print('tooth gap above sidewalk:',tooth,'(expect about 0.005)')
print('page errors:',errs if errs else 'none')
