// The opening car, tag, sidewalk routes, conversation targets and hatching
// still belong to the street. Borrow their exact transforms for one draw.
const syncPeople3=(()=>{
 const red=0xde6144,mint=0x62bba9,blue=0xb5d7e8,navy=0x284660
 const pool={artist:[],cop:[]},hidden=new Map(),used={artist:0,cop:0}
 const eyeView=V()
 const sneakers=mt.body.children.filter(o=>o.name==='Footing')
  .map(o=>o.userData.streetShoe||o.children.find(m=>/high-top/i.test(m.name)))
 function badge(p,x,y,z,r){
  const pts=[]
  for(let i=0;i<10;i++){
   const a=i*PI/5,d=i%2?r*.53:r
   pts.push(new T.Vector2(d*sin(a),d*cos(a)))
  }
  add(p,new T.Mesh(new T.ShapeGeometry(new T.Shape(pts)),mat(gold)),x,y,z)
 }
 function build(role){
  const cop=role==='cop',cloth=cop?blue:mint
  const root=group(world),body=group(root),head=group(body,0,cop?69:109,0)
  root.name=cop?'Coffee Cop':'Graffiti Kid'
  // The local body pivot is the waistband. Each sleeve swings from its
  // shoulder, with a separate forearm for reaching down to the crown.
  function drum(parent,color,y,height,base,top,z=0){
   return rod(parent,color,base,V(0,y,z),V(0,y+height,z),top,24)
  }
  drum(body,cop?navy:ink,-16,21,36,36).scale.z=.74
  drum(body,cloth,0,61,40,31).scale.z=.74
  egg(body,cloth,0,55,0,33,14,24)
  const eyes=[],mist=[]
  if(cop){
   drum(body,ink,-3,9,40,40).scale.z=.76
   box(body,gold,0,1,31,15,9,3)
   for(const h of [18,33,47])egg(body,ink,0,h,30-h*.106,2.6)
   badge(body,-17,36,25,10)
   box(body,blue,17,30,24,15,12,3).rotation.y=.45
   drum(body,blue,56,19,19,15)
   drum(head,paper,0,84,45,57)
   drum(head,paper,80,8,60,60)
   drum(head,0x794329,88,1,52,52)
   for(const s of [-1,1]){
    eyes.push(egg(head,ink,s*15,42,49,5.5,10,3))
    egg(head,ink,s*11,23,47,14,5.8,4.8).rotation.z=-s*.28
   }
   const hat=group(head,34,94,0)
   hat.rotation.z=-.29
   drum(hat,navy,0,18,31,36)
   drum(hat,navy,18,12,36,5)
   drum(hat,0x517b93,1,7,32,34)
   egg(hat,ink,0,1,29,34,4,24)
   badge(hat,0,14,36,9)
   for(let i=0;i<2;i++){
    const x=-10-i*20
    mist.push(path(head,paper,2.6,[V(x,91,0),V(x-4,99,0),V(x+2,108,0),V(x-3,116+i*9,0)],9))
   }
  }else{
   egg(body,mint,0,53,-23,43,28,23)
   path(body,paper,1.7,[V(0,0,30),V(0,32,27.5),V(0,59,23)],6)
   for(const s of [-1,1]){
    rod(body,paper,1.6,V(s*9,55,25),V(s*12,30,28))
    egg(body,gold,s*12,30,28,2.3)
   }
   egg(head,paper,0,0,0,62,56,54,24)
   egg(head,ink,0,4,-14,62.8,55,45,24)
   for(const s of [-1,1]){
    egg(head,paper,s*62,-5,6,10,8,7)
    eyes.push(egg(head,ink,s*17,-4,51.4,5.6,8.7,3))
    egg(head,0xf19474,s*32,-14,44,6.5,2.8,2).rotation.y=.52*s
   }
   path(head,ink,1.8,[V(-10,-22,49),V(0,-25,49),V(10,-21,49)],8)
   const cap=group(head,0,28,0)
   cap.rotation.z=.045
   egg(cap,red,0,5,0,62,47,56,24)
   drum(cap,red,-10,23,65,64).scale.z=.92
   for(const x of [-27,0,27])path(cap,ink,1,[V(x,14,51-x*x*.006),V(x*.89,30,47-x*x*.005),V(x*.62,46,26)],8)
   box(cap,paper,5,1,59,28,18,3)
   path(cap,ink,1.9,[V(-2,4,61),V(1,-3,61),V(5,4,61),V(9,-3,61),V(12,4,61)],6)
  }
  const limbs=sneakers.map((boot,i)=>{
   const s=i?1:-1
   const arm=group(body,s*31,48,0),wrist=group(arm,0,-28,0)
   rod(arm,cloth,12,V(),V(0,-28,0),14)
   rod(arm,cloth,14,V(0,-24,0),V(0,-28,0))
   rod(wrist,paper,6,V(),V(0,-32,0))
   egg(wrist,paper,0,-35,0,10,11,9)
   egg(wrist,paper,-6*s,-31,6,5)
   const thigh=rod(root,cop?navy:ink,5,V(),V(0,1,0))
   const shin=rod(root,cop?navy:ink,5,V(),V(0,1,0))
   const joint=egg(root,cop?navy:ink,0,0,0,5.1)
   const shoe=add(root,boot.clone())
   shoe.scale.multiplyScalar(.96)
   let can
   if(!cop&&s<0){
    can=group(wrist,-10,-35,9)
    drum(can,gold,-23,44,11.5,11.5)
    drum(can,red,-19,6,12,12)
    drum(can,mint,21,6,12,9)
    drum(can,ink,27,6,5,5)
    for(let j=0;j<12;j++)mist.push(egg(can,j%3?gold:mint,0,0,0,2.6))
   }
   return {s,arm,wrist,thigh,shin,joint,shoe,can}
  })
  root.traverse(m=>{
   if(m.isMesh&&m.material!==toon)paintMesh(m,175+([paper,ink,gold,red,mint,blue,navy,0x517b93,0x794329,0xf19474].indexOf(m.material.color.getHex())))
  })
  return {root,body,head,eyes,limbs,mist}
 }
 function pose(m,role,t){
  if(!m?.visible||!m.parent||m.material?.visible===false||hidden.has(m))return
  const u=m.userData,corner=u.corner3,cop=role==='cop'
  if((u.streetAlpha??1)<.12)return
  const index=used[role]++,model=pool[role][index]??=build(role)
  const {root,body,head,eyes,limbs,mist}=model
  hidden.set(m,m.layers.mask);m.layers.mask=0
  root.visible=true
  m.getWorldPosition(root.position)
  const out=corner?.out??1,look=corner?.look||0
  const run=corner?.run??(u.act==='Run'),talk=u.act==='Talk'
  const dip=corner?.dip||0,step=sin(PI*out)
  const size=corner?(cop?.00505:.0046):u.actorHeight?u.actorHeight/(cop?272:286):1.91/400
  // The opening chase supplies radians and metres for its fixed beats.
  // Ordinary street and placed characters keep their own motion settings.
  const gait=corner?castGait((corner.phase||0)/TAU,run,(corner.weight||0)*(1-dip),
    (run?1.12:.81)/size):streetGait(u,t,size,cop?146:166,cop?212:247)
  const {weight,drive,sway,rise,lean,roll}=gait
  const reach=dip*(2*(corner?.sweep??.5)-1)
  root.scale.setScalar(size)
  root.rotation.y=corner?(cop?-PI/2+1.22*(1-out)*(1-2*corner.turn)+.29*look:corner.yaw):Math.atan2(u.hx??0,u.hz??1)
  body.position.set((cop?3:4)*sway,(cop?82:94)-30*dip-30*(1-out)+
    rise*(cop?3.35:4.25)+sin(t*3)*(1-weight),12*reach)
  body.rotation.set(lean+.42*dip+.09*reach+.66*(1-out),-.07*drive,roll)
  // The rim trails the heel strike. The kid looks ahead over the spray can.
  head.rotation.set(.14*dip-.08*look+.025*sin(t*(talk?13:3))-.38*lean+.023*rise,
    .52*look+.06*drive-.12*reach,.13*look-.45*roll)
  const blink=Math.pow(max(0,cos(t*1.75+(cop?2:4))),90)
  // Carry the nearer eye around the rounded face as in the profile art.
  // The counter-swing of the shoulders should never blink it out.
  head.worldToLocal(eyeView.copy(cam.position))
  const yaw=Math.atan2(eyeView.x,eyeView.z)
  for(const eye of eyes){
   const side=Math.sign(eye.position.x)
   const slide=ease((side*yaw-.54)/.94)
   const x=(cop?15:17)+slide*(cop?12:14)
   eye.position.x=side*x
   eye.position.z=(cop?51:53.5)*Math.sqrt(1-(x/(cop?51:62))**2)
   eye.rotation.y=side*.54*slide
   eye.scale.y=(cop?10:8.7)*(1-.88*blink)
   const far=ease((1.27+side*yaw)/.26)
   eye.scale.x=(cop?5.5:5.6)*max(.005,far)
   eye.visible=abs(yaw)<1.85&&far>0
  }
  for(const limb of limbs){
   const {s,arm,wrist,shoe,can}=limb
   const foot=castStep(gait,s,gait.run?(cop?28:33):(cop?13:17))
   shoe.position.set(s*21,foot.lift+(s<0?step*14:0),foot.z-s*dip*24)
   rollCastFoot(shoe,foot.pitch)
   const flex=weight*3.6-2.4*rise+foot.fold*(gait.run?22:13)+dip*20+18*(1-out)
   bendCastLeg(limb,body.position.x+s*17,body.position.y,body.position.z,s,flex,foot.fold)
   arm.rotation.z=s*.34+(s>0?(gait.wave||0)*(2.01+.18*sin(t*6)):0)
   arm.rotation.x=s*drive*(gait.run?.89:cop?.53:.65)+(can?-.5-.62*dip-.43*reach:s*.38*dip)-.32*step
   wrist.rotation.x=-mix(can?.35:.06,.86,gait.run?weight:0)-.11*weight*(1-s*sway)-(talk?.26*(1+sin(t*5)):0)
   if(can){
    // Lower the leading hand enough to clear the cheek on a fast stride.
    if(gait.run)arm.rotation.x+=.33*max(0,drive)
    can.rotation.x=-arm.rotation.x-wrist.rotation.x+.33+1.95*dip
    can.rotation.z=-arm.rotation.z+.14
   }
  }
  if(cop)mist.forEach((steam,i)=>steam.position.x=3*sin(t*4+i))
  else mist.forEach((dot,i)=>{
   dot.visible=!!corner?.spray
   if(dot.visible){
    const r=(t*3+i*.43)%1
    dot.position.set(sin(i*3)*r*12,34+60*r,cos(i*4)*r*12)
   }
  })
 }
 return (t,active)=>{
  for(const [m,mask] of hidden)m.layers.mask=mask
  hidden.clear()
  for(const role of ['artist','cop']){
   for(let i=0;i<used[role];i++)pool[role][i].root.visible=false
   used[role]=0
  }
  if(!active||INTERIOR.on)return false
  const corner=globalThis.INTRO?.cornerCast?.()
  if(corner){pose(corner[0],'cop',t);pose(corner[1],'artist',t)}
  function neighbor(m){
   const role=m.userData.neighborRole
   if(role==='artist'||role==='cop')pose(m,role,t)
  }
  for(const walker of sidewalkPeople)neighbor(walker.m)
  for(const m of placed3)neighbor(m)
  return hidden.size>0
 }
})()
