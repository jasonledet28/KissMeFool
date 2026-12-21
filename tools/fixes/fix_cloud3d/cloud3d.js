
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

  // into the game: his size (owner: "too big", then "shrink him 30%"), on the sidewalk near the start
  ROOT.scale.setScalar(0.476);
  let spot=null;for(let r=2.5;r<30&&!spot;r+=0.5)for(let a=0;a<16&&!spot;a++){const x=START.x+Math.cos(a/16*6.283)*r,z=START.z+Math.sin(a/16*6.283)*r;
    if(walkable(x,z)&&walkable(x+1.2,z)&&walkable(x-0.6,z))spot=[x,z]}
  if(!spot)spot=[START.x+3,START.z];
  const home=[spot[0],spot[1]], at=[spot[0],spot[1]];
  // ANIMATION (owner 21 Dec: "can you give him some animations"): a little routine of his own, and he reacts to the shoes.
  // His patrol: along the sidewalk (along x), as far as it stays walkable each way, up to 7 units.
  let pL=0,pR=0;for(let d=0.5;d<=7;d+=0.5){if(walkable(home[0]-d,home[1]))pL=d;else break}for(let d=0.5;d<=7;d+=0.5){if(walkable(home[0]+d,home[1]))pR=d;else break}
  const nearZ=SZ.reduce((p,q)=>Math.abs(q-home[1])<Math.abs(p-home[1])?q:p), faceSt=nearZ>home[1]?0:Math.PI;   // facing the nearest street
  ROOT.rotation.y=faceSt;
  ROOT.traverse(o=>{o.userData.seeFlat=true;o.frustumCulled=false});
  scene.add(ROOT);
  const sol={x:home[0],z:home[1],r:0.22,h:1.2};solids.push(sol);
  const eyes=head.children.filter(o=>o.isMesh&&o.geometry.type==='CircleGeometry');
  const tear0=tear.position.clone(), legY=legs.map(l=>l.position.y), armZ=[-0.26,0.26];
  const boardHome={p:board.position.clone(),r:board.rotation.y};
  let t=0,st='idle',stT=2+Math.random()*2,blinkT=2.5,tearT=4,target=null,dir=1,ph=0;
  const angTo=(a,b)=>{let d=b-a;return Math.atan2(Math.sin(d),Math.cos(d))};
  const pick=()=>{const r=Math.random();
    if(r<0.45){st='idle';stT=2.5+Math.random()*3.5}
    else if(r<0.8&&(pL+pR)>2){st='walk';const side=Math.random()<0.5?-1:1,lim=side<0?pL:pR;target=home[0]+side*Math.max(1,Math.random()*lim);if(Math.abs(target-at[0])<0.6)target=home[0]}
    else if((pL+pR)>4){st='ride';dir=at[0]<home[0]?1:-1;target=home[0]+dir*(dir<0?pL:pR)*0.95}
    else{st='idle';stT=3}};
  const poseRide=on=>{guy.position.y=on?0.165:0;
    legs[0].position.x=on?-0.2:-0.1;legs[1].position.x=on?0.2:0.1;legs[0].rotation.z=on?0.12:0;legs[1].rotation.z=on?-0.12:0;
    body.rotation.y=on?0.3:0;if(on){board.position.set(0,0,0);board.rotation.y=0}else{board.position.copy(boardHome.p);board.rotation.y=boardHome.r}};
  // SPEED (owner 21 Dec, overnight): his 137 pieces merged into one piece per moving part (body, head, each arm, each leg, the tear,
  // the board), each in three kinds: shaded fill (colours carried per point), outline shell, flat ink. The eyes stay apart (they blink).
  {const toonV=(()=>{const m=toon(0xffffff);m.vertexShader='attribute vec3 vcol;varying vec3 vc;'+m.vertexShader.replace('void main(){','void main(){vc=vcol;');
     m.fragmentShader='varying vec3 vc;\n#define col vc\n'+m.fragmentShader.replace('uniform vec3 col;','');return m})();
   const MOVERS=new Set([ROOT,guy,body,head,tear,board,...legs,...arms]);
   const owner=o=>{let q=o.parent;while(q&&!MOVERS.has(q))q=q.parent;return q};
   ROOT.updateMatrixWorld(true);const buckets=new Map(),drop=[];
   ROOT.traverse(o=>{if(!o.isMesh||eyes.includes(o))return;const mt=o.material;
     const kind=mt===outM?'out':(mt.isShaderMaterial?'toon':((mt.isMeshBasicMaterial&&!mt.transparent)?'flat':null));if(!kind)return;
     const A=owner(o);if(!A)return;const k=A.uuid+kind;if(!buckets.has(k))buckets.set(k,{A,kind,list:[]});buckets.get(k).list.push(o);drop.push(o)});
   const M=new THREE.Matrix4(),NM=new THREE.Matrix3(),v=new THREE.Vector3(),c=new THREE.Color();
   for(const {A,kind,list} of buckets.values()){
     const pos=[],nrm=[],col=[],idx=[];const inv=new THREE.Matrix4().copy(A.matrixWorld).invert();
     for(const o of list){const g=o.geometry;M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);const base=pos.length/3;
       if(g.index){for(let i=0;i<g.index.count;i++)idx.push(base+g.index.getX(i))}else{for(let i=0;i<g.attributes.position.count;i++)idx.push(base+i)}
       const P=g.attributes.position,N=g.attributes.normal;
       if(kind==='toon')c.copy(o.material.uniforms.col.value);else if(kind==='flat')c.copy(o.material.color);
       for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);pos.push(v.x,v.y,v.z);
         if(N){v.fromBufferAttribute(N,i).applyMatrix3(NM).normalize();nrm.push(v.x,v.y,v.z)}else nrm.push(0,0,1);
         col.push(c.r,c.g,c.b)}}
     const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
     geo.setIndex(idx);
     if(kind==='toon')geo.setAttribute('vcol',new THREE.Float32BufferAttribute(col,3));if(kind==='flat')geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
     const mat=kind==='toon'?toonV:(kind==='out'?outM:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
     const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.userData.seeFlat=true;A.add(mesh)}
   for(const o of drop)o.parent.remove(o);
   let n=0;ROOT.traverse(o=>{if(o.isMesh)n++});ROOT.userData.pieces=n}
  return {root:ROOT,at,dbg:()=>({st,stT:+stT.toFixed(2),pL,pR,target,home}),frame(dt){t+=dt;
    const dx=P.x-at[0],dz=P.z-at[1],dP=Math.hypot(dx,dz);
    // the shoes come close: he stops what he's doing (gets off the board), turns to them and waves
    if(dP<2.6&&st!=='wave'){if(st==='ride')poseRide(false);st='wave';stT=2.6}
    let moving=0;
    if(st==='wave'){const want=Math.atan2(dx,dz);ROOT.rotation.y+=angTo(ROOT.rotation.y,want)*Math.min(1,dt*5);
      arms[1].rotation.z=2.5+Math.sin(t*9)*0.35;arms[0].rotation.z=armZ[0];stT-=dt;if(stT<=0&&dP>3.2){arms[1].rotation.z=armZ[1];pick()}}
    else if(st==='idle'){stT-=dt;ROOT.rotation.y+=angTo(ROOT.rotation.y,faceSt)*Math.min(1,dt*2);arms[1].rotation.z=armZ[1]+Math.sin(t*1.7)*0.04;arms[0].rotation.z=armZ[0]-Math.sin(t*1.7)*0.04;if(stT<=0)pick()}
    else if(st==='walk'||st==='ride'){const d=target-at[0],sp=st==='ride'?1.9:0.75,want=Math.sign(d)>0?Math.PI/2:-Math.PI/2;
      const face=st==='ride'?want-Math.PI/2:want;ROOT.rotation.y+=angTo(ROOT.rotation.y,face)*Math.min(1,dt*6);
      if(st==='ride')poseRide(true);
      if(Math.abs(d)<0.05){if(st==='ride'){if(Math.abs(at[0]-home[0])>0.5){target=home[0];}else{poseRide(false);st='idle';stT=2+Math.random()*2}}else pick()}
      else{const step=Math.sign(d)*Math.min(Math.abs(d),sp*dt);at[0]+=step;moving=st==='walk'?1:0}}
    // the walk: legs lift up and down in turn (owner's walk rule: no swinging), a little bob, arms swing a touch
    ph+=dt*(moving?7.5:0);
    legs.forEach((l,i)=>{l.position.y=legY[i]+(moving?Math.max(0,Math.sin(ph+i*Math.PI))*0.07:0);l.rotation.x=0});
    if(st==='walk'){arms[0].rotation.x=Math.sin(ph)*0.25;arms[1].rotation.x=-Math.sin(ph)*0.25}else{arms[0].rotation.x*=0.9;arms[1].rotation.x*=0.9}
    body.position.y=moving?Math.abs(Math.sin(ph))*0.025:Math.sin(t*2)*0.008;
    // head: looks at the shoes when they're near, otherwise glances around now and then
    let want=Math.sin(t*0.35)*0.5*Math.max(0,Math.sin(t*0.13));if(dP<6&&dP>0.2){want=angTo(ROOT.rotation.y,Math.atan2(dx,dz));want=Math.max(-1.1,Math.min(1.1,want))}
    head.rotation.y+=(want-head.rotation.y)*Math.min(1,dt*4);head.rotation.z=Math.sin(t*1.3)*0.04;
    // blink
    blinkT-=dt;const bl=blinkT<0.12;eyes.forEach(e=>e.scale.y=bl?0.15:1);if(blinkT<0)blinkT=2.5+Math.random()*3;
    // the tear: wells up, drips and falls, then a new one
    tearT-=dt;if(tearT<1.2){const f=Math.max(0,(1.2-tearT)/1.2);tear.position.set(tear0.x,tear0.y-f*f*1.2,tear0.z+f*0.1);tear.scale.setScalar(1-f*0.4);if(tearT<0){tearT=4+Math.random()*4;tear.position.copy(tear0);tear.scale.setScalar(0.2)}}
    else tear.scale.setScalar(Math.min(1,tear.scale.x+dt*0.8));
    ROOT.position.set(at[0],H(at[0],at[1])+SWALK_LIFT,at[1]);sol.x=at[0];sol.z=at[1];
  }};
})();
globalThis.CLOUD3D=CLOUD3D;
