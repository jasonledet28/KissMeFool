
// ---- CLOUD GUY 3D (fix_cloud3d): a style test in the game. Owner (20 Dec, 23:35-23:43): "what would our characters look like in that
// style, we should try one" / "let's try this guy" / "do another pass and let's put him in game, mark him on map" / "i don't like ball
// hands and shoes should be closer to sneakers". His cloud guy (25 cloud cry) made as rounded 3D shapes with soft warm shading and a
// dark outline on the outer edge only, like the rocks. NEW ART in his style (not cut from his drawing). He stands near the start with
// his skateboard, breathes, and turns his head to watch the shoes when they come close.
const CLOUD3D=(function(){
  const ROOT=new THREE.Group();ROOT.userData.isPerson=true;ROOT.name='cloud3d';
const INK=0x1f140c, CREAM=0xf8f4ea, CREAM2=0xefe6d2;
// toon fill: lit from above-front, three soft bands, a little paper grain
const SK={value:1};const FOGU=()=>({fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}});   // 1: sketch (like his shoe drawing), 0: smooth shading
const toon=(c)=>new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:Object.assign({col:{value:new THREE.Color(c)},sk:SK},FOGU()),
  vertexShader:'varying vec3 n;varying vec3 vp;varying vec3 op;void main(){n=normalize(normalMatrix*normal);op=position;vec4 mv=modelViewMatrix*vec4(position,1.0);vp=mv.xyz;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 col;uniform float sk;uniform vec3 fogC;uniform float fN,fF;varying vec3 n;varying vec3 vp;varying vec3 op;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
  'void main(){vec3 N=normalize(n);float l=dot(N,normalize(vec3(-0.35,0.75,0.6)));'+
  'vec3 sm=l>0.38?col:(l>-0.15?col*vec3(0.95,0.93,0.9):col*vec3(0.86,0.82,0.77));'+
  /* one solid pen line where the surface turns away: its width (in pixels) swells and thins smoothly along the shape */
  'float rim=abs(dot(N,normalize(-vp)));float fw=max(fwidth(rim),1e-4);float px=(1.8+3.2*n3(op*9.0))*clamp(6.0/max(-vp.z,0.1),0.35,1.0);'+
  'float ink=1.0-smoothstep((px-0.7)*fw,(px+0.7)*fw,rim);'+
  'float grain=1.0-h(floor(gl_FragCoord.xy*0.5))*0.045;vec3 fill=mix(sm,col,sk)*grain;'+
  'vec3 c=mix(fill,vec3(0.14,0.09,0.05),ink*sk);'+
  'gl_FragColor=vec4(mix(c,fogC,smoothstep(fN,fF,-vp.z)),1.0);}'});
// outline: the same shape pushed out along its normals, back faces only, in ink
const outM=new THREE.ShaderMaterial({uniforms:Object.assign({w:{value:0.016},sk:SK},FOGU()),side:THREE.BackSide,
  vertexShader:'uniform float w;uniform float sk;varying float vd;float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vec3 nn=normalize(normalMatrix*normal);float ww=mix(w,w*(0.55+1.1*n3(position*6.0)),sk);p.xyz+=nn*ww*min(-p.z,5.0)*0.25;vd=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 fogC;uniform float fN,fF;varying float vd;void main(){gl_FragColor=vec4(mix(vec3(0.14,0.09,0.05),fogC,smoothstep(fN,fF,vd)),1.0);}'});
const part=(geo,c,parent,x=0,y=0,z=0,ink=true)=>{const g=new THREE.Group();const m=new THREE.Mesh(geo,toon(c));g.add(m);if(ink)g.add(new THREE.Mesh(geo,outM));g.position.set(x,y,z);parent.add(g);return g};
const flat=(geo,c,parent,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);parent.add(m);return m};

// ---- the cloud guy ----
const guy=new THREE.Group();ROOT.add(guy);
const body=new THREE.Group();guy.add(body);
// head: a cloud of puffs around a core
const head=new THREE.Group();head.position.y=1.62;body.add(head);
part(new THREE.SphereGeometry(0.34,32,24),CREAM,head);
[[0,0.3,0.24],[0.27,0.2,0.2],[0.38,-0.02,0.19],[0.27,-0.22,0.18],[0,-0.27,0.2],[-0.27,-0.22,0.18],[-0.38,-0.02,0.19],[-0.27,0.2,0.2],[0.14,0.3,0.18],[-0.14,0.3,0.18]]
 .forEach(([x,y,r])=>part(new THREE.SphereGeometry(r,24,18),CREAM,head,x,y,0.0));
[[-0.13,0.02],[0.13,0.02]].forEach(([x,y])=>{const e=flat(new THREE.CircleGeometry(0.055,20),INK,head,x,y,0.345);});
// the tear on his shoulder
const tear=new THREE.Group();tear.position.set(-0.31,1.2,0.12);body.add(tear);
{const s=new THREE.Shape();s.moveTo(0,0.09);s.quadraticCurveTo(0.05,0.0,0.045,-0.03);s.absarc(0,-0.035,0.045,0,Math.PI,true);s.quadraticCurveTo(-0.05,0.0,0,0.09);
 const g=new THREE.ExtrudeGeometry(s,{depth:0.04,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:2,curveSegments:12});g.center();part(g,0xdfe9ef,tear);}
// tunic: a tapered, rounded shape
const tunicPts=[];for(let i=0;i<=12;i++){const t=i/12,y=1.32-t*0.6,r=0.19+t*0.1;tunicPts.push(new THREE.Vector2(r,y))}
tunicPts.unshift(new THREE.Vector2(0.001,1.34));tunicPts.push(new THREE.Vector2(0.001,0.72));tunicPts.reverse();
const tunicG=new THREE.LatheGeometry(tunicPts,40);tunicG.scale(1,1,0.72);part(tunicG,CREAM,body);
// four drops on the front
const dropShape=(()=>{const pts=[new THREE.Vector2(0,0.075)];for(let i=0;i<=24;i++){const a=(25-i*10)*Math.PI/180;pts.push(new THREE.Vector2(0.038*Math.cos(a),-0.022+0.038*Math.sin(a)))}return new THREE.Shape(pts)})();
[[-0.08,1.13],[0.08,1.13],[-0.085,0.96],[0.085,0.96]].forEach(([x,y])=>{const r=0.19+((1.32-y)/0.6)*0.1;const m=flat(new THREE.ShapeGeometry(dropShape,10),INK,body,x,y,r*0.72*Math.cos(Math.asin(Math.min(0.9,x/r)))+0.016);m.rotation.y=Math.asin(x/r)*0.5;});
// shorts
part(new THREE.CylinderGeometry(0.24,0.26,0.16,32).scale(1,1,0.72),CREAM2,body,0,0.66,0);
// legs and shoes
// a low-top sneaker: a cream upper from a side profile, a pale sole with a toe cap, a dark collar and two lace marks
function sneaker(parent){
  // a canvas sneaker like his: thick white rubber sole with a dark stripe, a round rubber toe cap, a cream canvas upper with a tongue,
  // a padded collar, and laces criss-crossing over the top
  const ex=(shape,w,c,bev)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:w,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return part(g,c,parent)};
  const sole=new THREE.Shape();sole.moveTo(-0.09,0);sole.lineTo(0.13,0);sole.quadraticCurveTo(0.175,0,0.172,0.028);sole.lineTo(0.165,0.04);sole.lineTo(-0.092,0.04);sole.quadraticCurveTo(-0.1,0.02,-0.09,0);
  ex(sole,0.1,0xfbf8f1,0.009);
  const band=new THREE.Shape();band.moveTo(-0.1,0.02);band.lineTo(0.176,0.02);band.lineTo(0.176,0.029);band.lineTo(-0.1,0.029);band.closePath();
  {const g=new THREE.ExtrudeGeometry(band,{depth:0.122,bevelEnabled:false});g.translate(0,0,-0.061);g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x2a1c14}));parent.add(m)}
  const up=new THREE.Shape();up.moveTo(-0.08,0.038);up.lineTo(0.11,0.038);up.quadraticCurveTo(0.15,0.045,0.135,0.07);up.quadraticCurveTo(0.1,0.095,0.04,0.11);
  up.lineTo(0.0,0.2);up.lineTo(-0.075,0.205);up.quadraticCurveTo(-0.092,0.12,-0.08,0.038);   // a high-top: the canvas comes up over the ankle, like his shoes
  ex(up,0.082,0xe9dcc0,0.012);
  {const cap=new THREE.SphereGeometry(0.052,20,14,0,Math.PI*2,0,Math.PI/2);cap.scale(1.05,0.75,0.9);const cg=part(cap,0xfbf8f1,parent,0,0.04,0.115);}
  {const tg=new THREE.BoxGeometry(0.05,0.012,0.06);const t=part(tg,0xe9dcc0,parent,0,0.205,0.0);t.rotation.x=-0.25;}
  for(let k=0;k<4;k++){const t=k/3,y=0.105+t*0.085,z=0.042*(1-t)+0.02;const lg=new THREE.Group();lg.position.set(0,y,z);lg.rotation.x=-0.42;parent.add(lg);
    for(const sgn of [-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.06,6),new THREE.MeshBasicMaterial({color:0x2a1c14}));l.rotation.z=Math.PI/2+sgn*0.5;lg.add(l)}}
  {const r=new THREE.TorusGeometry(0.042,0.008,8,20);r.rotateX(Math.PI/2);const rm=new THREE.Mesh(r,new THREE.MeshBasicMaterial({color:0x2a1c14}));rm.scale.set(1,1,1.2);rm.position.set(0,0.2,-0.035);parent.add(rm)}
}
const legs=[],arms=[];
[-0.1,0.1].forEach((x,i)=>{const hip=new THREE.Group();hip.position.set(x,0.6,0);body.add(hip);
  part(new THREE.CylinderGeometry(0.045,0.045,0.42,16),CREAM,hip,0,-0.2,0);   /* the leg ends inside the high-top's collar */
  const foot=new THREE.Group();foot.position.set(0,-0.6,0);hip.add(foot);sneaker(foot);legs.push(hip)});
// arms
[-1,1].forEach(sg=>{const sh=new THREE.Group();sh.position.set(sg*0.24,1.26,0);body.add(sh);
  const a=new THREE.CylinderGeometry(0.055,0.06,0.48,16);a.translate(0,-0.24,0);const ag=part(a,CREAM,sh);sh.rotation.z=sg*0.26;
  const hd=new THREE.Group();hd.position.set(0,-0.47,0);sh.add(hd);
  // a cartoon hand like his: a cuff at the wrist, a rounded palm, four short round fingers and a thumb
  {const cf=new THREE.CylinderGeometry(0.066,0.066,0.03,18);part(cf,CREAM,hd,0,0.005,0);}
  const palm=new THREE.SphereGeometry(0.064,20,14);palm.scale(1.1,0.95,0.62);part(palm,CREAM,hd,0,-0.045,0);
  // three fat rounded fingers and a thumb, like the little hands in his drawing
  for(const [fx,a2] of [[-0.03,0.22],[0,0],[0.03,-0.22]]){const f=new THREE.CylinderGeometry(0.02,0.019,0.035,12);f.translate(0,-0.0175,0);const fg=part(f,CREAM,hd,fx,-0.09,0);fg.rotation.z=a2;
    const tip=new THREE.SphereGeometry(0.019,12,10);tip.translate(0,-0.035,0);part(tip,CREAM,fg,0,0,0)}
  {const th=new THREE.CylinderGeometry(0.021,0.02,0.03,12);th.translate(0,-0.015,0);const tg=part(th,CREAM,hd,-sg*0.058,-0.045,0.01);tg.rotation.z=-sg*0.95;
   const tip=new THREE.SphereGeometry(0.02,12,10);tip.translate(0,-0.03,0);part(tip,CREAM,tg,0,0,0)}
  arms.push(sh)});
// shadow
const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.12}));sh.rotation.x=-Math.PI/2;sh.position.y=0.004;ROOT.add(sh);

// ---- the skateboard: cream deck with kicked-up ends, dark trucks, cream wheels with dark hubs ----
const board=new THREE.Group();ROOT.add(board);
{const L=0.82,W=0.22,deckPts=[];
 const s=new THREE.Shape();s.moveTo(-L/2+W/2,-W/2);s.lineTo(L/2-W/2,-W/2);s.absarc(L/2-W/2,0,W/2,-Math.PI/2,Math.PI/2,false);s.lineTo(-L/2+W/2,W/2);s.absarc(-L/2+W/2,0,W/2,Math.PI/2,Math.PI*1.5,false);
 const g=new THREE.ExtrudeGeometry(s,{depth:0.03,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2,curveSegments:16});g.rotateX(-Math.PI/2);
 const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),a=Math.max(0,Math.abs(x)-(L/2-0.14))/0.14;p.setY(i,p.getY(i)+a*a*0.07)}g.computeVertexNormals();
 part(g,0xf1e4c6,board,0,0.12,0);
 for(const x of [-0.25,0.25]){part(new THREE.BoxGeometry(0.05,0.035,0.17),0x3a2a20,board,x,0.095,0);
   for(const z of [-0.1,0.1]){const w=new THREE.CylinderGeometry(0.045,0.045,0.04,24);w.rotateX(Math.PI/2);part(w,CREAM,board,x,0.05,z);
     const hub=flat(new THREE.CircleGeometry(0.016,16),INK,board,x,0.05,z+Math.sign(z)*0.0215);hub.rotation.y=z>0?0:Math.PI}}}
board.position.set(0.9,0,0.15);board.rotation.y=-0.6;

  // into the game: his size to match the town's people (about 1.65 tall), on the sidewalk near the start, facing the street
  ROOT.scale.setScalar(0.476);   /* owner: "cloud guy too big in world", then "shrink him 30%" (0.68 x 0.7) */
  let spot=null;for(let r=2.5;r<30&&!spot;r+=0.5)for(let a=0;a<16&&!spot;a++){const x=START.x+Math.cos(a/16*6.283)*r,z=START.z+Math.sin(a/16*6.283)*r;
    if(walkable(x,z)&&walkable(x+1.2,z)&&walkable(x-0.6,z))spot=[x,z]}
  if(!spot)spot=[START.x+3,START.z];
  ROOT.position.set(spot[0],H(spot[0],spot[1])+SWALK_LIFT,spot[1]);
  const nearZ=SZ.reduce((p,q)=>Math.abs(q-spot[1])<Math.abs(p-spot[1])?q:p);ROOT.rotation.y=nearZ>spot[1]?0:Math.PI;   // facing the nearest street
  ROOT.traverse(o=>{o.userData.seeFlat=true;o.frustumCulled=false});
  scene.add(ROOT);
  solids.push({x:spot[0],z:spot[1],r:0.22,h:1.2});
  let t=0;const _v=new THREE.Vector3();
  return {root:ROOT,at:spot,frame(dt){t+=dt;
    body.position.y=Math.sin(t*2)*0.008;head.rotation.z=Math.sin(t*1.3)*0.04;
    const dx=P.x-ROOT.position.x,dz=P.z-ROOT.position.z,d=Math.hypot(dx,dz);
    let want=0;if(d<6&&d>0.2){want=Math.atan2(dx,dz)-ROOT.rotation.y;want=Math.atan2(Math.sin(want),Math.cos(want));want=Math.max(-1.1,Math.min(1.1,want))}
    head.rotation.y+=(want-head.rotation.y)*Math.min(1,dt*4);body.rotation.y+=(want*0.25-body.rotation.y)*Math.min(1,dt*3);}};
})();
globalThis.CLOUD3D=CLOUD3D;
