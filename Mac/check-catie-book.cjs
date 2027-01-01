// Disposable saves. Exercise the actual prop, tap target, proximity, Pocket and handoff.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js'),read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const quest=read('catie-quest.js'),prop=read('catie-book.js'),viewer=read('object-inspector.js')
const noop=()=>{},save={},key='catie.book'
if(process.argv[2]){
 const dir=path.dirname(process.argv[2]),html=fs.readFileSync(process.argv[2],'utf8')
 const cover=fs.readFileSync(path.join(dir,'Catie','Cover.webp')).toString('base64')
 assert(html.includes(quest.replace('Catie/Cover.webp','data:image/webp;base64,'+cover)))
 for(const part of [prop,viewer,"globalThis.catieQuest.returnBook(saveInv)",'catieReturn'])assert(html.includes(part),part.slice(0,28))
 const editor=fs.readFileSync(path.join(dir,'editor.js'),'utf8')
 assert(editor.includes(viewer)&&editor.includes('foundObjects')&&editor.includes("['playground','Playground'"))
 for(const file of ['Cover','Inside','Pages']){
  const a='Catie/'+file+'.webp'
  assert(fs.readFileSync(path.join(dir,a)).equals(fs.readFileSync(path.join(__dirname,a))))
 }
}
function run(){
 const inv={},scene=new T.Scene(),P={},ctx={scene,P,INTERIOR:{},MISSIONS:{},WARDROBE:{},H:()=>0,
  THREE:{...T,TextureLoader:class{load(){return new T.Texture()}}},
  shoeStick:{release:noop,digital:new Set()},jumpSources:new Set(),inp:{},invBigEl:{},P2:{canVisitShop:()=>true},
  MH:{load:(k,d)=>save[k]??d,save:(k,v)=>save[k]=v,has:id=>inv[id]>0,give:id=>inv[id]=(inv[id]||0)+1,take:id=>inv[id]--,
   addItem:item=>ctx.item=item,onTap:f=>ctx.tap=f},
  INTRO:{ui:{play:(id,done)=>{assert.equal(id,'catieReturn');ctx.done=done}}},
  inspectCatieBook:()=>ctx.reads++,reads:0,inv}
 vm.runInNewContext(prop+'\n'+quest,ctx)
 const q=ctx.catieQuest;q.start();Object.assign(P,q.approach);q.tick()
 ctx.book=scene.getObjectByName('Catie’s sketchbook')
 return ctx
}
let c=run()
assert(c.book.visible)
const ray=new T.Raycaster(new T.Vector3(c.P.x,2,c.P.z),new T.Vector3(0,-1,0))
assert(!c.tap(ray))
ray.ray.origin.z=c.book.position.z
assert(c.tap(ray));assert(!c.tap(ray));assert.equal(c.reads,1)
assert.equal(save[key],1)
c=run()
assert(!c.book.visible);assert.equal(c.inv.catieBook,1);assert.equal(c.reads,0)
c.item.use();assert.equal(c.reads,1)
let saved=0
c.catieQuest.returnBook(()=>saved++)
assert.equal(save[key],1);c.done();c.done()
assert.equal(c.inv.catieBook,0);assert.equal(c.inv.lemonade,1);assert.equal(saved,1)
c=run();assert(!c.book.visible);assert(!c.inv.catieBook);assert.equal(save[key],2)
c.catieQuest.reset();c.P.z=c.book.position.z;c.MISSIONS.active=true;c.catieQuest.tick()
assert.equal(c.reads,0)
c.MISSIONS.active=false;c.catieQuest.tick();assert.equal(c.reads,1)
console.log('Catie · tap, walk, blocked pickup, Pocket, reload, one lemonade and reset passed')
