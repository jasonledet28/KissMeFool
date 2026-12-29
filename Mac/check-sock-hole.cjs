// Test the actual B120 placement, real room artwork and the shared Foot Rocker checkout.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {game,section}=require('./check-shoe-store.cjs')
const {world,moduleSource}=require('./check-soda-door.cjs')
const {P,inp,INTERIOR:I,THREE}=world
world.catalog=structuredClone(require('./Game/catalog.json'))
const shop=world.setup(120),lot=shop.lot
assert.equal(shop.modelId,'socksShop')
assert.equal(lot.leaves.length,1)
const stock=[
 section('socks.js','const sockKit=(()=>{','\n})();'),
 section('sock-designs.js','const sockCatalog=(()=>{','\n})();'),
].join('\n')
function player(save={}){
 const g=game(save)
 g.WARDROBE.socks=save['custom.socks']||'none'
 // Load the wardrobe functions which persist, restore and equip the purchased pairs.
 g.stock=vm.runInContext([stock,'const W=WARDROBE;',
  section('Game/neighborhood.html','const SOCKS=sockKit.designs;','W.addSocks(W.socks);'),
  'sockCatalog'].join('\n'),g.scope)
 return g
}
const guest=player(),noop=()=>{},steps=[]
const dialog={addEventListener:noop,querySelector:()=>({width:640,height:420})}
const canvas=world.document.createElement
Object.assign(world.document,{body:{append:noop},createElement:t=>t==='dialog'?dialog:canvas(t)})
Object.assign(world,{lots:[lot],EDGE_LOTS:[],Path2D:class{},RIDES:[],addEventListener:noop,DESIGNER_LACES:guest.laces,
 MH:{load:()=>({}),onTap:noop,onStep:f=>steps.push(f),near:(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r}})
world.INTRO.stage='done'
vm.runInContext([stock,moduleSource('ink3d'),moduleSource('ride-shops'),moduleSource('sock-hole'),
 'installRideShops({},new Set(),{value:new THREE.Vector2()})'].join('\n'),world)
function tick(n){
 for(let i=0;i<n;i++){
  world.step(1/60)
  for(const hook of steps)hook(1/60)
  world.tickRoomDoors(1/60)
 }
}
function finish(){assert(I.busy);world.swapRoom();tick(30);I.busy=false}
const doorZ=lot.z-74*lot.fw/242
Object.assign(P,{x:lot.x-lot.dep/2-.42,z:doorZ,yaw:-Math.PI/2})
tick(24);assert(!I.busy&&lot.leaves[0].rotation.y===.47)
inp.F=true;tick(15);finish()
const room=I.room
assert.equal(I.roomKey,'socksShop');assert(room.portal&&!room.portal.ajar)
room.group.updateMatrixWorld(true)
const {INTERIOR,button,body,run,close,S,P2,WARDROBE,laces,save}=guest
Object.assign(INTERIOR,{room,roomKey:I.roomKey,O:I.O})
Object.assign(guest.P,P)
run()
const prompt=button('solePrompt')
assert(prompt.hidden);assert.equal(S.step,'locked')
function approach(mesh){
 Object.assign(guest.P,{x:I.O.x+mesh.position.x,z:I.O.z+mesh.position.z+1.1})
 run();assert(!prompt.hidden)
}
function rayAt(mesh,x,y){
 const p=mesh.localToWorld(new THREE.Vector3((x/568-.5)*2.84,(.5-y/428)*2.14,0))
 p.z+=1.25
 return new THREE.Raycaster(p,new THREE.Vector3(0,0,-1))
}
const sockHit=rayAt(room.socks,78,121),laceHit=rayAt(room.rack,78,121)
assert.equal(room.catalogHit(sockHit).id,'pigeon');assert.equal(room.catalogHit(laceHit).id,'picnic')
const hit=ray=>guest.scope.MISSIONS.tapHooks.some(f=>f(ray,{}))
const select=(key,id)=>body.find(b=>b.dataset[key]===id).click()
const buy=()=>button('soleBuy').click()
approach(room.socks);assert.equal(prompt.textContent,'Try on socks')
assert(hit(sockHit))
assert.equal(button('soleChoices').children.length,101)
assert.equal(body.find(e=>e.dataset.sock==='pigeon').attrs['aria-pressed'],'true')
assert(!hit(laceHit),'Do not open two overlays at once')
const {styles,collections}=guest.stock
assert.equal(styles.length,100);assert.equal(new Set(styles.map(s=>s.id)).size,100)
assert(styles.every(s=>s.price>=3&&s.price<=6))
const filter=button('soleCollection')
for(const [price,names] of Object.entries(collections)){
 filter.value=price;filter.onchange()
 assert.equal(button('soleChoices').children.length,names.length)
}
filter.value='All';filter.onchange()
buy();assert.equal(WARDROBE.socks,'none');assert.equal(P2.coins,0)
for(const {id,price} of styles){
 P2.addCoins(price);select('sock',id);assert.equal(P2.coins,price)
 buy();buy();assert.equal(P2.coins,0);assert.equal(WARDROBE.socks,id)
}
assert.equal(WARDROBE.ownedSocks.length,100)
select('sock','none');buy();assert.equal(WARDROBE.socks,'none')
select('sock','wildFox');buy();assert.equal(WARDROBE.socks,'wildFox');close()
approach(room.rack);assert.equal(prompt.textContent,'Try on laces')
assert(hit(laceHit));assert.equal(button('soleChoices').children.length,101)
P2.addCoins(laces.styles[0].price);select('lace','picnic');buy();buy()
assert.equal(laces.equipped(),'picnic');assert.equal(P2.coins,0);close()
assert.equal(WARDROBE.socks,'wildFox')
// A browser defers offscreen previews. Make sure the placeholder is
// replaced when the tile comes into view and released on dismissal.
let observer
guest.scope.IntersectionObserver=class {
 constructor(visible){this.visible=visible;observer=this;this.cards=new Set()}
 observe(b){this.cards.add(b)}
 unobserve(b){this.cards.delete(b)}
 disconnect(){this.cards.clear()}
}
approach(room.socks);prompt.click();assert(S.modal())
assert.equal(body.find(e=>e.dataset.sock==='wildFox').attrs['aria-pressed'],'true')
assert.equal(observer.cards.size,100)
const [card]=observer.cards
card.firstChild={replaceWith:img=>card.preview=img}
observer.visible([{target:card,isIntersecting:true}],observer)
assert.equal(card.preview.width,192);assert.equal(observer.cards.size,99)
close();assert.equal(observer.cards.size,0);assert.equal(S.step,'locked')
const loaded=player(save)
assert.equal(loaded.WARDROBE.socks,'wildFox')
assert.equal(loaded.WARDROBE.ownedSocks.length,100)
assert.equal(loaded.laces.equipped(),'picnic')
loaded.S.step='open';Object.assign(loaded.INTERIOR,{roomKey:'sole',room:loaded.sole})
assert(loaded.tap(loaded.sole.rack))
assert.equal(loaded.button('soleChoices').children.length,101)
assert(!loaded.body.find(e=>e.dataset.sock),'Foot Rocker now sells laces at the machine')
assert.equal(loaded.WARDROBE.socks,'wildFox')
loaded.close()
P.yaw=Math.PI;inp.F=true;tick(88);finish()
assert(!I.on&&I.cool===lot);assert(Math.abs(P.z-doorZ)<.001)
console.log('Sock Hole passed: both doors, both racks, wallet, 100 socks, 100 laces, wardrobe, saves and Foot Rocker stock.')
