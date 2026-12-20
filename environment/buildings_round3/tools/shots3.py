#!/usr/bin/env python3
"""usage: shots3.py BUILT.html OUTDIR : the three edges from the street, the three plots, the two corners"""
import sys, json, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
built,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
A0,A1=-178.2,-54.1; SZ=[-93.5,-46.75,0,46.75,93.5,140.25]
V={}
for i,x in enumerate([-160,-100,-20,45]): V[f'n{i+1}_carroll_north_x{x}']=(x,SZ[0]+1.6,1.7,x+13,-100,3.6,62)
V['n5_carroll_north_sidewalk']=(-120,-97.3,1.6,-95,-99.6,3.0,60)
V['n6_garden_plot']=(A1,SZ[0]+2.2,1.8,A1,-106,2.6,74)
V['n7_garden_from_8th']=(A1,SZ[0]+24,2.0,A1,-104,3.5,50)
V['n8_carroll_east_end']=(60,SZ[0]+1.6,1.7,78,-102,3.6,64)
for i,x in enumerate([-165,-140,-85,-62]): V[f's{i+1}_third_south_x{x}']=(x,SZ[5]-1.6,1.7,x+13,147,3.6,62)
V['s5_third_south_sidewalk']=(-90,144,1.6,-70,146.4,3.0,60)
V['s6_skate_plot']=(-116.15,SZ[5]-2.4,1.8,-116.15,154,2.6,78)
V['s7_skate_plot_side']=(-136,SZ[5]-1.5,1.8,-112,154,2.6,66)
V['s8_third_cemetery_end']=(-66,SZ[5]-1.6,1.7,-48,148,3.6,64)
for i,z in enumerate([-80,-40,60,115]): V[f'w{i+1}_seventh_west_z{z}']=(A0+2.4,z,1.7,-187,z+13,4.6,64)
V['w5_spare_plot']=(A0+3.4,0,1.8,-194,0,2.8,74)
V['w6_montgomery_vista']=(-150,0,1.8,-190,0,4,50)
V['w7_seventh_west_face']=(A0+4.2,90,1.8,-187,90,5,70)
V['x1_corner_nw']=(-175,-86,1.8,-192,-104,4.5,70)
V['x2_corner_sw']=(-175,133,1.8,-192,151,4.5,70)
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':1100,'height':700})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+os.path.abspath(built),timeout=120000); pg.wait_for_timeout(5000); pg.keyboard.press('Space')
    pg.wait_for_function('()=>window.BS_READY===true',timeout=120000); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate("()=>({stats:globalThis.EDGE_STATS||null,plots:globalThis.EDGE_PLOTS||null,n:(globalThis.EDGE_LOTS||[]).length,quads:(globalThis.FC_STATS||{}).quads,boxes:boxes.length,solids:solids.length})")))
    for n,v in V.items():
        if only and n[:2] not in only: continue
        pg.evaluate("""(v)=>{const [cx,cz,ch,lx,lz,lh,fov]=v;updateCam=()=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(cx,surfaceY(cx,cz)+ch,cz);cam.lookAt(lx,surfaceY(cx,cz)+lh,lz); if(typeof updateTreeCards==='function')updateTreeCards();};P.x=cx;P.z=cz;}""",list(v))
        pg.wait_for_timeout(1300); pg.screenshot(path=f'{out}/{n}.png')
    print('errors',errs); b.close()
