// From workspace: node Mac/check-coffee-cop.cjs [runtime.js] [bundles.json]
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const T=require(require('path').resolve(process.cwd(),'Mac/Game/three.min.js'))
const worlds=[]
class Scene extends T.Scene {constructor(){super();worlds.push(this)}}
const context=vm.createContext({THREE:{...T,Scene},cam:new T.PerspectiveCamera(),scene:new T.Scene(),
 console:{warn:(...args)=>{throw args.at(-1)}},INTERIOR:{on:false},INTRO:{},sidewalkPeople:[],people:[],
 shoeRoot:new T.Group(),state:'play',now:0})
// Measure authored poses at all 120 phases. Holding each pose for the
// game's 12 Hz exposure aliases the short flight interval in Run.
context.review=true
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
const samples=120
const lengths=new Map()
const axis=new T.Vector3(),local=new T.Vector3()
for(const act of ['Idle','Walk','Run','Talk','Wave','Car']){
 let l=Infinity,h=-Infinity,high=-Infinity,minHip=Infinity,maxHip=-Infinity,maxZ=0,maxAnkle=0,minBend=Infinity,pen=0,minGap=Infinity,knee=Infinity,inner=Infinity,contact=0,flight=0
 for(let dir=0;dir<(act==='Car'?16:8);dir++){
  const u=actor.userData={neighborRole:'cop',act,hx:Math.sin(dir*Math.PI/4),hz:Math.cos(dir*Math.PI/4),castMotion:b.byView?.[act]?.[dir]??b.settings[act]}
  let airborne=0
  for(let i=0;i<samples;i++){
   u.phase=i/samples
   if(act==='Car'){
    // Sample both door transitions at each camera bearing.
    const bearing=Math.floor(dir/2)*Math.PI/4
    context.cam.position.set(5*Math.sin(bearing),1,5*Math.cos(bearing))
    const t=dir%2?5.03+.70*i/samples:1.94+1.05*(i+1)/samples
    const ramp=T.MathUtils.smoothstep
    u.corner3={out:ramp(t,1.94,2.99)*(1-ramp(t,5.03,5.73)),turn:ramp(t,4.96,5.54),look:ramp(t,2.75,3.64)*(1-ramp(t,4.92,5.32))}
   }
   context.now+=1/samples
   pass.sync()
   const root=worlds.map(scene=>scene.getObjectByName('Coffee Cop')).find(Boolean)
   assert(root?.visible)
   root.updateMatrixWorld(true)
   const body=root.children[0],q=body.quaternion.clone().invert()
   if(act==='Car'&&dir<2){
    // F1244. The patrol car is 1.986 wide and 1.54 high before the
    // street's 1/1.4 conversion. Include the cap, visor and cup rim.
    const side=1.986/2.8,roof=(1.54*50-7)/70
    const doorZ=side-.39+1.24*u.corner3.out
    const cup=root.getObjectByName('Peaked patrol cap').parent.parent
    cup.traverseVisible(m=>{
     if(!m.isMesh)return
     const p=m.geometry.attributes.position
     for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)
      if(Math.abs(doorZ+v.z)<=side-6/70)
       assert(v.y<roof-.03,'Patrol roof contact at direction '+dir+' sample '+i)
     }
    })
   }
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
    v.copy(thigh.position).addScaledVector(axis,-thigh.scale.y/2).sub(body.position).applyQuaternion(q)
    minHip=Math.min(minHip,v.y);maxHip=Math.max(maxHip,v.y);maxZ=Math.max(maxZ,Math.abs(v.z))
    const side=Math.sign(shoe.position.x)
    assert(Math.abs(shoe.position.x-side*24.48)<1e-4,'Stance width changed')
    assert(Math.abs(thigh.scale.y-38)<1e-5&&Math.abs(shin.scale.y-32)<1e-5,'Unexpected leg proportions')
    assert(v.set(0,40.7,-1.5).applyMatrix4(shoe.matrix).distanceTo(cuff.position)<1e-5,'Ankle lost collar registration')
    if(act==='Idle'&&!dir)assert(Math.abs(cuff.position.y-37)<1,'Unexpected collar height')
    const kp=joint.position.clone().sub(cuff.position).applyQuaternion(shoe.quaternion.clone().invert())
    knee=Math.min(knee,kp.y)
    shoe.traverseVisible(m=>{
     if(!m.isMesh)return
     const a=m.geometry.attributes.position,mat=root.matrixWorld.clone().invert().multiply(m.matrixWorld)
     for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j).applyMatrix4(mat)
      if(!dir&&side===1){l=Math.min(l,v.x);h=Math.max(h,v.x);high=Math.max(high,v.y)}
      low=Math.min(low,v.y);inner=Math.min(inner,v.x*side)
      v.sub(body.position).applyQuaternion(q)
      // Lower envelope of Coffee Cop's trouser seat and belt, in body units.
      const a0=Math.hypot(v.x/39,v.z/29),a1=Math.hypot(v.x/51,v.z/35)
      const a2=Math.hypot(v.x/53,v.z/37),a3=Math.hypot(v.x/57,v.z/39)
      const hem=a0<=1?-16+a0:a1<=1?-15+3*(a0-1)/(a0-a1):a2<=1?-11+a2:a3<=1?-10+2*(a2-1)/(a2-a3):Infinity
      minGap=Math.min(minGap,hem-v.y)
     }
    })
   }
   pen=Math.min(low,pen)
   if(low<.0001)contact++;else {flight++;airborne++}
  }
  assert(act!=='Run'?airborne===0:airborne>.10*samples&&airborne<.32*samples,act+' flight '+dir+' '+airborne)
 }
 console.log({act,pen,minGap,knee,inner,contact,flight,minBend,maxAnkle,minHip,maxHip,maxZ,width:h-l,high})
 assert(minBend>=0&&maxAnkle<31,act+" knee reversed or shin broke away from the collar")
 if(act==='Idle')assert(Math.abs(h-l-46)<2&&Math.abs(high-39)<2,"Front shoe proportions changed")
 assert(pen>-1e-6&&minGap>0&&knee>0&&inner>0)
}

// F1102: a frozen performance must survive a real camera orbit. Varying
// the character heading here would also animate the officer's glance.
const officer=worlds.map(scene=>scene.getObjectByName('Coffee Cop')).find(Boolean)
const hat=officer.getObjectByName('Peaked patrol cap')
assert(hat,'Missing cap')
const seat=hat.parent,cup=seat.parent
const face=cup.children.find(p=>p.children.some(m=>m.scale.x===7.2))
const eyes=face.children.filter(m=>m.scale.x===7.2)
assert.equal(eyes.length,2)
for(const act of ['Rest','Idle','Walk','Run','Talk','Wave']){
 actor.userData={neighborRole:'cop',act,hx:1,hz:0,phase:.36,castMotion:b.settings[act]}
 context.now+=1
 pass.sync()
 officer.updateMatrixWorld(true)
 const frozen=[]
 officer.traverse(m=>frozen.push([m,m.visible,m.matrixWorld.clone()]))
 for(let deg=0;deg<360;deg+=3){
  const a=deg*Math.PI/180
  context.cam.position.set(5*Math.sin(a),1,5*Math.cos(a))
  context.cam.lookAt(0,1,0)
  pass.sync()
  officer.updateMatrixWorld(true)
  for(const [part,visible,matrix] of frozen){
   assert.equal(part.visible,visible,act+' camera toggled a part')
   assert(part.matrixWorld.equals(matrix),act+' camera moved '+part.name)
  }
  assert(eyes.every(eye=>eye.visible&&eye.scale.x===7.2)&&face.visible)
 }
}
// The liquid can move inside the cup, but its perimeter and the cap's
// support stay seated. Measure motion separately from the camera sweep.
const coffee=cup.children.find(o=>o.geometry?.attributes.position.count===15*64)
const points=coffee.geometry.attributes.position
const edge=points.array.slice(0,64*3),pivot=seat.position.clone()
const swell=[],rock=[]
actor.userData={neighborRole:'cop',act:'Walk',hx:1,hz:0}
for(let i=0;i<48;i++){
 context.now+=1/24
 actor.userData.phase=i/48
 pass.sync()
 assert(seat.position.equals(pivot))
 assert.deepEqual(points.array.slice(0,64*3),edge)
 swell.push(points.getY(points.count-1))
 rock.push(seat.rotation.z)
}
assert(Math.max(...swell)-Math.min(...swell)>.2)
assert(Math.max(...rock)-Math.min(...rock)>.01&&Math.max(...rock.map(Math.abs))<.05)
console.log('Frozen orbit, paired eyes, cap pivot and contained ripples passed')
