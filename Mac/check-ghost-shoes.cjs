// Run against the packaged opening. Sweep heading independently of phase:
// an orbit tied to one cycle can miss the toe crossing at the rear quarter.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),T=require('./Game/three.min.js')
const source=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/runtime.js','utf8')
const m=new T.Sprite(),ctx=vm.createContext({THREE:T,scene:new T.Scene(),INTERIOR:{on:false},
 INTRO:{},cam:new T.PerspectiveCamera(),sidewalkPeople:[],people:[{ch:5,m}]})
ctx.window=ctx
ctx.scene.add(m)
ctx.cam.position.set(0,1.1,5)
const start=source.lastIndexOf('window.makeOpeningCast=')
assert(start>=0,'Missing opening cast')
const {ghost,syncCast,ghostPose,faceGhostCrown}=vm.runInContext(source.slice(start).replace('return rendererPass','return {ghost,syncCast,ghostPose,faceGhostCrown}')+'\nwindow.makeOpeningCast()',ctx)
const boots=ghost.body.children.filter(o=>/high-top$/.test(o.name))
assert.equal(boots.length,2)
// A separating plane between the shells, soles and laces proves clearance
// even when the shoes overlap in the camera projection.
const point=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
function extent(boot,sign){
 let edge=-Infinity
 boot.traverseVisible(mesh=>{
  if(!mesh.isMesh)return
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
   edge=Math.max(edge,sign*axis.dot(point))
  }
 })
 return sign*edge
}
const heels=boots.map(()=>new T.Vector3()),forward=new T.Vector3()
let samples=0,minGap=Infinity
for(const act of ['Idle','Walk','Run','Talk','Float','Hop','Wave'])for(let i=0;i<48;i++){
 const reference=boots.map(()=>new T.Vector3())
 for(let deg=0;deg<360;deg+=3){
  const yaw=deg*Math.PI/180
  Object.assign(m.userData,{act,hx:Math.sin(yaw),hz:Math.cos(yaw),phase:i/48})
  syncCast(i/24,0,true,true)
  ghost.root.updateMatrixWorld(true)
  assert(ghost.root.visible)
  const pose=act+' '+deg+'° '+i+'/48'
  forward.set(m.userData.hx,0,m.userData.hz)
  for(const [j,boot] of boots.entries()){
   // Track a heel and the toe direction in world space. Both must
   // follow the character's heading, even at rear quarters (F1102).
   heels[j].set(0,4,-14.4).applyMatrix4(boot.matrixWorld)
   point.set(0,0,1).transformDirection(boot.matrixWorld)
   // Only the greeting sneaker waves off axis.
   const waving=act==='Wave'&&j===1
   assert(point.dot(forward)>(waving ? .72 : .94),'Toe turned away from heading at '+pose)
   if(!deg)reference[j].copy(heels[j]).sub(ghost.root.position)
   point.copy(reference[j]).applyAxisAngle(up,yaw).add(ghost.root.position)
   assert(point.distanceTo(heels[j])<1e-6,'Heel shifted with view at '+pose)
  }
  axis.subVectors(heels[1],heels[0]).normalize()
  const gap=extent(boots[1],-1)-extent(boots[0],1)
  minGap=Math.min(minGap,gap)
  assert(gap>1e-6,'Check shoe clearance at '+pose+' gap '+gap)
  samples++
 }
}
assert.equal(samples,7*48*120)
console.log('Ghost high-tops clear and follow heading in',samples,'poses. Minimum separating gap',minGap)

// The opening used to float while the editor planted the same sneakers.
// Exercise the review signature independently, including zero gait tilt.
for(const act of ['Idle','Walk','Run','Float','Talk','Hop','Wave']){
 const sheet=ghost.body.getObjectByName('Patched sheet')
 for(let i=0;i<48;i++){
  ghostPose({userData:{actorHeight:1.85,act,phase:i/48,castMotion:{tilt:0}}},i/24)
  ghost.body.updateMatrixWorld(true)
  if(act==='Run')assert(sheet.rotation.x>.1,'Run lost its forward lean')
  for(const boot of boots){
   const points=boot.children[0].geometry.attributes.position
   for(let j=0;j<points.count;j++){
    point.fromBufferAttribute(points,j).applyMatrix4(boot.matrix)
    assert(point.y>0,act+' touched the floor at '+i+'/48')
   }
  }
 }
}
console.log('Ghost stays airborne in every moving review pose.')

// Orbit independently while the pose is held. Only the crown face may turn.
const socket=ghost.beatRig.crown,cap=socket.getObjectByName('Crown face')
for(const camera of [new T.PerspectiveCamera(),new T.OrthographicCamera()]){
 ctx.cam=camera
 for(const act of ['Idle','Walk','Run','Talk','Float','Hop','Wave']){
  ghostPose({userData:{actorHeight:1.85,act,phase:.35,castMotion:{tilt:0}}},.35)
  const anchor=socket.getWorldPosition(new T.Vector3())
  const pose=socket.getWorldQuaternion(new T.Quaternion())
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   camera.position.set(5*Math.sin(a),2+Math.sin(3*a),5*Math.cos(a))
   camera.lookAt(0,1,0)
   faceGhostCrown()
   const normal=new T.Vector3(0,0,1).applyQuaternion(cap.getWorldQuaternion(new T.Quaternion()))
   const aim=camera.isOrthographicCamera?camera.getWorldDirection(new T.Vector3()).negate():
    camera.position.clone().sub(cap.getWorldPosition(new T.Vector3())).normalize()
   assert(Math.abs(normal.dot(aim)-Math.cos(.21))<1e-6,'Crown lost its viewing angle')
   assert(socket.getWorldPosition(point).distanceTo(anchor)<1e-7,'Crown socket moved')
   assert(pose.angleTo(socket.getWorldQuaternion(new T.Quaternion()))<1e-6,'Camera changed the pose')
  }
 }
}
console.log('Ghost crown held its tilt and socket through both camera orbits.')
