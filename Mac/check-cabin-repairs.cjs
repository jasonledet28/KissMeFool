// Exercise real repair meshes with disposable player progress.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const T=require('./Game/three.min.js'),read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const scatter=read('fallen-leaves.js'),repair=read('cabin-repairs.js'),art=read('interiors.js'),ink=read('ink3d.js')
if(process.argv[2]){
 const bundle=f=>fs.readFileSync(path.join(process.argv[2],f),'utf8')
 assert(bundle('Park.html').includes(repair)&&bundle('Park.html').includes(scatter))
 const runtime=bundle('runtime.js')
 assert(runtime.includes(art)&&runtime.includes(ink))
}
let saved,step,tap,exterior
function room(){
 const R={w:7,d:7,group:new T.Group(),blocks:[],sill:{visible:true},furnitureGroup:new T.Group()}
 const P={x:0,z:1.2,yaw:0,grounded:true},ST={}
 const shoe={wx:0,wz:0,q:{lift:0},card:{scale:{y:1}}}
 const leafRake={equipped:false}
 const env={THREE:T,leafRake,ST,P,SHOES:[shoe],homeClimb:null,shoeWalk:1,SHOE_PU:.003,INTERIOR:{on:true,roomKey:'treehouse',O:{x:0,z:0},room:R,rooms:{treehouse:R}},inHome:()=>true,state:'play',now:1,
  TREEHOUSE:{m:{userData:{updateShutters(t,done){exterior=done}}}},
  MH:{onStep:f=>step=f,onTap:f=>tap=f,load:()=>structuredClone(saved),save:(key,v)=>{assert.equal(key,'home.repairs.v1');saved=structuredClone(v)}}}
 const part=art.slice(art.indexOf('function roomPart('),art.indexOf('\n}\n')+2)
 const floor=new T.Mesh(new T.PlaneGeometry(7,7),new T.MeshBasicMaterial({map:new T.Texture({})}))
 floor.rotation.x=-Math.PI/2
 R.shell={floor};R.group.add(floor)
 const g=new Proxy({canvas:floor.material.map.image},{get:(obj,k)=>obj[k]??(()=>{})})
 const wood=art.slice(art.indexOf('function roomWood('),art.indexOf('// Each view is cut'))
 const planks=art.slice(art.indexOf('const loosePlanks='),art.indexOf('function treehouseFloor('))
 const build=art.slice(art.indexOf('function cabinBoards('),art.indexOf('function cabinStructure('))
 vm.runInNewContext(wood+planks+build+`
 roomWood({g,W:770,H:770,rr:()=>.5},'#c09060',true,loosePlanks)
 cabinBoards(floor,true,'floor')`,{THREE:T,g,floor,cabinViews:[]})
 assert.equal(floor.seats.length,2)
 vm.runInNewContext(part+'\nconst roomArt={part:roomPart};\n'+scatter+'\n'+repair+'\nthis.frame=groundLeaves.frame',env)
 const tick=step
 let x=P.x,z=P.z
 step=dt=>{
  tick(dt);shoe.wx=P.x;shoe.wz=P.z
  env.frame(dt,Math.hypot(P.x-x,P.z-z))
  x=P.x;z=P.z
 }
 step(.04)
 return {R,P,ST,a:R.repairs,leafRake}
}
const {R,P,a,leafRake}=room()
const advance=()=>{for(let i=0;i<30;i++)step(.04)}
function stand(m){
 P.x=m.position.x;P.z=m.userData.z;advance()
}
for(const [i,b] of a.boards.entries()){
 const {seat,width}=b.userData
 assert(!seat.visible&&Math.abs(width-.4)<1e-6)
 const row=(3.5-b.position.x)/width-.5
 assert(Math.abs(row-Math.round(row))<1e-6)
 stand(b)
 R.group.updateMatrixWorld(true)
 const top=b.children[0]
 assert.deepEqual(top.geometry.attributes.uv.array,seat.geometry.attributes.uv.array)
 for(let k=0;k<seat.geometry.attributes.position.count;k++){
  const world=m=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,k).applyMatrix4(m.matrixWorld)
  assert(world(top).distanceTo(world(seat))<1e-6)
 }
 assert(!(a.fixed.boards&(1<<i)))
 P.grounded=false;P.jumping=true;advance()
 assert(b.rotation.x<-.04)
 P.grounded=true;P.jumping=false;advance()
 assert(a.fixed.boards&(1<<i));assert(Math.abs(b.rotation.x)<1e-6)
}
// Shoes alone scatter. Put the same leaves back and repeat with the rake.
const before=a.loose.map(f=>({...f}))
P.x=-.28;P.z=1.94;advance()
const angles=new Set()
for(let i=0;i<22;i++){
 P.x-=.066;step(.033)
 for(const f of a.loose)if(f.flight?.drift!=null)angles.add(Math.round(Math.atan2(f.flight.dx,f.flight.dz)*10))
}
advance()
assert(angles.size>=3,'Independent kick directions')
assert(!a.loose.some(f=>f.raked||f.piled||f.flight))
for(const [i,f] of a.loose.entries())Object.assign(f,before[i],{kicked:false,flight:null,dirty:true})
leafRake.equipped=true
P.x=-.28;P.z=1.94;advance()
for(let i=0;i<22;i++){P.x-=.066;step(.033)}
advance()
const pile=a.loose.filter(f=>f.piled)
assert(pile.length>=3)
assert(pile.some(f=>f.lift>.07))
P.grounded=false;P.jumping=true;advance()
assert(!pile.some(f=>f.flight))
P.grounded=true;P.jumping=false;step(.033)
assert(pile.some(f=>f.flight))
advance()
assert(!pile.some(f=>f.flight))
assert(a.leaves.every(m=>m.visible)&&!a.fixed.swept)
function aim(m){
 R.group.updateMatrixWorld(true)
 const target=new T.Box3().setFromObject(m).getCenter(new T.Vector3())
 return new T.Raycaster(target.clone().add(new T.Vector3(0,0,2)),new T.Vector3(0,0,-1))
}
assert.equal(R.blocks.length,0);assert(!R.group.getObjectByName("Wobbly stool"))
R.decorating=true;step(.04);assert(R.shell.floor.seats.every(m=>m.visible));assert(!tap(aim(a.shutters[0])));R.decorating=false
assert(tap(aim(a.shutters[0])))
advance();assert(exterior)
assert(a.shutters.every(m=>m.rotation.y===0))
// Existing cleanup still hides the old leaves but never the loose scatter.
saved.swept=(1<<22)-1
const {R:r,ST,a:restored}=room()
assert(restored.leaves.every(m=>!m.visible))
assert(r.group.getObjectByName('Loose leaves').count>=3)
assert.equal(restored.fixed.boards,3)
assert(!restored.leaves[0].visible);assert.equal(restored.shutters[0].rotation.y,0)
const block=[-3,-3,3,3]
r.blocks.push(block);restored.layout();assert(restored.boards.every(b=>!b.visible&&b.userData.seat.visible))
ST.resetCabin();assert.deepEqual(r.blocks,[block]);assert.equal(r.repairs,null);step(.05)
assert(!exterior);assert.equal(r.repairs.leaves.length,22)
console.log('Treehouse repairs passed both boards, leaf gathering and landing, taps, exterior sync, furniture clearance, reload and reset.')
