// Exercise both services on the shared F car using real station meshes.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const src=fs.readFileSync(__dirname+'/interiors.js','utf8')
if(process.argv[2])assert(fs.readFileSync(process.argv[2],'utf8').includes(src))
const room={group:new THREE.Group(),blocks:[],w:26,d:10.8,h:3.8}
const story={},ctx={THREE,window:{},INTERIOR:{O:{x:0}},BLOCK_STORY:story,renderer:{},
 INTRO:{ui:{play(){},hush(){}}},charSprite:()=>new THREE.Group(),rigUpdate(){}}
vm.runInNewContext(src,ctx)
ctx.roomProp=()=>new THREE.Group()
ctx.window.roomArt.station(room,{tex(){},plane(w,h,texture,pos,yaw,pitch=0){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial())
 m.position.set(...pos);m.rotation.set(pitch,yaw,0);room.group.add(m);return m
}})
const {train,returnTrain,royalDoor}=room,rails=room.group.getObjectByName('Royal Express rails')
function check(royal){
 room.group.updateMatrixWorld(true)
 assert.deepEqual(train.scale.toArray(),Array(3).fill(royal?.45:1))
 assert.deepEqual(returnTrain.scale.toArray(),[1,1,1])
 assert.equal(rails.visible,royal)
 if(!royal){assert.equal(train.position.z,-4.4);assert.equal(train.position.y,0);return}
 const center=royalDoor.getWorldPosition(new THREE.Vector3())
 assert(Math.abs(center.z+3.541)<1e-6)
 assert(Math.abs(train.position.y+train.scale.y*.056-.056)<1e-6)
 if(room.boardable){
  assert.equal(center.x,2.5)
  const from=new THREE.Vector3(2.5,.62,-1.5)
  assert(new THREE.Raycaster(from,center.sub(from).normalize()).intersectObject(royalDoor).length)
 }
}
check(false)
story.exploreTrain=true;room.advance(0);check(true);assert(room.boardable)
story.exploreTrain=false;story.trainCalled=true
for(let i=0;i<=540;i++){
 room.advance(1/60);check(true)
 assert.equal(room.boardable,i/60+.001>=8.53)
}
story.trainCalled=false
for(let i=0;i<245;i++)room.advance(1/60)
check(false);assert(!room.boardable)
console.log('Royal Express 45%, door, wheel height, tap ray, invitation, return to F and normal G passed.')
