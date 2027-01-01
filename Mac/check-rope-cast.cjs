// Exercise the shipped game ribbon and the modeled actors together.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const THREE=require('./Game/three.min.js')
const dir=process.argv[2]||'Scribble Animator.app/Contents/Resources'
const html=fs.readFileSync(dir+'/Park.html','utf8'),runtime=fs.readFileSync(dir+'/runtime.js','utf8')
const rope=html.slice(html.indexOf('const ROPE={len:'),html.indexOf('// Reserve the home tree',html.indexOf('const ROPE={len:')))
const cast=runtime.slice(runtime.lastIndexOf('window.makeOpeningCast='))
 .replace('return rendererPass','return {...rendererPass,world,syncRope3}')
 .replace('const actor=actors[i]','window.actors=actors;const actor=actors[i]')
for(const hz of [30,60,120]){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,844/390,.1,120),flat=()=>0
 const mice=[33,34,36].map(ch=>({ch,col:{},m:new THREE.Group()}))
 for(const {m} of mice){scene.add(m);m.material={visible:true}}
 const w={THREE,scene,cam,TAU:Math.PI*2,BALL_R:.015,INTRO:{first:false},INTERIOR:{on:false},
  state:'play',P:{x:0,z:0,y:.015,grounded:true},sidewalkPeople:[],people:[],lookYaw:0,lookPitch:0,
  document:{getElementById:()=>({children:[{},{}],style:{},querySelectorAll:()=>[]})},
  closeTalk:flat,innerWidth:844,innerHeight:390,surfaceY:flat,H:flat,talkingWith:flat,
  streetInView:()=>true,walkable:()=>true,CHAR_SCALE:1.2,CEM_MOUSE_SCALE:.36,SCH_CX:0,CEMETERY_MICE:mice}
 w.window=w
 vm.runInNewContext(rope+'\n'+cast+'\nthis.R=ROPE;this.openingCast=window.makeOpeningCast()',w)
 const {R,openingCast:c}=w,p=new THREE.Vector3(),q=p.clone()
 w.startRopeDemo()
 let peak=0
 for(let n=0;n<hz*3;n++){
  cam.position.set(R.c.x+4*Math.sin(n/hz),1,R.c.z+4*Math.cos(n/hz))
  for(const h of R.hs)h.m.userData.current={grip:new THREE.Vector3(9,n,9)}
  w.ropeFrame(1/hz)
  const anchors=R.hs.map(h=>c.ropeGrip3(h,R.ph))
  assert(c.syncRope3(n/hz,true))
  c.world.updateMatrixWorld(true)
  const pos=R.mesh.geometry.attributes.position
  for(const [i,h] of R.hs.entries()){
   const actor=w.actors[i],hand=actor.hands.find(a=>a.side===-h.side).hand
   p.fromBufferAttribute(pos,i*64).lerp(q.fromBufferAttribute(pos,i*64+1),.5)
   assert(p.distanceTo(hand.getWorldPosition(q))<1e-6)
   assert(p.distanceTo(q.fromArray(anchors[i]))<1e-6)
   for(const {foot} of actor.feet)assert(Math.abs(foot.position.y)<1e-6)
  }
  assert(w.actors[2].root.visible)
  peak=Math.max(peak,Math.min(...w.actors[2].feet.map(f=>f.foot.position.y)))
  c.syncRope3(n/hz,false)
  assert(mice.every(h=>h.m.layers.mask))
 }
 assert(peak>45)
 // A distant camera no longer sends the rope back to a flat drawing.
 cam.position.y=50
 assert(c.ropeGrip3(R.hs[0],R.ph))
 assert(c.syncRope3(4,true))
 assert(R.hs.every(h=>h.m.layers.mask===0))
 c.syncRope3(4,false)
 R.hs[0].m.visible=false
 assert.equal(c.ropeGrip3(R.hs[0],R.ph),null)
 w.labEditing=true
 assert.equal(c.inGame(),false)
 console.log(hz+' Hz: both grips, planted feet, jump, source restoration, distant model and hidden holder passed')
}
