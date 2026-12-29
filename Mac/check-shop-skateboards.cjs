// Run the real Accessories page, without a browser save or native canvas bindings.
const assert=require('node:assert/strict'),vm=require('node:vm')
const shop=require('./check-shop-laces.cjs'),key='scribble.rideStyles'
function open(blocked=false){
 const {scope,el,storage}=shop(blocked)
 scope.Path2D=class{ellipse(){}}
 el('skateboards').click()
 const [preview,catalog]=el('section').children
 const [, ,hero,labels,swatches,equip,status]=preview.children
 const [tools,grid]=catalog.children,[tabs,search,count]=tools.children
 const find=term=>{search.value=term;search.oninput()}
 return {kit:vm.runInContext('skateDesigns',scope),el,storage,labels,hero,swatches,equip,status,grid,tabs,find,count}
}
const first=shop(),preserved={bike:[2,3],scooter:[1,1],skate:[2,1],more:{color:'original'}}
first.storage.set(key,JSON.stringify(preserved))
const {kit,el,hero,storage,labels,swatches,equip,grid,tabs,find,count}=open()
for(const items of [kit.decks,kit.grips]){
 assert.equal(items.length,100)
 assert.equal(new Set(items.map(n=>n.toLowerCase().trim())).size,100)
}
assert.deepEqual([...kit.normalize([1,3])],[1,3,1])
assert.deepEqual([...kit.normalize([100,-1,435])],[0,0,0])
assert.equal(equip.disabled,true)
assert.match(hero.attrs['aria-label'],/Pink web deck, Pink web grip tape, Cream wheels/)
assert.equal(grid.children.length,100)
for(const card of grid.children)card.click()
assert.equal(grid.children[99].attrs['aria-pressed'],'true')
find('#100');assert.equal(grid.children.length,1)
find(kit.decks[17]);assert(grid.children.some(b=>b.attrs['aria-label'].endsWith(kit.decks[17])))
find('missing design !');assert.equal(count.textContent,'0 / 100')
find('');labels.children[1].click()
assert.equal(tabs.children[1].attrs['aria-pressed'],'true')
assert.equal(grid.children.length,100)
for(const card of grid.children)card.click()
grid.children[87].click();swatches.children[3].click()
assert.deepEqual(JSON.parse(storage.get(key)),preserved,'Preview must not change rides')
assert.equal(equip.disabled,false)
equip.click()
assert.deepEqual(JSON.parse(storage.get(key)),{...preserved,skate:[99,2,87]})
assert.equal(equip.disabled,true)
el('hats').click();el('skateboards').click()
assert.equal(grid.children[87].attrs['aria-pressed'],'true')
const restored=open()
assert.equal(restored.grid.children[99].attrs['aria-pressed'],'true')
restored.tabs.children[1].click()
assert.equal(restored.grid.children[87].attrs['aria-pressed'],'true')
assert.equal(restored.swatches.children[3].attrs['aria-pressed'],'true')
const unavailable=open(true);unavailable.grid.children[3].click();unavailable.equip.click()
assert.equal(unavailable.status.hidden,false)
assert.equal(unavailable.equip.disabled,false)
storage.set(key,'invalid')
const malformed=open();malformed.grid.children[4].click();malformed.equip.click()
assert.equal(malformed.status.hidden,false);assert.equal(storage.get(key),'invalid')
console.log('Accessories • 100 decks, 100 grips, 4 wheel colors, search, old saves, equip, restore, other rides and save failures passed.')
