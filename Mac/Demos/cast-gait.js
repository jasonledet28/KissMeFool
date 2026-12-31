// The cast shares contact keys, not a single performance. One cycle is two
// steps. +Z is forward, the right-hand half-cycle begins on the other heel.
function castGait(phase,run,weight,travel,motion){
 const a=phase*TAU,down=sin(2*a-(run?.19:0))
 const bounce=(motion?.bounce??100)/100,tilt=(motion?.tilt??100)/100
 return {phase,run,weight,travel,tilt,
  drive:weight*cos(a-(run?.09:.31)),
  sway:weight*sin(a+.32),
  rise:-weight*down*bounce*(run?1.48:1),
  lean:weight*tilt*(run?.126:.032),
  roll:-weight*tilt*.028*sin(a+.2)}
}
// Placed actors use the original clip clock. Moving residents advance by
// pavement covered, so a queue at a red light cannot skate their feet.
const streetGait=(()=>{
 const clocks=new WeakMap()
 return (u,t,size,walkLength,runLength)=>{
  const run=u.act==='Run',moving=run||u.act==='Walk',motion=u.castMotion
  const wave=u.act==='Wave'
  const onRoute=u.x!=null&&u.z!=null&&!u.actorHeight
  const pace=onRoute?clamp((motion?.speed??100)/100,.8,1.32):1
  const travel=(run?runLength:walkLength)/pace
  let c=clocks.get(u)
  if(!c||t<c.t||t-c.t>.35){
   c={t,x:u.x,z:u.z,phase:u.phase??0,w:+moving,wave:+wave,run,travel,runBlend:+run}
   clocks.set(u,c)
  }
  const dt=t-c.t
  if(moving){
   if(onRoute&&c.x!=null){
    const ds=abs((u.x-c.x)*(u.hx||0)+(u.z-c.z)*(u.hz||0))
    if(ds<.35)c.phase=(c.phase+ds/(size*travel))%1
   }else c.phase=u.phase??0
   c.run=run;c.travel=travel
  }
  c.x=u.x;c.z=u.z;c.t=t
  c.w=clamp(c.w+(moving?1:-1)*dt/.14)
  c.wave=clamp(c.wave+(wave?1:-1)*dt/.23)
  // A direct Walk/Run switch leaves the stride weight at one. Ease
  // carried props independently without disturbing the planted foot.
  c.runBlend=clamp(c.runBlend+(run?1:-1)*dt/.22)
  const gait=castGait(c.phase,c.run,ease(c.w),c.travel,motion)
  gait.wave=ease(c.wave)
  gait.runBlend=ease(c.runBlend)
  return gait
 }
})()
function castStep(g,side,height,bird=false){
 const {phase,weight,run,travel}=g
 const f=phase+(side<0?.5:0),u=f-Math.floor(f)
 const plant=run?.39:.62,s=clamp((u-plant)/(1-plant)),arc=sin(PI*s)
 // Linear while planted. Smooth return has matching velocity at both ends.
 const z=weight*travel*(plant*.5-u+ease(s))
 const lift=weight*height*arc*(1+.23*cos(PI*s))
 const strike=(run?.29:.23)*(1-ease(u/.145)+ease((s-.60)/.40))
 const push=(run?.74:.47)*ease((u-plant*.55)/(plant*.45))*(1-ease(s/.46))
 const pitch=weight*(push-strike+(run?.34:.14)*sin(TAU*s))*(bird?.58:1)
 return {z,lift,pitch,fold:weight*arc}
}
// Roll on the actual flat ellipse of the model, keeping the supporting
// point still until release. The ankle goes with the boot, even in flight.
function rollCastFoot(shoe,pitch,bird=false){
 const yaw=shoe.rotation.y,c=cos(yaw),s=sin(yaw)
 const [x,z,center]=bird?[9.15,13.94,6.5]:[14.6,23,6]
 const anchor=center*c*shoe.scale.z+Math.sign(pitch)*hypot(x*s*shoe.scale.x,z*c*shoe.scale.z)
 shoe.rotation.set(pitch,yaw,0,'XYZ')
 shoe.position.y+=anchor*sin(pitch)
 shoe.position.z+=anchor*(1-cos(pitch))
}
const bendCastLeg=(()=>{
 const hip=V(),ankle=V(),knee=V(),axis=V(0,1),dir=V()
 function segment(mesh,a,b){
  dir.subVectors(b,a)
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.y=(dir.length()+1)/mesh.geometry.parameters.height
  mesh.quaternion.setFromUnitVectors(axis,dir.normalize())
 }
 return ({thigh,shin,shoe,joint},x,y,z,side,extra,fold,key,wave=0)=>{
  hip.set(x,y,z)
  if(shoe.userData.soleProfile)ankle.set(0,40.7,-1.5)
  else ankle.set(0,22*shoe.scale.y,0)
  ankle.applyQuaternion(shoe.quaternion).add(shoe.position)
  knee.lerpVectors(hip,ankle,.5)
  knee.z+=extra;knee.x+=side*(fold*3+wave*4)
  if(key){
   // The approved recovery sends the knee forward before the toe comes up.
   const [forward,down,w]=key
   knee.z=mix(knee.z,forward,w)
   knee.y=mix(knee.y,hip.y-down,w)
  }
  joint.position.copy(knee)
  segment(thigh,hip,knee);segment(shin,knee,ankle)
 }
})()

// The approved Mountain Stand is drawn about a hip at 107. Keep that
// drawing space for the ridge, tree and orbit, independent of heel roll.
function mountainSculpt(){
 const p=cast.mountain()
 for(const o of [...p.children]){
  if(o.name!=='Footing'){p.remove(o);continue}
  const leg=o.children[0]
  leg.scale.x=leg.scale.z=1.51
  leg.userData.pen=o.position.z>0?63:67
 }
 const body=group(p);body.name='Ridge'
 const form=group(body);form.userData.ridgeFeature='hem'
 const shape=new T.Shape()
 // Ease the inside corners as well as the hanging points. A sharp
 // notch makes a thick inner contour split into multiple tips.
 shape.moveTo(-76,110)
 shape.quadraticCurveTo(-76,102,-70,106)
 shape.lineTo(-51,119);shape.quadraticCurveTo(-47,122,-46,118);shape.lineTo(-42,103)
 shape.quadraticCurveTo(-40,96,-33,101)
 shape.lineTo(-21,113);shape.quadraticCurveTo(-18,116,-15,113);shape.lineTo(-4,99)
 shape.quadraticCurveTo(1,94,6,99)
 shape.lineTo(16,114);shape.quadraticCurveTo(19,118,22,114);shape.lineTo(33,102)
 shape.quadraticCurveTo(39,96,42,103)
 shape.lineTo(48,118);shape.quadraticCurveTo(49,122,53,119);shape.lineTo(71,107)
 shape.quadraticCurveTo(78,103,76,112)
 // Each meridian rises from the cut edge, forming a full volume with
 // gently bowed slopes and a rounded summit shifted to the right.
 const cuts=shape.getPoints(8),rim=[]
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],n=Math.max(1,Math.ceil(a.distanceTo(b)/2))
  for(let j=0;j<n;j++)rim.push(a.clone().lerp(b,j/n))
 }
 rim.push(cuts[cuts.length-1])
 const outline=[[128,69,0],[156,56,.2],[181,43.5,.5],[210,28.8,.9],[235,15.8,1.5],[251,7.1,2],[254,5.1,2],[256,3,2],[257,.1,2]]
 const xyz=[],faces=[],n=2*(rim.length-1)
 for(let r=0;r<outline.length+2;r++)for(let j=0;j<n;j++){
  const e=rim[j<rim.length?j:n-j],u=clamp(e.x/76,-1,1)
  const [y,w,x]=r<2?[e.y,76,0]:outline[r-2]
  const z=(j<rim.length?1:-1)*w*.72*Math.sqrt(1-u*u)
  xyz.push(x+w*u,y,r?z:0)
  const k=r*n+j,l=r*n+(j+1)%n
  if(r)faces.push(k-n,l-n,k,k,l-n,l)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces)
 add(form,new T.Mesh(g,mat(paper)))
 function surface(x,y){
  let i=1
  while(i<outline.length-1&&outline[i][0]<y)i++
  const [a,b,c]=outline[i-1],[d,e,f]=outline[i],q=(y-a)/(d-a)
  const w=mix(b,e,q),dx=x-mix(c,f,q)
  return V(x,y,.72*Math.sqrt(max(0,w*w-dx*dx))+.55)
 }
 function trace(points,r,col){
  const line=[]
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i]
   for(let j=0;j<=8;j++){
    const pt=surface(mix(x,u,j/8),mix(y,v,j/8))
    if(j)rod(form,col,r,line[line.length-1],pt,r,6)
    line.push(pt)
   }
  }
 }
 trace([[-26,205],[-12,211],[-5,200],[5,211],[16,202],[22,210],[27,207]],1.22,ink)
 for(const pair of [[[-63,127],[-58,137]],[[-57,132],[-56,134]],[[-24,204],[-10,230]],[[48,161],[54,149]]])trace(pair,.47,0x958676)
 function solid(parent,s,depth,color,bevel){
  return add(parent,new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3}),mat(color)),0,0,-depth/2)
 }
 const minor=new T.Shape()
 minor.moveTo(18,190);minor.quadraticCurveTo(26,203,32,212);minor.quadraticCurveTo(34,216,36,211)
 minor.quadraticCurveTo(40,198,43,171);minor.lineTo(30,176);minor.closePath()
 const spur=group(form,0,0,-16)
 solid(spur,minor,8,paper,1.7)
 path(spur,ink,1,[V(26,201,6),V(30,203,6),V(33,199,6),V(36,203,6),V(39,201,6)])
 form.traverse(o=>{if(o.isMesh)o.userData.pen=61})
 spur.traverse(o=>{if(o.isMesh)o.userData.pen=62})
 for(const side of [-1,1]){
  const eye=egg(body,ink,side*8,181,30,4.25,9.25,3.9)
  eye.userData.eye=side;eye.userData.pen=61
 }
 // The original separate green, hatched pine leans out from the slope.
 const pine=group(p,-47.6,168,-6);pine.name='Evergreen';pine.rotation.z=.384
 rod(pine,ink,1.38,V(0,-1,0),V(0,24,0))
 const tree=[[0,32],[-5,23],[-2,24],[-9,16],[-5,17],[-12,8],[-5,10],[-7,7],[1,9],[10,7],[6,12],[10,11],[4,19],[7,18],[2,25],[4,24]]
 solid(pine,new T.Shape(tree.map(([x,y])=>new T.Vector2(x,y))),5,0x89b361,.55)
 const hatch=[[-3,22],[1,25],[-4,18],[3,21],[-6,14],[4,17],[-6,11],[4,14],[-1,11]]
 for(let i=1;i<hatch.length;i++)rod(pine,0x40623e,.76,V(...hatch[i-1],3.25),V(...hatch[i],3.25))
 pine.traverse(o=>{if(o.isMesh)o.userData.pen=64})
 for(const [i,y] of [224,240].entries()){
  const cloud=group(p,0,y,0);cloud.name='Cloud'
  for(const [x,h,w,r] of [[0,-2,18,4],[-14,0,5.5,5.3],[-9,4,6,5.5],[0,6,8.3,8.4],[9,3,6,5.1],[15,-1,5,4.8]])egg(cloud,paper,x,h,0,w,r,6)
  for(const x of [-12,-5])rod(cloud,ink,.46,V(x,-2,6),V(x+3,-2.6,6))
  cloud.traverse(o=>{if(o.isMesh)o.userData.pen=65+i})
 }
 return p
}
// Keep the old high-top available to the corner actors that clone it.
// Mountain's full-size Parts sneaker has a wider toe and a rolled heel.
function makeMountainShoe(foot,side){
 const original=foot.children.find(m=>/high-top/i.test(m.name))
 foot.remove(original)
 foot.userData.streetShoe=original
 const shoe=makeCastSneaker(side,true)
 shoe.name=side<0?'Mountain left high-top':'Mountain right high-top'
 shoe.scale.setScalar(1)
 add(foot,shoe,side*21.3,0,0)
 // In side view only the two extremes of each ring can touch the
 // pavement. Include the sole stripe, whose ink sits above the rubber.
 const contact=[]
 for(const mesh of shoe.children.slice(0,2)){
  const a=mesh.geometry.attributes.position
  for(let i=0;i<a.count;i++){
   const y=a.getY(i),z=a.getZ(i)
   if(y<=11)contact.push([y,z])
  }
 }
 // Discard points inside the lower convex profile. This leaves the
 // flat and both rounded ends, in order from heel to toe.
 const hull=[]
 for(const p of contact.sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
  if(hull.length&&hull[hull.length-1][1]===p[1])continue
  while(hull.length>1){
   const a=hull[hull.length-2],b=hull[hull.length-1]
   if((b[1]-a[1])*(p[0]-b[0])>(b[0]-a[0])*(p[1]-b[1]))break
   hull.pop()
  }
  hull.push(p)
 }
 let flat=0
 while(hull[flat][0]>0)flat++
 hull[flat][2]=hull[flat][1]
 for(const side of [-1,1]){
  for(let i=flat+side;hull[i];i+=side){
   const a=hull[i-side],b=hull[i]
   b[2]=a[2]+side*hypot(b[0]-a[0],b[1]-a[1])
  }
 }
 shoe.userData.soleProfile=hull
 return shoe
}
function rollMountainShoe(shoe,pitch){
 const c=cos(pitch),s=sin(pitch)
 let low=Infinity,advance=0
 for(const [y,z,distance] of shoe.userData.soleProfile){
  const h=y*c-z*s
  if(h<low){
   low=h
   // Unroll the rim along the ground. The point in contact stays
   // stationary even as support passes to the next segment.
   advance=distance-(z*c+y*s)
  }
 }
 shoe.rotation.set(pitch,0,0)
 shoe.position.y-=low
 shoe.position.z+=advance
 const eye=cam.position,root=mt.root
 shoe.userData.turnBow(Math.atan2(eye.x-root.position.x,eye.z-root.position.z)-root.rotation.y)
}

// Mountain's peak, eyes and tree ride one hip. Keep the view-dependent
// ridge and its tree on the same pivot as he leans into his next step.
const strideMountain=(()=>{
 const trunk=group(mt.body,0,112,0)
 for(const part of [ridge,peaks]){trunk.add(part);part.position.y-=112}
 const legs=mt.body.children.filter(f=>f.name==='Footing').map((foot,i)=>{
  const shoe=makeMountainShoe(foot,i?1:-1)
  const shin=foot.children.find(m=>m.geometry?.type==='CylinderGeometry')
  const joint=egg(foot,paper,0,0,0,6),thigh=shin.clone()
  // Round the joint into the rolled collar without aiming the shin
  // below the opening, which would push it through the bow in flight.
  const cuff=egg(shoe,paper,0,40.7,-1.5,6)
  paintMesh(cuff,i?162:158)
  paintMesh(joint,i?162:158);foot.add(thigh)
  const home=foot.position.z
  foot.position.z=0
  return {foot,home,shin,thigh,joint,shoe,side:i?1:-1}
 })
 const knees=[[26,38],[39,28],[27,35],[7,44],[-21,39],[-29,37],[-22,40],[-4,43],[16,40],[36,25],[44,12],[42,23]]
 function sampleKnee(beat,k){
  const i=Math.floor(beat)
  return mix(knees[i][k],knees[(i+1)%12][k],beat-i)
 }
 const orbits=new WeakMap()
 const sky=clouds.map(c=>c.position.clone()),branch=fir.rotation.z
 return (u,t)=>{
  const gait=streetGait(u,t,mt.body.scale.y*mt.root.scale.y,177,266)
  const {weight,run,sway,rise,roll}=gait
  const phase=gait.phase*TAU,talk=u.act==='Talk',rest=u.act==='Rest'
  // The placement clock supplies a stride only while walking or running.
  // Accumulate the other gestures per placed actor without touching its
  // travel phase or changing the timing of the scripted opening.
  const duration=talk?1.5:u.act==='Wave'?2:3
  const period=u.act==='Idle'?6:u.act==='Walk'?5:u.act==='Wave'?4:4.5
  let orbit=orbits.get(u)
  if(!orbit||t<orbit.t||t-orbit.t>.35)orbit={t,laps:t/period}
  if(orbit.act!==u.act){
   orbit.from=orbit.last
   orbit.change=t
   orbit.act=u.act
   orbit.gesture=0
  }
  const dt=t-orbit.t
  orbit.gesture=(orbit.gesture+dt*(u.castMotion?.speed??100)/100/duration)%1
  const beat=TAU*(u.actorHeight?orbit.gesture:(u.phase??t/duration))
  const breath=rest?0:sin(beat)
  if(!rest)orbit.laps+=dt/period
  orbit.t=t;orbits.set(u,orbit)
  const bounce=(u.castMotion?.bounce??100)/100
  const key=gait.phase*12%6,j=Math.floor(key),f=key-j
  const sample=values=>mix(values[j],values[(j+1)%6],f)
  const drop=run?sample([4,17,12,3,-7,-10]):8*sin(2*phase)+3*cos(2*phase)+1-2.4*sin(phase)
  const angle=run?sample([14,17,16,12,10,11]):3+2*sin(phase)
  const speak=talk?sin(3*beat):0
  const uWave=beat/TAU%1
  const greet=gait.wave*ease((uWave-.03)/.13)*(1-ease((uWave-.72)/.21))
  const wag=sin(3*beat)*greet
  trunk.position.set(2*sway,112+mix(2.4*breath*bounce+6*(abs(speak)+abs(wag)),-drop*bounce,weight),0)
  trunk.rotation.set(weight*angle*gait.tilt*PI/180,0,roll-(1-weight)*gait.tilt*(5*speak+(talk?2:1.3)*breath-8*greet+4*wag)*PI/180)
  // A change of pace keeps its ground contacts. Ease the hip and
  // summit into the new lean so the orbit does not jump with the trunk.
  const blend=ease((t-orbit.change)/.14)
  if(orbit.from&&blend<1){
   trunk.position.lerpVectors(orbit.from.p,trunk.position,blend)
   trunk.quaternion.slerp(orbit.from.q,1-blend)
  }else orbit.from=null
  if(!orbit.last||orbit.from===orbit.last)orbit.last={p:V(),q:new T.Quaternion()}
  orbit.last.p.copy(trunk.position)
  orbit.last.q.copy(trunk.quaternion)
  fir.rotation.z=branch+.035*sway+gait.wave*(.3+.26*sin(t*8))
  const view=mt.root.rotation.y-Math.atan2(cam.position.x-mt.root.position.x,cam.position.z-mt.root.position.z)
  for(const leg of legs){
   const {shoe,side,home}=leg,step=castStep(gait,side,run?26:18)
   const beat=((gait.phase+(side<0?.5:0))%1)*12
   // Withdraw the recovering heel behind the low corner of the ridge.
   // Ease into the authored heel path only after the planted toe releases.
   const recovery=run?weight*ease((beat-4.68)/1.32)*(1-ease((beat-7)/3)):0
   const tuck=run?weight*ease((beat-5)/2)*(1-ease((beat-8)/2.5)):0
   shoe.position.y=step.lift*(1-.35*tuck)
   // Open the quarter Stand a little so the second cuff stays visible.
   const offset=home*(1-abs(sin(2*view)))+side*5*sin(2*view)
   shoe.position.z=step.z+offset*(1-weight)
   rollMountainShoe(shoe,step.pitch+.48*tuck)
   shoe.position.z-=recovery*50
   // Hold the trailing shoe a little longer while its heel recovers.
   if(!run)shoe.position.z-=step.fold*max(0,1-ease((beat-9)/2))*25
   const bend=8*greet+4*weight-2.4*rise+step.fold*(run?27:24)
   // Mountain waves with a sneaker. Turn around the ankle inside
   // the cuff and leave the other sole on its normal support point.
   const hipX=side*21.3+trunk.position.x
   const kick=side>0?greet:0
   const tilt=kick?(13*greet-12*wag)*PI/180:0
   shoe.position.x=side*21.3+54*kick+30*sin(tilt)
   if(kick){
    shoe.position.y+=29*kick+4*wag+30*(1-cos(tilt))
    shoe.rotation.z=tilt
   }
   // Bury the thigh cap inside the rocking ridge without lifting the knee.
   const inset=run?12*weight:0
   const key=run?[sampleKnee(beat,0),sampleKnee(beat,1)+inset,weight]:null
   bendCastLeg(leg,hipX,trunk.position.y+9+inset,offset*(1-weight),side,bend,step.fold,key,greet)
  }
  clouds.forEach((c,i)=>{
   const a=orbit.laps*TAU+.37+i*PI,z=sin(a)
   c.scale.setScalar((i?.82:1)*(1+.1*z))
   // The low cloud clears the slope at both ends of the orbit.
   // Keep the summit behind the near pass and ahead of the far pass.
   c.position.set(1+(i?36:46)*cos(a),sky[i].y-3*z-1.4*sin(2*a+i),52*z)
  })
 }
})()
