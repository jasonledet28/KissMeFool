// Exercise the real district, hinges, room and ride editor against an in-memory save.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {world,moduleSource}=require('./check-soda-door.cjs')
const {P,inp,INTERIOR:I,THREE}=world
// Each call to compactCatalog starts with a fresh layout.
world.catalog=structuredClone(require('./Game/catalog.json'))
const shop=world.setup(126)
world.catalog=structuredClone(require('./Game/catalog.json'))
const bike=world.setup(51)
const lot=shop.lot,[leaf]=lot.leaves
assert.equal(shop.modelId,'skateShop')
assert(leaf&&!shop.items[0].parts.some(p=>p.batch.o===leaf),'Keep the glass door out of static batches')
const noop=()=>{},steps=[],taps=[],controls={},saved={bike:[2,4],scooter:[1,1],skate:[1,2]}
let dialog,storageEvent,calls=0,preview
function element(tag){
 return {style:{},dataset:{},children:[],addEventListener:noop,setAttribute(k,v){this[k]=v},
  set innerHTML(v){if(tag==='div'&&v.includes('aria-live'))this.children=[{},{},{}]},
  append(c){this.children.push(c)},replaceChildren(){this.children=[]},
  querySelectorAll:()=>[],querySelector(q){return controls[q]??=element(q)},
  showModal(){this.open=true},close(){this.open=false;this.onclose()}}
}
const canvas=world.document.createElement
Object.assign(world.document,{body:{append:d=>dialog=d},querySelector:()=>dialog?.open?dialog:null,
 createElement:t=>t==='canvas'?canvas():element(t)})
controls.canvas=Object.assign(canvas(),{width:8,height:8})
world.INTRO.stage='done'
Object.assign(world.shoeStick,{digital:new Set(),release:noop})
const storage={rideStyles:saved}
Object.assign(world,{addEventListener:(key,fn)=>{if(key==='storage')storageEvent=fn},lots:[lot,bike.lot],EDGE_LOTS:[],Path2D:class{ellipse(){}},ImageData:class{},
 MH:{onStep:f=>steps.push(f),onTap:f=>taps.push(f),near:(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r,
  save:(key,v)=>{storage[key]=structuredClone(v);calls++},load:key=>storage[key]},
 RIDES:['bike','scooter','skate'].map(kind=>({kind,m:new THREE.Group(),w:1})),
 detailControl:{sync:noop,record:noop,bind:noop},renderer:{getRenderTarget:noop,setRenderTarget:noop,render:(s,c)=>{
  preview=s
  if(s.children.length!==2)return
  for(const board of s.children){
   const {min,max}=new THREE.Box3().setFromObject(board)
   assert(min.x>=c.left&&max.x<=c.right&&min.y>=c.bottom&&max.y<=c.top,'Both views must fit in the preview')
  }
 },readRenderTargetPixels:noop},
 bubbleEl:{style:{}},jumpSources:new Set()})
vm.runInContext([moduleSource('deck-prints'),moduleSource('grip-prints'),moduleSource('ink3d'),moduleSource('gnarly-skates'),moduleSource('ride-shops'),
 'installRideShops({},new Set(),{value:new THREE.Vector2()})'].join('\n'),world)
const before=world.RIDES.map(v=>v.shopModel)
function tick(n=1){
 for(let i=0;i<n;i++){
  world.step(1/60)
  for(const hook of steps)hook(1/60)
  world.tickRoomDoors(1/60)
 }
}
function finish(){assert(I.busy);world.swapRoom();tick(30);I.busy=false}
function stand(depth,across=0,l=lot){
 const {nx,nz}=l,d=l.dep/2+depth,u=(l===lot?-74:2)*l.fw/242+across
 Object.assign(P,{x:l.x+nx*d+nz*u,z:l.z+nz*d-nx*u,yaw:Math.atan2(nx,nz)})
}
stand(1,0,bike.lot)
const repair=world.rideShopCue()
assert.deepEqual([...repair.kinds],['bike','scooter'])
repair.onSelect()
assert.equal(dialog['aria-label'],'Pumped Up Bicycle')
controls['footer button'].onclick()
stand(.38);tick(24)
assert(!world.rideShopCue()&&!I.busy&&leaf.rotation.y===.47,'Pause at door without outdoor customization or entry')
stand(2.5);tick(28);assert.equal(leaf.rotation.y,0)
stand(-.4);tick(25);assert(!I.busy&&!leaf.rotation.y,'Wrong side')
stand(.35,1.3);tick(25);assert(!leaf.rotation.y,'Window')
stand(.4);world.MISSIONS.active={};tick(24);assert(leaf.rotation.y>0)
world.MISSIONS.active=null;shop.setPresent(false);tick(24);assert(!leaf.rotation.y)
shop.setPresent(true);stand(.36);P.yaw+=Math.PI/2;inp.F=true;tick(30)
assert(!I.busy,'Passing the shop')
stand(.4);P.yaw+=Math.PI;inp.F=false;inp.B=true;tick(24);inp.B=false
assert(!I.busy,'Backing up')
stand(2);inp.F=true;tick(82);assert(I.busy&&leaf.rotation.y>1.1)
finish()
assert.equal(I.roomKey,'skateShop');assert.equal(world.lookPitch,.2)
const room=I.room
assert(room.portal&&!room.guestCue(),'No prompt at spawn')
tick(43);inp.F=true;tick(44);inp.F=false
const cue=room.guestCue()
assert.equal(cue.obj,room.skateCounter)
cue.onSelect()
assert.equal(dialog['aria-label'],'Gnarly Skates')
const tabs=controls.header.children
const tiles=()=>controls.section.children[1].children
const page=()=>controls.section.children[2].children
const name=()=>controls.section.children[0].children[1].textContent
assert.deepEqual(tabs.slice(1).map(t=>t.textContent),['Deck','Grip tape','Wheels'])
assert.equal(name(),'2 · Blue wave')
controls.header.children[2].onclick();assert.equal(name(),'2 · Blue wave','Previous paired prints keep both faces')
controls.header.children[3].onclick();assert.equal(name(),'3 · Mint')
tiles()[0].onclick()
controls['footer button'].onclick()
assert.equal(world.RIDES[2].shopModel,before[2]);assert.equal(calls,0)
cue.onSelect()
for(const [tab,id,total] of [[controls.header.children[1],199,200],[controls.header.children[2],91,100]]){
 tab.onclick()
 const designs=new Set()
 for(let i=0;i<total/10;i++){
  for(const button of tiles())designs.add(button.title)
  page()[2].onclick()
 }
 assert.equal(designs.size,total)
 const jump=page()[1];jump.value=String(Math.floor(id/10));jump.onchange()
 tiles()[id%10].onclick()
 assert(name().startsWith((id+1)+' · '))
 assert.equal(tiles()[id%10]['aria-pressed'],true)
}
assert.equal(preview.children.length,2)
assert(preview.children[0].rotation.x>0&&preview.children[1].rotation.x<0)
controls.header.children[3].onclick();tiles()[3].onclick()
controls['.save'].onclick()
assert.deepEqual(storage.rideStyles,{...saved,skate:[199,3,91]})
assert.notEqual(world.RIDES[2].shopModel,before[2])
const equipped=world.RIDES[2].shopModel
storageEvent({key:'scribble.rideStyles',newValue:JSON.stringify({skate:[55,2,72]})})
assert.equal(calls,1,'No write back when a different window equips a print')
assert.notEqual(world.RIDES[2].shopModel,equipped)
cue.onSelect()
assert(name().startsWith('56 · '))
controls.header.children[2].onclick();assert(name().startsWith('73 · '))
controls['footer button'].onclick()
for(const i of [0,1])assert.equal(world.RIDES[i].shopModel,before[i])
P.yaw=Math.PI;inp.F=true;tick(75);inp.F=false
assert(room.portal.ajar>0&&!I.busy)
inp.B=true;tick(66);inp.B=false;assert.equal(room.portal.ajar,0)
inp.F=true;tick(109);finish()
assert(!I.on&&I.cool===lot&&Math.cos(P.yaw-Math.atan2(lot.nx,lot.nz))<-.99)
assert(Math.abs((P.x-lot.x)*lot.nx+(P.z-lot.z)*lot.nz-lot.dep/2-2.35)<.001)
tick(1)
for(const angle of [90,33]){
 shop.move({x:30,z:40,editAngle:angle,editScale:angle===90?.72:1.4})
 stand(.38)
 const pivot=leaf.getWorldPosition(new THREE.Vector3())
 assert(Math.abs((pivot.x-P.x)*lot.nz-(pivot.z-P.z)*lot.nx+32*lot.fw/242)<.001)
 tick(25);assert.equal(leaf.rotation.y,.47)
 inp.F=true;tick(1);finish();assert.equal(I.roomKey,'skateShop')
 world.leaveRoom();finish();tick(1)
}
stand(.38);tick(25)
const ray=new THREE.Raycaster(new THREE.Vector3(P.x,1,P.z),new THREE.Vector3(-lot.nx,0,-lot.nz))
shop.items[0].m.updateMatrixWorld(true)
assert(taps[0](ray));finish();assert.equal(I.roomKey,'skateShop')
world.leaveRoom();finish()
// Both the outdoor pump and the indoor register point at the same inventory.
Object.assign(world.P2,{coins:7,addCoins(n){this.coins+=n}})
const anchor=new THREE.Object3D()
Object.assign(I,{on:true,roomKey:'cycleFix',room:{bikeCounter:anchor}})
Object.assign(P,{x:0,z:2.1,grounded:true})
assert(!world.rideShopCue())
P.z=1
function scooter(){
 const cue=world.rideShopCue()
 assert.deepEqual([...cue.kinds],['bike','scooter'])
 cue.onSelect()
 controls.header.children.find(b=>b.dataset.kind==='scooter').onclick()
}
const toggle=()=>controls.section.children[0].children[2].onclick()
const pay=controls['.save']
scooter();toggle()
assert(pay.disabled&&pay.textContent.includes('$3'))
pay.onclick();assert.equal(world.P2.coins,7)
controls['footer button'].onclick()
assert.equal(storage.scootersOwned,undefined)
world.P2.coins=15
scooter();toggle()
assert.equal(pay.textContent,'Buy & equip · $10')
controls.header.children.find(b=>b.dataset.kind==='bike').onclick()
pay.onclick()
assert.equal(storage.scootersOwned,undefined)
assert.equal(world.RIDES[1].shopModel,before[1])
scooter();toggle();pay.onclick();pay.onclick()
assert.equal(world.P2.coins,5)
assert.deepEqual(storage.scootersOwned,['comet'])
assert.equal(storage.scooterModel,'comet')
assert.notEqual(world.RIDES[1].shopModel,before[1])
for(const model of ['classic','comet']){
 scooter();toggle();assert.equal(pay.textContent,'Equip');pay.onclick()
 assert.equal(storage.scooterModel,model)
 assert.equal(world.P2.coins,5)
}
assert.deepEqual(storage.rideStyles.scooter,[1,1])
assert.deepEqual(storage.rideStyles.bike,[2,4])
console.log('Gnarly Skates and Pumped Up Bicycle passed: shop entry, 200 decks, 100 grips, cancel, live sync, pump, counter, funds, ownership and re-equip.')
