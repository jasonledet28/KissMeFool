// From workspace: node Mac/check-graffiti-kid.cjs [runtime.js] [bundles.json]
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js')
const worlds=[]
class Scene extends T.Scene {constructor(){super();worlds.push(this)}}
const context=vm.createContext({THREE:{...T,Scene},cam:new T.PerspectiveCamera(),scene:new T.Scene(),
 console:{warn:(...args)=>{throw args.at(-1)}},INTERIOR:{on:false},INTRO:{},sidewalkPeople:[],people:[],
 shoeRoot:new T.Group(),state:'play',now:0})
context.window=context
context.cam.position.set(0,1,5)
const r=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/runtime.js','utf8'),start=r.lastIndexOf('window.makeOpeningCast=')
assert(start>=0)
vm.runInContext(r.slice(start),context)
const pass=context.makeOpeningCast()
const actor=new T.Group(),v=new T.Vector3()
context.scene.add(actor)
pass.placed3.push(actor)
const b=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8'))[0]:{settings:{}}
// Measure visible vertices in world space, including the cap and soles.
// Explicit heights still describe a Parts canvas, including its margins.
function standHeight(actorHeight){
 actor.userData={neighborRole:'artist',act:'Rest',hx:0,hz:1,actorHeight}
 // A changed placement needs a fresh 12 Hz exposure in the game renderer.
 context.now+=1/12
 pass.sync()
 const root=worlds.map(scene=>scene.getObjectByName('Graffiti Kid')).find(Boolean)
 assert(root?.visible)
 root.updateWorldMatrix(true,true)
 const box=new T.Box3()
 root.traverseVisible(mesh=>{
  const p=mesh.geometry?.attributes.position
  if(p)for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld))
 })
 assert(Math.abs(box.min.y)<1e-5,'Stand sole moved off the street')
 return box.max.y-box.min.y
}
assert(Math.abs(standHeight()-1)<1e-5,'Street Stand must be one world unit')
assert(Math.abs(standHeight(1.85)-1.85*1.35*1.4*213.25/480)<1e-5,'Saved height overridden')
// Inspect every authored pose below, including phases between game exposures.
context.review=true
const samples=120
const lengths=new Map()
const axis=new T.Vector3(),local=new T.Vector3()
for(const act of ['Walk','Run']){
 let maxAnkle=0,minBend=Infinity,pen=0,minGap=Infinity,knee=Infinity,inner=Infinity,contact=0,flight=0
 for(let dir=0;dir<8;dir++){
  const u=actor.userData={neighborRole:'artist',act,hx:Math.sin(dir*Math.PI/4),hz:Math.cos(dir*Math.PI/4),castMotion:b.byView?.[act]?.[dir]??b.settings[act]}
  let airborne=0
  for(let i=0;i<samples;i++){
   u.phase=i/samples
   context.now+=1/samples
   pass.sync()
   const root=worlds.map(scene=>scene.getObjectByName('Graffiti Kid')).find(Boolean)
   assert(root?.visible)
   root.updateMatrixWorld(true)
   const body=root.children[0],q=body.quaternion.clone().invert()
   const shoes=root.children.filter(o=>/high-top$/i.test(o.name))
   assert.equal(shoes.length,2)
   let low=Infinity
   for(const shoe of shoes){
    const index=root.children.indexOf(shoe),joint=root.children[index+3],cuff=root.children[index+4]
    assert(joint.geometry.type==='SphereGeometry'&&cuff.geometry.type==='SphereGeometry')
    // A planted sole alone cannot catch a stretching shin or an
    // ankle that hinges above the canvas. Measure the actual rods.
    const thigh=root.children[index+1],shin=root.children[index+2]
    for(const link of [thigh,shin]){
     if(!lengths.has(link))lengths.set(link,link.scale.y)
     assert(Math.abs(link.scale.y-lengths.get(link))<1e-5,act+' leg length changed')
     axis.set(0,1,0).applyQuaternion(link.quaternion)
     local.copy(link.position).addScaledVector(axis,(link===shin?-1:1)*link.scale.y/2)
     assert(local.distanceTo(joint.position)<1e-5,act+' disconnected knee')
    }
    const pivot=local.copy(shin.position).addScaledVector(axis,shin.scale.y/2)
    const inverse=shoe.quaternion.clone().invert()
    pivot.sub(cuff.position).applyQuaternion(inverse)
    assert(pivot.y < -2 && pivot.y > -13 && Math.hypot(pivot.x,pivot.z)<4,act+' ankle outside high-top')
    const shinPitch=Math.atan2(-axis.z,-axis.y)
    const angle=axis.applyQuaternion(inverse).angleTo(v.set(0,-1,0))
    maxAnkle=Math.max(maxAnkle,angle*180/Math.PI)
    axis.set(0,1,0).applyQuaternion(thigh.quaternion)
    minBend=Math.min(minBend,(shinPitch-Math.atan2(-axis.z,-axis.y))*180/Math.PI)
    const side=Math.sign(shoe.position.x)
    const kp=joint.position.clone().sub(cuff.position).applyQuaternion(shoe.quaternion.clone().invert())
    knee=Math.min(knee,kp.y)
    shoe.traverseVisible(m=>{
     if(!m.isMesh)return
     const a=m.geometry.attributes.position,mat=root.matrixWorld.clone().invert().multiply(m.matrixWorld)
     for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j).applyMatrix4(mat)
      low=Math.min(low,v.y);inner=Math.min(inner,v.x*side)
      v.sub(body.position).applyQuaternion(q)
      // Conservative cylindrical envelope around the tapered shorts.
      if(v.x**2+(v.z/.72)**2<35**2)minGap=Math.min(minGap,-v.y-10)
     }
    })
   }
   pen=Math.min(low,pen)
   if(low<.0001)contact++;else {flight++;airborne++}
  }
  assert(act==='Walk'?airborne===0:airborne>.10*samples&&airborne<.32*samples,act+' flight '+dir+' '+airborne)
 }
 console.log({act,pen,minGap,knee,inner,contact,flight,minBend,maxAnkle})
 assert(minBend>=0&&maxAnkle<31,act+" knee reversed or shin broke away from the collar")
 assert(pen>-1e-6&&minGap>0&&knee>0&&inner>0)
}
// Interrupt each gesture at every frame. Resetting its clock on exit
// used to snap the free hand to the hip instead of finishing its arc.
const body=worlds.map(scene=>scene.getObjectByName('Graffiti Kid')).find(Boolean).children[0]
const hand=body.getObjectByName('Free hand')
const grip=body.getObjectByName('Spray grip')
const can=body.getObjectByName('Spray can')
assert(hand&&grip&&can)
for(const act of ['Talk','Wave']){
 let worst=0
 for(let stop=1;stop<=48;stop++){
  const u=actor.userData={neighborRole:'artist',act,hx:0,hz:1,castMotion:b.settings[act]}
  for(let i=0;i<stop;i++){context.now+=1/24;pass.sync()}
  v.copy(hand.position)
  u.act='Idle'
  context.now+=1/24
  pass.sync()
  worst=Math.max(worst,v.distanceTo(hand.position))
 }
 console.log(act,'maximum wrist travel on exit',worst)
 assert(worst>0&&worst<22,act+' wrist moved more than a forearm length in one frame')
}

// Check the fingertips in each ear's unit sphere, including the inward
// part of Wave. Measure the can in wrist space to catch a sliding grip.
const ears=['Left ear','Right ear'].map(name=>body.getObjectByName(name))
const palm=hand.children[0].children[0],points=palm.geometry.attributes.position
const localToEar=new T.Matrix4()
let clearance=Infinity
for(const act of ['Wave','Talk','Walk','Run']){
 for(let dir=0;dir<8;dir++){
  const u=actor.userData={neighborRole:'artist',act,hx:Math.sin(dir*Math.PI/4),hz:Math.cos(dir*Math.PI/4),
   castMotion:b.byView?.[act]?.[dir]??b.settings[act]}
  for(let i=0;i<96;i++){
   u.phase=i/96
   context.now+=1/24
   pass.sync()
   body.updateWorldMatrix(true,true)
   v.copy(can.position).sub(grip.position).applyQuaternion(grip.quaternion.clone().invert())
   assert(Math.hypot(v.x,v.y+1,v.z-14)<1e-5,act+' can slipped')
   if(act!=='Wave')continue
   for(const ear of ears)if(ear.visible){
    localToEar.copy(ear.matrixWorld).invert().multiply(palm.matrixWorld)
    for(let k=0;k<points.count;k++){
     v.fromBufferAttribute(points,k).applyMatrix4(localToEar)
     clearance=Math.min(clearance,v.lengthSq())
    }
   }
  }
 }
}
assert(Number.isFinite(clearance)&&clearance>1,'Wave touched ear')
console.log('Grip registered, Wave cleared ears in eight directions')
