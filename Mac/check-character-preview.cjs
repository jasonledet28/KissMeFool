// Exercise the editor's real order controls with deliberately staggered decodes.
// No native session or saved data is used for this test.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('Character Parts.html','utf8')
const code=html.split('<script>')[2].split('</script>')[0]
function section(start,end){
 const a=code.indexOf(start),b=code.indexOf(end,a)
 assert(a>=0&&b>a,start)
 return code.slice(a,b)
}
const defs=html.split('<script>')[1].split('</script>')[0]+fs.readFileSync('Mac/ink-library.js','utf8')
const {ls,stock,poseLayers,writePose,usesBaseArt}=Function(defs+";return {ls:templates['Mrs. Bloom · Ink']['¾ R'],stock,poseLayers,writePose,usesBaseArt}")()
const base=structuredClone(ls),items=poseLayers(ls,'Walk')
const pending=[],cache=new Map()
class Image{
 decode(){
  return new Promise(resolve=>pending.push(()=>{this.naturalWidth=64;resolve()}))
 }
}
class DOMMatrix{
 scale(){return this}translate(){return this}rotate(){return this}
 multiply(other){assert(other);return this}
}
function canvas(width){
 return new Proxy({canvas:{width,height:width},frames:[],clearRect(){this.frames.push([])},
 drawImage(im){assert(im.ready);this.frames.at(-1).push(im.src)}},
 {get:(t,k)=>k in t?t[k]:()=>{}})
}
const ctx=canvas(960),small=canvas(84)
const fields={motion:{value:'Walk'},expression:{value:'Walk'},zoom:{value:100},
 thumb:{getContext:()=>small},up:{},down:{},layers:{querySelector:()=>null},designDialog:{}}
const scope={$,ctx,cache,stock,dirs:['front','¾ R'],S:{name:'Mrs. Bloom · Ink',view:'¾ R'},DOMMatrix,Image,usesBaseArt,createImageBitmap:async im=>({src:im.src,ready:true}),
 layers:()=>items,asset:k=>stock[k],selected:()=>items.find(l=>l.id==='shoulder_right'),
 action:()=>fields.expression.value,edit:fn=>{fn();writePose(ls,'Walk',items);ui.draw()},msg:assert.fail}
function $(id){return fields[id]}
const ui=Function(...Object.keys(scope),[
 'let guides=false,editPivot=false,showFace=false,t=null,pose,sel;function drawTrace(){}',
 section('function image(','function child('),
 section('function matrixList(','let dragged'),
 section('function draw(){','function stop()'),
 section("for(let id of ['up','down'])","for(let id of ['dup','flip','del'])"),
 'return {draw,stack}'
].join('\n'))(...Object.values(scope))
const tick=()=>new Promise(resolve=>setImmediate(resolve))
;(async()=>{
 assert.equal(items.length,24)
 for(const id of ['ear_left','ear_right','glasses','hair','bun','flower'])assert(items.some(l=>l.id===id&&l.parent==='head'),id)
 ui.draw()
 const last=pending.pop()
 pending.splice(0).forEach(ready=>ready())
 await tick()
 fields.down.onclick()
 await tick()
 assert.equal(ctx.frames.length,0,'must not publish a partial frame')
 last()
 await tick()
 for(let i=0;i<6;i++){
  for(const c of [ctx,small])assert.deepEqual(c.frames.at(-1),ui.stack().map(l=>stock[l.k].url))
  assert.deepEqual(poseLayers(ls,'Walk'),items)
  assert.deepEqual(poseLayers(ls,'Rest').map(l=>l.k),base.map(l=>l.k))
  fields[i%2?'down':'up'].onclick()
 }
 assert.equal(pending.length,0)
 assert.equal(ctx.frames.length,7)
 assert.equal(small.frames.length,7)
 console.log('Mrs. Bloom Walk ¾ R — both previews kept all',items.length,'drawings through delayed load and repeated shoulder moves.')
})().catch(err=>{console.error(err.stack);process.exitCode=1})
