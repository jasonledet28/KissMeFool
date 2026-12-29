// Real B117 geometry and door with no modification to the native player's save.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {world,moduleSource}=require('./check-soda-door.cjs')
const {P,inp,INTERIOR:I,THREE}=world
world.catalog=structuredClone(require('./Game/catalog.json'))
const shop=world.setup(117),lot=shop.lot
assert.equal(shop.modelId,'antiqueShop')
assert.equal(world.catalog.lots[119].shop,'plants')
assert.equal(lot.leaves.length,1)
const noop=()=>{},steps=[],canvas=world.document.createElement
Object.assign(world.document,{body:{append:noop},createElement:t=>t==='dialog'?{addEventListener:noop,querySelector:()=>({width:640,height:420})}:canvas(t)})
Object.assign(world,{lots:[lot],EDGE_LOTS:[],Path2D:class{},RIDES:[],addEventListener:noop,
 MH:{load:()=>({}),onTap:noop,onStep:f=>steps.push(f),near:(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r}})
world.INTRO.stage='done'
vm.runInContext([moduleSource('ink3d'),moduleSource('ride-shops'),moduleSource('antique-shop'),
 'installRideShops({},new Set(),{value:new THREE.Vector2()})'].join('\n'),world)
function tick(n){
 for(let i=0;i<n;i++){
  world.step(1/60)
  for(const hook of steps)hook(1/60)
  world.tickRoomDoors(1/60)
 }
}
function finish(){assert(I.busy);world.swapRoom();tick(30);I.busy=false}
const [wall,...objects]=shop.walls
assert(objects.length>=6)
assert(wall.x-wall.hx>lot.x-lot.dep/2+1.4,'Front landing')
assert(wall.z-wall.hz>lot.z-lot.fw/2+.6,'Side aisle')
for(const s of objects){
 assert(s.z-s.hz>51.3,'Walkable margin by tree guards')
 assert(s.x-s.hx>-101.15,'Open approach along the avenue')
}
for(const [angle,scale] of [[0,1],[90,1.25]]){
 if(angle)shop.move({x:25,z:35,editAngle:angle,editScale:scale})
 const {nx,nz}=lot
 const hinge=lot.leaves[0].getWorldPosition(new THREE.Vector3())
 const cx=hinge.x+nz*35*.85*lot.fw/242,cz=hinge.z-nx*35*.85*lot.fw/242
 const stand=r=>Object.assign(P,{x:cx+nx*r,z:cz+nz*r,yaw:Math.atan2(nx,nz)})
 stand(.4);tick(30);assert.equal(lot.leaves[0].rotation.y,.47)
 stand(2);tick(25);assert.equal(lot.leaves[0].rotation.y,0)
 stand(1.8);inp.F=true;tick(88);finish()
 assert.equal(I.roomKey,'antiqueShop');assert(I.room.portal)
 tick(50);P.yaw=Math.PI;inp.F=true;tick(90);finish()
 assert(!I.on&&I.cool===lot)
 tick(2)
}
shop.setPresent(false);assert(shop.walls.every(s=>!world.solids.includes(s)))
shop.setPresent(true);assert(shop.walls.every(s=>world.solids.includes(s)))
console.log('Antiques • B117, display clearance, glass door, entry, exit, rotation, resize and collision restore passed.')
