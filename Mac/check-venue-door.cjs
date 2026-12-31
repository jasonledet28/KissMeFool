// Exercise the three actual landmark models and walk hooks with disposable state.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const park=process.argv[2],html=park?fs.readFileSync(park,'utf8'):read('Game/neighborhood.html')
const runtime=park&&fs.readFileSync(path.join(path.dirname(park),'runtime.js'),'utf8')
function source(name,bundle=runtime){
 const code=read(name+'.js')
 if(park)assert(bundle.includes(code),'Stale venue package: '+name)
 return code
}
function section(src,a,b='\n}'){
 const i=src.indexOf(a),j=src.indexOf(b,i+a.length)
 assert(i>=0&&j>i,'Missing '+a)
 return src.slice(i,j+(b.trim()==='}'?b.length:0))
}
const game=(...args)=>section(html,...args),district=source('district-runtime')
const visits=[],steps=[],taps=[],P={grounded:true,y:.015},inp={},scene=new THREE.Scene(),INTERIOR={scene:new THREE.Scene()}
const world={THREE,P,inp,scene,INTERIOR,solids:[],editableObjects:new Map(),WARDROBE:{},MISSIONS:{},DAY:{WR:{}},
 MH:{onStep:f=>steps.push(f),onTap:f=>taps.push(f)},P2:{coinsOn:false},INTRO:{stage:'done',inConversation:()=>false},
 document:{querySelector:()=>null},mapBox:{classList:{contains:()=>false}},tasksPanel:{style:{}},talk:null,state:'play',
 surfaceY:()=>0,texture:src=>new THREE.Texture({src}),jo:{rig:{body:new THREE.Group()}},ROOM_DEFS:{},
 ready:()=>world.P2.coinsOn&&world.P2.canVisitShop(),enterRoom:(key,exit)=>{INTERIOR.busy=true;visits.push({key,exit})}}
world.window=world
if(park)assert(html.includes('season.visitFrame(dt)'))
vm.runInNewContext([
 source('street-art'),source('bodega'),source('montgomery'),source('carroll-venues'),source('corner'),section(source('interiors'),'function roomPart('),
 section(source('street-runtime'),'function buildingFooting('),section(read('blocks.js'),'function landmarkParcels('),
 'const AVE=[-140,-40],lots=[],H=()=>0,SWALK_LIFT=0,radians=v=>v*Math.PI/180,cacheEditableParts=()=>{},updateEditableParts=()=>{};let indexedSolids,hudBase',
 game('const arenaLot=','const northVenues='),game('const arenaInk=','const arenaPin='),
 'const data={district:{kits:{}}},buildings=new Map()',section(district,' const {tone=',' function instance('),
 section(district,' function put(','\n }'),section(district,' function registerBuilding(','\n }'),
 section(district,' function landmark(','\n }'),section(district,' function glazedPair(', " landmark('arcade')"),
 "landmark('arcade');for(const [lot,r] of buildings)registerBuilding(lot,r)",
 section(district,' const batches=new Map(),mirror=', ' // Three zones share one authoritative map.'),
 'Object.assign(window,{landmarkPoses});const ST=P2,D={},ui=()=>({box:{style:{}}}),shopOpen=false,pi=Math.PI,inside=()=>INTERIOR.on&&INTERIOR.roomKey==="arena"',
 game('function canShop(visiting=false)','\n  }'),game('ST.canVisitShop=','  const near='),
 game('const SHOE_CLEARANCE=', 'const clamp='),game('const FOLLOW_SCALE=', '   //'),game('function streetDoor('),game('function doorState('),
 section(source('arcade-room'),' const entries=new Map()',' function controls('),
 section(source('jo-season',html),'  const lobby=landmarkPoses','  function mapHome('),
 'MH.onStep(visitFrame)'
].join('\n'),world)
function tick(n=1,stride=0){
 world.forwardStride=stride
 for(let i=0;i<n;i++)for(const f of steps)f(1/60)
}
for(const [key,center,z] of [['arcade',-2.2,3.63],['cinema',0,4-8*10/242],['arena',0,12.09]]){
 const site=world.landmarkPoses.get(key),r=world.editableObjects.get(site.id),root=r.items[0].m
 assert.equal(site.leaves.length,2,key)
 assert.deepEqual(Array.from(site.leaves,m=>m.userData.hinge),[1,-1])
 const door=site.leaves[0]
 assert(!r.items[0].parts.some(p=>p.batch.o===door))
 function sight(open){
  scene.updateMatrixWorld(true)
  const pos=x=>root.localToWorld(new THREE.Vector3(center+.07,1.2,z+x))
  const origin=pos(3),ray=new THREE.Raycaster(origin,pos(0).sub(origin).normalize())
  const hit=ray.intersectObject(root,true)[0]
  assert(hit&&(!open?hit.object.userData.hinge:hit.distance>4.4*site.editScale),key+' blocked at '+hit?.distance)
 }
 for(const [angle,k] of [[0,1],[90,1.15],[270,.8]]){
  r.move({editAngle:angle,editScale:k})
  const yaw=angle*Math.PI/180,nx=Math.sin(yaw),nz=Math.cos(yaw)
  const at=d=>({x:site.x+(center*nz+(key==='arena'?12.1:4)*nx)*k+d*nx,z:site.z+((key==='arena'?12.1:4)*nz-center*nx)*k+d*nz,yaw})
  const start=d=>Object.assign(P,at(d))
  if(key!=='arena')assert.deepEqual({...world.venueApproach(key)},at(2.6*k))
  sight(false)
  start(.33)
  site.editHidden=true;tick(24,1);assert(!INTERIOR.busy&&!door.rotation.y)
  assert.equal(world.venueApproach(key),null)
  site.editHidden=false
  world.MISSIONS.active=true;tick(24,1);world.MISSIONS.active=false
  P.grounded=false;tick(24,1);P.grounded=true
  world.INTRO.stage='gum'
  if(key!=='arena')tick(24,1)
  world.INTRO.stage='done'
  assert(!INTERIOR.busy&&!door.rotation.y)
  if(key==='arena'){tick(24,1);assert(!INTERIOR.busy);world.P2.coinsOn=true}
  start(1.1);tick(10);assert(door.rotation.y>0&&door.rotation.y<.47)
  tick(20,1);assert(!INTERIOR.busy&&door.rotation.y===.47)
  start(3.8);tick(28);assert.equal(door.rotation.y,0)
  start(.33);P.yaw+=Math.PI/2;tick(30,1);start(.33);tick(30,-1)
  assert(!INTERIOR.busy)
  if(angle===270){
   assert(!taps.some(f=>f({intersectObject:()=>[]})))
   assert(taps.some(f=>f({intersectObject:()=>[{}]})))
  }else tick(1,1)
  assert(INTERIOR.busy)
  tick(20)
  const v=visits.at(-1)
  assert.equal(v.key,key)
  assert(Math.cos(v.exit.yaw-yaw)<-.99)
  assert(door.rotation.y>1.25)
  sight(true)
  INTERIOR.on=true;INTERIOR.roomKey=key;tick(30);assert.equal(door.rotation.y,0)
  INTERIOR.on=INTERIOR.busy=false;INTERIOR.cool=v.exit.door;inp.F=true;tick(30,1);assert(!INTERIOR.busy)
  inp.F=false;start(4);tick(26);assert.equal(door.rotation.y,0)
  world.P2.coinsOn=false
 }
}
assert.equal(visits.length,9)
console.log('Arcade, Prospect Cinema and arena doors passed · clear sightlines, parcel transforms, fresh scene, gates, walk, tap and exit cooldown')
