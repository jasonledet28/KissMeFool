 function makeCastSneaker(side,mountain=false,kid=false){
  // Shared sneaker profile in Animation Lab units. Ghost wears the .93 size.
  const shoe=new T.Group()
  shoe.name=side<0?'Ghost left high-top':'Ghost right high-top'
  shoe.scale.setScalar(.93)
  const rows=[
   [0,16,-12,38],[.45,18,-13.4,39.6],[1.8,19.1,-14,40.5],
   [4,19.5,-14.4,41],[8,19.7,-14.6,41],[11,19.4,-14.6,40.6],
   [14,18.9,-14.4,39.6],[17,18,-14,37.8],[20,17,-13.6,35],
   [22,16.3,-13.3,31.7],[24,15.5,-13.1,26],[26,14.9,-13,19],
   [28,14.5,-13,14.8],[30,14.1,-13,12.8],[35,13.6,-13,10.5],
   [39,13.5,-13,9.4],[40.2,13,-12.7,9],[40.7,12,-12,8.4]]
  // The Kid's rounded canvas toe rises higher than the long Mountain boot.
  if(kid){
   rows[8][3]=39;rows[9][3]=36.7;rows[10][3]=34
   rows[11][3]=29;rows[12][3]=21
  }
  const exponent=kid?1:.79
  const power=x=>Math.sign(x)*Math.pow(abs(x),exponent)
  function point([y,w,b,f],a){
   const c=power(cos(a)),z=(b+f+(f-b)*c)/2
   const roll=(.0023*(z-7)**2+.28*sin(a)**2)*min(1,y/5)*max(0,1-(y-9)/14)
   return V(w*power(sin(a)),y+roll,z)
  }
  function surface(y,axis,value,sign){
   const i=rows.findIndex(r=>r[0]>=y),lo=rows[max(0,i-1)],hi=rows[i]
   const row=hi.map((v,k)=>mix(lo[k],v,(y-lo[0])/(hi[0]-lo[0]||1)))
   const q=axis==='x'?value/row[1]:(2*value-row[2]-row[3])/(row[3]-row[2])
   const a=Math.asin(Math.sign(q)*Math.pow(min(1,abs(q)),1/exponent))
   const v=point(row,axis==='x'?a:sign*(PI/2-a))
   if(axis==='x')v.z+=.35
   else v.x+=sign*.35
   return v
  }
  const verts=[],faces=[],n=48
  rows.forEach((row,j)=>{
   for(let i=0;i<n;i++){
    const k=j*n+i,l=j*n+(i+1)%n
    verts.push(...point(row,TAU*i/n).toArray())
    if(j)faces.push(k-n,l-n,k,l-n,l,k)
   }
  })
  const top=n*(rows.length-1)
  for(let i=1;i<n-1;i++)faces.push(0,i+1,i,top,top+i,top+i+1)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setIndex(faces)
  add(shoe,new T.Mesh(geometry,mat(paper)))
  const stroke=(r,pts,segments=12)=>path(shoe,ink,r,pts,segments)
  stroke(kid?1.58:1.24,Array.from({length:n+1},(_,i)=>{
   const p=point(rows[4],TAU*i/n)
   if(kid){p.x*=.96;p.z=12+(p.z-12)*.962}
   return p
  }),n)
  // Follow the toe dome from one side to the other.
  const seam=[],badges=[]
  for(let i=-18;i<=18;i++){
   const q=i/18,y=(kid?12.5:9.3)+(kid?10.45:13.65)*(1-q*q),z=24+5*(1-q*q)**3
   if(mountain&&!kid){
    seam.push(surface(10.4+6.8*(1-q*q),'x',q*15.2))
   }else seam.push(i?surface(y,'z',z,Math.sign(i)):V(0,23.53,29.25))
  }
  stroke(kid?1.12:.79,seam,42)
  for(const s of [-1,1]){
   const start=shoe.children.length
   const mark=(z,y)=>surface(y,'z',z+(kid?6:mountain?2.3:0),s)
   stroke(.91,Array.from({length:29},(_,i)=>mark(-1.5+5.5*cos(i*PI/14),23.4+6.5*sin(i*PI/14))),28)
   for(const z of [-3.17,.17]){
    const v=mark(z,25)
    egg(shoe,ink,v.x,v.y,v.z,.9,1.14,.91,10)
   }
   stroke(.61,[mark(-3.9,22.3),mark(-1.5,20.5),mark(.9,22.3)],8)
   if(mountain){
    const marks=shoe.children.slice(start),badge=group(shoe,0,0,0)
    badge.add(...marks)
    // Precompute the two quarter-view wraps on the sneaker surface.
    // Interpolate the ink itself so it never cuts into the curved panel.
    const strips=marks.map(m=>{
     const attr=m.geometry.attributes.position,base=attr.array.slice()
     const deltas=[-1,1].map(dir=>{
      const offset=new Float32Array(attr.count)
      for(let i=0;i<attr.count;i++){
       const y=attr.getY(i)+m.position.y,z=attr.getZ(i)+m.position.z
       offset[i]=surface(y,'z',z+dir*5,s).x-surface(y,'z',z,s).x+s*.65
      }
      return offset
     })
     m.frustumCulled=false
     return {attr,base,deltas}
    })
    badges.push({badge,side:s,strips})
   }
  }
  // Fold the bow around the cuff as the shoe turns. The loops remain
  // open in profile, following the same pose as the Parts high-top.
  const bow=group(shoe,0,31.5,13.5)
  const knot=V()
  for(const s of [-1,1]){
   const loop=[knot,V(s*1.9,6,.15),V(s*6.4,9,.35),V(s*9.8,7,.5),
    V(s*8.5,3.3,.4),V(s*4.6,1,.2),knot]
   const shape=new T.Shape(new T.CatmullRomCurve3(loop).getPoints(24).map(v=>new T.Vector2(v.x,v.y)))
   add(bow,new T.Mesh(new T.ShapeGeometry(shape),mat(paper)),0,0,-.3)
   path(bow,ink,1.18,loop,24)
   path(bow,ink,1.05,[knot,V(s*2.8,-3,.4),V(s*5.6,-6,1.2)],9)
  }
  for(const y of [25.8,22.5])stroke(1.1,Array.from({length:11},(_,i)=>surface(y+.09*(i-5),'x',i*1.5-7.5)),16)
  const ties=group(bow)
  for(const y of [-6,-9.5])path(ties,ink,1.03,[V(-5,y,0),V(0,y+.44,.18),V(5,y+1,0)],9)
  shoe.userData.turnBow=a=>{
   const s=sin(a),w=abs(s)
   // Favor the facing side of the rounded quarter panel as the boot
   // turns. Keep the smile clear of the rear contour and lace knot.
   for(const patch of badges){
    const {badge,side,strips}=patch
    const turn=abs(sin(2*a))*Math.sign(cos(a))
    badge.visible=side*s>.12
    if(!badge.visible||abs(turn-patch.last)<.001)continue
    patch.last=turn
    for(const {attr,base,deltas} of strips){
     const dx=deltas[turn<0?0:1]
     for(let i=0;i<attr.count;i++)attr.setXYZ(i,base[3*i]+abs(turn)*dx[i],base[3*i+1],base[3*i+2]+turn*5)
     attr.needsUpdate=true
    }
   }
   bow.rotation.y=a
   bow.position.set(16*s,mountain?33:31.5,13.5+(mountain?3.3:-1.8)*w)
   ties.visible=w>.53
   bow.visible=cos(a)>-.45
  }
  shoe.traverse(o=>{if(o.isMesh)paintMesh(o,kid?(side<0?187:188):(side<0?152:153))})
  return shoe
 }
// Ghost #006. Dimensions and timing are in the original 400-unit rig.
// A rounded, flared sheet. Section centers drift toward the dome, and
// both sides of the hem share the same fold line through the turn.
const ghost=resident(function(){
 const p=new T.Group(),cloth=group(p,0,73,0)
 p.name='Ghost';cloth.name='Patched sheet'
 const rows=[[0,-68,68],[6,-69,70],[16,-67,70],[35,-54,66],
  [60,-41,62],[94,-30,59],[116,-24,59],[134,-17,57],
  [148,-8,52],[157,2,44],[162,11,35],[164,22,22]]
 const profile=new T.CatmullRomCurve3(rows.map(r=>V(...r)))
 // Sample the four uneven curls, with one independent wave per low point.
 const hemKeys=[[-70,17],[-68,9],[-65,5],[-60,3],[-52,5],[-43,10],
  [-36,10],[-29,0],[-23,-8],[-16,-9],[-2,3],[4,4],[10,0],
  [21,-6],[30,-4],[39,10],[51,3],[61,0],[67,4],[70,13]]
 const line=new T.CatmullRomCurve3(hemKeys.map(([x,y])=>V(x,y,0)))
 const profileHem=line.getPoints(256)
 const pts=[],folds=[],faces=[],n=128
 profile.getPoints(54).forEach(({x:y,y:left,z:right},j)=>{
  for(let i=0;i<n;i++){
   const a=TAU*i/n,k=j*n+i,next=j*n+(i+1)%n
   const x=(right+left)/2+sin(a)*(right-left)/2
   const h=profileHem.findIndex(v=>v.x>=x)
   const lo=profileHem[max(0,h-1)],hi=profileHem[h<0?256:h]
   const hem=h<0?hi.y:mix(lo.y,hi.y,(x-lo.x)/(hi.x-lo.x||1))
   const fade=max(0,1-y/55)**2
   const wave=(center,span)=>fade*max(0,1-((x-center)/span)**2)**2
   folds.push(wave(22,17),wave(-18,17),wave(-55,13))
   // Carry the skirt around the sides. The back corner trails the head
   // and the scallops meet the front folds at the two side seams.
   const side=sin(a),front=cos(a)
   const trail=10*Math.exp(-((y-29)**2)/1600)
   // Round out the forehead so ink follows the turn into profile.
   const brow=13*Math.exp(-((x-21)**2)/145-((y-114)**2)/1720)
   const z=front*(right-left)*.415-trail+8*(y/164)+max(0,front)**2*brow
   const curl=6*cos(3*PI*front+.42)+2*front+10*front**8
   const edge=mix(curl,hem,front**10)
   pts.push(x,y+edge*fade,z)
   if(j)faces.push(k-n,next-n,k,next-n,next,k)
  }
 })
 const g=new T.BufferGeometry()
 // Tuck the lining up inside the sheet so the scallops stay visible.
 const center=pts.length/3
 pts.push(0,25,0);folds.push(0,0,0)
 for(let i=0;i<n;i++)faces.push(i,(i+1)%n,center)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('fold',new T.Float32BufferAttribute(folds,3))
 g.setIndex(faces)
 add(cloth,new T.Mesh(g,mat(paper))).name='Drape'
 const crown=group(cloth,-19,166,0)
 crown.name='Tilted crown'
 // The saved three-point outline has a high central ornament and
 // lower tips at either edge. Carry the same silhouette around the back.
 const gold=0xffc83d,cap=group(crown,0,3.5,0)
 cap.rotation.y=-.23;cap.rotation.x=.21
 const band=new T.CylinderGeometry(26,22,17,36)
 band.scale(1,1,.91)
 add(cap,new T.Mesh(band,mat(gold)),0,5.5,0)
 const tip=(x,y,z,r)=>{
  const foot=V(x*.55,10,z*.55),top=V(x,y,z)
  rod(cap,gold,r,foot,top,1.85,24)
  egg(cap,gold,x,y,z,5.6,5.6,5.6,20)
 }
 for(const side of [-1,1]){tip(30*side,29,0,9);tip(0,29,29*side,9)}
 tip(2,39,0,14)
 crown.traverse(m=>{if(m.isMesh)m.userData.pen=1})
 for(const side of [-1,1]){
  const shin=rod(p,0x241d17,1.99,V(side*19,26),V(side*19,91))
  shin.name='Shin';shin.userData.pen=4
 }
 return p
},285,1.48,0,0,150)
ghost.shade.visible=ghost.root.visible=false
const ghostPose=(()=>{
 const sheet=ghost.body.getObjectByName('Patched sheet'),crown=sheet.getObjectByName('Tilted crown')
 const beat=new T.Vector4()
 // Ink is registered on the mesh in drawing units. The repair has one
 // border, six thread marks, and no depth seams for the edge pass to ink.
 const drape=sheet.getObjectByName('Drape')
 drape.frustumCulled=false
 drape.material=new T.ShaderMaterial({
  side:T.DoubleSide,extensions:{derivatives:true},uniforms:{beat:{value:beat},speaking:{value:0}},
  vertexShader:`
   uniform vec4 beat;
   attribute vec3 fold;
   varying vec3 sheetPoint;
   void main(){
    sheetPoint=position;
    sheetPoint.y-=dot(fold,beat.xyz)*.48;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(sheetPoint,1.);
   }`,
  fragmentShader:`
   uniform vec4 beat;
   varying vec3 sheetPoint;
   uniform float speaking;
   float coverage(float d){float a=max(.08,.56*fwidth(d));return 1.-smoothstep(-a,a,d);}
   float line(vec2 p, vec2 a,vec2 b){
    vec2 ba=b-a;
    return length(p-a-ba*clamp(dot(p-a,ba)/dot(ba,ba),0.,1.));
   }
   void main(){
    vec3 ink=vec3(36.,29.,23.)/255.,c=vec3(255.,249.,234.)/255.;
    vec2 p=sheetPoint.xy;
    float t=clamp((p.y-23.)/37.,0.,1.);
    float fold=length(vec2(p.x+44.-46.*t+21.*t*t,p.y-23.-37.*t));
    fold=min(fold,line(p,vec2(-17.,36.),vec2(-12.,45.)));
    fold=min(fold,line(p,vec2(24.,27.),vec2(23.,47.)));
    c=mix(c,vec3(148.,134.,120.)/255.,coverage(fold-.68));
    // Front and back share x/y. Ink belongs to the front cloth only.
    // Keep derivatives defined on both sides of the material seam.
    vec3 plain=c;
    {
     vec2 q=mat2(.988,.156,-.156,.988)*vec2(p.x-40.,p.y-54.);
     float w=9.5+.044*q.y;
     float d=max(abs(q.x)-w,abs(q.y)-11.5+.05*q.x);
     c=mix(c,vec3(189.,199.,181.)/255.,coverage(d));
     float a=min(line(q,vec2(-6.,15.),vec2(-6.,9.)),line(q,vec2(4.,14.),vec2(4.,8.)));
     a=min(a,min(line(q,vec2(-6.,-9.),vec2(-6.,-15.)),line(q,vec2(5.,-8.),vec2(5.,-14.))));
     a=min(a,min(line(q,vec2(-13.,-1.),vec2(-7.,-1.)),line(q,vec2(7.,0.),vec2(13.,0.))));
     c=mix(c,ink,coverage(min(abs(d)-.85,a-.78)));
     vec2 e=p-vec2(21.,119.);
     float gap=14.;
     float eye=length(vec2(abs(e.x)-gap,e.y*5.7/beat.w))-5.7;
     c=mix(c,ink,coverage(eye));
     if(speaking>.5){
      float u=clamp(e.x,-6.,6.);
      c=mix(c,ink,coverage(length(vec2(e.x-u,e.y+21.-.075*u*u))-1.2));
     }
    }
    gl_FragColor=vec4(sheetPoint.z>0.?c:plain,174./255.);
   }`
 })
 // Keep the hidden upper ends of both shins behind the far folds.
 // Shift only depth, never the shape or the actual cuff connection.
 const legInk=toon.clone()
 legInk.vertexShader=`
  attribute vec4 pigment;
  varying vec4 tint;
  varying vec3 vP;
  void main(){
   tint=pigment;
   vec4 pt=modelViewMatrix*vec4(position,1.);
   vP=pt.xyz;
   gl_Position=projectionMatrix*pt;
   float inset=188.*length(modelViewMatrix[0].xyz)*max(0.,position.y+.5);
   vec4 back=projectionMatrix*(pt-vec4(0.,0.,inset,0.));
   gl_Position.z=back.z*gl_Position.w/back.w;
  }`
 const feet=ghost.body.children.filter(m=>m.name==='Shin').map((shin,i)=>{
  shin.material=legInk
  const side=i?1:-1,shoe=makeCastSneaker(side)
  ghost.body.add(shoe)
  // Store both ends of each sole ring, in the sneaker's own units.
  const pos=shoe.children[0].geometry.attributes.position,sole=[]
  for(let i=0;i<pos.count;i+=48){
   for(const j of [i,i+24])sole.push([pos.getY(j)*.93,pos.getZ(j)*.93])
  }
  return {side,shoe,shin,sole}
 })
 const ankle=V(),hip=V(),up=V(0,1)
 // The wire pair resets its source phase whenever the speaker changes.
 // Carry the hover through that reset, retaining each clip's authored rate.
 let wire
 return function ghostPose(source,t){
  const u=source.userData,raw=u.phase??t*.55
  let cycle=raw,mix=1
  if(!u.actorHeight&&u.openingRole==='ghost'){
   if(!wire||wire.source!==source||t<wire.t||t-wire.t>.25)
    wire={source,t,act:u.act,offset:0,start:t-1}
   if(wire.act!==u.act){
    wire.act=u.act
    wire.offset=wire.cycle-raw
    wire.start=t
    wire.from=wire.last
   }
   wire.t=t
   cycle=wire.cycle=(raw+wire.offset+1)%1
   const f=min(1,(t-wire.start)/.18)
   mix=f*f*(3-2*f)
  }
  const phase=cycle*TAU
  const talk=u.act==='Talk',run=u.act==='Run',moving=run||u.act==='Walk'
  const s=sin(phase),b=(u.castMotion?.bounce??100)/100,tilt=(u.castMotion?.tilt??100)/100
  // The wire performance and explicit Float keep their classic hover.
  // The review uses the saved, speed-adjusted phase for each action.
  const hover=!u.actorHeight||u.act==='Float',rest=u.act==='Rest'
  const nod=talk?sin(3*phase):0
  const ground=rest?0:moving?(run?3-5*cos(2*phase-.7):2-3*cos(2*phase-.7)):2.2*s+3*abs(nod)
  const sway=moving?1.5*sin(phase-.35):0
  const step=run?13*sin(2*phase)-3:8*sin(2*phase)+3*cos(2*phase)+1
  let lift=!hover?ground*b:38+.93*b*12*s+(moving?b*(4*s-.93*step):0)+(talk?5.58*abs(sin(3*phase)):0)
  let lean=!hover?(rest?0:talk?5*nod+2*s:moving?3*s:1.8*s):talk?5*sin(3*phase)+2*s:6+4*sin(phase-.6)+(moving?(run?11+4*s:3+2*s):1.3*s)
  let drift=hover?(moving?1.86*s:0):sway
  lean*=tilt
  if(!u.actorHeight&&u.openingRole==='ghost'){
   if(mix<1){
    lift+=(wire.from.lift-lift)*(1-mix)
    lean+=(wire.from.lean-lean)*(1-mix)
    drift+=(wire.from.drift-drift)*(1-mix)
   }
   wire.last={lift,lean,drift}
  }
  const heading=Math.atan2(u.hx??-.35,u.hz??1)
  ghost.root.rotation.y=heading
  sheet.position.set(drift,73+lift,0)
  const pitch=hover||rest?0:talk?3+3*nod:moving?(run?11:3)+2*s:1.2*s
  sheet.rotation.set(pitch*tilt*PI/180,0,-lean*PI/180)
  beat.set(3*sin(phase+.4),4*sin(phase-1.2),5*sin(phase-2.3),moving?12:12-11*max(0,1-abs(phase/TAU-.68)/.05))
  drape.material.uniforms.speaking.value=talk?1:0
  crown.position.set(-16,181+4*sin(phase-1.2),4)
  crown.rotation.z=(23-4*cos(phase))*PI/180
  crown.rotation.y=.23
  const gait=castGait(phase/TAU,run,+moving,run?155:112,u.castMotion)
  for(const {side,shoe,shin,sole} of feet){
   if(!hover){
    // Independent lanes let the far shoe pass behind its partner.
    const step=castStep(gait,side,run?13:10)
    const pitch=step.pitch*.62,c=cos(pitch),sn=sin(pitch)
    let low=Infinity
    for(const [y,z] of sole)low=min(low,y*c-z*sn)
    shoe.rotation.set(pitch,0,0,'ZXY')
    shoe.position.set(side*20,step.lift-low,step.z+side*4)
    shoe.userData.turnBow(0)
    ankle.set(0,27.9,0).applyQuaternion(shoe.quaternion).add(shoe.position)
    hip.set(side*19,34,side*4).applyQuaternion(sheet.quaternion).add(sheet.position)
    between(shin,ankle,hip)
    continue
   }
   const swing=sin(phase-.8+side*.45)
   const ax=side*19.6-13+11*sin(phase-.8+side*.42)
   const ay=max(18,lift-8-4*swing)+27.9
   const pitch=(12+9*sin(phase+side))*PI/180
   shoe.rotation.set(0,.24+side*.035,-pitch,'ZXY')
   shoe.userData.turnBow(-shoe.rotation.y)
   const depth=-side*32
   ankle.set(ax,ay,depth)
   shoe.position.set(0,-27.9,0).applyQuaternion(shoe.quaternion).add(ankle)
   hip.set(side*16,34,depth*.28).applyQuaternion(sheet.quaternion).add(sheet.position)
   // Solid ink from the underside of the sheet into the cuff.
   shin.position.lerpVectors(ankle,hip,.5)
   shin.scale.y=hip.sub(ankle).length()
   shin.quaternion.setFromUnitVectors(up,hip.normalize())
  }
 }
})()
