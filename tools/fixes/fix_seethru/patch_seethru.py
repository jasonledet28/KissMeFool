# Owner: "if there is an object or building blocking our view, we shouldn't change camera like this, we should just grey out what
# is blocking our view and we see through it. that way we have a consistent view."
#  - the camera keeps its distance and height always (it no longer pulls in when a building is behind the player);
#  - anything standing between the camera and the player, around the player on screen, is drawn grey and see-through
#    (every other pixel left out, the rest greyed), so the player always shows. Flat things (ground, roads) are never greyed.
#  - this replaces the old whole-object fade, so there is one look.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a='  camD=reach<camD?reach:camD+(reach-camD)*0.12;   // in at once, out again gently'
assert s.count(a)==1
s=s.replace(a,'  camD=CAM_BACK;   // SEE-THROUGH: the camera keeps its distance; what stands in the way is greyed out instead (reach is unused)')
# the whole-object test decides WHAT is in the way (each tree, post, car, person as a whole); its look becomes grey see-through
b="      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','gl_FragColor = vec4( outgoingLight, diffuseColor.a * vInstOpacity );');"
assert s.count(b)==1
s=s.replace(b,"""      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','gl_FragColor = vec4( outgoingLight, diffuseColor.a );\\n  if(vInstOpacity<0.999){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<0.5)discard;float sl=dot(gl_FragColor.rgb,vec3(0.299,0.587,0.114));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(sl*0.5+0.42),0.62);}');   // SEE-THROUGH: an instance in the way is greyed and see-through, all of it""")
c="        if(!f){f=base0.clone();f.transparent=true;f.userData.occBase=base0;q.fadeCache.set(base0,f)}\n        f.opacity=s*base0.opacity;"
assert s.count(c)==1
s=s.replace(c,"        if(!f){f=seeWhole(base0);f.userData.occBase=base0;q.fadeCache.set(base0,f)}   // SEE-THROUGH: the whole object greyed and see-through")
js=r'''
// ---- SEE-THROUGH: what stands between the camera and the player is greyed out and see-through, around the player on screen ----
const SEE={R:0,            // no circle: whole objects are greyed by the occlusion test (OCC); this shader only handles the camera inside a wall
  near:0.9,                // and anything this close to the camera, anywhere on screen (the camera inside a wall or a tree; the ground is never this close)
  foot:24,                 // in the circle, only what is above the player's feet on screen (less this many pixels): the ground in front is never greyed
  margin:0.35,             // only what is at least this much nearer the camera than the player (units)
  grey:0.62,               // how far the colour goes to grey
  U:{c:{value:new THREE.Vector2()},r:{value:100},d:{value:1},nf:{value:new THREE.Vector2(0.1,400)},on:{value:1},foot:{value:0}}};
const _seeV=new THREE.Vector3();
function seeMat(m){
  if(!m||m.userData.see||m.isShaderMaterial||m.isLineBasicMaterial||m.isPointsMaterial)return;
  m.userData.see=true;
  const prev=m.onBeforeCompile, key=prev?String(prev):'';
  m.onBeforeCompile=function(sh,r){
    if(prev)prev.call(this,sh,r);
    if(sh.fragmentShader.indexOf('#include <dithering_fragment>')<0)return;
    sh.uniforms.seeC=SEE.U.c;sh.uniforms.seeR=SEE.U.r;sh.uniforms.seeD=SEE.U.d;sh.uniforms.seeNF=SEE.U.nf;sh.uniforms.seeOn=SEE.U.on;sh.uniforms.seeFoot=SEE.U.foot;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 seeC;uniform float seeR;uniform float seeD;uniform vec2 seeNF;uniform float seeOn;uniform float seeFoot;')
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+
      '  if(seeOn>0.5){float zn=gl_FragCoord.z*2.0-1.0;float vz=2.0*seeNF.x*seeNF.y/(seeNF.y+seeNF.x-zn*(seeNF.y-seeNF.x));\n'+
      '    float dd=distance(gl_FragCoord.xy,seeC);\n'+
      '    if(vz<seeD&&((dd<seeR&&gl_FragCoord.y>seeFoot)||vz<'+SEE.near.toFixed(2)+')){\n'+
      '      if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<0.5)discard;\n'+
      '      float l=dot(gl_FragColor.rgb,vec3(0.299,0.587,0.114));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(l*0.5+0.42),'+SEE.grey.toFixed(2)+');}}');
  };
  m.customProgramCacheKey=()=>key+'|see';
  m.needsUpdate=true;
}
// a copy of a material that always draws grey and see-through (for a whole object in the way)
function seeWhole(base){
  const m=base.clone(), prev=base.onBeforeCompile, key=prev?String(prev):'';
  m.userData.see=true;
  m.onBeforeCompile=function(sh,r){
    if(prev)prev.call(this,sh,r);
    if(sh.fragmentShader.indexOf('#include <dithering_fragment>')<0)return;
    sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+
      '  if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<0.5)discard;float sl=dot(gl_FragColor.rgb,vec3(0.299,0.587,0.114));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(sl*0.5+0.42),'+SEE.grey.toFixed(2)+');');
  };
  m.customProgramCacheKey=()=>key+'|seewhole';
  return m;
}
const _seeB=new THREE.Box3();
function seeApply(){
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(let p=o;p;p=p.parent)if(p===player||p===shoeRoot)return;
    if(o.userData.seeFlat===undefined){
      const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
      const h=g.boundingBox&&!g.boundingBox.isEmpty()?(g.boundingBox.max.y-g.boundingBox.min.y)*Math.abs(o.scale.y||1):0;
      o.userData.seeFlat=h<0.25;               // ground, roads, crossings, chalk: never greyed
    }
    if(o.userData.seeFlat)return;
    (Array.isArray(o.material)?o.material:[o.material]).forEach(seeMat);
  });
}
let seeT=0;
function seeFrame(dt){
  seeT-=dt;if(seeT<=0){seeApply();seeT=3}       // new characters and cards pick it up within a few seconds
  _seeV.set(P.x,P.y+0.1,P.z).project(cam);
  const W=rt.width,H=rt.height;
  SEE.U.c.value.set((_seeV.x+1)/2*W,(_seeV.y+1)/2*H);
  SEE.U.r.value=SEE.R*H;
  SEE.U.d.value=Math.max(0.05,cam.position.distanceTo(_seeV.set(P.x,P.y+0.1,P.z))-SEE.margin);
  SEE.U.nf.value.set(cam.near,cam.far);
  _seeV.set(P.x,P.y-BALL_R,P.z).project(cam);SEE.U.foot.value=(_seeV.y+1)/2*H-SEE.foot*(H/innerHeight);
}
'''
c='function initOcclusion(){'
assert s.count(c)==1
s=s.replace(c,js+c)
d='  applyOcclusion(dt);\n  renderer.setRenderTarget(rt);renderer.render(scene,cam);'
assert s.count(d)==1
s=s.replace(d,'  applyOcclusion(dt);\n  seeFrame(dt);   // SEE-THROUGH\n  renderer.setRenderTarget(rt);renderer.render(scene,cam);')
open(dst,'w').write(s); print('see-through in:',dst)
