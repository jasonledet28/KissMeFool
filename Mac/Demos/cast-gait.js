// Sample local poses on the game clock. World placement and the render
// pass still run every frame. A pooled rig can change owners mid-exposure.
const holdCastPose=(()=>{
 const frames=new WeakMap()
 return (root,src,t,action=src.userData.act)=>{
  if(!openingGame||typeof review!=='undefined')return false
  const tick=Math.floor(t*12+1e-7)
  let f=frames.get(root)
  if(!f){f={};frames.set(root,f)}
  if(f.tick===tick&&f.src===src&&f.action===action)return true
  f.tick=tick;f.src=src;f.action=action
  return false
 }
})()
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
    // Leave room for a full running step between 12 Hz samples.
    if(ds<Math.max(.35,dt*9))c.phase=(c.phase+ds/(size*travel))%1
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
 return ({thigh,shin,shoe,joint},x,y,z,side,extra,fold,key,wave,goal,prior,blend)=>{
  hip.set(x,y,z)
  if(shoe.userData.soleProfile)ankle.set(0,40.7,-1.5)
  else ankle.set(0,22*shoe.scale.y,0)
  ankle.applyQuaternion(shoe.quaternion).add(shoe.position)
  knee.lerpVectors(hip,ankle,.5)
  knee.z+=extra;knee.x+=side*(fold*3+wave*4)
  if(side>0)knee.x-=7*wave
  if(key){
   // The approved recovery sends the knee forward before the toe comes up.
   const [forward,down,w]=key
   knee.z=mix(knee.z,forward,w)
   knee.y=mix(knee.y,hip.y-down,w)
  }
  if(prior)knee.lerpVectors(prior.goal,knee,blend)
  goal.copy(knee)
  // Solve upward from the planted boot. After accounting for lateral
  // spread, the two links have fixed radii in the forward/up plane.
  // The top of the thigh can travel inside the mountain as it crouches.
  const shinReach=Math.sqrt(max(0,43**2-(knee.x-ankle.x)**2))
  const thighReach=Math.sqrt(max(0,58**2-(knee.x-hip.x)**2))
  const depth=hip.z-ankle.z
  // Stop short of locking the knee or reversing its bend on recovery.
  const straight=shinReach*depth/(shinReach+thighReach)
  const forward=clamp(knee.z-ankle.z,straight+.8,.956*shinReach)
  knee.z=ankle.z+forward
  knee.y=ankle.y+Math.sqrt(max(0,shinReach**2-forward**2))
  hip.y=knee.y+Math.sqrt(max(0,thighReach**2-(depth-forward)**2))
  joint.position.copy(knee)
  segment(thigh,hip,knee);segment(shin,knee,ankle)
 }
})()

// The approved Mountain Stand is drawn about a hip at 107. Keep that
// drawing space for the ridge, tree and orbit, independent of heel roll.
function mountainRadius(y){return 76-.48*(y-108)}
function mountainAxis(y){return .014*(y-108)}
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
 // A single taper in both axes keeps the profile straight as it turns.
 // Only the very top rounds off. The slight lean is linear as well.
 const radius=mountainRadius,axis=mountainAxis
 const outline=[156,181,210,235,251].map(y=>[y,radius(y),axis(y)])
 outline.push([254,5.5,2],[256,3.25,2],[257,.1,2])
 // Build each skirt fold along the meridians. Keep both outer
 // corners tucked into the slopes rather than projecting separate tabs.
 const xyz=[],faces=[],n=112
 const knots=[[0,96.5],[.035,97.5],[.21,113],[.25,115],[.285,113],
  [.45,101],[.49,99.5],[.53,101.5],[.60,118],[.65,120],
  [.70,118],[.96,105],[.99,105],[1,108]]
 const section=new T.CatmullRomCurve3(knots.map(([r,y])=>V(76*r,y,0)))
 const rings=section.getPoints(52)
 for(let j=0;j<rings.length+outline.length;j++){
  for(let i=0;i<n;i++){
   const a=TAU*i/n,s=sin(a),c=cos(a)
   if(j<rings.length){
    const {x:r,y:h}=rings[j]
    const fold=abs(sin(2*a))
    const f=clamp(fold*r/49)
    const y=h+(123-6*fold**8*(r/76)**2-h)*f*f*(3-2*f)+s*r*.014
    const w=r*radius(y)/76
    // Equal radii keep corresponding fold tips aligned at 45 degrees.
    xyz.push(axis(y)*r/76+s*w,y,c*w)
   }else{
    const [y,w,x]=outline[j-rings.length]
    xyz.push(x+s*w,y,c*w)
   }
   const k=j*n+i,l=j*n+(i+1)%n
   if(j)faces.push(k-n,l-n,k,k,l-n,l)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces)
 add(form,new T.Mesh(g,mat(paper)))
 function surface(x,y){
  const w=radius(y),dx=x-axis(y)
  return V(x,y,Math.sqrt(max(0,w*w-dx*dx))+.55)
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
 // Wrap one continuous snow line over the shoulders and back.
 // The little peak leans into the main ridge. Use the same straight
 // generators for the paper and snow so the ink follows the surface.
 function spurPoint(angle,y,offset=0){
  const drop=216-y,r=.6*drop+offset
  return V(36-.32*drop+r*sin(angle),y,-7+r*cos(angle))
 }
 function snow(ring){
  const pts=[]
  for(let i=0;i<ring.length;i++){
   const [a,y]=ring[i],[b,h]=ring[(i+1)%ring.length]
   // Cross the front divider at y=207 and the rear at y=197. Wrap
   // the shoulder without tracing the divider and trapping a sliver.
   if(a===95.64){
    const edge=[[-38.91,207],[92,196],[151,201],[184.62,197]]
    for(let j=1;j<edge.length;j++)for(let k=0;k<16;k++){
     const [u,v]=edge[j-1],[x,y]=edge[j],t=k/16
     pts.push(spurPoint(mix(u,x,t)*PI/180,mix(v,y,t),.25))
    }
    continue
   }
   for(let k=0;k<8;k++){
    const angle=mix(a,i===ring.length-1?b+360:b,k/8)*PI/180
    const level=mix(y,h,k/8),w=radius(level)
    pts.push(V(axis(level)+(w+.45)*sin(angle),level,(w+.45)*cos(angle)))
   }
  }
  const snowInk=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),pts.length*2,1.18,7,true)
  // Flatten the relief onto the nearer of the two cones. Preserve the width of
  // the zigzags on the surface and the wrap around the second summit.
  const pos=snowInk.attributes.position
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),x=pos.getX(i)-axis(y),z=pos.getZ(i)
   if(x>20&&z<7){
    const drop=216-y,cx=36-.32*drop,dx=x+axis(y)-cx,dz=z+7
    const scale=min(1,(.6*drop+.2)/Math.hypot(dx,dz))
    if(Math.hypot(x,z)-radius(y)>Math.hypot(dx,dz)-.6*drop){
     pos.setXYZ(i,cx+dx*scale,y,-7+dz*scale)
     continue
    }
   }
   const scale=min(1,(radius(y)+.13)/Math.hypot(x,z))
   pos.setXYZ(i,axis(y)+x*scale,y,z*scale)
  }
  add(form,new T.Mesh(snowInk,mat(ink)))
 }
 snow([[-118,210],[-96,201],[-75,210],[-54,204],[-27,211],[-10,200],[9,211],[28,202],[55,210],[72,207],[95.64,207],[123.49,197],[148,209],[169,199],[190,210],[216,201]])
 for(const pair of [[[-63,127],[-58,137]],[[-57,132],[-56,134]],[[-24,204],[-10,230]],[[47,161],[53,149]]])trace(pair,.47,0x958676)
 // The secondary summit grows out of the ridge. Its foot is fully
 // buried inside the mountain instead of leaving an exposed back plate.
 const spur=group(form)
 const pos=[],idx=[],steps=48
 for(const y of [145,175,200,211,214,216]){
  const start=pos.length/3
  for(let i=0;i<steps;i++){
   const angle=i*TAU/steps,k=start+i,l=start+(i+1)%steps
   const point=spurPoint(angle,y,y===214?.42:0)
   pos.push(point.x,y,point.z)
   if(start)idx.push(k-steps,l-steps,k,k,l-steps,l)
  }
 }
 const shoulder=new T.BufferGeometry()
 shoulder.setAttribute('position',new T.Float32BufferAttribute(pos,3));shoulder.setIndex(idx)
 add(spur,new T.Mesh(shoulder,mat(paper)))
 // Follow the front crease where the two slopes meet, from the
 // saddle into the shoulder. The back stays a single continuous form.
 const crease=path(spur,ink,1.25,[V(28.8,208.7,-6.2),V(31.5,204,.4),
  V(34.75,197,3.8),V(37.9,190,5.5),V(41.5,182,6)],24)
 const tubing=crease.geometry,verts=tubing.attributes.position
 for(let i=16;i<=24;i++){
  const center=tubing.parameters.path.getPointAt(i/24)
  for(let j=0;j<=6;j++){
   const k=i*7+j,pt=V().fromBufferAttribute(verts,k).lerp(center,((i-16)/8)**2)
   verts.setXYZ(k,pt.x,pt.y,pt.z)
  }
 }
 form.traverse(o=>{if(o.isMesh)o.userData.pen=61})

 for(const side of [-1,1]){
  const eye=egg(body,ink,side*8,181,30,4.25,9.25,3.9)
  eye.userData.eye=side;eye.userData.pen=61
 }
 // The original separate green, hatched pine leans out from the slope.
 const pine=group(p,-50.6,169,-10);pine.name='Evergreen';pine.rotation.z=.384
 rod(pine,ink,1.85,V(0,-6,0),V(0,13,0),1.45,14)
 // Three overlapping whorls, with an uneven skirt and short ink strokes.
 for(const [level,radius,height] of [[8,11,15],[16,8.6,12],[23,5.4,9]]){
  const tier=rod(pine,0x89b361,radius,V(0,level,0),V(0,level+height,0),.2,24)
  const verts=tier.geometry.attributes.position
  for(let k=0;k<verts.count;k++){
   if(verts.getY(k)>0)continue
   const a=Math.atan2(verts.getX(k),verts.getZ(k))
   verts.setY(k,-.5+(.85*sin(5*a)+.52*cos(8*a))/height)
  }
  for(let j=0;j<6;j++){
   const pts=[]
   for(let k=0;k<=6;k++){
    const a=j*PI/3-.39+.68*k/6,h=1.85+1.7*k/6,w=radius*(1-h/height)+.22
    pts.push(V(w*sin(a),level+h,w*cos(a)))
   }
   path(pine,0x40623e,.82,pts,8)
  }
 }
 pine.traverse(o=>{if(o.isMesh)o.userData.pen=o===pine.children[0]?61:64})
 for(const [i,y] of [224,240].entries()){
  const cloud=group(p,0,y,0);cloud.name='Cloud'
  // Low shelf and satellite puffs around a taller billow. Both axes
  // carry the cloud silhouette while its center circles the summit.
  for(const [x,h0,z,w,h,d] of [[0,-2,0,18,4,16],[0,6,0,8.6,8.4,8.4],
    [-14,0,0,5.5,5.3,6],[-9,4,2,6,5.5,6],[9,3,-1,6,5.5,7],[15,-1,0,5,4.8,6],
    [-2,2,-10,7,6,6],[2,0,-14,6,4.8,4.6],[1,3,9,7,6,5.8],[-2,0,13,6,5,5]])
   egg(cloud,paper,x,h0,z,w,h,d,22)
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
 const shoe=makeCastSneaker(side,true,false,'mountain')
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
 // Level the folds along the straight generators of the cone. Rotating
 // whole lower rings independently kinks the outline on each stride.
 const skirt=ridgeForm.children[0].children[0].geometry.attributes.position
 const cut=skirt.array.slice(),level=new T.Quaternion(),v=V()
 function settleHem(){
  level.identity().slerp(trunk.quaternion,.72).invert()
  for(let j=0;j<cut.length;j+=3){
   const x=cut[j],y=cut[j+1],z=cut[j+2]
   if(y>=156)break
   const dy=clamp(v.set(x,y-112,z).applyQuaternion(level).y+112-y,-22,22)
   const scale=mountainRadius(y+dy)/mountainRadius(y)
   skirt.setXYZ(j/3,(x-mountainAxis(y))*scale+mountainAxis(y+dy),y+dy,z*scale)
  }
  skirt.needsUpdate=true
 }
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
 const pupils=[]
 trunk.traverse(m=>{if(m.userData.eye)pupils.push(m)})
 mt.beatRig={trunk,settleHem,fir,clouds,pupils}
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
  // Match the saved Idle, Talk and Wave pulse on the gesture clock.
  blinkMountain(talk||u.act==='Idle'||u.act==='Wave'
   ?ease((uWave-.63)/.04)*(1-ease((uWave-.69)/.045)):0)
  const greet=gait.wave*ease((uWave-.03)/.13)*(1-ease((uWave-.72)/.21))
  const wag=sin(3*beat)*greet
  trunk.position.set(2*sway,112+mix(2.4*breath*bounce+6*(abs(speak)+abs(wag)),-drop*bounce,weight),0)
  // A small nod carries the rhythm of speech into both side views.
  const nod=talk?(3.5+3.5*speak)*(1-weight):0
  trunk.rotation.set((weight*angle+nod)*gait.tilt*PI/180,0,roll-(1-weight)*gait.tilt*(5*speak+(talk?2:1.3)*breath-8*greet+4*wag)*PI/180)
  // A change of pace keeps its ground contacts. Ease the hip and
  // summit into the new lean so the orbit does not jump with the trunk.
  const blend=ease((t-orbit.change)/.14)
  if(orbit.from&&blend<1){
   trunk.position.lerpVectors(orbit.from.p,trunk.position,blend)
   trunk.quaternion.slerp(orbit.from.q,1-blend)
  }else orbit.from=null
  if(!orbit.last||orbit.from===orbit.last)orbit.last={p:V(),q:new T.Quaternion(),
   legs:legs.map(()=>({p:V(),q:new T.Quaternion(),goal:V()}))}
  orbit.last.p.copy(trunk.position)
  orbit.last.q.copy(trunk.quaternion)
  settleHem()
  fir.rotation.z=branch+.035*sway+greet*(.09+.08*sin(beat*3-.5))
  if(orbit.from)fir.rotation.z=mix(orbit.from.branch,fir.rotation.z,blend)
  orbit.last.branch=fir.rotation.z
  const view=mt.root.rotation.y-Math.atan2(cam.position.x-mt.root.position.x,cam.position.z-mt.root.position.z)
  for(const leg of legs){
   const {shoe,side,home}=leg,step=castStep(gait,side,run?26:18)
   const beat=((gait.phase+(side<0?.5:0))%1)*12
   // Withdraw the recovering heel behind the low corner of the ridge.
   // Ease into the authored heel path only after the planted toe releases.
   const recovery=run?weight*ease((beat-4.68)/1.32)*(1-ease((beat-7)/3)):0
   const tuck=run?weight*ease((beat-5)/2)*(1-ease((beat-8)/2.5)):0
   shoe.userData.treadLift=step.lift
   shoe.position.y=step.lift*(1-.35*tuck)
   // Open the quarter Stand a little so the second cuff stays visible.
   const offset=home*(1-abs(sin(2*view)))+side*5*sin(2*view)
   shoe.position.z=step.z+offset*(1-weight)
   rollMountainShoe(shoe,step.pitch+.48*tuck)
   shoe.position.z-=recovery*50
   // Hold the trailing shoe a little longer while its heel recovers.
   if(!run)shoe.position.z-=step.fold*max(0,1-ease((beat-9)/2))*25
   const bend=(side>0?10:7)*greet+4*weight-2.4*rise+step.fold*(run?27:24)
   // Mountain waves with a sneaker. Turn around the ankle inside
   // the cuff and leave the other sole on its normal support point.
   const hipX=side*21.3+trunk.position.x
   const kick=side>0?greet:0
   const tilt=kick?(13*greet-12*wag)*PI/180:0
   shoe.position.x=side*21.3+42*kick+30*sin(tilt)
   if(kick){
    // Lift on a diagonal so the raised toe clears the supporting shin.
    shoe.position.z+=-43*kick+4*wag
    shoe.position.y+=29*kick+4*wag+30*(1-cos(tilt))
    shoe.rotation.z=tilt
   }
   // Cache each actor's pre-solve targets so a gesture can be interrupted
   // midway without snapping a foot or borrowing another actor's pose.
   const index=side>0?1:0,last=orbit.last.legs[index],prior=orbit.from?.legs[index]
   if(prior){
    shoe.position.lerpVectors(prior.p,shoe.position,blend)
    shoe.quaternion.slerp(prior.q,1-blend)
    // The low point moves from heel to toe as the boot rotates.
    shoe.updateMatrix()
    const m=shoe.matrix.elements
    for(const [y,z] of shoe.userData.soleProfile)
     shoe.position.y=max(shoe.position.y,-m[5]*y-m[9]*z)
   }
   last.p.copy(shoe.position)
   last.q.copy(shoe.quaternion)
   // Bury the thigh cap inside the rocking ridge without lifting the knee.
   const inset=run?12*weight:0
   const key=run?[sampleKnee(beat,0),sampleKnee(beat,1)+inset,weight]:null
   bendCastLeg(leg,hipX,trunk.position.y+9+inset,offset*(1-weight),side,bend,step.fold,key,greet,last.goal,prior,blend)
  }
  clouds.forEach((c,i)=>{
   const a=orbit.laps*TAU+.37+i*PI,z=sin(a)
   c.scale.setScalar((i?.82:1)*(1+.1*z))
   // The low cloud clears the slope at both ends of the orbit.
   // Keep the summit behind the near pass and ahead of the far pass.
   c.position.set(1+(i?41:49)*cos(a),sky[i].y-3*z-1.4*sin(2*a+i),53*z)
  })
 }
})()
