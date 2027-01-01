// Run with node Mac/check-interior-memory.cjs. Uses the real game helpers and
// disposal events, without opening a saved scene or touching device storage.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const html=read('Game/neighborhood.html')
const kit=html.slice(html.indexOf('const ROOMKIT='),html.indexOf('const ROOM_DEFS='))
function setup(mobile){
 const I={scene:new THREE.Scene(),rooms:{},on:false}
 const world={THREE,INTERIOR:I,lacesDeviceFamily:mobile?'iPhone':undefined,
  document:{createElement:()=>({getContext:()=>({save(){},scale(){},restore(){}})})}}
 vm.runInNewContext(kit+';globalThis.kit=ROOMKIT',world)
 return world
}
const desktop=setup(false),phone=setup(true),I=phone.INTERIOR
for(const world of [desktop,phone]){
 const {image}=world.kit.tex(26,10.8,({W,H})=>assert.deepEqual([W,H],[2860,1188]))
 if(world===desktop)assert.equal(image.width,2860)
 else assert(image.width<=1536&&image.width*image.height<=524288)
 assert.equal(world.kit.tex(2,2,()=>{}).image.width,220)
}
const actorPlane=new THREE.PlaneGeometry(),atlas=new THREE.Texture()
let shared=0,removed=0,freed=0
for(const part of [actorPlane,atlas])part.addEventListener('dispose',()=>shared++)
const create=key=>{
 const group=new THREE.Group(),map=phone.kit.tex(6,7,()=>{})
 const tile=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({map}))
 for(const part of [map,tile.geometry,tile.material])part.addEventListener('dispose',()=>freed++)
 group.add(tile,tile.clone())
 I.scene.add(group)
 return I.rooms[key]={group,map}
}
const home=create('treehouse')
for(let n=0;n<4;n++){
 const station=create('subway'),car=create('royalCar')
 const sprite=new THREE.Mesh(actorPlane,new THREE.MeshBasicMaterial({map:atlas}))
 sprite.userData.royalCrew=1
 sprite.addEventListener('removed',()=>removed++)
 car.group.add(sprite)
 I.on=true;I.room=station;I.roomKey='subway'
 phone.releaseStreetRooms()
 assert.equal(I.rooms.royalCar,car)
 I.on=false;phone.releaseStreetRooms()
 assert.equal(freed,6*(n+1))
 assert.equal(removed,n+1);assert.equal(shared,0)
 assert.equal(station.map.image.width,0);assert.equal(car.map.image.height,0)
 assert.equal(I.room,null);assert.deepEqual(Object.keys(I.rooms),['treehouse'])
 assert.equal(I.scene.children.length,1);assert(home.map.image.width>0)
}

const trace=[],noop=()=>{}
const ctx={window:null,INTERIOR:I,P:{x:0,z:0},performance:{now:()=>200},
 AVE_NAMES:['7th Ave'],STREETS:['Carroll'],AVE:[0],SZ:[0],
 PARK_XW:50,BEACH_Z0:40,CEM_Z:30,WEST_FENCE_X:-40,
 ROOM_DEFS:{bagel:{playtestLabel:'SUNUP BAGELS'}},lacesDeviceFamily:'iPhone',
 document:{addEventListener:noop,head:{append:noop},body:{append:noop},
 createElement:()=>({cloneNode:()=>({})})},addEventListener:noop,mapBox:{append:noop},
 playtestDashboard:{record:noop,isOpen:()=>false},
 webkit:{messageHandlers:{lacesLocation:{postMessage:m=>trace.push(m)}}}}
ctx.window=ctx
vm.runInNewContext(read('playtest-hooks.js'),ctx)
const log=ctx.lacesPlaytest
log.start({},'2.18.934');log.ready();log.frame();log.frame()
assert.equal(trace.length,1)
for(const [phase,key,to] of [['entering','subway','Subway Station'],['transfer','royalCar','Royal Express'],
 ['transfer','subway','Subway Station'],['leaving','','7th Ave / Carroll'],['entering','bagel','SUNUP BAGELS']]){
 const previous=trace.at(-1).to
 log.transition(phase,key,{x:0,z:0})
 const event=trace.at(-1)
 assert.equal(event.from,previous);assert.equal(event.to,to);assert.equal(event.phase,phase)
 assert.equal(event.version,'2.18.934')
 I.busy=true;I.on=!!key;I.roomKey=key;log.frame()
 assert.equal(trace.at(-1),event)
 I.busy=false;log.frame();log.frame()
 assert.equal(trace.at(-1).phase,'playing');assert.equal(trace.at(-1).to,to)
}
assert.equal(trace.length,11)
console.log('Interior budgets, repeated subway teardown, shared art and transition checkpoints passed')
