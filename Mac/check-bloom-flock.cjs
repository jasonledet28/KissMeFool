// node Mac/check-bloom-flock.cjs "Scribble Animator.app/Contents/Resources"
// Exercise the packaged actor pass with a disposable stage and shoe anchors.
const assert=require('node:assert/strict'),vm=require('node:vm')
const T=require('./Game/three.min.js'),fs=require('node:fs')
const path=process.argv[2]||'Scribble Animator.app/Contents/Resources'
const game=fs.readFileSync(path+'/runtime.js','utf8')
const scene=new T.Scene(),ctx={THREE:T,scene,INTERIOR:{on:false},INTRO:{},cam:new T.PerspectiveCamera(),
 sidewalkPeople:[],people:[],P:{yaw:0},shoePh:0,shoeWalk:.8,SHOES:[-1,1].map(side=>({side,card:{userData:{card:new T.Group()}}})),
 WARDROBE:{shoeOpening(shoe,v){v.set(shoe.side*.115,.125,0)}}}
ctx.window=ctx
const start=game.lastIndexOf('window.makeOpeningCast=')
assert(start>0)
const src=game.slice(start).replace('return rendererPass','return {syncCast,placed3,world,gran,bird,shoes}')
const {syncCast,placed3,world,gran,bird,shoes}=vm.runInNewContext(src+'\nwindow.makeOpeningCast()',ctx)
shoes.visible=false
const bag=gran.body.getObjectByName('Groceries'),fist=gran.body.getObjectByName('Bag grip')
const wings=[]
bird.body.traverse(obj=>{if(obj.name==='Folded wing')wings.push(obj)})
assert.equal(wings.length,2)
const featherShapes=wings.map(w=>w.children.map(part=>part.geometry))
const handle=new T.Vector3(),grip=new T.Vector3()
// Check the drawn loops too. Correct bag placement alone cannot catch
// a rear loop passing outside the fist as the arm rotates.
const loops=bag.children.filter(o=>o.geometry?.parameters?.radius===1.28)
assert.equal(loops.length,2)
const invGrip=new T.Matrix4(),point=new T.Vector3()
const centers=loops.map(loop=>{
 const {radialSegments:n,tubularSegments:m}=loop.geometry.parameters
 const pos=loop.geometry.attributes.position
 return Array.from({length:m+1},(_,i)=>{
  const center=new T.Vector3()
  for(let j=0;j<n;j++)center.add(point.fromBufferAttribute(pos,i*(n+1)+j))
  return center.multiplyScalar(1/n)
 })
})
function check(){
 world.updateMatrixWorld(true)
 if(gran.root.visible){
  bag.localToWorld(handle.set(0,74,2))
  fist.getWorldPosition(grip)
  assert(handle.distanceTo(grip)<1e-6,'Grocery handles slipped')
  invGrip.copy(fist.matrixWorld).invert()
  loops.forEach((loop,i)=>assert(centers[i].some(center=>{
   point.copy(center).applyMatrix4(loop.matrixWorld).applyMatrix4(invGrip)
   return Math.abs(point.x)<7&&Math.abs(point.y)<6&&Math.abs(point.z)<5
  }),'Grocery loop missed the palm'))
 }
 if(bird.root.visible)wings.forEach((w,i)=>{
  assert.equal(w.children.length,featherShapes[i].length)
  w.children.forEach((part,j)=>assert.equal(part.geometry,featherShapes[i][j]))
  assert(w.scale.equals(new T.Vector3(1,1,1)),'Wing stretched')
 })
 for(const actor of [gran,bird])if(actor.root.visible)actor.body.traverseVisible(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
 })
}
for(const role of ['bloom','pigeon']){
 const g=new T.Group(),m=new T.Group()
 g.add(m);scene.add(g);placed3.push(m)
 m.userData={neighborRole:role,actorHeight:1.85}
}
let time=0
for(const act of ['Rest','Idle','Walk','Run','Wave','Talk','Walk','Idle']){
 for(let i=0;i<192;i++){
  const a=Math.PI*i/96
  for(const obj of placed3)Object.assign(obj.userData,{act,hx:Math.sin(a),hz:Math.cos(a),phase:(i%48)/48})
  syncCast(time+=1/48,1/48,true,false)
  assert(gran.root.visible&&bird.root.visible)
  check()
 }
}
// Preserve the carry angle on a direct gait change, including an
// interruption before the bag has finished turning.
let previousAngle,previousSample,previousAct,lastPose
for(const [act,frames] of [['Walk',20],['Run',6],['Walk',20],['Run',20],['Walk',20]]){
 for(let j=0;j<frames;j++){
  placed3[0].userData.act=act
  syncCast(time+=1/60,1/60,true,false)
  check()
  // The .57 rad carry eases over .22 seconds. Bound the change by
  // the maximum slope of smoothstep, accounting for actual held time.
  const sample=Math.floor(time*12+1e-7)
  if(previousAct!==act||sample!==previousSample){
   if(previousAngle!==undefined)assert(Math.abs(bag.rotation.y-previousAngle)<=.57*1.5*(time-lastPose)/.22+1e-6,'Carry snapped')
   lastPose=time
  }else assert.equal(bag.rotation.y,previousAngle,'Bag moved during a held pose')
  previousSample=sample;previousAct=act
  previousAngle=bag.rotation.y
 }
 if(frames===20)assert(Math.abs(previousAngle-(act==='Walk'?-.08:.49))<1e-6,'Carry did not settle')
}
syncCast(time,0,false)
for(const obj of placed3)assert.equal(obj.layers.mask,1)
placed3.length=0
const m=new T.Group();scene.add(m);ctx.BLOOM={openingBody:m}
const tip=new T.Group(),release=new T.Vector3(.1,1,.2)
for(const phase of ['waiting','ask','decline','hop','walk','out','thanks','toss','waving','depart']){
 for(let j=0;j<=120;j++){
  const u=j/120,age=u*1.2
  ctx.shoePh=u
  const join=phase==='hop'?u:phase==='out'?1-u:phase==='walk'?1:0
  const jump=['hop','out'].includes(phase)?Math.sin(Math.PI*u):0
  tip.position.copy(release)
  m.userData.openingBloom={phase,age,clock:time,join,jump,curbTimeInShot:age,
   x:0,height:.105*join+.53*jump,z:0,askYaw:.2,thanksYaw:-.2,travel:u,departWalking:true,
   tip:phase==='toss'?tip:null,release,windup:.32,flight:.76,
   curbAct:phase==='waiting'?{step:u,lift:jump,head:u,weight:u,swing:.15*u,worry:u}:null}
  syncCast(time+=.01,.01,true,true)
  assert(gran.root.visible);check()
  assert(tip.position.toArray().every(Number.isFinite))
  if(age>=1.08)assert(tip.position.equals(release))
 }
}
console.log('Bloom grip, toss correction, placed turns and rigid Pigeon wings passed, 1,536 placed and 1,210 crossing samples.')
