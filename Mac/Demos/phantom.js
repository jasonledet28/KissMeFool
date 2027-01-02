 function makeCastSneaker(side,mountain=false,kid=false,owner=null){
  // Shared sneaker profile in Animation Lab units. Ghost wears the .93 size.
  const shoe=new T.Group()
  shoe.userData.treadSide=side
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
  const seam=[],badges=[],center=kid?4.5:mountain?.8:-1.5
  // The floating and corner pairs have a fixed mark on each panel.
  // On the other high-tops one turn drives both ink and fill.
  const wrapped=mountain&&owner!=='artist'&&owner!=='cop'
  const badgeFit=shoe.userData.badge=new T.Vector2(wrapped?0:2,center)
  for(let i=-18;i<=18;i++){
   const q=i/18,y=(kid?12.5:9.3)+(kid?10.45:13.65)*(1-q*q),z=24+5*(1-q*q)**3
   if(mountain&&!kid){
    seam.push(surface(10.4+6.8*(1-q*q),'x',q*15.2))
   }else seam.push(i?surface(y,'z',z,Math.sign(i)):V(0,23.53,29.25))
  }
  stroke(kid?1.12:.79,seam,42)
  for(const s of [-1,1]){
   const start=shoe.children.length
   const mark=(z,y)=>surface(y,'z',z+center+1.5,s)
   stroke(.91,Array.from({length:29},(_,i)=>mark(-1.5+5.5*cos(i*PI/14),23.4+6.5*sin(i*PI/14))),28)
   for(const z of [-3.17,.17]){
    const v=mark(z,25)
    egg(shoe,ink,v.x,v.y,v.z,.9,1.14,.91,10)
   }
   stroke(.61,[mark(-3.9,22.3),mark(-1.5,20.5),mark(.9,22.3)],8)
   if(wrapped){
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
   const turn=abs(sin(2*a))*Math.sign(cos(a))
   if(wrapped)badgeFit.set(w>.12?Math.sign(s):0,center+turn*5)
   // Favor the facing side of the rounded quarter panel as the boot
   // turns. Keep the smile clear of the rear contour and lace knot.
   for(const patch of badges){
    const {badge,side,strips}=patch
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
  if(kid&&!wrapped){
   // Seat the two corner characters' knots on the tongue. They clear
   // the trousers during the car tuck and stay fixed in a camera orbit.
   shoe.userData.turnBow(-side*.72)
   bow.position.set(-side*7.2,31,14.8)
  }
  shoe.traverse(o=>{if(o.isMesh)paintMesh(o,kid?(side<0?187:188):(side<0?152:153))})
  if(owner){
   const look=townFootwear[owner]
   dressHighTop(shoe,look,look.print?townFabricMap(look.print,false):null,side,badgeFit)
  }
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
 // Join the front and rear scallops around one continuous rim.
 // Taller outer curls frame the two longer, uneven center folds.
 const hem=[4,-9,8,-3,4,-4,8,-9,4,-9,8,-4,5,-3,8,-9]
 function rim(a){
  const u=a*hem.length/TAU,i=Math.floor(u)
  const t=.5-.5*cos(PI*(u-i))
  return mix(hem[i],hem[(i+1)%hem.length],mix(t,ease(t),.36))
 }
 const pts=[],folds=[],faces=[],n=128
 // Cluster the first rows around the tight radius of the turned edge.
 const sections=profile.getPoints(54)
 sections.splice(1,0,profile.getPoint(1/540),profile.getPoint(1/162))
 sections.forEach(({x:y,y:left,z:right},j)=>{
  for(let i=0;i<n;i++){
   const a=TAU*i/n,k=j*n+i,next=j*n+(i+1)%n
   const x=(right+left)/2+sin(a)*(right-left)/2
   const fade=max(0,1-y/55)**2
   const wave=(center,span)=>fade*max(0,1-((x-center)/span)**2)**2
   folds.push(wave(22,17),wave(-18,17),wave(-55,13))
   // Carry the skirt around the sides. The back corner trails the head
   // and the scallops meet the front folds at the two side seams.
   const side=sin(a),front=cos(a)
   const trail=10*Math.exp(-((y-29)**2)/1600)
   // Round out the forehead so ink follows the turn into profile.
   const brow=15*Math.exp(-((x-18)**2)/200-((y-120)**2)/1920)
   // A round rim aligns the near and far folds on diagonal views.
   const depth=.432+.068*max(0,1-y/56)**2
   const z=front*(right-left)*depth-trail+8*(y/164)+max(0,front)**2*brow
   // Roll the bottom edge inward instead of cutting a sharp corner.
   // Let the outer corners curl under. Ease the tangent back into
   // the wall over several rows so the hem never ends in a point.
   const roll=8*(1-Math.sqrt(max(0,1-max(0,1-y/12)**2)))
   pts.push(x-roll*side,y+rim(a)*fade,z-roll*front)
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
 const gold=0xffc83d,cap=group(crown,0,5,0)
 cap.name='Crown face'
 cap.rotation.y=-.23;cap.rotation.x=.21
 const band=new T.CylinderGeometry(26,22,17,36)
 band.scale(1,1,.80)
 add(cap,new T.Mesh(band,mat(gold)),0,5.5,0)
 const tip=(x,y,z,r)=>{
  const foot=V(x*.55,10,z*.55),top=V(x,y,z)
  rod(cap,gold,r,foot,top,1.85,24)
  egg(cap,gold,x,y,z,6.1,6.1,6.1,20)
 }
 for(const side of [-1,1]){tip(30*side,29,0,9);tip(0,29,29*side,9)}
 tip(2,38,0,14)
 crown.traverse(m=>{if(m.isMesh)m.userData.pen=1})
 for(const side of [-1,1]){
  // Extra rings let the depth inset ease in above each shoe cuff.
  const shin=add(p,new T.Mesh(new T.CylinderGeometry(1.99,1.99,1,9,8),mat(0x241d17)))
  between(shin,V(side*19,26),V(side*19,91))
  shin.name='Shin';shin.userData.pen=4
 }
 return p
},285,1.48,0,0,150)
ghost.shade.visible=ghost.root.visible=false
// The animated socket still follows the sheet. Aim only its gold child
// every render, even when the 12 fps pose is held during a camera turn.
const faceGhostCrown=(()=>{
 const socket=ghost.body.getObjectByName('Tilted crown')
 const cap=socket.getObjectByName('Crown face')
 const eye=V(),parent=new T.Quaternion()
 return ()=>{
  socket.getWorldQuaternion(parent)
  if(cam.isOrthographicCamera){
   cam.getWorldQuaternion(cap.quaternion)
   cap.quaternion.premultiply(parent.invert())
  }else{
   cam.getWorldPosition(eye)
   cap.lookAt(eye)
  }
  cap.rotateZ(socket.rotation.z)
  cap.rotateX(.21)
 }
})()
const ghostPose=(()=>{
 const sheet=ghost.body.getObjectByName('Patched sheet'),crown=sheet.getObjectByName('Tilted crown')
 const beat=new T.Vector4()
 // Ink is registered on the mesh in drawing units. The repair has one
 // border, six thread marks, and no depth seams for the edge pass to ink.
 const drape=sheet.getObjectByName('Drape')
 drape.frustumCulled=false
 drape.material=new T.ShaderMaterial({
  side:T.DoubleSide,extensions:{derivatives:true},uniforms:{beat:{value:beat},trail:{value:0},speaking:{value:0},gaze:{value:new T.Vector2()}},
  vertexShader:`
   uniform vec4 beat;
   uniform float trail;
   attribute vec3 fold;
   varying vec3 sheetPoint;
   void main(){
    sheetPoint=position;
    sheetPoint.y-=dot(fold,beat.xyz)*.48;
    vec3 cloth=sheetPoint;
    cloth.z-=trail*(1.-smoothstep(-8.,78.,sheetPoint.y));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(cloth,1.);
   }`,
  fragmentShader:`
   uniform vec4 beat;
   varying vec3 sheetPoint;
   uniform float speaking;
   uniform vec2 gaze;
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
     vec2 q=mat2(.988,.156,-.156,.988)*vec2(p.x-32.,p.y-54.);
     float w=9.5+.044*q.y;
     float d=max(abs(q.x)-w,abs(q.y)-11.5+.05*q.x);
     c=mix(c,vec3(189.,199.,181.)/255.,coverage(d));
     float a=min(line(q,vec2(-6.,15.),vec2(-6.,9.)),line(q,vec2(4.,14.),vec2(4.,8.)));
     a=min(a,min(line(q,vec2(-6.,-9.),vec2(-6.,-15.)),line(q,vec2(5.,-8.),vec2(5.,-14.))));
     a=min(a,min(line(q,vec2(-13.,-1.),vec2(-7.,-1.)),line(q,vec2(7.,0.),vec2(13.,0.))));
     c=mix(c,ink,coverage(min(abs(d)-.85,a-.78)));
     vec2 e=p-vec2(18.,123.)-gaze;
     float gap=16.;
     float eye=length(vec2(abs(e.x)-gap,e.y*5.7/beat.w))-5.7;
     c=mix(c,ink,coverage(eye));
     if(speaking>.5){
      float u=clamp(e.x,-7.,7.);
      c=mix(c,ink,coverage(length(vec2(e.x-u,e.y+21.-.058*u*u))-1.2));
     }
    }
    gl_FragColor=vec4(sheetPoint.z>0.?c:plain,174./255.);
   }`
 })
 // Keep the hidden upper ends of both shins behind the far folds.
 // Limit the inset to the depth of the hem. The cuff keeps its true depth.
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
   // Keep ink close to the physical ankle, then pass the shin
   // behind the lining even when both shoes spring out sideways.
   float inset=139.*length(modelViewMatrix[0].xyz)*smoothstep(.065,.405,position.y+.5);
   vec4 back=projectionMatrix*(pt-vec4(0.,0.,inset,0.));
   gl_Position.z=back.z*gl_Position.w/back.w;
  }`
 const feet=ghost.body.children.filter(m=>m.name==='Shin').map((shin,i)=>{
  shin.material=legInk
  const side=i?1:-1,shoe=makeCastSneaker(side,false,false,'ghost')
  ghost.body.add(shoe)
  return {side,shoe,shin,scale:shoe.scale.clone()}
 })
 const ankle=V(),hip=V(),collars=[V(),V()]
 // Only continuous play has a previous velocity. Keep the pose picker and
 // frame seeks deterministic, including when orbiting a frozen frame.
 let flight
 // Build the bouquet before any duplicate snapshots of Ghost are made.
 const flowers=openingGame?Array.from({length:3},(_,i)=>{
  const f=group(sheet,38-i*15,26+(i%2)*14,-58)
  f.visible=false
  for(let n=0;n<5;n++)egg(f,0x89bada,10*cos(n*TAU/5),10*sin(n*TAU/5),0,6)
  egg(f,0xffcb45,0,0,-3,5)
  return f
 }):[]
 ghost.beatRig={sheet,crown,feet,cloth:drape.material.uniforms}
 return function ghostPose(source,t){
  const u=source.userData,raw=u.phase??t*.55
  const talk=u.act==='Talk',run=u.act==='Run',moving=run||u.act==='Walk'
  const rest=u.act==='Rest',float=u.act==='Float',hop=u.act==='Hop',wave=u.act==='Wave'
  const b=Math.min(1.5,(u.castMotion?.bounce??100)/100),tilt=(u.castMotion?.tilt??100)/100
  let cycle=rest?0:raw,mix=1,coast=0,catchUp=0
  const live=!u.actorHeight
  if(live){
   if(!flight||flight.source!==source||t<flight.t||t-flight.t>.25)
    flight={source,t,act:u.act,offset:0,start:t-1}
   if(flight.act!==u.act){
    const old=flight.act
    flight.stop=!moving&&(old==='Run'?1.35:old==='Walk'?1:0)
    flight.act=u.act
    flight.offset=flight.cycle-raw
    flight.start=t
    flight.from=flight.last
   }
   flight.t=t
   cycle=flight.cycle=(raw+flight.offset+1)%1
   const dt=t-flight.start,f=min(1,dt/(flight.stop ? .34 : .2))
   mix=f*f*(3-2*f)
   if(flight.stop){
    // A small surge, delayed pendulum swing, then a quiet recovery.
    const p=min(1,dt/.56)
    coast=flight.stop*14*sin(PI*p)*(1-p)
    catchUp=flight.stop*16*sin(PI*p)**2
   }
  }
  const phase=cycle*TAU,s=sin(phase),lag=sin(phase-.82)
  const nod=talk?sin(2*phase):0
  const lift=rest?0:float?38+11*b*s:moving?(run?36:34)+(run?10:16)*b*s:27+6*b*s+2*nod
  // Base pitch belongs to the silhouette even with the saved tilt at zero.
  const pitch=rest?0:(run?13:moving?5:talk?2+3*nod:1)+tilt*1.8*lag
  const roll=rest?0:(float?6:0)+tilt*(talk?3*nod+2*s:3*lag)
  const swing=rest?0:sin(phase-1.1)
  const trailing=run?38:moving?18:float?9:3
  const pose={lift,pitch,roll,drift:rest?0:2*s,
   stream:run?16+3*lag:moving?6+2*lag:0,
   crownY:rest?0:4*sin(phase-1.2)+2*nod+2,
   crownZ:rest?0:-pitch*.8+2*lag,
   crownTilt:rest?0:4*sin(phase-1.65)+5*nod,
   z:coast,trail:rest?0:-trailing+(moving?10:6)*swing,
   drop:rest?0:3*(lag-s),toe:rest?0:(run?14.5:moving?13:8)+3*swing,
   spread:rest?7:float?34:moving?17:12,
   flutter:rest?0:sin(phase-.65),rock:rest?0:cos(phase-.65),
   spring:0,hello:0,wag:0}
  if(hop){
   // A breath in, a buoyant hop and one soft rebound. Even the low
   // point hangs above the pavement. The crown peaks two frames late.
   // Take off on the first exposure with the saved Hop. The dip
   // at the end of the cycle anticipates the next takeoff.
   const arc=(at,len)=>{const x=clamp((cycle-at)/len);return 4*x*(1-x)}
   const air=pose.spring=arc(0,.52)
   const dip=arc(.83,.17)+.68*arc(.52,.16)
   pose.lift=24+min(1.15,b)*(43*air-7*dip+5*arc(.63,.20))
   pose.crownY+=13*arc(.15,.52)-3*dip
   pose.crownTilt+=8*sin(phase-.95)*air
   pose.pitch+=6*(dip-air)
   pose.spread+=6*air
   pose.toe-=17*air
   pose.drop-=5*air
  }
  if(wave){
   // His greeting is a wave of the sneaker. The hem leans away to
   // leave room for the raised toe. Keep one foot still enough to read.
   const hello=pose.hello=ease((cycle-.03)/.15)*ease((.93-cycle)/.21)
   const wag=pose.wag=hello*sin(phase*3)
   pose.lift+=8*hello
   pose.roll+=tilt*(-9*hello+3*wag)
   pose.drift-=5*hello
   pose.crownTilt+=8*sin(phase*3-.95)*hello
   pose.crownY+=3*hello
  }
  if(live){
   if(mix<1)for(const key in pose)pose[key]+=(flight.from[key]-pose[key])*(1-mix)
   pose.trail+=catchUp
   flight.last=pose
  }
  ghost.root.rotation.y=Math.atan2(u.hx??-.35,u.hz??1)
  // Ghost floats inside a floor-level root. Follow the lower trailing sole.
  u.modelLift=max(0,pose.lift+pose.drop-3*abs(pose.flutter))*ghost.root.scale.y*ghost.body.scale.y
  sheet.position.set(pose.drift,73+pose.lift,pose.z)
  sheet.rotation.set(pose.pitch*PI/180,0,-pose.roll*PI/180)
  beat.set(3*sin(phase+.4),4*sin(phase-1.2),5*sin(phase-2.3),moving?12:12-11*max(0,1-abs(cycle-.68)/.05))
  drape.material.uniforms.trail.value=pose.stream
  drape.material.uniforms.speaking.value=talk||pose.hello>.3?1:0
  drape.material.uniforms.gaze.value.set(0,talk?1.7*nod:0)
  crown.position.set(-16,181+pose.crownY,4+pose.crownZ)
  crown.rotation.z=(23+pose.crownTilt)*PI/180
  crown.rotation.y=.23
  flowers.forEach((f,i)=>f.visible=i<u.wear3?.flowers)
  if(u.wear3?.anchor)ghost.root.position.copy(u.wear3.anchor)
  const join=u.wear3?.join??(u.wear3?.feet?1:0)
  const size=personalShoeSize(join),borrow=cuffBlend(join)
  if(borrow)for(let i=0;i<2;i++)gran.shoeOpening(i,collars[i],ghost.body)
  for(const {side,shoe,shin,scale} of feet){
   shoe.visible=size>.12
   shoe.scale.copy(scale).multiplyScalar(max(size,.001))
   // Both shoes trail the same current with staggered height and depth.
   // The legs remain single ink strokes ending inside the sneaker cuffs.
   const hello=side>0?pose.hello:0,wag=side>0?pose.wag:0
   const toe=(pose.toe+side*2*pose.rock-27*hello+10*wag)*PI/180
   shoe.rotation.set(toe,.24*hello,side*.14*pose.spring+.27*hello-.19*wag,'ZXY')
   shoe.userData.turnBow(0)
   ankle.set(side*(rest?20:22)+pose.drift*.5,27.9+pose.lift+pose.drop+side*3*pose.flutter,
    pose.z+pose.trail+side*(pose.spread+3*pose.rock))
   ankle.x+=side*11*pose.spring+31*hello+7*wag
   ankle.y+=10*hello+3*wag
   ankle.z+=21*hello
   shoe.position.set(0,-27.9,0).applyQuaternion(shoe.quaternion).add(ankle)
   hip.set(side*19,34,side*4).applyQuaternion(sheet.quaternion).add(sheet.position)
   shoe.position.sub(ankle)
   if(borrow){
    const left=collars[0].x<collars[1].x
    ankle.lerp(collars[left===(side<0)?0:1],borrow)
   }
   shoe.position.multiplyScalar(size).add(ankle)
   between(shin,ankle,hip)
  }
 }
})()
