# Owner (20 Dec, 23:33-23:34): "like here on poles do how you handled rocks" / "i think that is more of style, 3d with outer edge outline"
# The posts of his signs (signals, walk signals, STOP, YIELD, DO NOT ENTER, NO PARKING, BIKE LANE, BUS STOP, the street-name blades) are
# made round: each post, base and all, is turned from his own drawing (its width row by row becomes the radius), in his pole green,
# softly shaded like the rocks, with a dark outline on the outer edge only. The flat post is painted out of the card; the sign heads stay
# his drawings. Measured per drawing: the post's centre (fx), where the head ends (head_bot) and the bottom (meas.json).
import sys, os, json
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
M=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'meas.json')))
JS=r'''
// ---- POLES 3D (fix_poles3d): his sign posts turned round, shaded like the rocks, outlined on the outer edge ----
const POLE_MEAS=__MEAS__, POLE_ERASED={};
const POLE_FOG=()=>({fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}});
function poleToon(c){return new THREE.ShaderMaterial({uniforms:Object.assign({col:{value:c}},POLE_FOG()),
  vertexShader:'varying vec3 n;varying float vd;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0);n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);vec4 mv=viewMatrix*w;vd=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 col;uniform vec3 fogC;uniform float fN,fF;varying vec3 n;varying float vd;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float l=dot(normalize(n),normalize(vec3(-0.35,0.75,0.6)));vec3 c=l>0.32?col*1.06:(l>-0.25?col:col*0.84);c*=1.0-h(floor(gl_FragCoord.xy*0.5))*0.04;gl_FragColor=vec4(mix(c,fogC,smoothstep(fN,fF,vd)),1.0);}'})}
function poleInk(){return new THREE.ShaderMaterial({uniforms:Object.assign({w:{value:0.022}},POLE_FOG()),side:THREE.BackSide,
  vertexShader:'uniform float w;varying float vd;void main(){vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);vec3 nn=normalize(mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);p.xyz+=nn*w;vd=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 fogC;uniform float fN,fF;varying float vd;void main(){gl_FragColor=vec4(mix(vec3(0.1,0.1,0.1),fogC,smoothstep(fN,fF,vd)),1.0);}'})}
// his drawing with the post painted out (returned as a canvas), and the round posts put up at each place
function poles3dFrom(key,img,places){
  const Mm=POLE_MEAS[key];if(!Mm)return img;
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  const D=g.getImageData(0,0,c.width,c.height).data, W=c.width, fx=Math.round(Mm.fx), A=(x,y)=>D[(y*W+x)*4+3]>100;
  const prof=[];let col=null;
  for(let y=Mm.bottom;y>=Mm.head_bot+2;y--){
    let cx=fx;if(!A(cx,y)){for(let d=1;d<4;d++){if(A(fx+d,y)){cx=fx+d;break}if(A(fx-d,y)){cx=fx-d;break}}}
    if(!A(cx,y))continue;let l=cx,r=cx;while(l>0&&A(l-1,y))l--;while(r<W-1&&A(r+1,y))r++;
    prof.push([y,Math.max(fx-l,r-fx)]);g.clearRect(l-1,y,r-l+3,1);
    if(!col&&y<(Mm.head_bot+Mm.base_top)/2){const i=(y*W+fx)*4;col=new THREE.Color(D[i]/255,D[i+1]/255,D[i+2]/255)}}
  if(prof.length<4)return img;
  POLE_ERASED[key]=c;
  // the profile, bottom to top (outward-facing), less his ink (the outline shell stands in for it)
  const pts=[new THREE.Vector2(0.0001,(Mm.h-Mm.bottom)*ENV_SS)];
  prof.forEach(([y,hw],i)=>{if(i%2&&i!==prof.length-1)return;pts.push(new THREE.Vector2(Math.max(0.006,(hw-4.5)*ENV_SS),(Mm.h-y)*ENV_SS))});
  pts.push(new THREE.Vector2(0.0001,(Mm.h-prof[prof.length-1][0])*ENV_SS));
  const geo=new THREE.LatheGeometry(pts,18);geo.boundingBox=new THREE.Box3();   // thin posts take no part in the occlusion fade
  const fill=new THREE.InstancedMesh(geo,poleToon(col||new THREE.Color(0x697d68)),places.length), ink=new THREE.InstancedMesh(geo,poleInk(),places.length), M4=new THREE.Matrix4();
  places.forEach(([x,z],i)=>{M4.makeTranslation(x,surfaceY(x,z),z);fill.setMatrixAt(i,M4);ink.setMatrixAt(i,M4)});
  for(const m of [ink,fill]){m.frustumCulled=false;m.userData.seeFlat=true;scene.add(m)}
  (globalThis.POLES3D=globalThis.POLES3D||[]).push({key,n:places.length});
  return c;
}
'''.replace('__MEAS__',json.dumps(M))
rep("const ENV_SIGN_I={};",JS+"const ENV_SIGN_I={};")
rep("    new THREE.TextureLoader().load(S.uri,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;mat.map=t;mat.needsUpdate=true;mesh.visible=true});",
    "    {const im=new Image();im.onload=()=>{const cv=poles3dFrom(key,im,list.map(it=>[it.x,it.z]));const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;mat.map=t;mat.needsUpdate=true;mesh.visible=true};im.src=S.uri}   // POLES 3D: the post painted out, a round one put up")
rep("  blank.onload=()=>{\n    for(const B of bladeCards){\n      const x=B.c.getContext('2d');x.drawImage(blank,0,0);",
    "  blank.onload=()=>{\n    const bl=poles3dFrom('s09',blank,ENV_BLADES.map(b=>[b.x,b.z]));   // POLES 3D: the blades' post round too\n    for(const B of bladeCards){\n      const x=B.c.getContext('2d');x.drawImage(bl,0,0);")
open(dst,'w').write(s);print('poles 3d in:',dst)
