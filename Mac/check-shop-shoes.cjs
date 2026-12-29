// Use the same in-memory document and source or packaged page as the lace tests.
const assert=require('node:assert/strict'),vm=require('node:vm')
const shop=require('./check-shop-laces.cjs')
async function open(blocked){
 const app=shop(blocked)
 app.el('shoes').click()
 await vm.runInContext('fittingArt.load()',app.scope)
 return app
}
async function main(){
 const {scope,el,queue,storage}=await open()
 const {styles,collections,decorate}=scope.DESIGNER_SHOES
 const ids=new Set(styles.map(s=>s.id))
 assert.equal(styles.length,100)
 assert.equal(ids.size,100)
 assert.equal(new Set(styles.map(x=>x.name.toLowerCase())).size,100)
 assert.equal(Object.keys(collections).length,5)
 for(const group of Object.values(collections))assert.equal(group.length,20)
 assert.deepEqual(new Set(Object.values(collections).flat().map(s=>s.id)),ids)
 const frameArt=await vm.runInContext('fittingArt.load()',scope)
 const frames=Object.keys(frameArt).filter(f=>f!=='shadow')
 assert.equal(frames.length,14)
 for(const key of frames){
  const output=decorate(key,frameArt[key],styles[0])
  assert.notEqual(output,frameArt[key])
  assert.equal(output.width,frameArt[key].width)
  assert.equal(output.height,frameArt[key].height)
 }
 const [hero,grid]=el('section').children
 const title=hero.querySelector('h2'),preview=hero.querySelector('canvas')
 const filters=el('shoeCollections'),[all,...groups]=filters.children
 assert.equal(filters.hidden,false)
 assert.equal(el('category').textContent,'SHOES')
 assert.equal(grid.children.length,100)
 assert.equal(groups.length,5)
 const selected=()=>grid.children.filter(c=>c.attrs['aria-pressed']==='true').map(c=>c.children[2])
 const samples=new Set()
 for(const [i,card] of grid.children.entries()){
  card.click()
  assert.deepEqual(selected(),[styles[i].name])
  assert.equal(title.textContent,styles[i].name)
  samples.add(preview.drawn)
 }
 assert.equal(samples.size,100)
 for(const [i,group] of groups.entries()){
  group.click()
  assert.deepEqual(grid.children.map(card=>card.children[2]),Array.from(Object.values(collections)[i],s=>s.name))
  grid.children[12].click()
  const name=selected()
  all.click()
  assert.deepEqual(selected(),name)
 }
 const [laces,socks]=hero.selects
 for(const choice of [laces,socks]){
  assert.equal(choice.children.length,100)
  for(const option of choice.children){
   const before=preview.drawn
   choice.value=option.value;choice.onchange()
   assert.notEqual(before,preview.drawn)
  }
 }
 const [stand,walk,jump,pause]=hero.buttons
 for(const button of [walk,jump]){
  button.click()
  for(let n=1;n<48;n++){
   assert.equal(queue.size,1)
   const [[key,tick]]=queue.entries();queue.delete(key);tick(n*40)
  }
  pause.click();assert.equal(queue.size,0)
  pause.click();assert.equal(queue.size,1)
  stand.click();assert.equal(queue.size,0)
 }
 walk.click()
 for(const category of ['hats','socks','laces']){
  el(category).click();assert.equal(queue.size,0)
  assert.equal(filters.hidden,true)
  el('shoes').click();await vm.runInContext('fittingArt.load()',scope)
  assert.equal(queue.size,1);assert.equal(filters.hidden,false)
 }
 assert.equal(scope.DESIGNER_LACES.equipped(),'')
 assert(!scope.DESIGNER_LACES.styles.some(s=>scope.DESIGNER_LACES.owned(s.id)))
 assert.deepEqual([...storage.keys()],['scribble.shoes.preview.v1'])
 const restored=(await open()).el('section').children[0]
 assert.equal(restored.querySelector('h2').textContent,title.textContent)
 assert.deepEqual(restored.selects.map(v=>v.value),[laces.value,socks.value])
 const denied=await open(true)
 assert.equal(denied.el('section').children[0].querySelector('h2').textContent,styles[0].name)
 denied.el('section').children[1].children[2].click()
 console.log('Shoes · 100 prints, 5 collections, 14 frames, 100 socks, 100 laces, playback, preview persistence and game isolation passed')
}
main().catch(err=>{console.error(err);process.exitCode=1})
