# Owner (20 Dec): "have a better grass look than this" — the park, yard and cemetery grass:
#  - the old 128 px stipple was stretched with the mesh (the park is 43 x 295 units, tiled 16 x 16), so its dots smeared into streaks.
#    The grass now tiles in world units (4 units a tile, the same everywhere, no stretch) and is filtered sharply at a slant;
#  - the texture is redrawn at 512 px in the same warm gold, with soft lighter and darker patches, short grass strokes in olive greens,
#    a few ink tufts and pale highlights, drawn wrapping round the edges so the tiles meet without a seam. DERIVED, drawn here.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
old_start=s.index("function grassTexture(){")
old_end=s.index("const grassTex=grassTexture();")
s=s[:old_start]+r'''function grassTexture(){
  const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  let sd=20261220;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const wrap=(px,py,r,f)=>{for(const ox of [-S,0,S])for(const oy of [-S,0,S]){if(px+ox<-r||px+ox>S+r||py+oy<-r||py+oy>S+r)continue;f(px+ox,py+oy)}};
  x.fillStyle=GRASS_HEX;x.fillRect(0,0,S,S);
  // soft patches, lighter and darker (several passes of big faint blobs)
  for(let i=0;i<70;i++){const px=R()*S,py=R()*S,r=30+R()*70,light=R()<0.5;
    wrap(px,py,r,(X,Y)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,light?'rgba(240,226,140,0.35)':'rgba(150,150,70,0.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)})}
  // grass strokes: short slanted blades in olives and golds
  const blades=['rgba(128,135,58,0.55)','rgba(110,120,50,0.5)','rgba(170,160,70,0.5)','rgba(95,100,45,0.45)','rgba(205,190,100,0.5)'];
  x.lineCap='round';
  for(let i=0;i<5200;i++){const px=R()*S,py=R()*S,L=3+R()*7,a=-Math.PI/2+(R()-0.5)*0.9;x.strokeStyle=blades[i%blades.length];x.lineWidth=1+R()*1.2;
    wrap(px,py,L,(X,Y)=>{x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*L*0.5+(R()-0.5)*2,Y+Math.sin(a)*L*0.5,X+Math.cos(a)*L,Y+Math.sin(a)*L);x.stroke()})}
  // a few ink tufts: three little blades in the game's ink
  for(let i=0;i<46;i++){const px=R()*S,py=R()*S;x.strokeStyle='rgba(40,38,20,0.55)';x.lineWidth=1.6;
    wrap(px,py,10,(X,Y)=>{for(const [dx,ang] of [[-3,-2.1],[0,-1.6],[3,-1.05]]){x.beginPath();x.moveTo(X+dx*0.4,Y);x.lineTo(X+dx+Math.cos(ang)*7,Y+Math.sin(ang)*7);x.stroke()}})}
  // pale highlights and a light dust of dark specks, so it still reads as the drawing's stipple
  for(let i=0;i<900;i++){x.fillStyle=R()<0.5?'rgba(255,248,210,0.5)':'rgba(26,26,26,'+(0.12+R()*0.18).toFixed(2)+')';x.fillRect(R()*S,R()*S,1.6,1.6)}
  const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=renderer.capabilities.getMaxAnisotropy();tx.minFilter=THREE.LinearMipmapLinearFilter;return tx;
}
// grass that tiles in world units: every grass ground reads the same 4-unit tile, whatever its own size
const GRASS_TILE=4;
function grassWorldMat(){const m=new THREE.MeshBasicMaterial({ map:grassTex });
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n  vUv=(modelMatrix*vec4(position,1.0)).xz*'+(1/GRASS_TILE).toFixed(4)+';')};return m}
'''+s[old_end:]
rep("new THREE.MeshBasicMaterial({map:grassTex})","grassWorldMat()",4)
open(dst,'w').write(s);print('grass in:',dst)
