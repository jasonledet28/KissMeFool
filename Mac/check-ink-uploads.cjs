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
