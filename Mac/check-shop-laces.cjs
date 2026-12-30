// Run against source, or pass the packaged Accessories-Shop.html.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const page=process.argv[2]||path.join(__dirname,'Accessories-Shop.html')
const html=fs.readFileSync(page,'utf8')
const categories=html.match(/<nav class="categories"[^>]*>(.*?)<\/nav>/s)[1]
const tabs=Array.from(categories.matchAll(/<button id="(\w+)"[^>]*>(.*?)<\/button>/g),m=>[m[1],m[2]])
assert.deepEqual(tabs,[['hats','Hats'],['socks','Socks'],['laces','Laces'],['shoes','Shoes'],['skateboards','Skateboards']])
assert.match(html,/<nav id="laceCollections"[^>]*hidden/)
assert.match(html,/<nav id="shoeCollections"[^>]*hidden/)
const code=[]
for(const [,src,inline] of html.matchAll(/<script(?: src="([^"]+)")?>(.*?)<\/script>/gs)){
 if(!src){code.push(inline);continue}
 if(!['accessory-poses.js', 'hat-collection.js','shop-fitting.js','designer-laces.js','shop-laces.js','designer-shoes.js','shop-shoes.js','socks.js','sock-designs.js','shop-socks.js','deck-prints.js','grip-prints.js','ink3d.js','Mac/ink3d.js','shop-skateboards.js'].includes(src))continue
 let script=fs.readFileSync(path.join(path.dirname(page),src),'utf8')
 if(!process.argv[2]&&src==='shop-fitting.js'){
  const game=fs.readFileSync(path.join(__dirname,'Game/neighborhood.html'),'utf8')
  const data=game.slice(game.indexOf('const SHOE_IMG='),game.indexOf('const PS=PLAYER_SHOES'))+'\n'+
   game.slice(game.indexOf('const smilePatches='),game.indexOf('function shoeTex('))
  script=script.replace('/*GAME_SHOES*/',()=>data)
 }
 code.push(script)
}

// Exercise page events and the actual gait without WebGL or a player save.
const noop=()=>{}
class Element {
 constructor(id){
  this.id=id;this.textContent=id;this.children=[];this.attrs={}
  const classes=new Set()
  this.classList={add:k=>classes.add(k),remove:k=>classes.delete(k)}
 }
 setAttribute(k,v){this.attrs[k]=String(v)}
 append(...items){this.children.push(...items)}
 replaceChildren(...items){
  this.children=items
  this.clientHeight=420
  items.forEach((item,i)=>{item.offsetTop=160*Math.floor(i/3);item.offsetHeight=150})
 }
 set innerHTML(s){
  this.rendered=s
  this.buttons=Array.from(s.matchAll(/<button.*?>(.*?)<\/button>/g),m=>new Element(m[1]))
  this.parts={h2:new Element('h2'),small:new Element('small'),'.thread':new Element('canvas'),'.sockArt':new Element('div')}
  this.selects=Array.from(s.matchAll(/<select /g),()=>new Element('select'))
  const cv=this.parts.canvas=new Element('canvas')
  cv.height=Number(s.match(/<canvas .*?height="(\d+)"/)?.[1])
 }
 querySelector(selector){return this.parts[selector]}
 querySelectorAll(selector){return selector==='select'?this.selects:this.buttons}
 add(item){this.children.push(item)}
 click(){this.onclick()}
 getContext(){
  return new Proxy({canvas:this,drawImage:im=>{assert(im);this.drawn=im},
   getImageData:(x,y,width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)})},
   {get:(o,k)=>o[k]??noop})
 }
}

const storage=new Map()
function shop(blocked=false,windowOverrides={}){
 const dom=new Map(),queue=new Map()
 let id=0
 const el=k=>{if(!dom.has(k))dom.set(k,new Element(k));return dom.get(k)}
 const scope={
  window:{addEventListener:noop,...windowOverrides},matchMedia:()=>({matches:true}),THREE:require('./Game/three.min.js'),
  Option:class{constructor(text,value){this.text=text;this.value=value}},
  document:{addEventListener:noop,querySelector:el,getElementById:el,createElement:t=>new Element(t),
   querySelectorAll:s=>s==='.categories button'?tabs.map(([id])=>el(id)):[]},
  localStorage:{
   getItem(k){if(blocked)throw Error();return storage.get(k)},
   setItem(k,v){if(blocked)throw Error();storage.set(k,v)}
  },
  castArt:{load:()=>[],svg:()=>''},
  Image:class {async decode(){assert(this.src.startsWith('data:image/'));this.width=260;this.height=340}},
  Path2D:class {ellipse(){}},requestAnimationFrame:f=>{queue.set(++id,f);return id},cancelAnimationFrame:k=>queue.delete(k)
 }
 vm.createContext(scope)
 for(const script of code)vm.runInContext(script,scope)
 return {scope,el,queue,storage}
}
async function test(blocked=false){
 const {scope,el,queue}=shop(blocked)
 const kit=scope.DESIGNER_LACES,ids=new Set(kit.styles.map(s=>s.id))
 assert.equal(kit.styles.length,100)
 assert.equal(ids.size,100,'Unique style IDs')
 assert.equal(new Set(kit.styles.map(s=>s.name.toLowerCase().trim())).size,100,'Unique names')
 const counts={Classics:24,'City & Play':19,'Snacks & Pets':19,Outdoors:19,Patterns:19}
 for(const [name,count] of Object.entries(counts))assert.equal(kit.collections[name].length,count,name)
 assert.deepEqual(new Set(Object.values(kit.collections).flat().map(s=>s.id)),ids)
 const classics=new Set(kit.collections.Classics.map(s=>s.id))
 const fresh=kit.styles.filter(s=>!classics.has(s.id))
 const expected={All:[...fresh,...kit.collections.Classics],New:fresh,...kit.collections}
 el('laces').click()
 assert.equal(el('category').textContent,'LACES')
 const frames=await vm.runInContext('fittingArt.load()',scope)
 assert.equal(Object.keys(frames).length,15) // 14 shoes and one shadow
 const [hero,grid]=el('section').children
 assert.equal(grid.children.length,ids.size)
 const selected=()=>grid.children.filter(c=>c.attrs['aria-pressed']==='true').map(c=>c.children[1])
 assert.equal(selected().length,1)
 const first=selected()[0]
 const filters=el('laceCollections')
 assert.equal(filters.hidden,false)
 const filter=name=>filters.children.find(b=>b.textContent===name+' '+expected[name].length)
 const check=name=>{
  assert.deepEqual(filters.children.filter(b=>b.attrs['aria-pressed']==='true'),[filter(name)])
  assert.deepEqual(grid.children.map(c=>c.children[1]),Array.from(expected[name],s=>s.name))
  const active=grid.children.filter(c=>c.attrs['aria-pressed']==='true')
  assert.equal(active.length,1)
  assert(active[0].offsetTop>=grid.scrollTop&&active[0].offsetTop+active[0].offsetHeight<=grid.scrollTop+grid.clientHeight)
 }
 assert.equal(filters.children.length,7)
 check('All')
 const seen=new Set()
 for(const card of grid.children){
  const [art,name,price]=card.children
  const style=kit.styles.find(s=>s.name===name)
  assert(style&&ids.delete(style.id))
  assert.equal(art.width,240)
  assert.equal(price.textContent,'$'+style.price)
  card.click()
  assert.deepEqual(selected(),[name])
  assert(hero.querySelector('h2').textContent.includes(name))
  seen.add(hero.querySelector('canvas').drawn)
 }
 assert(!ids.size&&seen.size===kit.styles.length)
 for(const name of ['New',...Object.keys(counts)]){
  filter(name).click();check(name)
  grid.children.at(-1).click()
  const picked=selected()
  filter('All').click();check('All')
  assert.deepEqual(selected(),picked,'Keep selected style on returning to All')
 }
 filter('Classics').click();grid.children.at(-1).click()
 const [stand,walk,jump,pause]=hero.buttons
 function run(){
  for(let n=1;n<45;n++){
   assert.equal(queue.size,1)
   const [[key,tick]]=queue.entries();queue.delete(key);tick(40*n)
  }
 }
 walk.click();run();jump.click();run()
 pause.click();assert.equal(queue.size,0);pause.click();run()
 stand.click();assert.equal(queue.size,0)
 walk.click();el('socks').click();assert.equal(queue.size,0)
 assert.equal(filters.hidden,true)
 assert.equal(el('category').textContent,'SOCKS')
 assert.equal(el('section').children.length,100)
 el('hats').click();assert.equal(el('category').textContent,'HATS')
 el('laces').click();assert.equal(queue.size,1)
 assert.equal(filters.hidden,false)
 check('Classics')
 assert.deepEqual(selected(),[grid.children.at(-1).children[1]])
 assert.equal(kit.equipped(),'')
 assert(!kit.styles.some(s=>kit.owned(s.id)))
 return {first,last:selected()[0],frameNames:Object.keys(frames).filter(n=>n!=='shadow')}
}
function testTextureCache(frameNames){
 const THREE=require('./Game/three.min.js'),sockTextures=new WeakMap()
 const original=new THREE.Texture({width:260,height:340})
 original.addEventListener('dispose',()=>assert.fail('Shared shoe was disposed'))
 const scope={THREE,sockTextures,shoeTex:()=>original,Path2D:class{},MH:{load:noop,save:noop},
  document:{createElement:t=>new Element(t)}}
 vm.runInNewContext(fs.readFileSync(path.join(path.dirname(page),'designer-laces.js'),'utf8'),scope)
 const kit=scope.DESIGNER_LACES,live=new Set()
 function track(tex){
  live.add(tex)
  tex.addEventListener('dispose',()=>assert(live.delete(tex),'Disposed a texture twice'))
 }
 let last
 for(const {id} of kit.styles){
  assert(kit.grant(id))
  const first=kit.texture(frameNames[0])
  for(const frame of frameNames){
   const tex=kit.texture(frame),sock=new THREE.CanvasTexture({})
   assert.equal(kit.texture(frame),tex)
   track(tex);track(sock);sockTextures.set(tex,sock)
  }
  assert.equal(live.size,frameNames.length*(last?4:2),'Only two styles plus their sock variants may remain')
  if(last){
   kit.equip(last.id);assert.equal(kit.texture(frameNames[0]),last.first)
   kit.equip(id);assert.equal(kit.texture(frameNames[0]),first)
  }
  last={id,first}
 }
 kit.reset()
 assert.equal(live.size,0)
 assert(!sockTextures.has(last.first))
}
async function main(){
 const {first,last,frameNames}=await test()
 testTextureCache(frameNames)
 assert.notEqual(first,last)
 assert.equal((await test()).first,last)
 assert.equal((await test(true)).first,first)
 assert.equal(storage.size,1)
 console.log('Accessories Shop · 100 laces, 7 filters, animation controls, preview persistence, game isolation and two-style texture limit passed')
}
module.exports=shop
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
