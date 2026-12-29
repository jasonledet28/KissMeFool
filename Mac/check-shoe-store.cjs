// Day 2 integration. Run bare against source or pass a packaged Park.html.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const runtime=bundle&&fs.readFileSync(path.join(path.dirname(process.argv[2]),'runtime.js'),'utf8')
function section(file,start,end,includeEnd=true){
 const source=file==='interiors.js'||file==='district-runtime.js'?runtime:bundle
 const src=source||fs.readFileSync(path.join(__dirname,file),'utf8')
 const a=src.indexOf(start),b=src.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing game section '+start)
 return src.slice(a,b+(includeEnd?end.length:0))
}
// Derive the street, arena and shop from the same resized city as Playtest.
const world=vm.runInNewContext([
 section('blocks.js','const blockCut=','function canalWater(',false),
 section('Game/neighborhood.html','const BLK=','const SZ=STREETS.map((_,i)=>(i-1)*STREET_SP);'),
 section('Game/neighborhood.html','const arenaLot=', ';'),
 section('Game/neighborhood.html','const mapBase=compactCatalog(',');')
  .replace('/*MAP_DATA*/',()=>fs.readFileSync(path.join(__dirname,'Game/catalog.json'),'utf8')),
 '({AVE,SZ,STREETS,arenaLot,parcels:mapBase.lots})'
].join('\n'))
const lot=world.parcels[69]
assert.equal(lot.shop,'sole')
assert(!lot.deleted&&!lot.stoop)
assert.notEqual(world.parcels[96].shop,'sole','Old 7th Ave shop must not be active')
assert.equal(world.parcels.filter(l=>l.shop==='sole'&&!l.deleted).length,1)
assert(Math.abs(world.arenaLot.x-lot.x)<lot.w/2&&world.arenaLot.z<world.SZ[0]&&world.SZ[0]<lot.z,
 'The arena and store entrances should face each other across Carroll Street')
const code=[
 section('Game/neighborhood.html','function streetDoor(','\n}'),
 section('Game/neighborhood.html','const SHOE_CLEARANCE=', ';'),
 section('Game/neighborhood.html','function drawMapMark(mk,','\n}'),
 'function updateCutaway(R){'+section('interiors.js','if(R.tag)R.tag.visible=','\n')+'}',
 'const ST=P2,D={},T={},shopOpen=false,ui=()=>({box:new Element()})',
 section('Game/neighborhood.html','function canShop(visiting=false)','\n  }'),
 section('Game/neighborhood.html','ST.canBrowseStreet=',';'),
 section('designer-laces.js','globalThis.DESIGNER_LACES=(()=>{','\n})();'),
 section('shoe-memory.js','globalThis.playSoleMemory=','\n};'),
 section('shoe-store.js','const STORY=(()=>{','globalThis.STORY=STORY')
].join('\n')
const noop=()=>{},clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const ctx=new Proxy({getImageData:(x,y,width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)})},
 {get:(o,k)=>o[k]??noop})
class Element {
 constructor(){
  this.children=[];this.dataset={};this.attrs={};this.style={setProperty:noop};this.className=''
  const classes=new Set()
  this.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)}
 }
 append(...els){this.children.push(...els);for(const e of els)if(typeof e==='object')e.parent=this}
 appendChild(e){this.append(e);return e}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)}
 replaceChildren(...els){this.children=[];this.append(...els)}
 find(test){if(test(this))return this;for(const e of this.children){const q=e.find?.(test);if(q)return q}}
 click(){if(!this.disabled)this.onclick?.({target:this,stopPropagation:noop})}
 cloneNode(){return new Element()}
 getBoundingClientRect(){return {x:10,y:30,width:110,height:110}}
 scrollIntoView(){this.inView=true}
 getContext(){return ctx}
 addEventListener(){} setAttribute(k,v){this.attrs[k]=v} removeAttribute(){} focus(){} animate(){}
}
function game(save={}){
 const body=new Element(),button=name=>body.find(e=>e.className.split(' ').includes(name))
 const document={body,createElement:()=>new Element(),getElementById:()=>new Element(),querySelector:()=>null}
 // Use the actual retail fixtures for ray tests, including the card layout.
 const home={box:new THREE.Group(),bed:[0,0]},sole={w:6.6,d:6.7,h:3.5,group:new THREE.Group(),blocks:[]}
 const plane=(w,h,t,pos,rotY=0,rotX=0)=>{
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h))
  mesh.position.set(...pos);mesh.rotation.set(rotX,rotY,0);sole.group.add(mesh);return mesh
 }
 const INTERIOR={O:new THREE.Vector3(),on:true,roomKey:'treehouse',room:home,rooms:{treehouse:home,sole}}
 const DAY={started:true,day:1,WR:{on:false}},P={x:0,y:.015,z:1.38,yaw:0,grounded:true}
 const P2={coinsOn:true,coins:0,beginRoaming:noop,stage:'roam',decorate:noop,addCoins:n=>P2.coins+=n}
 const WARDROBE={ownedSocks:[],socks:'none',addSocks:id=>WARDROBE.ownedSocks.push(id),equipSocks:id=>WARDROBE.socks=id}
 const MISSIONS={stepHooks:[],tapHooks:[]}
 const MH={save:(k,v)=>save[k]=JSON.parse(JSON.stringify(v)),load:(k,d)=>save[k]??d,toast:noop,
  onTap:f=>MISSIONS.tapHooks.push(f),onStep:f=>MISSIONS.stepHooks.push(f)}
 const inp={},mapBox=new Element(),mapDiscs=[],visits=[]
 function enterRoom(key,exit){
  visits.push(key)
  Object.assign(INTERIOR,{on:true,roomKey:key,room:INTERIOR.rooms[key],exit})
  Object.assign(P,{x:0,z:1.38,yaw:0});inp.F=false
 }
 function leaveRoom(){INTERIOR.on=false;Object.assign(P,INTERIOR.exit)}
 let now=0,id=0,queue=[]
 function setTimeout(fn,ms=0){queue.push({fn,id:++id,at:now+ms});return id}
 function clearTimeout(key){queue=queue.filter(q=>q.id!==key)}
 function run(ms=16){
  for(let end=now+ms;now<end;){
   const n=Math.min(16,end-now);now+=n
   const ready=queue.filter(q=>q.at<=now);queue=queue.filter(q=>q.at>now)
   for(const q of ready)q.fn(now)
   for(const f of MISSIONS.stepHooks)f(n/1000)
   if(INTERIOR.on&&INTERIOR.room===home)scope.updateCutaway(home)
  }
 }
 const cam=new THREE.PerspectiveCamera(60,480/720,.1,50)
 const renderer={domElement:{getBoundingClientRect:()=>({left:0,top:0,width:480,height:720})}}
 const scope={THREE,Element,document,Path2D:class{},P,P2,DAY,INTERIOR,WARDROBE,MISSIONS,MH,inp,clamp,cam,renderer,
  get forwardStride(){return inp.F&&!inp.B&&P.grounded ? .04 : 0},
  state:'play',INTRO:{skip:noop,inConversation:()=>false},talk:null,enterRoom,leaveRoom,
  mapBox,mapDiscs,hud:new Element(),hc:ctx,hudX:x=>x,hudZ:z=>z,WATCH_ZOOM:3,HS:1,
  tasksPanel:new Element(),shoeStick:{digital:new Set(),release:()=>{inp.F=false}},jumpSources:new Set(),
  BALL_R:.015,surfaceY:()=>0,lookYaw:0,lookPitch:0,enterHome:()=>enterRoom('treehouse'),
  AVE:world.AVE,SZ:world.SZ,STREETS:world.STREETS,lots:[{...lot,fc:{shop:lot.shop}}],
  performance:{now:()=>now},setTimeout,clearTimeout,requestAnimationFrame:f=>setTimeout(f,16),cancelAnimationFrame:clearTimeout,
  addEventListener:noop,innerWidth:480,innerHeight:720,devicePixelRatio:2,PS:{idleFrame:'idle'},SHOE_META:{idle:{w:240,h:240}},
  castArt:{paint:()=>true},sockShoeArt:(_,image)=>image,
  shoeTex:()=>new THREE.Texture({width:240,height:240}),sockKit:{designs:{none:{},stripes:{name:'Stripes',price:3}},preview:()=>new Element()}}
 scope.window=scope
 scope.sockCatalog={stock:Object.entries(scope.sockKit.designs)}
 vm.runInNewContext(code,scope)
 const buildRoom=vm.runInNewContext('({'+section('interiors.js','sole(R,{plane,tex}){','\n },')+'}).sole',
  {THREE,roomPart:()=>new THREE.Group(),DESIGNER_LACES:{styles:scope.DESIGNER_LACES.styles,windowTexture:noop}})
 buildRoom(sole,{plane,tex:noop})
 function tap(target,offset=0,dx=0,dy=0){
  const at=target.getWorldPosition(new THREE.Vector3())
  cam.position.copy(at);cam.position.x+=dx;cam.position.y+=dy;cam.position.z+=18;cam.updateMatrixWorld()
  const ray=new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(offset/240,0),cam)
  if(offset)assert.equal(ray.intersectObject(target,false).length,0,'Exercise the padded hit area')
  return MISSIONS.tapHooks.some(f=>f(ray,{clientX:240+offset,clientY:360}))
 }
 function map(expanded=false){
  mapBox.classList[expanded?'add':'remove']('big')
  mapDiscs.length=0;P2.drawMap();mapBox.classList.remove('big')
  return mapDiscs
 }
 const panel=button('soleOverlay'),close=()=>button('soleClose').click()
 return {scope,save,body,home,sole,button,S:scope.STORY,laces:scope.DESIGNER_LACES,DAY,P,P2,inp,
  map,run,tap,close,panel,leaveRoom,visits,INTERIOR,WARDROBE}
}

if(require.main!==module){module.exports={game,section};return}
const {S,DAY,P,P2,WARDROBE,home,sole,run,tap,map,button,body,panel,close,inp,visits,save,leaveRoom,laces}=game()
// Only the custom high-tops get an overlay. Keep the west shutter clear.
const panels=[],front=section('district-runtime.js',"if(id==='sole'&&globalThis.STORY?.locate(l))", '\n  }')
vm.runInNewContext(front,{id:'sole',l:{...lot,fc:{shop:lot.shop}},STORY:S,DESIGNER_LACES:laces,
 k:lot.w/242,D:lot.d,b:{children:[new THREE.Group()]},panel:(_,x,y,z,w,h,texture)=>{
  assert(Math.abs(w/h-texture.image.width/texture.image.height)<1e-3,'The facade art must keep its proportions')
  panels.push({x,w,h})
 }})
assert.equal(panels.length,1,'Keep the shutter beside the doors unpainted')
assert(panels.some(p=>p.x-p.w/2 > S.shop.half&&p.w>p.h),'Custom shoes to the right of the door')
run()
assert.equal(S.step,'locked')
assert.equal(home.tag.visible,false)
assert.equal(tap(home.tag),false)
assert.equal(map().length,0)
DAY.day=2;run()
assert.equal(S.step,'tag')
assert.equal(home.tag.visible,true)
home.box.visible=false;run()
assert(!home.tag.visible&&!tap(home.tag),'Cutaway must hide and disable the tag')
home.box.visible=true;run()
const version=home.tag.material.map.version
run(500)
assert(home.tag.material.map.version>version,'Unopened tag must shimmer')
assert(tap(home.tag))
assert(S.modal()&&!panel.hidden&&!button('soleClose').hidden)
assert.equal(panel.dataset.type,'tag')
assert.equal(save.story.step,'find')
assert.equal(S.address,'29 Carroll Street')
assert(body.find(e=>e.innerHTML?.includes(S.address)&&e.innerHTML.includes('Foot Rocker')),
 'Read the name and address directly from the price tag')
assert.equal(map().length,0)
run(800)
assert(button('soleFlight'),'Shop stamp flies from the price tag')
run(1000)
assert(!button('soleFlight'))
for(const expanded of [false,true]){
 const marks=map(expanded)
 assert.equal(marks.length,1)
 assert.equal(marks[0][0],S.shop.x)
 assert.equal(marks[0][1],S.shop.z)
}
close()
assert(!S.modal())
assert(tap(home.tag));run(800)
assert(!button('soleFlight'),'Reading again must not replay the unlock')
close()
assert.equal(game(save).S.step,'find')

// An immediate X still unlocks the map, without leaving a stray stamp.
const quick=game()
quick.DAY.day=2;quick.run()
assert(!quick.tap(quick.home.tag,23))
assert(quick.tap(quick.home.tag,20),'The tag needs a 44px minimum tap area')
quick.close();quick.run(2000)
assert.equal(quick.map().length,1)
assert(!quick.button('soleFlight')&&!quick.S.modal())

leaveRoom()
const {fx,fz,nx,nz,half}=S.shop
assert.deepEqual([fx,fz,nx,nz],[lot.x,lot.z-lot.d/2,0,-1],'The centered doors face the arena')
assert(Math.abs(half-31*lot.w/242)<1e-8,'The entry zone matches the double doors')
function move(out,side,forward){
 Object.assign(P,{x:fx+nx*out+nz*side,z:fz+nz*out-nx*side,yaw:Math.atan2(nx,nz)})
 inp.F=forward
}
for(const sign of [-1,1]){
 move(.36,sign*(half+1),true);run(1800)
}
move(.36,0,false);run(1800)
inp.F=true;P.yaw+=Math.PI;run(300)
assert(!S.modal()&&S.step==='find'&&!visits.length,'Window and doorstep must not force a memory')
move(.36,0,true);run()
assert.deepEqual(visits,['sole'])
run(200)
assert.equal(panel.dataset.type,'memory')
assert(S.modal()&&!tap(sole.rack))
assert.equal(game(save).S.step,'open','Reload during fitting must not replay memory')
run(5500)
assert(!S.modal())
assert.equal(save.story.step,'open')
leaveRoom();move(2,0,false);run()
move(.36,0,true);run(500)
assert.deepEqual(visits,['sole','sole'])
assert(!S.modal(),'The memory must only play on first entry')
assert.equal(game({story:{ch:1,step:'flash'}}).S.step,'open','Recover legacy mid-memory saves')

// Picking a swatch is free. Confirming a purchase debits once and equips it.
Object.assign(P,{x:sole.rack.position.x,z:-1.5})
run()
assert(!button('solePrompt').hidden)
assert.equal(button('solePrompt').textContent,'Try on laces')
assert(tap(sole.rack,0,0,1))
assert.equal(panel.dataset.type,'rack')
assert.equal(panel.attrs['aria-label'],'Strings-O-Matic')
const select=id=>body.find(e=>e.dataset.lace===id).click(),buy=()=>button('soleBuy').click()
assert.equal(new Set(laces.styles.map(s=>s.id)).size,laces.styles.length)
assert.deepEqual(Array.from(laces.styles.slice(0,6),s=>s.id),['picnic','voltage','daisy','slices','crosswalk','orbit'])
const {price,id}=laces.styles[0]
const groups=['All','Classics','City & Play','Snacks & Pets','Outdoors','Patterns','Owned']
const filter=button('soleCollection'),rack=button('soleChoices')
assert.deepEqual(filter.children.map(o=>o.value),groups)
assert.equal(filter.value,'All')
assert.equal(rack.children.length,101)
const switchGroup=(key,expected)=>{
 const balance=P2.coins,worn=laces.equipped()
 rack.scrollTop=72;filter.value=key;filter.onchange()
 assert.equal(rack.scrollTop,0)
 assert.deepEqual(rack.children.map(c=>c.dataset.lace),expected)
 assert.deepEqual(rack.children.filter(c=>c.attrs['aria-pressed']==='true'),[rack.children[0]])
 assert.equal(P2.coins,balance);assert.equal(laces.equipped(),worn)
}
switchGroup('Owned',['none'])
for(const [group,styles] of Object.entries(laces.collections)){
 switchGroup(group,Array.from(styles,s=>s.id))
}
const all=[...laces.styles.map(s=>s.id),'none']
switchGroup('All',all)
select(id);buy()
assert(!laces.owned(id));assert.equal(P2.coins,0)
P2.addCoins(price);select(id)
assert.equal(P2.coins,price)
buy();buy();assert(laces.owned(id));assert.equal(laces.equipped(),id);assert.equal(P2.coins,0)
switchGroup('Owned',[id,'none'])
select('none');buy();assert.equal(laces.equipped(),'')
select(id);buy();assert.equal(P2.coins,0);assert.equal(laces.equipped(),id)
switchGroup('All',all)
// Test every new design, including the last row, against a disposable wallet.
for(const s of laces.styles.slice(1)){
 assert(Number.isInteger(s.price)&&s.price>0)
 P2.addCoins(s.price)
 select(s.id);assert.equal(P2.coins,s.price)
 buy();buy();assert.equal(P2.coins,0);assert.equal(laces.equipped(),s.id)
}
switchGroup('Owned',all)
close();run();button('solePrompt').click()
assert.equal(button('soleCollection').value,'All')
const last=laces.styles.at(-1).id
assert(body.find(e=>e.dataset.lace===last).inView,'Bring equipped pair into view on reopening')
assert.equal(game(save).laces.equipped(),last)
select(id);buy();assert.equal(P2.coins,0);assert.equal(laces.equipped(),id)
close()
// Six product windows select their own design. The counter is no longer a store trigger.
Object.assign(P,{x:-.95,z:-1.5});run()
assert(button('solePrompt').hidden)
assert(!tap(sole.rack,0,-2.79))
WARDROBE.socks='stripes'
for(const [i,style] of laces.styles.slice(0,6).entries()){
 assert(tap(sole.rack,0,i%2?.38:-.38,.54-.43*Math.floor(i/2)))
 assert.equal(body.find(e=>e.dataset.lace===style.id).attrs['aria-pressed'],'true')
 assert(!body.find(e=>e.dataset.sock))
 close()
}
assert.equal(WARDROBE.socks,'stripes')
assert.equal(laces.equipped(),id)
const loaded=game(save)
assert.equal(loaded.laces.equipped(),id)
assert.equal(loaded.S.step,'open')
assert.equal(loaded.map(true).length,1)
loaded.S.reset()
assert(!loaded.laces.owned(id)&&loaded.S.step==='locked')
for(const [step,want] of [['','tag'],['store','find'],['rack','open']]){
 const g=game()
 g.leaveRoom();g.S.playStep(step);g.run(1000)
 assert.equal(g.S.step,want)
 assert.equal(g.DAY.day,2)
 assert(!g.S.modal())
 if(step==='store')assert(!g.INTERIOR.on)
 else assert.equal(g.INTERIOR.roomKey,step?'sole':'treehouse')
}
console.log('Day 2 · price tag, watch pin, walk-in memory, designer lace purchases, saves and checkpoints passed')
