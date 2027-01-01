// Run after prepare.py. Exercise the exported data, including image rehydration.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const game=process.argv[2]||__dirname+'/Game'
const read=name=>fs.readFileSync(game+'/'+name,'utf8')
const html=read('Park.html')
let last=-1
for(const file of ['scene.js','cast.js','play.js']){
 const at=html.indexOf('src="'+file+'"')
 assert(at>last,file)
 last=at
}
assert(!read('Menu.html').includes('src="cast.js"'))
const pages=new Set()
const document={
 createElement(tag){assert.equal(tag,'script');return {remove(){}}},
 head:{append(script){
  assert.match(script.src,/^Cast\/\d+\.js$/)
  assert(!pages.has(script.src),'loaded twice: '+script.src)
  pages.add(script.src)
  queueMicrotask(()=>{
   document.currentScript=script
   vm.runInContext(read(script.src),ctx,{filename:script.src})
   document.currentScript=null
   script.onload()
  })
 }}
}
const ctx=vm.createContext({window:{},document})
for(const file of ['scene.js','cast.js'])vm.runInContext(read(file),ctx,{filename:file})
assert.equal(pages.size,0)
assert(!read('cast.js').includes('data:image/'))
assert(read('runtime.js').includes('window.lacesCastURL'))
const {neighborhoodCast,reviewCast,liveRigs}=ctx.window.lacesScene
const expected=new Set([...Object.values(neighborhoodCast),...Object.values(reviewCast)])
for(const [id,,key] of require('../Mac/volume-order.json')){
 assert.equal(id==='r27'?neighborhoodCast.broccoli:reviewCast[id],key,id)
}
for(const id of ['mountain','ghost','artist','bloom','cop','broccoli'])assert(neighborhoodCast[id],id)
for(const key of expected){
 const rig=liveRigs[key]
 assert(rig?.views.front?.length&&rig.settings?.Walk&&rig.settings?.Talk,key)
 for(const layer of rig.views.front){
  const item=rig.custom[layer.k]||rig.stock[layer.k]
  assert.match(item?.url,/^cast:\d+:\d+$/,key+' '+layer.k)
  if(item.talk)assert.match(item.talk.url,/^cast:\d+:\d+$/,key+' talk '+layer.k)
 }
}
async function checkPages(){
 const resolve=ctx.window.lacesCastURL
 assert.equal(await resolve('data:image/png;base64,example'),'data:image/png;base64,example')
 await assert.rejects(resolve('cast:../invalid:0'))
 const keys=new Set()
 for(const rig of Object.values(liveRigs)){
  for(const item of [...Object.values(rig.stock),...Object.values(rig.custom)]){
   keys.add(item.url)
   if(item.talk)keys.add(item.talk.url)
  }
 }
 const first=[...keys][0]
 await Promise.all([resolve(first),resolve(first)])
 assert.equal(pages.size,1)
 await Promise.all([...keys].map(async key=>{
  assert.match(await resolve(key),/^data:image\//,key)
 }))
 console.log(expected.size+' roles checked, '+keys.size+' drawings resolved from '+pages.size+' offline pages')
}
checkPages().catch(error=>{console.error(error);process.exitCode=1})
