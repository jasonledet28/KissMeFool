// Exercise the street simulation and waterfront without loading a browser.
// An optional Park.html argument checks the shipped game and its sibling runtime.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=f=>fs.readFileSync(f,'utf8'),local=f=>read(path.join(__dirname,f))
const park=process.argv[2],game=park?read(park):local('Game/neighborhood.html')
const runtime=park?read(path.join(path.dirname(park),'runtime.js')):local('runtime.js')
function part(start,end,source=game){
 const a=source.indexOf(start),b=source.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing '+start+' through '+end)
 return source.slice(a,b)
}
function moduleText(file,source=runtime){
 const text=local(file)
 if(!park)return text
 const at=source.indexOf(text)
 assert(at>=0,'Packaged '+file+' differs from source')
 return source.slice(at,at+text.length)
}
assert(runtime.includes('updateHarbor=installWaterfront(THREE)')&&runtime.includes('updateHarbor(dt,elapsed)'),'Waterfront not connected to street loop')
assert(runtime.includes('updatePool=installCityPool(THREE)')&&runtime.includes('updatePool(dt,elapsed)'),'Pool not connected to street loop')
const line=(start,source)=>part(start,'\n',source)
const district=park?runtime:local('district-runtime.js')
const noop=()=>{},scene=new THREE.Scene(),P={x:-123,z:0,grounded:true,vy:0,yaw:0}
// Skip only paint operations and unrelated encounters. Keep the actual pier,
// fence removal, collision grid, shoreline, player ground and movement code.
const ink=new Proxy({},{get:()=>noop})
const q={THREE,scene,cam:new THREE.PerspectiveCamera(),document:{createElement:()=>({getContext:()=>ink})},
 ENV_STATS:{fence:{}},EDGE_PLOTS:[],solids:[],movers:[],data:{},fixture:()=>({}),tone:3,putRail:noop,
 P,state:'play',INTERIOR:{on:false},FI:{},homeClimb:null,talk:null,INTRO:{holdStep:noop,canClimb:noop},
 shoeRun:{held:false,update:noop},mapBox:{classList:{contains:()=>false}},tasksPanel:{style:{}},
 inp:{F:true},lookYaw:0,bumpT:0,bumpMsgT:0,bumpHeld:false,BUMP_T:.22,shoeStick:{weight:()=>1},
 plantStep:noop,footPlant:null,wearerStance:noop,plazaSurface:noop,CEM_BACK:220,pieces:[],tryTakeTooth:noop}
q.window=q
const g=vm.runInNewContext([
 moduleText('blocks.js',game),part('const BLK=','// ---- scene ----'),line('scene.fog=new THREE.Fog('),
 line('const PARK_Z0='),part('const SHORE_Z=','// street-level ground'),
 part('const EDGE_GRASS_D=','\n{\n  const DEEP='),line('const ENV_YARD_LIFT='),
 'const groundLifts=[{x0:WEST_FENCE_X,x1:WX0,z0:PARK_ZN,z1:PARK_Z1,lift:ENV_YARD_LIFT},',
 '{x0:WEST_FENCE_X,x1:XE,z0:PARK_ZN-8,z1:PARK_ZN,lift:ENV_YARD_LIFT},',
 '{x0:WX0,x1:XE,z0:PARK_ZN,z1:GZ0-RD_HALF_S,lift:SWALK_LIFT}]',
 part('const districtRails=[]','for(const lane of serviceLanes)'),part('const envFenceSpan=','\n{'),
 part('const west=WX0-EDGE_GRASS_D','let from=west;'),
 'fence(west,north,((AVE[0]+AVE[1])/2+13.55)-17,north);',
 'const roadMat=()=>new THREE.MeshBasicMaterial();',
 part('function railing(x,z,ux,uz','function putRail(',district),line('for(const a of districtRails)railing(',district),
 part('function localContact(','// pen hatching for roads'),part('function surfaceY(','function isRoad('),
 part('const streetGrid=new Map()','function walkable('),part('const stairGait=','// the shared drawing kit'),
 part('function freeShoeView(','function followShoes('),part('function beachWade(','const FOLLOW_SCALE='),
 moduleText('bodega.js'),moduleText('montgomery.js'),
 part('function cornerPen(','function makeCornerFront(',park?runtime:local('corner.js')),
 ...['harbor-liberty.js','laces-carousel.js','brooklyn-bridge.js','jax-lobsters.js','bridge-approach.js','west-pier.js','pool-bathhouse.js','city-pool.js'].map(f=>moduleText(f)),
 'const update=installWaterfront(THREE),poolUpdate=installCityPool(THREE);indexStreet();',
 'for(const s of [-1,1])groundLifts.push({x0:cityPool.x-10,x1:cityPool.x+10,z0:cityPool.z+18.8*s-.32,z1:cityPool.z+18.8*s+.32,lift:SWALK_LIFT});',
 '({cityPool,poolUpdate,step,blocked,streetWet,surfaceY,onWestPier,inWater,waterY,districtRails,BRIDGE_RAMP,WEST_PIER,WEST_FENCE_X,PIER,PIER2,BW,bwY,capeX,capeZ,BALL_R,SHOE_CLEARANCE,speed:WALK*walkPercent/100,update})'
].join('\n'),q)
const {WEST_PIER:p,WEST_FENCE_X:f,surfaceY,streetWet,blocked,SHOE_CLEARANCE:r}=g
const {x,z,half,neck}=p
assert.equal(g.districtRails.filter(a=>!q.solids.includes(a.solid)).length,14,'Open nine pier panels and replace five panels at the construction gate')
const pier=scene.getObjectByName('Carousel pier'),wheel=scene.getObjectByName('Turntable')
const landmarks=[pier,scene.getObjectByName('Laces Carousel'),scene.getObjectByName('Brooklyn Bridge'),scene.getObjectByName('Harbor Liberty'),scene.getObjectByName("Jax's Lobsters patio")]
q.cam.position.set(P.x,1,P.z)
g.update(.1,.1)
assert(landmarks.every(o=>o.visible)&&wheel.rotation.y>0,'Landmarks and moving carousel visible from west path')
q.INTERIOR.on=true
g.update(.1,.2)
assert(landmarks.every(o=>!o.visible),'Waterfront hidden indoors')
q.INTERIOR.on=false
g.update(.1,.3)
scene.updateMatrixWorld(true)
const pierBounds=new THREE.Box3().setFromObject(pier)
for(const landmark of landmarks.slice(2)){
 assert(!pierBounds.intersectsBox(new THREE.Box3().setFromObject(landmark)),landmark.name+' overlaps pier')
}
// Check the concrete landings at every entry and both sides of each join.
const deck=scene.getObjectByName('Concrete esplanade'),inner=p.run-p.walk,midWalk=f-inner-p.walk/2
for(const t of [0,-p.reach,p.reach])for(const d of [.1,4.5,inner-.01,inner+.01,p.run-.01,...(t?[]:[p.run+.01,p.run+half*2-.5])]){
 const u=f-d,v=z+t,y=surfaceY(u,v)
 const ray=new THREE.Raycaster(new THREE.Vector3(u,y+.05,v),new THREE.Vector3(0,-1,0),0,.095)
 assert(ray.intersectObject(deck).length&&y>g.waterY(u),'Deck height at '+[u,v])
}
function place(u,v){
 Object.assign(P,{x:u,z:v,y:surfaceY(u,v)+g.BALL_R})
 assert(!streetWet(u,v)&&!blocked(u,v,r),'Invalid starting point '+[u,v])
}
function walk(u,v,stop=false,wading=false){
 const dist=Math.hypot(P.x-u,P.z-v),n=Math.ceil(dist*30/g.speed)
 P.yaw=Math.atan2(P.x-u,P.z-v)
 for(let i=0;i<n;i++){
  const old={...P}
  g.step(dist/n/g.speed)
  assert(Math.hypot(P.x-old.x,P.z-old.z)<=dist/n+1e-6,'Boundary teleported player')
  assert(!streetWet(P.x,P.z,wading)&&(wading||!g.inWater(P.x,P.z)),'Crossed water boundary')
  assert(Math.abs(P.y-old.y)<.05&&Math.abs(P.y-g.BALL_R-surfaceY(P.x,P.z))<1e-6,'Lost contact with deck')
 }
 const remaining=Math.hypot(P.x-u,P.z-v)
 if(stop)assert(remaining>=r-.001&&blocked(P.x,P.z,r+.005),'Missing barrier at '+[u,v])
 else assert(remaining<1e-5,'Route obstructed at '+[P.x,P.z]+' toward '+[u,v])
}
// Follow both perimeter paths from 2nd to 1st. Test the actual arch,
// collision grid and rendered water, including occlusion by the pavement.
{
 const {x,z,waterX,waterZ,offset,level,lift}=g.cityPool
 const site=scene.getObjectByName('City pool deck'),hall=site.getObjectByName('No P in Pool-Pool')
 q.cam.position.set(x,level+1,z+18)
 g.poolUpdate(.1,.5)
 assert(site.visible&&hall)
 for(const s of [-1,1]){
  place(x,z+19*s)
  const enter=z+(s>0?12:-15),exit=z+(s>0?-15:12)
  walk(x,enter)
  walk(x+7.45*s,enter)
  walk(x+7.45*s,exit)
  walk(x,exit)
  walk(x,z-19*s)
  place(x,z+offset+(waterZ+1)*s)
  walk(x,z+offset+(waterZ-1)*s,true)
  place(x+7.45*s,z)
  if(s<0)walk(x+waterX*s,z,true)
  else{
   walk(x+3,z,false,true)
   assert(streetWet(P.x,P.z)&&!streetWet(P.x,P.z,true),'Riders stay out of the shallows')
   assert(Math.abs(P.y-g.BALL_R-(level+lift-g.cityPool.waterDrop-.05))<1e-5)
   walk(x,z,true,true)
   walk(x+7.45,z,false,true)
  }
  const curb=z+offset+(waterZ+1)*s
  place(x+2.6,curb)
  walk(x+2.6,z+offset+9*s,false,true)
  walk(x+2.6,z+offset+6*s,true,true)
  walk(x+2.6,curb,false,true)
  for(const v of [-3,0,3]){
   const at=new THREE.Vector3(x+s*3.8,level+lift+.3,z+offset+v)
   const ray=new THREE.Raycaster(at,new THREE.Vector3(0,-1,0))
   assert.equal(ray.intersectObject(site,true)[0]?.object.name,'Municipal pool water','Paving must not cover pool')
  }
 }
 for(const t of [-1,0,1]){
  const at=new THREE.Vector3(x+t,level+lift+1.5,z+18)
  assert(!new THREE.Raycaster(at,new THREE.Vector3(0,0,-1),0,4.4).intersectObject(hall,true).length)
 }
 q.INTERIOR.on=true
 g.poolUpdate(.1,.6);assert(!site.visible)
 q.INTERIOR.on=false
 console.log('City pool • visible basin, both entrances, both deck paths, wading, spray heads and lap barriers passed.')
}
// Walk up to Jax's from the pier side, between the chair backs, then
// head for the eastern tables. The counter and furniture must both stop us.
const cafe=scene.getObjectByName("Jax's Lobsters patio"),cx=cafe.position.x,cz=cafe.position.z
const front=new THREE.Box3().setFromObject(cafe.getObjectByName("Jax's Lobsters"))
assert(front.min.y<=surfaceY(cx,cz)&&front.max.y>surfaceY(cx,cz)+5.9)
assert(front.min.x>f+3.65&&front.min.z>cz-1.99,'Kiosk enters the bike lane')
place(f+2.52,z)
walk(f+2.52,cz+11.3)
walk(cx-1.07,cz+11.3)
walk(cx-1.07,cz+2.5)
walk(cx-1.07,cz+1,true)
place(cx-1.07,cz+2.84)
walk(cx+8.65,cz+2.84)
walk(cx+8.65,cz-3.12)
walk(f+2.52,cz-3.12)
walk(f+2.52,z)
place(cx-1.07,cz+4.56)
walk(cx-2.105,cz+4.56,true)
// Reach the barricade from Carroll, but never cross it. The bike path
// continues through the intersection in either direction.
const rampX=g.BRIDGE_RAMP.x
const approach=scene.getObjectByName('Brooklyn Bridge approach')
const boards=approach.children.filter(m=>m.material?.map?.isCanvasTexture)
assert.equal(boards.length,4)
for(const board of boards){
 // A colored face immediately behind the canvas erases rows of text at street distance.
 const origin=board.getWorldPosition(new THREE.Vector3())
 origin.z+=.01
 const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,0,-1),0,.02)
 assert(ray.intersectObject(approach,true).every(hit=>hit.object===board),'Duplicate construction sign face')
}
for(const dx of [-2.93,-1.6,1.6,2.93])assert(blocked(rampX+dx,-58.62,r),'Construction cone needs collision')
for(const u of [rampX-2.1,rampX,rampX+2.1]){
 place(u,-49.55);walk(u,-60.2,true)
 assert(P.z>-59.43&&P.z<-58.75)
}
place(rampX-5,-57);walk(rampX+5,-57);walk(rampX-5,-57)
place(-123,0)
for(const [u,v] of [[-123,z],[x+6,z],[x+6,z-6],[x-6,z-6],[x-6,z+6],[x+6,z+6],[x+6,z],[-123,z],[-123,0]])walk(u,v)
// Walk on and off each end of the esplanade, and check its two railings.
for(const s of [-1,1]){
 place(f+1,z);walk(midWalk,z);walk(midWalk,z+s*p.reach);walk(f+1,z+s*p.reach);walk(f+1,z)
 place(midWalk,z+s*p.reach);walk(midWalk,z+s*(p.reach+neck),true)
 for(const d of [inner,p.run]){
  const v=z+s*(half+p.reach)/2
  place(midWalk,v);walk(f-d,v,true)
  assert(streetWet(f-d+(d===inner?.1:-.1),v))
 }
}
// Walk into the perimeter, the two returns, both neck rails, the posts and
// the rotating ride. Outside the deck even a missing rail must leave water.
for(const s of [-1,1]){
 place(x+6*s,z);walk(x,z,true)
 place(x,z+6*s);walk(x,z+s*half,true)
 place(x+6,z+6*s);walk(f-(p.run-p.walk),z+6*s,true)
 place(f-5,z);walk(f-5,z+s*neck,true)
 place(x+6,z+s*4.72);walk(x+4.72,z+s*4.72,true)
 place(-123,z+s*4);walk(f-2,z+s*4,true)
 assert(streetWet(f-5,z+s*(neck+.1))&&streetWet(x,z+s*(half+.1)))
}
place(x-6,z);walk(x-half,z,true)
assert(streetWet(x-half-.1,z))
// Original south piers, boardwalk and beach stay independently walkable.
for(const a of [g.PIER,g.PIER2]){
 assert.equal(surfaceY(a.x,a.z1),a.y)
 assert(!streetWet(a.x,a.z1)&&streetWet(a.x,a.ez1+.5))
}
const mid=(g.BW.x0+g.BW.x1)/2
assert.equal(surfaceY(mid,g.BW.z0+1),g.bwY(mid))
assert(!streetWet(mid,g.BW.z0+1)&&!streetWet(g.capeX,g.capeZ))
console.log('West pier, concrete promenade, three entrances, carousel circuit, barriers, shoreline, Jax’s patio and landmark clearances passed')

// Dry sand, ankle-deep water and the actual deep-water cut. Wheels stay dry.
for(const [u,v] of [[g.capeX,g.capeZ+18.4],[121,22]]){
 const pond=u===121
 place(u,pond?v:v-.6)
 walk(pond?124:u,pond?v:v+.85,false,true)
 assert(streetWet(P.x,P.z)&&!streetWet(P.x,P.z,true))
 assert(streetWet(pond?130:u,pond?v:v+2,true))
 walk(u,pond?v:v-.6,false,true)
}
// Exercise the actual footfall effects with isolated weather and mission state.
{
 let goals=0
 Object.assign(q,{tex:()=>new THREE.Texture(),SHOES:[{},{}],shoePh:0,PUDDLES:[],WATER:[],dirty:-1,
  MH:{toast:noop},W:{goal:key=>{assert.equal(key,'splash');goals++}},WARDROBE:{}})
 const fx=vm.runInContext(part('const ringTex=tex(128,128,g=>','// ---- dog poop ----')+
  ';({wetHeight,waterStep,splashes})',q)
 const {wetHeight,waterStep,splashes}=fx
 const puddle={x:3,z:5,r:.42,m:{visible:true,scale:{x:1},rotation:{y:Math.PI/2},position:{y:1}}}
 q.PUDDLES.push(puddle)
 assert.equal(wetHeight(3.34,5,1),null)
 assert.equal(wetHeight(3,5.34,1),1.012)
 puddle.m.scale.x=.38
 assert.equal(wetHeight(3,5.34,.05),null)
 assert.equal(wetHeight(3,5,0),null)
 Object.assign(P,{x:3,z:5})
 const step=(landed=false)=>waterStep(1/60,true,1,landed)
 step();P.x+=.01;step()
 assert.equal(splashes.length,1)
 assert.equal(splashes[0].drops.filter(d=>d.visible).length,3)
 for(let i=0;i<40;i++)step()
 assert(!splashes[0].ring.visible&&goals===0,'Standing still leaves no rings or jump credit')
 step(true)
 assert.equal(splashes[1].drops.filter(d=>d.visible).length,6)
 assert.equal(goals,1)
 const c=g.cityPool
 Object.assign(P,{x:c.x+1,z:c.z})
 assert(wetHeight(P.x,P.z,0)>c.level+c.lift-c.waterDrop)
 assert(wetHeight(124,22,0)>-6.27+.09)
 assert(wetHeight(g.capeX,g.capeZ+19,0)>g.waterY(g.capeX))
 for(let i=0;i<20;i++){P.x+=.05;q.shoePh+=.5;step()}
 assert.equal(splashes.length,8,'A long walk reuses meshes')
 q.INTERIOR.on=true;step()
 q.INTERIOR.on=false
 for(const state of ['ride','air','balance']){
  P.grounded=state!=='air'
  q.WARDROBE={ride:state==='ride',ballBalance:{ball:state==='balance'}}
  P.x+=.1;q.shoePh+=.5;step()
  assert(!splashes.some(s=>s.ring.visible),state+' should not produce footsteps')
 }
 assert.equal(goals,1)
 console.log('Walking splashes, deep limits, drying puddles, landing credit and pooled effects passed.')
}
