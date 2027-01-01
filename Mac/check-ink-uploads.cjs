// Exercise the same Three.js disposal and upload callbacks used by Playtest.
const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./Game/three.min.js')
const source=fs.readFileSync(__dirname+'/crowd.js','utf8')
const a=source.indexOf('const uploadedInk='),b=source.indexOf('function actorView(',a)
assert(a>=0&&b>a)
const helper=source.slice(a,b)
const bundle=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):fs.readFileSync(__dirname+'/runtime.js','utf8')+source
assert(bundle.includes(helper))
assert(bundle.includes('loadInkTexture(texture,'))
assert(bundle.includes('loadInkTexture(tex,src)'))
const canvas=new T.EventDispatcher()
let lost=false
const {load,records}=Function('renderer',helper+';return {load:loadInkTexture,records:uploadedInk}')({
 initTexture:t=>t.onUpdate(t),domElement:canvas,getContext:()=>({isContextLost:()=>lost})
})
const restore=()=>canvas.dispatchEvent({type:'webglcontextrestored'})
function make(src){
 const image={removeAttribute(key){delete this[key]},hasAttribute(key){return key in this}}
 const t=new T.Texture(image)
 image.onload=()=>t.needsUpdate=true
 load(t,src)
 return t
}
const url='data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E'
const t=make(url),waiting=make(url+' '),bitmap=make('data:image/png;base64,abc')
assert.equal(bitmap.onUpdate,null)
assert.equal(records.size,2)
const temp=t.image.src
assert(temp.startsWith('blob:'))
lost=true
t.image.onload()
assert.equal(t.image.src,temp)
lost=false
t.image.complete=true
t.image.naturalWidth=256
restore()
assert.equal(t.image.src,undefined)
const pending=waiting.image.onload
restore()
assert(t.image.src.startsWith('blob:'))
assert.notEqual(t.image.src,temp)
assert.equal(waiting.image.onload,pending)
t.image.onerror()
assert.equal(t.image.src,url)
t.image.onload()
assert.equal(t.version,2)
assert.equal(t.image.src,undefined)
t.dispose()
restore()
assert.equal(t.image.src,undefined)
waiting.dispose()
assert.equal(waiting.image.src,undefined)
const evicted=make(url)
evicted.dispose()
assert.equal(evicted.image.onload,null)
assert.equal(records.size,0)
console.log('SVG uploads · release, pending decode, raster bypass, context recovery, fallback and disposal passed')

// Use the actual load, error, disposal and context restoration callbacks.
async function checkPreparation(){
 const {prepare,records}=Function('renderer',helper+';return {prepare:prepareStreetTextures,records:uploadedInk}')({
  initTexture:t=>t.onUpdate(t),domElement:canvas,getContext:()=>({isContextLost:()=>lost})
 })
 const queue=Array.from({length:21},()=>{
  const image={removeAttribute(key){delete this[key]},hasAttribute(key){return key in this}}
  const tex=new T.Texture(image)
  image.onload=()=>tex.needsUpdate=true
  return [tex,url]
 })
 const done=prepare(queue)
 assert.equal(records.size,8)
 queue[0][0].dispose()
 const failed=queue[1][0].image
 failed.onerror()
 assert.equal(failed.src,url)
 failed.onerror()
 for(let i=2;i<queue.length;i++){
  const t=queue[i][0]
  assert(t.image.src.startsWith('blob:'))
  lost=i===5
  t.image.complete=true
  t.image.naturalWidth=100
  t.image.onload()
  await Promise.resolve()
  assert.equal(t.version,1)
  assert(records.size<=i+8)
 }
 await done
 assert(queue[5][0].image.src)
 restore()
 assert.equal(queue[5][0].image.src,undefined)
 for(const [tex] of queue)tex.dispose()
 assert.equal(records.size,0)
 console.log('Street startup · bounded loads, failed fallback, disposal and recovery passed')
}
checkPreparation().catch(error=>{console.error(error);process.exitCode=1})

// Exercise the camera prefetch from the actual packaged runtime.
{
 const tex=(width=1024)=>({image:{width,height:1024},version:1,isCanvasTexture:true,generateMipmaps:true})
 const near=tex(),far=tex(),old=tex(),swapped=tex(),gone=tex(),requests=[],done=[]
 const objects=[]
 function add(map,x){
  const obj={material:{map},parent:{},matrixWorld:{elements:{12:x,14:0}}}
  objects.push(obj)
  return obj
 }
 add(near,60);add(near,5);add(far,151);add(old,1);old.__webglTexture={}
 const a=add(swapped,2),b=add(gone,3)
 const shaderMap=tex(),shader=add(null,9)
 shader.material={isShaderMaterial:true,uniforms:{paint:{value:shaderMap}}}
 for(let i=0;i<14;i++)add(tex(),12+i)
 const ctx={scene:{traverseVisible:f=>objects.forEach(f),fog:{far:150}},cam:{position:{x:0,z:0}},requestAnimationFrame:f=>requests.push(f),renderer:{properties:{get:t=>t},getContext:()=>({isContextLost:()=>false}),initTexture:t=>done.push(t)}}
 const start=bundle.indexOf('const streetCanvasBudget=')
 const end=bundle.indexOf('window.runLab=',start)
 assert(start>0&&end>start)
 require('node:vm').runInNewContext(bundle.slice(start,end)+'warmWorldCanvases();this.move=approachCanvases;this.courts=prepareCourtMaps',ctx)
 a.material.map=tex();b.parent=null
 while(requests.length){const n=done.length; requests.shift()();assert(done.length-n<=1)}
 assert.equal(done.length,12);assert.equal(done[0],near);assert(done.includes(shaderMap));assert.equal(new Set(done).size,12)
 for(const item of [far,old,gone,swapped])assert(!done.includes(item))
 // Spending the full allowance prevents further prefetch until actual draws.
 ctx.cam.position.x=151;ctx.move()
 while(requests.length)requests.shift()()
 assert(!done.includes(far))
 const owner=objects[1]
 owner.onAfterRender()
 ctx.cam.position.x=160;ctx.move()
 while(requests.length)requests.shift()()
 assert.equal(done.length,13);assert.equal(done.at(-1),far)
 const prior=done.length
 for(let i=0;i<10;i++)add(Object.assign(tex(),{streetCourt:true}),0)
 const left=ctx.courts()
 assert(left>=32*1024*1024&&left<38*1024*1024)
 assert.equal(done.length-prior,6)
 ctx.renderer.getContext=()=>({isContextLost:()=>true})
 assert.equal(ctx.courts(),64*1024*1024)
 console.log('Court reservation, first draw credit, travel and context loss passed')
 console.log('Near, duplicate, changed, removed, uploaded, far, shader maps, 64 MiB and one/frame passed')
}

// Exercise the actual bird render hook with Three's CanvasTexture versions.
{
 const path=require('node:path')
 const park=fs.readFileSync(process.argv[2]?path.join(path.dirname(process.argv[2]),'Park.html'):path.join(__dirname,'Game/neighborhood.html'),'utf8')
 const start=park.indexOf('const birdOrigin='),end=park.indexOf('\n}',park.indexOf('function pigeonSprite(',start))
 assert(start>0&&end>start&&park.includes('birdDirty[b.k]=1'))
 const tex=new T.CanvasTexture({width:256,height:256}),mat=new T.MeshBasicMaterial({map:tex})
 const {mesh,dirty}=Function('THREE','skGeo','birdTex','birdMats','BIRD_N',park.slice(start,end+2)+';return {mesh:pigeonSprite(0),dirty:birdDirty}')(T,{bird:new T.PlaneGeometry()},[tex],[mat],1)
 let state={},copies=0
 const renderer={properties:{get:()=>state},copyTextureToTexture(offset,src,dst){
  assert.equal(offset.x,0);assert.equal(offset.y,0)
  assert.equal(src,tex);assert.equal(dst,tex);copies++
 }}
 const draw=(m=mat)=>mesh.onBeforeRender(renderer,null,null,null,m)
 const uploaded=()=>{state={__webglTexture:{},__version:tex.version};tex.onUpdate(tex)}
 const first=tex.version
 dirty[0]=1;draw()
 assert.equal(tex.version,first+1);assert.equal(copies,0)
 uploaded()
 dirty[0]=1;draw({});assert.equal(dirty[0],1)
 draw();draw();assert.equal(copies,1);assert.equal(state.__version,tex.version)
 dirty[0]=1;uploaded();draw();assert.equal(copies,1)
 // Disposal on tier changes and GL restoration both remove the old handle.
 for(const size of [512,512]){
  state={};tex.image.width=tex.image.height=size
  const v=tex.version
  dirty[0]=1;draw();assert.equal(tex.version,v+1);uploaded()
 }
 assert.equal(copies,1)
 console.log('Bird texture allocation, reuse, prefetch, resize and restoration paths passed')
}
