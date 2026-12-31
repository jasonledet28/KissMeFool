// Exercise the editor's actual ruler message handler against disposable world data.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const editor=read('editor.js'), ruler=read('Cast-Ruler.html')
const actors=JSON.parse(ruler.match(/const actors=(\{[\s\S]*?\n\})/)[1])
const castIndex={'Graffiti Kid · Ink':{castId:'artist'}}
let handler,response,stored,undo=0
const source={postMessage:m=>response=m}
const ctx={
 project:{actors:[{part:'Graffiti Kid · Ink',height:1.73}],placementScales:{custom:1.73}},
 window:{addEventListener:(name,fn)=>handler=fn},page:'Cast Height Ruler',
 area:{querySelector:()=>({contentWindow:source,getAttribute:()=> 'Cast-Ruler.html#artist'})},
 checkpoint:()=>undo++,remember:()=>{},locked:false,key:'copy',castIndex,
 localStorage:{setItem:(_,s)=>stored=JSON.parse(s)}
}
vm.runInNewContext(editor.slice(editor.indexOf('// Cast height overrides'),editor.indexOf('function add(name,who,part,location){')),ctx)
const apply=(height,id='artist',from=source)=>handler({source:from,data:{type:'castHeightApply',id,height}})
apply(1,'artist',{})
for(const h of [NaN,Infinity,'1',.09,2.26,1.005])apply(h)
apply(1,'__proto__')
assert.equal(undo,0)
ctx.locked=true
apply(1.05)
assert(response.error)
ctx.locked=false
apply(1.05)
assert.equal(undo,1)
assert.equal(response.savedId,'artist')
assert.equal(stored.castHeights.artist,1.05)
assert.equal(stored.placementScales.custom,1.73)
ctx.prepareCastHeights(stored)
const a=stored.actors[0]
ctx.sizeCastPlacement(stored,a)
assert.equal(a.height,1.73)
const fresh={...a,castDefaultHeight:1.73}
ctx.sizeCastPlacement(stored,fresh)
assert.equal(fresh.castHeight,1.05)
assert(Math.abs(fresh.height*1.35*298.55/480-1.05)<1e-9)
const write=ctx.localStorage.setItem
ctx.localStorage.setItem=()=>{throw Error('quota')}
apply(.94)
assert(response.error)
assert.equal(ctx.project.castHeights.artist,1.05)
assert.equal(undo,1)
ctx.localStorage.setItem=write
apply(null)
assert(!stored.castHeights)
const all={castHeights:Object.fromEntries(Object.keys(actors).map(id=>[id,1]))}
ctx.prepareCastHeights(all)
for(const [id,[,,top]] of Object.entries(actors)){
 const stand=id==='artist'?298.55:(1191-top)/3
 assert(Math.abs(all.castUnits[id]*stand-1)<1e-9,id)
}
console.log('Verified ruler measurements for',Object.keys(actors).length,'characters, default and custom placements, saved height, invalid inputs, lock, write failure and reset.')

// Exercise the ruler's lineup controls with a repeatable random sequence.
// Rendering and the Studio message bridge are independent of the shuffle.
const controls={}
function element(){
 return {children:[],add(){},setAttribute(){},insertAdjacentHTML(){},
  replaceChildren(){this.children=[]},append(child){this.children.push(child)}}
}
let seed=42
const math=Object.create(Math)
math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const panel={actors,Math:math,Option:class{},document:{createElement:element,
 getElementById:id=>controls[id]??=element()},draw(){}}
vm.runInNewContext(ruler.slice(ruler.indexOf('const ids='),ruler.indexOf('const actionNote='))+
 ruler.slice(ruler.indexOf('function show(n,'),ruler.indexOf('mode.onchange='))+
 `show(0,'artist');saved.artist=1.08;drafts.set('artist',1.12)
 this.state=()=>({row:[...current],focus:active(),draft:value('artist'),height:saved.artist})`,panel)
const click=id=>controls[id].onclick()
const initial=panel.state()
let last=initial.row
const seen=new Set(last)
for(let i=0;i<1000;i++){
 click('shuffle')
 const {row,draft,height}=panel.state()
 assert.equal(new Set(row).size,6)
 for(const id of row){
  assert(actors[id]&&!last.includes(id))
  if(seen.size<Object.keys(actors).length)assert(!seen.has(id))
  seen.add(id)
 }
 assert.equal(height,1.08)
 assert.equal(draft,1.12)
 last=row
}
assert.equal(seen.size,Object.keys(actors).length)
click('restore')
assert.deepEqual(panel.state(),initial)
click('kids')
const select=controls.labels.children[2].children[0]
select.value='ghost';select.onchange()
const custom=panel.state()
click('shuffle');click('restore')
assert.deepEqual(panel.state(),custom)
click('opening');click('prev')
const end=panel.state()
click('shuffle');click('next')
assert.deepEqual(panel.state().row,initial.row)
click('shuffle');click('prev')
assert.deepEqual(panel.state(),end)
console.log('1,000 shuffles passed. Full cast coverage, unique rows, drafts, saved heights, custom restore and page wrap checked.')

// A reviewed local batch applies once to the expected lineup. A changed
// project, manual reset or failed save must never silently receive it again.
const request={before:{artist:1},changes:{artist:.95,r4:1.26}}
const initialWorld={castHeights:{artist:1},actors:[{part:'Striped Kid · Ink',height:1.87}]}
const store=new Map()
Object.assign(ctx,{labBuild:'test',project:structuredClone(initialWorld),note(){},
 localStorage:{getItem:key=>store.get(key),setItem:(key,v)=>store.set(key,v),removeItem:key=>store.delete(key)}})
const applyBatch=()=>ctx.applyHeightEdit(request)
store.set(ctx.key,JSON.stringify({...initialWorld,castHeights:{artist:1.01}}))
applyBatch()
assert.equal(store.size,1)
assert.equal(JSON.parse(store.get(ctx.key)).castHeights.artist,1.01)
store.set(ctx.key,JSON.stringify(initialWorld))
const setItem=ctx.localStorage.setItem
ctx.localStorage.setItem=(k,v)=>{if(k===ctx.key)throw Error('full');setItem(k,v)}
applyBatch()
assert.equal(store.size,1)
assert.deepEqual(ctx.project,initialWorld)
ctx.localStorage.setItem=setItem
applyBatch()
assert.deepEqual(JSON.parse(store.get(ctx.key)),{...initialWorld,castHeights:request.changes})
assert.equal(ctx.project.castHeights.r4,1.26)
store.set(ctx.key,JSON.stringify(initialWorld))
applyBatch()
assert.deepEqual(JSON.parse(store.get(ctx.key)),initialWorld)
console.log('Approved height batch passed. Checked changed project, quota failure, custom placement and one-time application.')
