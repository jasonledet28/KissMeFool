#!/usr/bin/env python3
"""usage: shots2.py BUILT.html OUTDIR  : two or more sides of each round 2 building, from the street"""
import sys, json, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
built,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':1100,'height':700})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+os.path.abspath(built),timeout=120000); pg.wait_for_timeout(5000); pg.keyboard.press('Space')
    pg.wait_for_function('()=>window.BS_READY===true',timeout=120000); pg.wait_for_timeout(2500)
    G=pg.evaluate("""()=>{const st=L=>L.z+L.nz*(L.dep/2+FACE+SWALK_W+RD_HALF_S);
      const on=(s,nz)=>lots.filter(L=>L.kind==='row'&&!L.ppw&&L.nx===0&&L.nz===nz&&Math.abs(st(L)-SZ[s])<0.2).sort((a,b)=>a.x-b.x)[0];
      const rows=lots.filter(L=>L.kind==='row'&&!L.ppw&&(!L.r2||L.r2==='h2')); const hs=(globalThis.R2_LOTS_DBG||lots.filter(L=>L.r2==='h2'));
      const f=on(2,1), k=on(5,1), h=hs[0]||rows[Math.floor(0.5*rows.length/7)];
      return {SZ,SCH:[SCH_X0,SCH_X1,SCH_Z0,SCH_Z1],CH:[CH_X0,CH_X1,CH_Z0,CH_Z1],f:[f.x,f.z,f.nz,f.dep],k:[k.x,k.z,k.nz,k.dep],h:[h.x,h.z,h.nz,h.dep],
        stats:globalThis.R2_STATS||null,calls:renderer.info.render.calls,hs:hs.map(L=>[+L.x.toFixed(1),+L.z.toFixed(1)]),
        slope:{sch:[H(SCH_X0,SCH_Z0),H(SCH_X1,SCH_Z0),H(SCH_X0,SCH_Z1),H(SCH_X1,SCH_Z1)],ch:[H(CH_X0,CH_Z0),H(CH_X1,CH_Z0),H(CH_X0,CH_Z1),H(CH_X1,CH_Z1)]}}}""")
    print(json.dumps(G))
    X0,X1,Z0,Z1=G['SCH']; cx=(X0+X1)/2; cz=(Z0+Z1)/2; C0,C1,D0,D1=G['CH']; ccx=(C0+C1)/2; ccz=(D0+D1)/2; SZ=G['SZ']
    def lot(v,side=0,dist=6.5):
        x,z,nz,dep=v; fz=z+nz*dep/2; return (x+side,fz+nz*dist,1.7,x,fz,3.2,62)
    V={
     's01_school_front':(cx,SZ[2]-1.0,1.8,cx,Z0,3.5,70),
     's02_school_front_west':(X0-4,SZ[2]+1.5,1.8,cx-4,Z0,3.5,64),
     's03_school_front_east':(X1+5,SZ[2]+1.5,1.8,cx+4,Z0,3.5,64),
     's04_school_rear':(cx,SZ[3]+1.0,1.8,cx,Z1,3.5,70),
     's05_school_rear_east':(X1+6,SZ[3]-1.5,1.8,cx+5,Z1,3.5,64),
     's06_school_door_close':(cx,Z0-7,1.6,cx,Z0,2.6,55),
     'c01_church_front':(ccx,SZ[1]+3.2,1.8,ccx,D1,5.5,78),
     'c02_church_corner_8th':(C0-9,SZ[1]+2.5,1.8,ccx-2,ccz+4,5,70),
     'c03_church_8th_side':(C0-8.5,ccz,1.8,C0,ccz,4.5,78),
     'c04_church_from_east':(C1+16,SZ[1]+2.5,1.8,ccx+2,D1-2,5,64),
     'c05_church_door_close':(ccx,D1+5,1.6,ccx,D1,3.5,62),
     'c06_church_8th_north':(C0-8,D0-10,1.8,C0+4,ccz,5,70),
     'f01_firehouse_front':lot(G['f']), 'f02_firehouse_side':lot(G['f'],9,5),
     'k01_factory_front':lot(G['k']), 'k02_factory_side':lot(G['k'],9,5),
     'h01_tall_brownstone':lot(G['h']), 'h02_tall_brownstone_side':lot(G['h'],-9,5),
    }
    for n,v in V.items():
        if only and n[:3] not in only: continue
        pg.evaluate("""(v)=>{const [cx,cz,ch,lx,lz,lh,fov]=v;updateCam=()=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(cx,surfaceY(cx,cz)+ch,cz);cam.lookAt(lx,surfaceY(cx,cz)+lh,lz); if(typeof updateTreeCards==='function')updateTreeCards();};P.x=cx;P.z=cz;}""",list(v))
        pg.wait_for_timeout(1300); pg.screenshot(path=f'{out}/{n}.png')
    print('errors',errs); b.close()
