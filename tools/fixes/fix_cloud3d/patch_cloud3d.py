# Owner (20 Dec, 23:43): "do another pass and let's put him in game, mark him on map" — the 3D cloud guy (style test) in the game,
# near the start, with his skateboard, and a tag on the map. NEW ART made in his style. See cloud3d.js.
import sys, os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cloud3d.js')).read()
rep("const talkers=[",JS+"const talkers=[")
rep("  pierFrame(Math.min(0.05,1/60));   // PIER: the water drifts","  pierFrame(Math.min(0.05,1/60));   // PIER: the water drifts\n  if(globalThis.CLOUD3D)CLOUD3D.frame(Math.min(0.05,1/60));   // CLOUD GUY 3D")
rep("label:'Home',icon:'tree'}];","label:'Home',icon:'tree'},{at:()=>globalThis.CLOUD3D&&CLOUD3D.at,label:'Cloud guy (3D)',icon:'cloud'}];")
rep("  if(mk.icon==='subway'){","  if(mk.icon==='cloud'){   // the 3D cloud guy: a little white cloud with two eyes\n    g.fillStyle='#fbf8f0';g.lineWidth=1.4*k;for(const [cx,cy,r] of [[0.3,0.55,0.22],[0.5,0.42,0.26],[0.72,0.55,0.22],[0.5,0.64,0.22]]){g.beginPath();g.arc(ix+s*cx,iy+s*cy,s*r,0,7);g.fill();g.stroke()}\n    g.beginPath();for(const [cx,cy,r] of [[0.3,0.55,0.2],[0.5,0.42,0.24],[0.72,0.55,0.2],[0.5,0.64,0.2]]){g.moveTo(ix+s*cx+s*r,iy+s*cy);g.arc(ix+s*cx,iy+s*cy,s*r,0,7)}g.fill();\n    g.fillStyle='#1a1a1a';g.beginPath();g.arc(ix+s*0.43,iy+s*0.52,s*0.05,0,7);g.arc(ix+s*0.59,iy+s*0.52,s*0.05,0,7);g.fill();\n  } else if(mk.icon==='subway'){")
open(dst,'w').write(s);print('cloud guy 3d in:',dst)
