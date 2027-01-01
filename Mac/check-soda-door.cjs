// Run against the game sources or pass the installed Park.html. No live saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const park=process.argv[2],html=park?fs.readFileSync(park,'utf8'):read('Game/neighborhood.html')
const runtime=park&&fs.readFileSync(path.join(path.dirname(park),'runtime.js'),'utf8')
function moduleSource(name){
 const code=read(name+'.js')
 if(runtime)assert(runtime.includes(code),'Stale package: '+name)
 return code
}
function section(src,start,end='\n}'){
 const i=src.indexOf(start),j=src.indexOf(end,i+1)
 assert(i>=0&&j>i,'Missing '+start)
 return src.slice(i,j+end.length)
}
const game=(...args)=>section(html,...args)
assert.doesNotMatch(html,/sodaDoor|Enter 209 Soda Station|doorHint|Walk up the steps to the door|Walk into the door to go in/)
assert.doesNotMatch(read('design.js'),/doorHint/)
assert(html.includes('#streetSnack:not([hidden])'),'Keep the snack action')
const noop=()=>{},ctx=new Proxy({},{get:(obj,key)=>obj[key]??noop})
const P={grounded:true,y:.015},inp={},scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera()
const world={THREE,P,inp,scene,cam,player:new THREE.Group(),shoeRoot:new THREE.Group(),charSprite:()=>new THREE.Group(),
 document:{body:{appendChild:noop},createElement:()=>({getContext:()=>ctx,style:{},addEventListener:noop}),querySelector:()=>null},
 day:1,DAY:{WR:{}},INTRO:{inConversation:()=>false,canClimb:()=>false,holdStep:()=>false,startGumJump:noop,landOnGum:noop},
 P2:{},WARDROBE:{},MISSIONS:{stepHooks:[]},mapBox:{classList:{contains:()=>false}},tasksPanel:{style:{}},
 state:'play',talk:null,solids:[],movers:[],pieces:[],COUPLE:{x:0,z:0},homeClimb:null,stairGait:{},
 shoeStick:{weight:()=>1},shoeRun:{held:false,update:noop},bumpT:0,bumpHeld:false,bumpMsgT:0,BUMP_T:.2,lookYaw:0,lookPitch:0,
 footPlant:null,plantStep:()=>false,crawlPressure:()=>0,shoeCrawl:0,edgeWestMin:()=>-200,WX1:200,PARK_Z0:-200,
 CEM_BACK:200,streetWet:()=>false,tryTakeTooth:noop,subwaySteps:()=>null,surfaceY:()=>0,playerGround:()=>0,
 SHOPS:{},shopEl:{style:{}},shopRender:noop,editableObjects:new Map(),INTERIOR:{O:new THREE.Vector3(5000,0,5000),rooms:{},scene:new THREE.Scene()},
 texture:src=>new THREE.Texture({src}),catalog:JSON.parse(read('Game/catalog.json'))}
world.window=world
const district=moduleSource('district-runtime')
vm.runInNewContext([
 moduleSource('street-art'),moduleSource('corner'),moduleSource('street-runtime'),moduleSource('interiors'),
 section(read('blocks.js'),'const blockCut=','function canalWater(').split('function canalWater(')[0],
 game('const SHOE_CLEARANCE=', 'const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));'),
 game('const FOLLOW_SCALE=', ';'),game('function localContact('),game('function pushOut('),game('function wearerStance()', '}'),
 game('function freeShoeView('),game('let forwardStride='),game('function stepPlayer('),game('function interiorStep('),
 game('const ROOMKIT=','const ROOM_DEFS={')+game(' soda209:{w:6,','roomArt.soda(R,api)}},')+'};',
 game('function interiorCarryPlayer(', 'function enterRoom(').split('function enterRoom(')[0],game('function enterRoom('),game('function leaveRoom(){'),
 'let swap,shopOpen=null;function iris(fn){assertFree();INTERIOR.busy=true;swap=fn}',
 'function assertFree(){if(INTERIOR.busy)throw Error("Duplicate room transition")}',
 'function pushStreet(){for(const s of solids)pushOut(P,s,SHOE_CLEARANCE)}',
 'const ST=P2,D={},T={},ui=()=>({box:{style:{}}})',
 game('function canShop(visiting=false)','\n  }'),game('ST.canVisitShop=','MISSIONS.stepHooks.push(shopFrame);'),
 // Build the real near/far pair and run the district batching pass.
 'function setup(index){const data={},texture=window.texture;',
 section(district,' const {tone=',' const W=4.3125,D=10.7,k=W/242'),
 'const windows=new Map(),streetModel3=()=>new THREE.Group()',
 section(district,' function house(','\n }'),
 'const lot=compactCatalog(catalog).lots[index],id=lot.shop,kit=streetKit.building(id,kits[id],frame),root=group()',
 'lot.fc={shop:id};lot.fw=lot.nz?lot.w:lot.d;lot.dep=lot.nz?lot.d:lot.w',
 'for(const far of [false,true])root.add(instance(id+far,()=>house(id,kit,far)))',
 'root.scale.x=lot.fw/W;put(root,lot.x,0,lot.z,Math.atan2(lot.nx,lot.nz),158,0,lot.w,lot.d);items[0].house=true',
 'const r={o:{...lot,id:"B"+index,editAngle:0,editScale:1},lot,items,parcel:true,modelId:id,walls:[],bounds:new THREE.Box3()}',
 'const lots=[lot],H=()=>-.015,SWALK_LIFT=0,radians=v=>v*Math.PI/180,cacheEditableParts=()=>{},updateEditableParts=()=>{};let indexedSolids',
 section(district,' function registerBuilding(','\n }'),
 'if(id==="antiqueShop"){const wall={};r.walls.push(wall,...fitAntiqueCorner(root,lot,wall));solids.push(...r.walls)}',
 'registerBuilding(lot,r)',
 section(district,' const batches=new Map(),mirror=', ' // Three zones share one authoritative map.'),
 'return r}',
 moduleSource('district'),
 'const r=setup(90),update=sodaStations(texture);Object.assign(window,{r,update,swapRoom:()=>swap()})'
].join('\n'),world)
// Reuse the playable door fixture without running the 209 scenarios.
if(require.main!==module){module.exports={world,moduleSource};return}
const {r,INTERIOR:I}=world,root=r.items[0].m,door=root.getObjectByName('209 Soda Station · shop door')
assert.equal(r.modelId,'soda209')
assert(door&&root.parent===scene,'Door must survive static batching')
assert(!r.items[0].parts.some(p=>p.batch.o===door))
const wall={x:r.o.x,z:r.o.z,hx:r.o.w/2+.05,hz:r.o.d/2+.05}
world.solids.unshift(wall)
const start=(distance=2.6)=>Object.assign(P,world.sodaApproach(r,distance))
function tick(n=1){
 for(let i=0;i<n;i++){world.step(1/60);world.update(1/60,i/60);world.shopFrame(1/60);world.tickRoomDoors(1/60)}
}
function finish(){
 assert(I.busy);world.swapRoom();tick(30);I.busy=false
}
start();tick()
const hinge=door.getWorldPosition(new THREE.Vector3()),edge=()=>door.localToWorld(new THREE.Vector3(54,0,0))
const closed=edge()
assert.equal(door.rotation.y,0)
inp.F=true;tick(47);assert(door.rotation.y>0&&door.rotation.y<.47)
inp.F=false;tick(60)
assert.equal(door.rotation.y,.47)
assert(door.getWorldPosition(new THREE.Vector3()).distanceTo(hinge)<1e-6&&edge().x>closed.x+.35)
assert(!I.busy,'Proximity must not start a visit')
inp.B=true;tick(75);inp.B=false
assert.equal(door.rotation.y,0)
start(.37);P.yaw+=Math.PI/2;inp.F=true;tick(40)
assert(!I.busy,'Walking across the door')
start(.38);P.yaw+=Math.PI;inp.F=false;inp.B=true;tick(45)
assert(!I.busy,'Backing into the door')
inp.B=false;inp.F=true;start(.38);world.INTRO.lockInput=true;tick(45)
assert(!I.busy&&door.rotation.y===0)
world.INTRO.lockInput=false;world.MISSIONS.active={};inp.F=false;tick(30);assert(door.rotation.y>0&&!I.busy);inp.F=true
world.MISSIONS.active=null;inp.J=true;tick(15);assert(!P.grounded&&!I.busy)
inp.F=false;tick(60);assert(P.grounded&&!I.busy)
start();tick(30)
inp.F=true;tick(85)
assert(I.busy&&!I.on)
tick(18);assert(door.rotation.y>1.2)
finish()
assert(I.on&&I.roomKey==='soda209'&&I.room.group.getObjectByName('Toy pianos'))
assert.equal(door.rotation.y,0)
P.yaw=Math.PI;inp.F=true;tick(70);finish()
assert(!I.on&&I.cool&&Math.cos(P.yaw-root.rotation.y)<-.99)
const front=world.sodaApproach(r,0)
assert(Math.hypot(P.x-front.x,P.z-front.z)>1.95,'Camera clears the facade on exit')
inp.B=true;tick(90);assert(!I.busy,'Held input must not pull the player back in')
inp.B=false;tick(30);assert(!I.busy)
P.yaw+=Math.PI;inp.F=true;tick(45);finish()
assert.equal(I.roomKey,'soda209')
world.leaveRoom();finish();tick(2)
start(1.9);Object.assign(P,world.sodaFront(r).local(-1.19,1.9));tick(10)
assert.equal(world.sodaCounter,'lemonade')
assert(!I.busy)
start(.36);r.hidden=true;tick(30)
assert(door.rotation.y===0&&!I.busy)
r.hidden=false
Object.assign(r.o,{x:15,z:-12,editScale:1.45});root.rotation.y+=.72
Object.assign(wall,{x:r.o.x,z:r.o.z,editRotation:.72,hx:wall.hx*1.45,hz:wall.hz*1.45})
// Half walking speed is now 10% of the usable stick range.
start();world.shoeStick.weight=()=>.1;inp.F=true;tick(130)
assert(!I.busy&&door.rotation.y>0,'Slow thumbstick approach to resized, rotated site')
tick(130);finish()
assert(I.on&&I.roomKey==='soda209')
world.leaveRoom();finish();tick(2)
r.o.editScale=.65
wall.hx*=.65/1.45;wall.hz*=.65/1.45
start();inp.F=true;tick(115);finish()
world.leaveRoom();finish()
const small=world.sodaApproach(r,0)
assert(Math.hypot(P.x-small.x,P.z-small.z)>1.95,'Camera clears a smaller edited building')
console.log('209 Soda Station passed: no entrance UI, hinge, collision, stop, retreat, pass, reverse, locks, jump, walk-in, room, exit, cooldown, lemonade, hide, rotation and scale')

// Exercise the other two editable parcels through the same batching pass.
const sole=world.setup(69),gallery=world.setup(335)
for(const site of [sole,gallery]){
 const {leaves}=site.lot
 assert.equal(leaves.length,site===sole?2:1)
 assert(!Object.keys(site.lot).includes('leaves'),'Scene meshes must stay out of map data')
 const hinges=leaves.map(m=>m.getWorldPosition(new THREE.Vector3()))
 assert(!site.items[0].parts.some(p=>leaves.includes(p.batch.o)))
 assert(!world.streetDoor(site.lot,true,.1))
 assert(world.streetDoor(site.lot,true,.23))
 leaves.forEach((m,i)=>{
  assert.equal(m.rotation.y,i?-.47:.47)
  assert(m.getWorldPosition(new THREE.Vector3()).distanceTo(hinges[i])<1e-6)
 })
 world.streetDoor(site.lot,false,.4)
 assert(leaves.every(m=>m.rotation.y===0))
}
const chapter=read('block-story.js'),venue=read('venue.js'),artist=read('artist-gallery.js')
// Insert the dialogue literally, including dollar signs beside a closing quote.
if(park)for(const code of [artist,venue,chapter.replace('/*VENUE*/',()=>venue)])assert(html.includes(code))
const districtScene=new THREE.Scene(),visits=[],I2={},player={grounded:true,yaw:0},controls={}
const dist=pt=>Math.hypot(player.x-pt[0],player.z-pt[1])
const street={THREE,INTERIOR:I2,P:player,inp:controls,scene:districtScene,surfaceY:()=>0,
 MH:{near:(x,z,r)=>dist([x,z])<r,onStep:fn=>street.frame=fn},enterRoom:(key,exit)=>{
  assert(!I2.busy);visits.push({key,exit});I2.busy=true
 },release:noop,lots:[gallery.lot],EDGE_LOTS:[],galleryUnlocked:()=>street.unlocked,
 free:()=>!I2.on&&!I2.busy,asking:false,forwardStride:0,SHOE_CLEARANCE:.235,CAM_BACK:1.95}
vm.runInNewContext([game('function streetDoor('),artist.slice(0,artist.indexOf('function toGallery(')),
 'this.gallery=galleries[0]'].join('\n'),street)
function walkFrames(n=24){for(let i=0;i<n;i++)street.frame(1/60)}
const d=street.gallery
function standByGallery(depth,across=0){
 Object.assign(player,{x:d.x+d.nx*depth+d.nz*across,z:d.z+d.nz*depth-d.nx*across,yaw:d.yaw})
}
standByGallery(.36);street.forwardStride=0;walkFrames()
assert(!visits.length&&gallery.lot.ajar===1,'Gallery opens before the artist chapter')
street.unlocked=true;street.forwardStride=0;walkFrames()
assert(!visits.length&&gallery.lot.ajar===1,'Unlocked gallery waits for walking')
gallery.move({x:12,z:8,editAngle:38,editScale:.8})
walkFrames();assert.equal(gallery.lot.ajar,0)
const hinge2=gallery.lot.leaves[0].getWorldPosition(new THREE.Vector3())
assert(Math.hypot(d.x-hinge2.x,d.z-hinge2.z)<d.half+.04,'Moved gallery cue stays on its own opening')
standByGallery(.36);player.yaw+=Math.PI/2;street.forwardStride=.04;walkFrames()
assert(!visits.length,'Passing a gallery')
standByGallery(.36);walkFrames()
assert.equal(visits[0].key,'gallery')
assert(dist([visits[0].exit.x,visits[0].exit.z])>1.95)
I2.busy=false;I2.cool=visits[0].exit.door;controls.F=true;walkFrames()
assert.equal(visits.length,1)
controls.F=false;street.forwardStride=0;standByGallery(1.55);walkFrames()
d.onSelect();assert.equal(visits.length,2,'Preserve direct gallery interaction')
I2.busy=false

// Use the storehouse geometry, its actual step, and the chapter's story
// checks. No active campaign, ticket, mission or save is modified here.
const data={step:3},signboard={visible:true},star={body:{visible:false}}
Object.assign(street,{N:{x:0,z:0},solids:[],INTRO:{ui:{box:{style:{}}}},ink:'#251f1a',cream:'#fff8e7',gold:'#ffce42',
 muralKit:{make:()=>new THREE.Group()},data,signboard,star,owner:{m:{visible:false}},mounts:[],
 canExploreDoor:()=>!I2.busy&&!I2.on&&!street.modal,availableHere:()=>street.permitted,permitted:true,active:()=>street.playingChapter,playingChapter:true,
 outdoors:()=>!I2.on&&!I2.busy,near:(pt,r)=>dist(pt)<r,dist,document:world.document,mapBox:world.mapBox,
 tasksPanel:world.tasksPanel,playing:null,editor:null,speaking:false,talk:null,refresh:noop,brake:noop})
vm.runInNewContext([
 section(chapter,' const sx=N.x+',' function stepAt(x,z){').split(' function stepAt(x,z){')[0],
 section(chapter,' function stepAt(x,z){','\n }'),
 venue.slice(venue.indexOf(' function enterClub(){'),venue.indexOf(' const previous=P2.drawMap')),
 'this.frame=walkIntoClub;this.club={sx,sz,step,boards,clubDoor,clubLeaf};this.inside=()=>!!INTERIOR.on'
].join('\n'),street)
const {sx,sz,step,clubDoor,clubLeaf}=street.club
Object.assign(player,{x:sx+2,z:sz,yaw:Math.PI/2})
street.permitted=false;street.forwardStride=.04;walkFrames()
assert.equal(visits.length,3,'A visit is possible before purchase')
assert.equal(data.step,3,'Early entry does not buy the club')
I2.busy=false;I2.cool=clubDoor;controls.F=true;walkFrames()
controls.F=false;street.forwardStride=0
for(const chapterStep of [4,7,8]){
 data.step=chapterStep;street.playingChapter=chapterStep!==8
 street.modal=true;walkFrames(36);assert.equal(clubLeaf.rotation.y,0)
 street.modal=false;street.permitted=true;step.visible=false;walkFrames();assert(!I2.busy)
 step.visible=true;street.forwardStride=0;walkFrames();assert.equal(clubLeaf.rotation.y,.47)
 const n=visits.length
 street.forwardStride=.04;player.yaw=0;walkFrames();assert.equal(visits.length,n)
 player.yaw=Math.PI/2;player.x=sx+2.36;walkFrames();assert.equal(visits.length,n)
 player.x=sx+2;walkFrames();assert.equal(visits.length,n+1)
 assert.equal(visits.at(-1).key,'venue');assert(clubLeaf.rotation.y>1.2)
 I2.busy=false;I2.cool=clubDoor;controls.F=true;walkFrames();assert.equal(visits.length,n+1)
 controls.F=false;street.forwardStride=0
}
console.log('Foot Rocker, gallery and Underground passed: linked hinges, edited parcels, open visits, step, pass, tap, return and replay')
