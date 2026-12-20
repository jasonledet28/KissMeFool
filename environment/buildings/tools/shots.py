#!/usr/bin/env python3
"""Street-level photographs of a built page. usage: shots.py BUILT.html OUTDIR [views|smear|all]
The camera is put by hand in the roadway or on the sidewalk (updateCam is replaced), so no camera is ever inside a building."""
import sys, json, os
sys.path.insert(0,'/tmp/map/agent_bird_behave')
from bdrive import LAUNCH
from playwright.sync_api import sync_playwright
built,out=sys.argv[1],sys.argv[2]; mode=sys.argv[3] if len(sys.argv)>3 else 'all'
os.makedirs(out,exist_ok=True)
AVE=[-178,-54,70]; SZ=None
# name: (cam x, cam z, height above ground, look x, look z, look height, fov)
def views(SZ):
    V={}; SCHX=(-178.2+4.6+2.15-54.1-4.6-2.15)/2
    mid=lambda i:(SZ[i]+SZ[i+1])/2
    V['v01_7th_shops_carroll']=(-183.5,SZ[0]+14,1.7,-168,SZ[0]+30,4.5,60)
    V['v02_7th_shops_mid']=(-184,mid(1),1.7,-168,mid(1)+10,4.5,60)
    V['v03_7th_shops_south']=(-183,mid(3)+6,1.7,-168,mid(3)-12,4.5,60)
    V['v04_7th_shops_face']=(-187,mid(2)-8,1.8,-168,mid(2)-8,4.2,62)
    V['v05_8th_west_side']=(-51,mid(0)+4,1.7,-66,mid(0)+20,5,60)
    V['v06_8th_east_side']=(-57,mid(2),1.7,-42,mid(2)+14,5,60)
    V['v07_8th_flats_face']=(-50.5,mid(3),1.8,-66,mid(3),5.5,66)
    V['v08_ppw_west_elev']=(73,mid(1),1.7,58,mid(1)+16,6,62)
    V['v09_ppw_west_face']=(73.8,mid(2)+4,1.8,58,mid(2)+4,7,68)
    V['v10_ppw_east_rows']=(67,mid(3),1.7,82,mid(3)+14,4,60)
    V['v11_carroll_rows']=(-120,SZ[0],1.7,-104,SZ[0]+8,3.5,60)
    V['v12_garfield_rows_n']=(-10,SZ[1],1.7,6,SZ[1]-8,3.5,60)
    V['v13_montgomery_rows']=(20,SZ[2],1.7,4,SZ[2]+8,3.5,60)
    V['v14_first_st_face']=(-110,SZ[3]-1.5,1.7,-110,SZ[3]+8,3.2,62)
    V['v15_second_st_rows']=(-90,SZ[4],1.7,-106,SZ[4]-8,3.5,60)
    V['v16_third_st_rows']=(10,SZ[5],1.7,26,SZ[5]-8,3.5,60)
    V['v17_corner_7th_first']=(-184,SZ[3]+2,1.7,-166,SZ[3]-10,4.5,62)
    V['v18_corner_ppw_garfield']=(72,SZ[1]+1,1.7,58,SZ[1]+14,6,62)
    V['v19_street_long_garfield']=(-150,SZ[1],2.2,-110,SZ[1],3,50)
    V['v20_7th_long']=(-178,SZ[2]-6,2.5,-170,SZ[2]+40,4,55)
    V['v21_school_montgomery']=(SCHX,SZ[2]+1,1.8,SCHX,SZ[2]+12,3.5,66)
    V['v22_church_8th']=(-56.5,SZ[1]-22,1.8,-40,SZ[1]-12,5,64)
    return V
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':1100,'height':700})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+os.path.abspath(built)); pg.wait_for_timeout(5000); pg.keyboard.press('Space')
    pg.wait_for_function('()=>window.BS_READY===true',timeout=120000); pg.wait_for_timeout(1500)
    SZ=pg.evaluate('()=>SZ')
    info=pg.evaluate("()=>({calls:renderer.info.render.calls,tex:renderer.info.memory.textures,geo:renderer.info.memory.geometries,fc:globalThis.FC_STATS||null,bs:BS_STATS})")
    print('info',json.dumps(info))
    def shoot(name,v):
        pg.evaluate("""(v)=>{const [cx,cz,ch,lx,lz,lh,fov]=v;updateCam=()=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(cx,surfaceY(cx,cz)+ch,cz);cam.lookAt(lx,surfaceY(cx,cz)+lh,lz); if(typeof updateTreeCards==='function')updateTreeCards();};
          P.x=cx;P.z=cz;}""",list(v))
        pg.wait_for_timeout(1300); pg.screenshot(path=f'{out}/{name}.png')
    if mode in('views','all'):
        only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
        for n,v in views(SZ).items():
            if only is None or n[:3] in only: shoot(n,v)
    if mode in('smear','all'):
        # ground-level close-ups of the lower corners of rowhouse fronts, on both sides of the stoop (the spots are fixed lots, the same in every build)
        spots=json.load(open('/tmp/map/agent_art_buildings/work/smear_spots.json')) if os.path.exists('/tmp/map/agent_art_buildings/work/smear_spots.json') else None
        if spots is None:
            spots=pg.evaluate("""()=>{const o=[];lots.forEach((L,i)=>{if(L.kind==='row'&&L.bs&&!L.bs.pl)o.push({i,x:L.x,z:L.z,nx:L.nx,nz:L.nz,fw:L.fw,dep:L.dep})});
               const pick=[];for(let k=0;k<12;k++)pick.push(o[Math.floor((k+0.5)*o.length/12)]);return pick}""")
            json.dump(spots,open('/tmp/map/agent_art_buildings/work/smear_spots.json','w'))
        for k,s in enumerate(spots):
            # the front's left end as seen from the street: along = cross(Y,N) = (nz,0,-nx); left is -along
            ax,az=s['nz'],-s['nx']; u=-s['fw']/2+0.55
            fx=s['x']+ax*u+s['nx']*(s['dep']/2); fz=s['z']+az*u+s['nz']*(s['dep']/2)
            cx=fx+s['nx']*2.6; cz=fz+s['nz']*2.6
            pg.evaluate("""(v)=>{const [cx,cz,fx,fz,lx,lz]=v;const g=H(lx,lz);updateCam=()=>{cam.fov=42;cam.updateProjectionMatrix();cam.position.set(cx,g+0.75,cz);cam.lookAt(fx,g+0.75,fz); if(typeof updateTreeCards==='function')updateTreeCards();};P.x=cx+40;P.z=cz;}""",[cx,cz,fx,fz,s['x'],s['z']])
            pg.wait_for_timeout(1100); pg.screenshot(path=f'{out}/smear_{k:02d}_lot{s["i"]}.png')
    print('errors',errs); b.close()
