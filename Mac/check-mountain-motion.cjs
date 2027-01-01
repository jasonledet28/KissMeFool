// Run with the packaged runtime. Use actual meshes and the placement clock,
// including stationary gestures that receive no externally advanced stride.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),T=require('./Game/three.min.js')
const src=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/runtime.js','utf8')
// Sample each authored phase in review mode. The street's 12 Hz hold can
// otherwise skip the entire flight interval and repeat a previous blink.
const ctx=vm.createContext({review:true,THREE:T,scene:new T.Scene(),cam:new T.PerspectiveCamera(),
 INTERIOR:{on:false},INTRO:{},sidewalkPeople:[],people:[]})
ctx.window=ctx
ctx.cam.position.set(0,1.1,5)
const start=src.lastIndexOf('window.makeOpeningCast=')
assert(start>=0,'Opening cast unavailable')
// F1300. A projected hem depth hid the near shin behind the sidewalk.
const castPass=src.slice(start).match(/if\(castHeight>0\.\)\s*\{([^{}]*castInk\(a\.a,z\)[^{}]*)\}/)
assert(castPass && /gl_FragDepthEXT\s*=\s*z0;/.test(castPass[1]),'Cast must preserve visible fragment depth')
const {mt,syncCast,placed3}=vm.runInContext(src.slice(start).replace('return rendererPass','return {mt,syncCast,placed3}')+'\nwindow.makeOpeningCast()',ctx)
const sprite=new T.Sprite(),parent=new T.Group()
ctx.scene.add(parent)
parent.add(sprite)
placed3.push(sprite)
const boots=[]
mt.body.traverse(o=>{if(/high-top$/i.test(o.name))boots.push(o)})
assert.equal(boots.length,2)
boots.sort((a,b)=>a.position.x-b.position.x)
const inv=new T.Matrix4(),local=new T.Matrix4(),point=new T.Vector3()
function bounds(mesh){
 const box=new T.Box3(),pos=mesh.geometry.attributes.position
 local.multiplyMatrices(inv,mesh.matrixWorld)
 for(let i=0;i<pos.count;i++)box.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(local))
 return box
}
const links=mt.body.children.filter(o=>o.name==='Footing').map(foot=>
 foot.children.filter(o=>o.geometry?.type==='CylinderGeometry'))
assert.equal(links.length,2)
// F1144. Project the posed ridge alone so a leg cannot fill in
// a missing notch. Sample both slopes, all five tips and four valleys.
const skin=mt.body.getObjectByName('Ridge').children.find(o=>o.isGroup).children[0].children[0]
const profile=new Float64Array(9)
function checkHem(axis,pose){
 profile.fill(Infinity)
 const pos=skin.geometry.attributes.position
 local.multiplyMatrices(inv,skin.matrixWorld)
 // A leaning cone has unequal projected half-widths. Sample each side
 // from the lowest tip to its actual corner instead of a fixed box.
 let left=0,right=0
 for(let i=0;i<pos.count;i++){
  const x=point.fromBufferAttribute(pos,i).applyMatrix4(local)[axis]
  left=Math.max(left,-x)
  right=Math.max(right,x)
 }
 for(let i=0;i<pos.count;i++){
  point.fromBufferAttribute(pos,i).applyMatrix4(local)
  const offset=point[axis]/(point[axis]<0?left:right)*4
  const lane=Math.round(offset)
  if(Math.abs(lane)<=4&&Math.abs(lane-offset)<.10)
   profile[lane+4]=Math.min(profile[lane+4],point.y)
 }
 for(let k=1;k<9;k+=2){
  const cut=profile[k]-Math.max(profile[k-1],profile[k+1])
  assert(Number.isFinite(cut)&&cut>4,pose+' '+axis+' lost valley '+k+' '+Array.from(profile).map(Math.round))
 }
}
// F1156. At either diagonal, corresponding front and side tips must
// project together. A narrower depth produces two dips at each corner.
function checkQuarterFolds(){
 const pos=skin.geometry.attributes.position
 for(const radius of [37,75]){
  const tips=[]
  for(const axis of ['x','z'])for(const sign of [-1,1]){
   let low=Infinity,reach
   for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i)
    const d=sign*point[axis]
    // Allow the small lateral offset from the leaning center line.
    if(Math.abs(point[axis==='x'?'z':'x'])<.3&&Math.abs(d-radius)<5&&point.y<low){
     low=point.y
     reach=d
    }
   }
   tips.push(reach)
  }
  assert((Math.max(...tips)-Math.min(...tips))*Math.SQRT1_2<1,'Split quarter fold '+tips)
 }
}
checkQuarterFolds()
// F1158. Compare every meridian of the moving cone with a straight
// guide from the outer rim to the last ring before the rounded cap.
const ringSize=skin.geometry.index.array[2]
const positions=skin.geometry.attributes.position
const topRing=positions.count-4*ringSize
const rim=topRing-5*ringSize
const guide=new T.Line3(),nearest=new T.Vector3()
function checkSlopes(pose){
 assert(ringSize>0&&rim>0)
 for(let i=0;i<ringSize;i++){
  guide.start.fromBufferAttribute(positions,rim+i)
  guide.end.fromBufferAttribute(positions,topRing+i)
  assert(guide.start.y<150&&guide.end.y>250,pose+' missing slope endpoints')
  for(let j=rim+ringSize;j<topRing;j+=ringSize){
   point.fromBufferAttribute(positions,j+i)
   guide.closestPointToPoint(point,true,nearest)
   assert(point.distanceTo(nearest)<.05,pose+' bent slope at '+i)
  }
 }
}
function sample(t){
 syncCast(t,0,true,false)
 assert(mt.root.visible)
 mt.root.updateMatrixWorld(true)
 for(const [shin,thigh] of links){
  // The meshes overlap by one unit at a joint.
  for(const [link,span] of [[shin,43],[thigh,58]])
   assert(Math.abs(link.geometry.parameters.height*link.scale.y-1-span)<.001,'Leg length changed')
 }
 inv.copy(mt.body.matrixWorld).invert()
 const [l,r]=boots.map(boot=>bounds(boot.children[0]))
 assert(!l.intersectsBox(r),'Shoe shells overlap')
 const sole=Math.min(l.min.y,r.min.y)
 assert(sole>-.001,'Sole below pavement')
 return sole
}
for(let i=0;i<8;i++){
 const angle=i*Math.PI/4
 for(const act of ['Rest','Idle','Walk','Run','Wave','Talk']){
  const u=sprite.userData={neighborRole:'mountain',actorHeight:1.35,hx:Math.sin(angle),hz:Math.cos(angle),act,phase:0}
  let flight=0,wave=0
  for(let k=0;k<120;k++){
   if(act==='Walk'||act==='Run')u.phase=k/120
   const t=k/120*(act==='Run'?.5:act==='Wave'?2:act==='Talk'?1.5:act==='Idle'?3:1)
   if(sample(t)>.01)flight++
   if(k%5===0)checkSlopes(act+' '+k)
   if(i===2||i===6)checkHem('z',act+' '+k)
   if(i===0||i===4)checkHem('x',act+' '+k)
   if(act==='Rest'){
    const top=mt.body.getObjectByName('Ridge').children.find(o=>o.isGroup).children[0].children[0]
    assert(Math.abs(bounds(top).max.y-257)<.5,'Stand summit height changed')
    break
   }
   if(act==='Wave')wave=Math.max(wave,boots[1].position.x)
  }
  assert(act==='Run'?flight>10&&flight<38:!flight,act+' support')
  if(act==='Wave')assert(wave>72,'Stationary Wave did not lift the right sneaker')
 }
}
console.log('Mountain · summit, boot separation, sole contact, flight and placed Wave passed in eight views')

for(const from of ['Wave','Walk','Run'])for(const to of ['Talk','Run','Walk']){
 if(from===to)continue
 const u=sprite.userData={neighborRole:'mountain',actorHeight:1.35,hx:1,hz:0,act:from}
 for(let i=0;i<=30;i++){u.phase=i/120;sample(i/60)}
 const before=boots.map(o=>o.position.clone())
 u.act=to
 sample(.5)
 boots.forEach((o,i)=>assert(o.position.distanceTo(before[i])<.001,'Interrupted boot snapped'))
 for(let i=1;i<=18;i++){u.phase+=1/120;sample(.5+i/120)}
}
console.log('Mountain · fixed links and interruption continuity passed')

// The paired lids follow the saved gesture pulse. A closed lid still
// needs enough ink to survive the normal street camera.
const eyes=[]
mt.body.getObjectByName('Ridge').traverse(o=>{if(o.userData.eye)eyes.push(o)})
assert.equal(eyes.length,2)
for(const [act,duration] of Object.entries({Idle:3,Wave:2,Talk:1.5,Rest:1,Walk:1,Run:.5})){
 const blink=['Idle','Wave','Talk'].includes(act)
 const u=sprite.userData={neighborRole:'mountain',actorHeight:1.35,hx:0,hz:1,act}
 for(let k=0;k<=100;k++){
  u.phase=k/100
  sample(u.phase*duration)
  for(const eye of eyes){
   const pos=eye.geometry.attributes.position
   const height=new T.Box3().setFromBufferAttribute(pos).getSize(new T.Vector3()).y*eye.scale.y
   assert(eye.visible&&height>2,act+' lost eye ink')
   if(!blink||k<=63||k>=74)assert(Math.abs(height-18.5)<.01,act+' failed to open')
   if(blink&&k>=67&&k<=69)assert(height<3,act+' missed blink')
  }
 }
}
console.log('Mountain · paired gesture blinks and open travel eyes passed')
