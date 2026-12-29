// Exercise the moving panels in the same coordinate frame as the room artwork.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const file=process.argv[2],html=file?fs.readFileSync(file,'utf8'):read('Game/neighborhood.html')
const runtime=file&&fs.readFileSync(path.join(path.dirname(file),'runtime.js'),'utf8')
const film=read('cinema.js'),ink=read('ink3d.js'),interiors=read('interiors.js')
if(runtime)for(const src of [film,ink,interiors])assert(runtime.includes(src),'Missing room source in runtime')
const labels=new Set()
const g=new Proxy({fillText:t=>labels.add(t),createLinearGradient:()=>({addColorStop(){}})},{get:(a,k)=>a[k]??(()=>{})})
const O=new THREE.Vector3(5000,0,5000),P={grounded:true},cam=new THREE.PerspectiveCamera()
const I={on:true,O,rooms:{},scene:new THREE.Scene()},exits=[]
const world={THREE,cam,P,INTERIOR:I,forwardStride:0,talk:null,state:'play',P2:{welcomePending:()=>false},
 clamp:THREE.MathUtils.clamp,Path2D:class {},document:{createElement:()=>({getContext:()=>g})},
 leaveRoom(){exits.push(I.roomKey)},streetKit:{skateParts:{},defs:{treehouse:{}}}}
world.window=world
function part(a,b){
 const i=html.indexOf(a),j=html.indexOf(b,i)
 assert(i>=0&&j>i,a);return html.slice(i,j)
}
vm.runInNewContext([interiors,film,ink,part('const ROOMKIT=','// the ink iris:'),
 part('function interiorStep()', '// doors on the map'), 'this.spec=roomPanels'].join('\n'),world)
const cinema=world.roomGet('cinema')
assert.equal(cinema,world.roomGet('cinema'))
assert.equal(cinema.blocks.length,8)
assert.equal(cinema.group.children.filter(c=>c.name.startsWith('Velvet seats ')).length,8)
for(const [x,,x1] of cinema.blocks)assert(x>.9||x1<-.9,'Blocked center aisle')
const screen=cinema.group.getObjectByName('A Pigeon on the Roof').material.map
assert(['A PIGEON','ON THE','ROOF'].every(l=>labels.has(l)))
cam.position.copy(O);P.x=O.x;P.z=O.z
let v=screen.version
for(let i=0;i<60;i++)cinema.cutaway(1/60)
assert(Math.abs(screen.version-v-12)<=1,'Projection rate')
const frame=()=>world.tickRoomDoors(1/60)
for(const [key,[w,h,hinge]] of Object.entries(world.spec)){
 const plaza=key==='museumPlaza',side=key==='treehouse'
 const R=key==='cinema'?cinema:key==='parlour'?world.roomGet(key):{
  w:8,d:8,door:{side:side?'+x':'+z',c:0,hw:1},blocks:[],half:{x:3.65,z:3.65},
  [plaza?'entry':'doorMesh']:new THREE.Mesh(new THREE.PlaneGeometry(8,4),new THREE.MeshBasicMaterial())}
 if(!R.portal)world.fitRoomDoor(R,key)
 const site=R.portal
 assert.equal(site.leaves.length,hinge==='pair'?2:1,key)
 I.room=R;I.roomKey=key
 world.forwardStride=0;P.x=O.x;P.z=O.z;frame()
 assert.equal(site.ajar,0)
 P.x+=side?R.half.x:0;P.z+=side?0:plaza?-R.half.z:R.half.z
 P.yaw=side?-Math.PI/2:plaza?0:Math.PI
 world.talk={};frame();assert.equal(site.ajar,0);world.talk=null
 for(let j=0;j<24;j++)frame()
 assert(site.frame.visible&&site.ajar===1,key)
 for(const pivot of site.leaves){
  assert.equal(Math.abs(pivot.rotation.y),.47)
  const leaf=pivot.children[0],uv=leaf.geometry.attributes.uv
  assert.equal(leaf.geometry.parameters.width,w/site.leaves.length)
  assert.equal(leaf.geometry.parameters.height,h)
  assert(uv.array.every(n=>n>=0&&n<=1),key+' clipped panel')
 }
 if(!plaza){
  const count=exits.length
  world.interiorStep();assert.equal(exits.length,count)
  world.forwardStride=1;P.yaw+=Math.PI
  world.interiorStep();assert.equal(exits.length,count)
  P.yaw-=Math.PI;world.interiorStep();assert.equal(exits.length,count+1,key)
 }
 site.entering=I.busy=true
 for(let j=0;j<21;j++)frame()
 assert(Math.abs(site.leaves[0].rotation.y)>1.25)
 // The leaf stays between the glimpse and the opening, never in the stride.
 site.frame.updateWorldMatrix(true,true)
 for(const p of site.leaves){
  const bounds=new THREE.Box3().setFromObject(p).applyMatrix4(site.frame.matrixWorld.clone().invert())
  assert(bounds.min.z>0&&bounds.max.z<.1,key+' swung into the aisle')
 }
 I.busy=false;P.x=O.x;P.z=O.z
 for(let j=0;j<24;j++)frame()
 assert(!site.ajar&&!site.swing&&!site.frame.visible)
}
const home=world.streetModel3(THREE,'treehouse'),leaf=home.getObjectByName('Treehouse door')
assert(leaf.children.length>=4)
const site={leaves:[leaf]}
world.streetDoor(site,true,.4);assert.equal(leaf.rotation.y,-.47)
world.streetDoor(site,false,.4);assert.equal(Math.abs(leaf.rotation.y),0)
console.log('Interior doors passed · '+Object.keys(world.spec).length+' panel fits, thresholds, closure, treehouse hinge, cinema aisle and 12 fps projection')
