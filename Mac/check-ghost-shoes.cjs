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
const {ghost,syncCast}=vm.runInContext(source.slice(start).replace('return rendererPass','return {ghost,syncCast}')+'\nwindow.makeOpeningCast()',ctx)
const boots=ghost.body.children.filter(o=>/high-top$/.test(o.name))
assert.equal(boots.length,2)
const point=new T.Vector3()
function bounds(boot,box){
 const mesh=boot.children[0],pos=mesh.geometry.attributes.position
 box.makeEmpty()
 for(let i=0;i<pos.count;i++){
  box.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrix).applyMatrix4(boot.matrix))
 }
}
const left=new T.Box3(),right=new T.Box3()
let samples=0
for(const act of ['Idle','Walk','Run','Talk'])for(let deg=-180;deg<180;deg+=3)for(let i=0;i<48;i++){
 const yaw=deg*Math.PI/180
 Object.assign(m.userData,{act,hx:Math.sin(yaw),hz:Math.cos(yaw),phase:i/48})
 syncCast(i/24,0,true,true)
 ghost.root.updateMatrixWorld(true)
 assert(ghost.root.visible)
 bounds(boots[0],left)
 bounds(boots[1],right)
 const pose=act+' '+deg+'° '+i+'/48'
 assert(!left.intersectsBox(right),'Check shoe clearance at '+pose)
 // The visible heel changes sides between the saved front and rear quarters.
 if(Math.abs(deg)===135||Math.abs(deg)===45){
  const rightNear=(deg>0)===(Math.abs(deg)===135)
  assert(rightNear?right.min.z>left.max.z:left.min.z>right.max.z,'Wrong heel in front at '+pose)
 }
 samples++
}
console.log('Ghost high-tops clear in',samples,'poses with saved quarter-view overlap')
