#!/usr/bin/env python3
"""Owner, 20 Dec: (1) his hand-drawn map as the minimap ("this is a better map"); (2) the map's close button in the style of the game;
(3) the bottom buttons as see-through black circles with cut-out icons. usage: patch_ui.py IN OUT"""
import sys,base64,os
here=os.path.dirname(os.path.abspath(__file__))
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
uri='data:image/webp;base64,'+base64.b64encode(open(os.path.join(here,'map.webp'),'rb').read()).decode()
# ---- 3: bottom buttons ----
rep("#ui button{pointer-events:auto;width:68px;height:68px;border-radius:50%;border:2px solid #1a1a1a;background:rgba(243,238,228,.7);font-size:22px;color:#1a1a1a;touch-action:none;user-select:none}",
    "#ui button{pointer-events:auto;width:68px;height:68px;border-radius:50%;border:0;padding:0;background:none;touch-action:none;user-select:none;cursor:pointer}\n#ui button svg{display:block;width:100%;height:100%;pointer-events:none}\n#ui button:active svg circle{fill-opacity:.8}")
def btn(k,icon):
    return ('<button data-k="%s" aria-label="%s"><svg viewBox="0 0 68 68"><defs><mask id="uiM%s"><rect width="68" height="68" fill="#fff"/>'
            '<g fill="#000" stroke="#000" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">%s</g></mask></defs>'
            '<circle cx="34" cy="34" r="33" fill="#1a1a1a" fill-opacity=".58" mask="url(#uiM%s)"/></svg></button>')%(k,{'L':'Turn left','R':'Turn right','F':'Walk','J':'Jump'}[k],k,icon,k)
rep('<div id="ui"><div><button data-k="L">◀</button><button data-k="R">▶</button></div><div><button data-k="F">▲</button><button data-k="J">⤒</button></div></div>',
    '<div id="ui"><div>'+btn('L','<path d="M24 34 L41 23.5 L41 44.5 Z"/>')+btn('R','<path d="M44 34 L27 23.5 L27 44.5 Z"/>')+'</div><div>'
    +btn('F','<path d="M34 23 L45 41 L23 41 Z"/>')+btn('J','<path d="M34 27 L43.5 40 L37 40 L37 48 L31 48 L31 40 L24.5 40 Z"/><path d="M24 21 L44 21" fill="none"/>')+'</div></div>')
# ---- 2: the map's close button: a hand-inked wobbly disc and cross, with the game's line boil ----
rep("#mapClose{position:absolute;display:none;top:-18px;right:-18px;width:38px;height:38px;border-radius:50%;border:2px solid #1a1a1a;background:#fcfaf4;font:22px Georgia,serif;line-height:1;color:#1a1a1a;padding:0;cursor:pointer;touch-action:none;user-select:none}",
    "#mapClose{position:absolute;display:none;top:-4px;right:-4px;width:48px;height:48px;border:0;background:none;padding:0;cursor:pointer;touch-action:none;user-select:none;filter:url(#bubBoil)}\n#mapClose svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}")
rep('<button id="mapClose" aria-label="Close map">×</button>',
    '<button id="mapClose" aria-label="Close map"><svg viewBox="0 0 48 48"><path d="M24 4.5 C35 3.6 44.2 12 43.6 24.4 C43.2 35.6 34.6 43.8 23.4 43.4 C12.2 43 4 34.2 4.6 23.2 C5.2 12.6 13.4 5.2 24 4.5 Z" fill="#fcfaf4" stroke="#2a2118" stroke-width="3.6" stroke-linejoin="round"/><path d="M16.2 16.6 C19.4 19.2 28.6 28.4 32.2 31.8 M31.8 16.2 C28.4 19.6 19.8 28.2 16 32" fill="none" stroke="#2a2118" stroke-width="4.2" stroke-linecap="round"/></svg></button>')
# the boil filter's stepping only ran while the talk bubble was shown: let it run while the big map is open too
rep("setInterval(()=>{if(bubbleEl.style.display!=='none'){","setInterval(()=>{if(bubbleEl.style.display!=='none'||document.getElementById('mapBox').classList.contains('big')){")
# ---- 1: his map ----
rep('<canvas id="map" width="264" height="264"></canvas>','<canvas id="map" width="1056" height="1056"></canvas>')
rep("#map{display:block;width:100%;height:100%;box-sizing:border-box;border:2px solid #1a1a1a;background:#f3eee4;cursor:pointer}","#map{display:block;width:100%;height:100%;box-sizing:border-box;border:0;background:none;cursor:pointer}   /* his map is its own shape: no box behind it */")
rep("  hc.drawImage(hudBase,0,0);","  hc.clearRect(0,0,S,S);hc.drawImage(hudBase,0,0);")
rep("const hudX=x=>HUD_OX+(x-HUD_X0)*HUD_K, hudZ=z=>HUD_OY+(z-HUD_Z0)*HUD_K;",
"""// OWNER'S MAP (20 Dec): his drawing is the map. It is drawn whole and unstretched; a spot in the world is found on it by lining up the roads:
// each avenue and street has a known place on his drawing (pixels of the 1254 px original), and anything between two roads is placed in proportion.
const HUD_IMG_URI='"""+uri+"""';
const HUD_KX=[[WX0,90],[AVE[0],112],[AVE[1],563],[AVE[2],1000],[PARK_X1,1195]], HUD_KZ=[[-150,35],[SZ[0],170],[SZ[1],360],[SZ[2],533],[SZ[3],705],[SZ[4],883],[SZ[5],1075],[CEM_Z,1145],[CEM_Z+66,1254]];
const hudLerp=(K,v,a,b)=>{let i=0;while(i<K.length-2&&v>K[i+1][a])i++;const p=K[i],q=K[i+1];return p[b]+(v-p[a])*(q[b]-p[b])/(q[a]-p[a])};
const HS=hud.width/264;   // the map is now drawn at four times the old size so his lines stay sharp when it is opened; marks scale with it
const hudX=x=>hudLerp(HUD_KX,x,0,1)*hud.width/1254, hudZ=z=>hudLerp(HUD_KZ,z,0,1)*hud.height/1254;
const hudWX=px=>hudLerp(HUD_KX,px*1254/hud.width,1,0), hudWZ=py=>hudLerp(HUD_KZ,py*1254/hud.height,1,0);   // and back: a place on the map to a place in the world
let hudImg=null;{const im=new Image();im.onload=()=>{hudImg=im;hudBase=null};im.src=HUD_IMG_URI}""")
rep("  const x=HUD_X0+px/HUD_K, z=HUD_Z0+(py-HUD_OY)/HUD_K;","  const x=hudWX(px), z=hudWZ(py);")
rep("function bakeHud(){\n  const S=hud.width, c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');",
    "function bakeHud(){\n  const S=hud.width, c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');\n  if(hudImg){g.imageSmoothingQuality='high';g.drawImage(hudImg,0,0,S,S);return c}")
rep("  hc.strokeStyle='#1a1a1a';hc.lineWidth=2;hc.strokeRect(1,1,S-2,S-2);","")
rep("  hc.fillStyle='#1a1a1a';hc.fillRect(hudX(ARCH.x)-2,hudZ(ARCH.z)-2,4,4);       // the arch","  // (the arch is on his drawing)")
rep("hc.beginPath();hc.arc(hudX(t.obj.position.x),hudZ(t.obj.position.z),5,0,TAU);\n    hc.fillStyle='#ff4fa3';hc.fill();hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5;hc.stroke();",
    "hc.beginPath();hc.arc(hudX(t.obj.position.x),hudZ(t.obj.position.z),5*HS,0,TAU);\n    hc.fillStyle='#ff4fa3';hc.fill();hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5*HS;hc.stroke();")
rep("hc.beginPath();hc.moveTo(px+dx*24,pz+dz*24);hc.lineTo(px-dx*9+sx*11,pz-dz*9+sz*11);hc.lineTo(px-dx*9-sx*11,pz-dz*9-sz*11);hc.closePath();\n  hc.fillStyle='#1a1a1a';hc.fill();hc.strokeStyle='#f3eee4';hc.lineWidth=1;hc.stroke();",
    "hc.beginPath();hc.moveTo(px+dx*24*HS,pz+dz*24*HS);hc.lineTo(px-dx*9*HS+sx*11*HS,pz-dz*9*HS+sz*11*HS);hc.lineTo(px-dx*9*HS-sx*11*HS,pz-dz*9*HS-sz*11*HS);hc.closePath();\n  hc.fillStyle='#1a1a1a';hc.fill();hc.strokeStyle='#f3eee4';hc.lineWidth=1.5*HS;hc.lineJoin='round';hc.stroke();")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
