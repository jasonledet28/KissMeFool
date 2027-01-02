// node Mac/check-neighborhood-rooms.cjs
// Exercise the real room builder, registry, portal, collision and cache without
// a display. The canvas draws are stubbed, so still review artwork in Playtest.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const game=read('Game/neighborhood.html')
function section(a,b){
 const i=game.indexOf(a),j=game.indexOf(b,i+1)
 assert(i>=0&&j>i,'Missing game section '+a)
 return game.slice(i,j)
}
const expected=[
 'earlyCup','bagel','bagBakery','barber','books','cycleFix','tireShop','deli',
 'firehouse','bodega','toolsShop','records','pizza','electronics','books','midCup',
 'vintageShop','flowers','iceShop','burgerShop','petShop','puppetStage','artShop',
 'comicShop','toysShop','laundry','instrumentShop','lateCup','studio'
]
const other=['school','meetingHome','canalCondo','apartment','library','unionMarket']
const document={createElement(tag){
 assert.equal(tag,'canvas')
 return {getContext:()=>new Proxy({},{get:(o,k)=>o[k]??(()=>{})})}
}}
const I={scene:new T.Scene(),rooms:{},O:{x:4,y:50,z:-12},on:true,busy:false}
const P={grounded:true,yaw:Math.PI}
const host={roomTone:3}
const modules=['blocks.js','district.js','street-art.js','escape-batch.js','ink3d.js','neighborhood-rooms.js'].map(read).join('\n')
const test=Function('THREE','document','globalThis','window','INTERIOR','P','catalog',modules+'\n'+`
 class Path2D{constructor(d){assertValidPath(d)}}
 function assertValidPath(d){if(!d.startsWith('M'))throw Error('Invalid sign lettering')}
 const ROOM_DEFS={},state='play',talk=null,cam={position:new THREE.Vector3().copy(INTERIOR.O)}
 const clamp=THREE.MathUtils.clamp,forwardStride=1
 let exits=0
 function leaveRoom(){exits++}
 ${section('const ROOMKIT=','const ROOM_DEFS=')}
 ${section('function interiorStep()', 'function interiorAddDoor(')}
 globalThis.neighborhoodRoom=neighborhoodRoom
 ${read('neighborhood-doors.js')}
 const {lots}=compactCatalog(catalog)
 const rows=lots.filter(l=>!l.deleted).map(l=>({...l,id:districtLot(l)}))
 const PZ={lot:rows.find(l=>l.id==='pizza')}
 PZ.z=PZ.lot.z
 const FACE=1.2
 const SHOPS=(function(lots){
  ${section('const SHOPS=','SHOPS.lemonade=')}
  return SHOPS
 })(rows.map(l=>({...l,fc:{shop:l.shop}})))
 return {rows,roomPanels,sites:streetVisits.sites,defs:ROOM_DEFS,roomGet,tickRoomDoors,interiorStep,exits:()=>exits,
   atShop(){${section('const till=INTERIOR.on','const counter=atShop')}return !!atShop}}
`)(T,document,host,host,I,P,JSON.parse(read('Game/catalog.json')))
const stock=test.rows.filter(l=>expected.includes(l.id))
assert.deepEqual(stock.map(l=>l.id).sort(),expected.slice().sort())
function register(id,lot={}){
 const home=id==='apartment'
 host.registerStreetVisit(home?'flats':id,new T.Group(),lot,{
  home,h:430,w:4.3125,d:10.7,offset:0,placed:['library','unionMarket','canalCondo'].includes(id)
 })
 assert(test.defs[id]?.exploration,id+' missing exploration room')
 assert.deepEqual(test.roomPanels[id],[1.58,2.5,'pair'],id)
}
for(const l of stock)register(l.id,l)
for(const id of other)register(id)
const keys=[...new Set([...expected,...other])]
assert.equal(keys.length,34)
function visit(id){
 host.visitRoomCache(id)
 const R=test.roomGet(id)
 I.room=R;I.roomKey=id
 assert(Object.keys(I.rooms).length<=3)
 assert.equal(R.group.parent,I.scene)
 return R
}
function checkFloor(R,id){
 const [sx,sz]=R.spawn
 function walk(x,z){
  const ax=I.O.x+x,az=I.O.z+z
  P.x=ax;P.z=az
  test.interiorStep()
  assert(Math.abs(P.x-ax)<1e-7&&Math.abs(P.z-az)<1e-7,id+' blocked at '+x+', '+z)
 }
 function line(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.05)
  for(let i=0;i<=n;i++)walk(x+(u-x)*i/n,z+(v-z)*i/n)
 }
 assert(R.blocks.length>0)
 for(const [x,z,u,v] of R.blocks)assert(x<u&&z<v&&[x,z,u,v].every(Number.isFinite),id)
 line(sx,sz,0,-1.1)
 assert.equal(test.atShop(),false,id+' counter catches center aisle')
 if(id==='books'){
  assert.equal(R.playtestLabel,'Balcony Books')
  const stock=R.group.getObjectByName('Balcony Books · stock')
  assert(stock?.isMesh&&stock.geometry.index&&stock.material.map,'Shared book jacket and spine atlas')
  const shops=test.sites.filter(site=>site.id==='books')
  assert.equal(shops.length,2)
  for(const shop of shops)assert.equal(shop.shape[0],0,'Door must open between both display bays')
  line(0,-1.1,0,-2)
  line(0,-2,0,-1.1)
 }
 if(id==='cycleFix'){
  assert.equal(R.playtestLabel,'Pumped Up Bicycle')
  const rides=R.group.getObjectByName('Pumped Up Bicycle · rides')
  assert(rides?.isMesh&&rides.geometry.index,'Static bicycles and scooters share one indexed draw')
  assert(R.bikeCounter.parent===R.group)
  const {x,z}=R.bikeCounter.position
  line(0,-1.1,x,-1.1)
  assert(Math.abs(z+1.1)<1.95,'Bike/scooter service desk out of reach')
  host.rideShopCue=()=>R.bikeCounter
  assert.equal(R.guestCue(),R.bikeCounter)
  delete host.rideShopCue
  line(x,-1.1,0,-1.1)
 }
 if(['bodega','electronics'].includes(id)){
  assert(R.till,id+' missing till')
  const {x,z}=R.till
  line(0,-1.1,x,-1.1)
  assert(test.atShop(),id+' counter out of reach')
  assert(R.blocks.some(([a,b,c,d])=>a<x&&b<z&&x<c&&z<d),id+' missing solid counter')
  line(x,-1.1,0,-1.1)
 }else assert(!R.till,id+' unexpected counter')
 const exits=test.exits()
 line(0,-1.1,0,R.half.z-.2)
 test.tickRoomDoors(.5)
 assert(R.portal.ajar>=.75&&R.portal.frame.visible,id+' did not open from inside')
 walk(0,sz)
 test.tickRoomDoors(.5)
 assert.equal(R.portal.ajar,0,id+' did not close on retreat')
 assert.equal(test.exits(),exits,id+' exited before walking through')
 walk(0,R.half.z-.2)
 test.tickRoomDoors(.5)
 walk(0,R.half.z)
 assert.equal(test.exits(),exits+1,id+' did not exit')
}
let maxTris=0
for(const id of keys){
 const R=visit(id)
 assert.deepEqual(R.door,{side:'+z',c:0,hw:.79},id)
 assert.equal(R.doorMesh.position.z,R.d/2)
 assert.equal(R.portal.leaves.length,2)
 for(const [i,pivot] of R.portal.leaves.entries()){
  assert.equal(pivot.position.x,(i?1:-1)*R.door.hw)
  const {width,height}=pivot.children[0].geometry.parameters
  assert.equal(width,R.door.hw)
  assert.equal(height,2.5)
 }
 let tris=0
 R.group.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),id+' invalid geometry')
  tris+=(g.index||g.attributes.position).count/3
 })
 maxTris=Math.max(maxTris,tris)
 checkFloor(R,id)
}
// Refresh A before D. The cache must drop B and dispose its shared door
// material and side-wall map once, despite references from several meshes.
const a=visit('books'),b=visit('pizza'),c=visit('firehouse')
const disposed=new Map()
b.group.traverse(o=>{
 if(!o.isMesh)return
 for(const res of [o.geometry,o.material,o.material.map]){
  if(!res||disposed.has(res))continue
  disposed.set(res,0)
  res.addEventListener('dispose',()=>disposed.set(res,disposed.get(res)+1))
 }
})
assert.equal(visit('books'),a)
host.visitRoomCache('soda209')
visit('electronics')
assert.equal(I.rooms.books,a)
assert.equal(I.rooms.firehouse,c)
assert(!I.rooms.pizza&&b.group.parent===null)
assert(disposed.size>0&&[...disposed.values()].every(n=>n===1),'Leaked or double-disposed room resources')
assert.notEqual(visit('pizza'),b)
assert.equal(I.scene.children.length,3)
console.log('Neighborhood rooms passed · '+stock.length+' stock parcels, '+keys.length+' interiors, paired doors, exits, two reachable tills and three-room eviction. Peak '+maxTris+' triangles with portal.')
