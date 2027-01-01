// The same street meshes used by the player. Keep the heading in world space,
// independently of the eight views used to draw the rider's face.
const residentRides=new WeakMap()
function poseResidentRide(card,act,who,id,hx,hz,phase,span){
 const kind=({Bicycle:'bike',Skateboard:'skate',Scooter:'scooter'})[act]
 let model=residentRides.get(card)
 if(!kind){if(model)model.visible=false;return}
 if(!model){
  const variant=card.parent.userData.design?.variant??(id%3)
  const options={tone:window.roomTone,ridePedals:true,bikeStyle:variant,print:variant}
  if(kind==='scooter')options.paint=['#ffbf24','#56bcb1','#e65a50'][variant]
  if(kind==='skate'&&variant)options.wheel=variant===1?'#fff2ce':'#56bcb1'
  model=streetModel3(THREE,kind,options)
  model.name='Resident '+kind
  detailControl.sync(model)
  card.parent.add(model)
  card.addEventListener('removed',()=>model.parent?.remove(model))
  residentRides.set(card,model)
  // The cast renderer has its own scope. Share the actual grip and
  // pedal transforms without serializing another vehicle with the rider.
  Object.defineProperty(card.userData,'rideModel3',{value:model,configurable:true})
 }
 // The game can display a fitted rider before the fallback card decodes.
 model.visible=card.visible&&(card.material.visible||!!(card.userData.modelRole3&&window.openingCast?.inGame()))
 const yaw=Math.atan2(-hz,hx)
 model.rotation.y=yaw
 model.scale.setScalar(window.labRig.riderScale(act,who)*card.scale.y/span)
 for(const {arm,pad,s} of model.userData.pedals||[]){
  const a=-phase*Math.PI*2
  arm.rotation.z=a-Math.atan2(6,7)
  pad.position.set(s*Math.cos(a)*Math.sqrt(85),24+s*Math.sin(a)*Math.sqrt(85),s*11)
 }
}
// Use finer heading increments near the camera to keep hands on the grips
// between changes of the head artwork. Limit the number of cached drawings.
function riderView(u,dx,dz,dir){
 const angle=Math.acos(clamp(((u.hx||0)*dx+(u.hz||0)*dz)/(Math.hypot(dx,dz)||1),-1,1))
 return Math.round(angle*12/Math.PI)
}

// One draw call and one texture for both planes. Only the near leg crosses
// the bicycle frame. Keep the hip attached at the depth of the shirt.
let pedalCard
function pedalGeometry(){
 if(pedalCard)return pedalCard
 const g=pedalCard=new THREE.BufferGeometry()
 const xy=[],uv=[],idx=[]
 function quad(x0,x1,y0,y1,u0,u1,z0,z1){
  const n=xy.length/3
  xy.push(x0,y0,z0,x1,y0,z0,x0,y1,z1,x1,y1,z1)
  uv.push(u0,y0+.08,u1,y0+.08,u0,y1+.08,u1,y1+.08)
  idx.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 quad(-.5,.5,-.08,.92,0,400/560,0,0)
 quad(-.2,.2,-.08,.18,400/560,1,.052,.052)
 quad(-.2,.2,.18,.36,400/560,1,.052,0)
 g.setAttribute('position',new THREE.Float32BufferAttribute(xy,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 return g
}
