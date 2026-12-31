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
