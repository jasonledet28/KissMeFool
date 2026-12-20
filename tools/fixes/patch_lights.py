#!/usr/bin/env python3
"""Light the traffic signals red and green with colours already in the game. usage: patch_lights.py IN OUT
The lamp shapes are the insides of the two circles on the owner's signal drawings (s01 post, s02 mast arm), found by flood fill; no art is redrawn."""
import re,json,base64,io,sys
from PIL import Image, ImageDraw
s=open(sys.argv[1]).read()
i=s.index('const ENV_SIGN=');j=s.index('\n',i)
obj=json.loads(s[i+len('const ENV_SIGN='):j].rstrip(';'))
PED_BOX=[(80,78,128,146),(80,186,128,256)]
SEED={'s01':[(100,97),(100,170)],'s02':[(88,118),(88,188)]}
out={}
for k,seeds in SEED.items():
    im=Image.open(io.BytesIO(base64.b64decode(obj[k]['uri'].split(',')[1]))).convert('RGBA')
    px=im.load(); w,h=im.size; lamps=[]
    for sx,sy in seeds:
        assert px[sx,sy][3]>200 and sum(px[sx,sy][:3])>500,(k,sx,sy,px[sx,sy])
        seen={(sx,sy)};st=[(sx,sy)]
        while st:
            x,y=st.pop()
            for nx,ny in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if 0<=nx<w and 0<=ny<h and (nx,ny) not in seen:
                    p=px[nx,ny]
                    if p[3]>200 and sum(p[:3])>330: seen.add((nx,ny));st.append((nx,ny))
        assert 800<len(seen)<6000,(k,len(seen))
        m=Image.new('RGBA',(w,h),(255,255,255,0))
        for x,y in seen: m.putpixel((x,y),(255,255,255,255))
        b=io.BytesIO();m.save(b,'PNG');lamps.append('data:image/png;base64,'+base64.b64encode(b.getvalue()).decode())
        m.save(f'mask_{k}_{len(lamps)}.png')
    out[k]=lamps
# pedestrian signal (s03): the white person and the white hand inside their dark boxes
from collections import deque
im=Image.open(io.BytesIO(base64.b64decode(obj['s03']['uri'].split(',')[1]))).convert('RGBA'); px=im.load(); w,h=im.size
def shapes(x0,y0,x1,y1):
    light=lambda x,y: px[x,y][3]>200 and sum(px[x,y][:3])>420
    seen=set(); keep=set()
    for sy in range(y0,y1):
        for sx in range(x0,x1):
            if (sx,sy) in seen or not light(sx,sy): continue
            comp=[];q=deque([(sx,sy)]);seen.add((sx,sy));edge=False
            while q:
                x,y=q.popleft();comp.append((x,y))
                for nx,ny in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                    if not(x0<=nx<x1 and y0<=ny<y1): edge=True; continue
                    if (nx,ny) not in seen and light(nx,ny): seen.add((nx,ny));q.append((nx,ny))
            if not edge and len(comp)>12: keep.update(comp)
    assert 300<len(keep)<5000,len(keep)
    m=Image.new('RGBA',(w,h),(255,255,255,0))
    for x,y in keep: m.putpixel((x,y),(255,255,255,255))
    return m
ped=[]
for n,box in enumerate(PED_BOX):
    m=shapes(*box); m.save(f'mask_s03_{n+1}.png'); b=io.BytesIO(); m.save(b,'PNG'); ped.append('data:image/png;base64,'+base64.b64encode(b.getvalue()).decode())
out['s03']=ped
A="mat.map=t;mat.needsUpdate=true;mesh.visible=true});\n  }\n  // the blades:"
assert s.count(A)==1
NEW=("mat.map=t;mat.needsUpdate=true;mesh.visible=true});\n"
"    if(SIG_LAMP_URI[key]){                                     // LIGHTS: the insides of the two lamp circles, as two more cards on the same posts\n"
"      SIG_LAMP_URI[key].forEach((uri,li)=>{\n"
"        const lm=envCardMat(arm); lm.polygonOffset=true; lm.polygonOffsetFactor=-2; lm.polygonOffsetUnits=-2;\n"
"        const lmesh=new THREE.InstancedMesh(g,lm,list.length);\n"
"        list.forEach((it,n)=>lmesh.setMatrixAt(n,M4.makeTranslation(it.x,surfaceY(it.x,it.z),it.z)));\n"
"        lmesh.instanceMatrix.needsUpdate=true; lmesh.frustumCulled=false; lmesh.visible=false; lmesh.renderOrder=1; scene.add(lmesh);\n"
"        const L={mesh:lmesh,mat:lm,top:li===0,ped:key==='s03',ready:false}; SIG_LAMPS.push(L);\n"
"        new THREE.TextureLoader().load(uri,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;lm.map=t;lm.needsUpdate=true;L.ready=true});\n"
"      });\n"
"    }\n"
"  }\n  // the blades:")
s=s.replace(A,NEW)
B="const ENV_SIGN_I={};"
assert s.count(B)==1
s=s.replace(B,"// LIGHTS: signal lamps. Red is the game's rust orange, green the planter green, the yellow phase the grass gold; all colours already in the game.\n"
"const SIG_LAMP_URI="+json.dumps(out)+";\nconst SIG_LAMPS=[], SIG_COL={R:0xda9364,G:0xa5aa4d,Y:0xdec36b}, SIG_DIM={R:0x6b4530,G:0x4d5024};\n"
"function sigLampsUpdate(){const a=sigState(SIM.t).av;   // every signal shows the avenue's phase: the cards turn to face the camera, so they have no side of their own\n"
"  for(const L of SIG_LAMPS){\n"
"    if(L.ped){const walk=sigState(SIM.t).st==='G', lit=L.top?walk:!walk; L.mesh.visible=L.ready; L.mat.color.setHex(L.top?(lit?SIG_COL.G:SIG_DIM.G):(lit?SIG_COL.R:SIG_DIM.R)); continue}   // the person green while the avenue's cars are held, the hand red the rest of the time\n"
"    const lit=L.top?a==='R':a!=='R'; L.mesh.visible=L.ready; L.mat.color.setHex(L.top?(lit?SIG_COL.R:SIG_DIM.R):(lit?SIG_COL[a]:SIG_DIM.G))}}   // an unlit lamp is a darker shade of its own colour (owner 20 Dec)\n"+B)
C="  SIM.t+=dt;"
assert s.count(C)==1
s=s.replace(C,C+"sigLampsUpdate();")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
