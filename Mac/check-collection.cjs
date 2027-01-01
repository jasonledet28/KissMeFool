// node Mac/check-collection.cjs [path/to/Resources]
// This uses only a scratch editor store and a disposable playtest store.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const T=require('./Game/three.min.js')
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const script=f=>source(f+'.js')
const read=f=>fs.readFileSync(path.join(process.argv[2],f),'utf8')
const files=['collectible-toys','display-furniture','furniture-house','furniture-goods','furniture-block','display-collection']
const extract=(str,a,b)=>{
 const i=str.indexOf(a),j=str.indexOf(b,i+1)
 assert(i>=0&&j>i,a)
 return str.slice(i,j)
}
const lab=script('editor'),game=script('runtime')
const map=new Map(),localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
const ctx=vm.createContext({localStorage})
ctx.window=ctx
vm.runInContext(files.map(script).join('\n'),ctx)
const {ScribbleToys:figures,ScribbleFurniture:furniture,ScribbleCollection:collection}=ctx
const ids=figures.items.map(t=>t.id)
assert.equal(ids.length,102)
assert.deepEqual(Array.from(ids.slice(-2)),['kiss-me-rabbit','kiss-me-dog'])
assert(figures.items.slice(-2).every(t=>t.series==='Kiss Me You Fool'))
assert.equal(furniture.items.length,200)
// Each piece must appear under exactly one room icon as well as All.
{
 const {rooms,icons,chair}=vm.runInNewContext(script('decor-scenes')+'\n;({rooms:decorScenes(items),icons:decorCategoryIcons,chair:decorateChairArt})',{items:furniture.items})
 // Keep the entry artwork independent of the Living room filter.
 assert.match(chair, /fill="#fff9e9"/)
 assert.match(chair, /stroke-dasharray=/)
 assert.match(chair, /stroke="#967d5e"/)
 assert.doesNotMatch(chair, /#ffd34e|#ef5948/)
 assert.match(icons['Living room'], /fill="#ef5948"/)
 assert.doesNotMatch(icons['Living room'], /M32 30C29 27/)
 const categories=['All',...rooms.map(room=>room.name)]
 assert.deepEqual(Object.keys(icons).sort(),categories.slice().sort())
 assert.equal(new Set(Object.values(icons)).size,categories.length)
 for(const name of categories){
  assert.match(icons[name],/<svg\b/,name)
  assert.doesNotMatch(icons[name],/<image\b|data:image/,name)
 }
 const seen=new Set()
 for(const {name,items,series} of rooms){
  if(name==='Prizes')continue
  assert(items.length>0,name)
  assert.deepEqual(Array.from(new Set(items.map(item=>item.series))).sort(),Array.from(series).sort(),name)
  for(const item of items){
   assert(!seen.has(item.id),item.id)
   seen.add(item.id)
  }
 }
 assert.equal(seen.size,furniture.items.length)
}
assert.deepEqual(Array.from(furniture.items.slice(0,12),a=>a.id),[
 'stoop-table','milk-crate','tube-tv','tram-locker','sunny-stool','record-player',
 'cable-spool','mushroom','dice-cube','barber-stand','tool-chest','book-stack'
])
const district=vm.runInNewContext(script('street-art')+';streetKit')
furniture.palette=()=>district.colors(3)
const decor=script('treehouse-decor')
assert.match(decor,/chair\.innerHTML=decorateChairArt\b/)
// Exercise the generated buttons together. Duplicate SVG mask IDs can
// leave one rotation control blank when the editor is opened in WebKit.
{
 const panel={},checkmark={querySelector:()=>({outerHTML:'<path id="tick"/>'})}
 vm.runInNewContext(extract(decor,' const controls=',' document.body.append(chair,panel)'),{panel,checkmark,face:'M0 0Z'})
 const buttons=panel.innerHTML.split('</style>')[1]
 const done=extract(buttons,'aria-label="Done">','</button>')
 assert.match(done,/class="gameCloseArt"/)
 assert.match(done,/id="tick"/)
 assert.doesNotMatch(done.split('<g ')[0],/stroke=/)
 const ids=new Set()
 for(const direction of ['left','right']){
  const svg=extract(buttons,'aria-label="Rotate '+direction+'">','</button>')
  const id=svg.match(/<mask id="([^"]+)"/)?.[1]
  assert(id && svg.includes('mask="url(#'+id+')"'))
  assert.doesNotMatch(svg.split('</defs>')[1],/stroke=|<path\b/)
  ids.add(id)
 }
 assert.equal(ids.size,2)
 const can=extract(buttons,'aria-label="Remove furniture">','</button>')
 assert.match(can,/<svg\b/)
 assert.doesNotMatch(can,/<circle\b|gameCloseArt/)
}
// A gap stays scroll-only when a touch browser redirects pointerdown to
// a neighboring button. Check both tray orientations and pointer release.
assert.doesNotMatch(decor,/aria-label="Zoom (in|out)"/)
for(const bottom of [false,true]){
 const panel={},tile={},tray={scrollLeft:7,scrollTop:12,
  addEventListener(type,handle,capture){
   assert.equal(type,'pointerdown')
   assert.equal(capture,true)
   this.press=handle
  },
  setPointerCapture(id){assert.equal(id,5)}
 }
 let hit=tray,stopped=false
 const ev={clientX:110,clientY:125,pointerId:5,button:0,target:tile,stopPropagation(){stopped=true}}
 const state=vm.runInNewContext(
  'let drag=null; const saving=false;'+
  extract(decor,' function trayGesture(d)',' function start(ev')+
  extract(decor,' panel.onpointermove=',' panel.onpointercancel=')+
  ';()=>drag',
  {tray,panel,preview:{},clearTimeout,matchMedia:()=>({matches:bottom}),document:{elementFromPoint:()=>hit}})
 tray.press(ev)
 assert(stopped)
 panel.onpointerup(ev)
 assert.equal(state(),null)
 assert.deepEqual([tray.scrollLeft,tray.scrollTop],[7,12])
 tray.press(ev)
 hit=tile
 panel.onpointermove({...ev,clientX:48,clientY:45})
 panel.onpointerup(ev)
 assert.equal(state(),null)
 assert.deepEqual([tray.scrollLeft,tray.scrollTop],bottom?[69,12]:[7,92])
 stopped=false
 tray.press(ev)
 assert(!stopped&&state()===null,'A thumbnail must keep its own tap and hold actions')
}
// Test the held model independently of the snapped guide and final save.
const moving={furniture:'moving',x:0,z:0,a:0},sizes=new Map()
const room={w:7,d:7,decorBounds:[]}
const {constrainDrag:constrain,invalid:placementError}=vm.runInNewContext(
 extract(decor,' function bounds(e)',' // Orbit the same')+
 extract(decor,' const limit=',' function positionCamera')+
 extract(decor,' const wallX=',' const cell=.25')+';({constrainDrag,invalid})',
 {room,rows:[moving],sizes,P:{x:0,z:1.2},O:{x:0,z:0}})
// Floor socks reserve their landing area but a held piece can pass over them.
room.floorSocks=true
sizes.set('moving',[.35,.35])
const across=constrain({i:0,landing:{x:-.5,z:-2}},{x:-.5,z:.25})
assert.equal(across.z,.25,'Held furniture snagged on the socks')
moving.z=-1.2
assert.equal(placementError(0),'Leave the socks clear')
moving.z=0
room.floorSocks=false
function checkDrag(box){
 const w=Math.max(-box.min.x,box.max.x),h=Math.max(-box.min.z,box.max.z)
 sizes.set('moving',[w,h])
 for(moving.a=0;moving.a<4;moving.a++){
  const [halfX,halfZ]=moving.a%2?[h,w]:[w,h]
  for(const x of [-12,0,12])for(const z of [-12,0,12]){
   const d={i:0,landing:{x:0,z:0}}
   const q=constrain(d,{x,z})
   assert(Math.abs(q.x)+halfX<=3.451&&Math.abs(q.z)+halfZ<=3.451)
   const back=constrain({...d,pointer:q},{x:0,z:0})
   assert(Math.hypot(back.x,back.z)<.001)
  }
  room.decorBounds=[[1,-1,1.15,1]]
  const stop=constrain({i:0,landing:{x:0,z:0}},{x:3,z:0})
  assert(stop.x>0&&stop.x+halfX<1)
  assert.equal(constrain({i:0},{x:1,z:0}),null)
  room.decorBounds=[]
 }
}
for(const catalog of [figures,furniture]){
 const shapes=new Set()
 assert.equal(new Set(catalog.items.map(a=>a.id)).size,catalog.items.length)
 assert.equal(new Set(catalog.items.map(a=>a.name)).size,catalog.items.length)
 for(const a of catalog.items){
  assert(a.name&&a.detail&&a.series&&a.id)
  const mesh=catalog.make(T,a),geom=mesh.geometry
  assert(mesh.isMesh&&geom.attributes.color&&mesh.material.vertexColors)
  const bounds=new T.Box3().setFromObject(mesh),size=bounds.getSize(new T.Vector3())
  assert(Math.abs(bounds.min.y)<1e-5&&size.x<=1.001&&size.y<=1.001&&size.z<=1.001,a.name)
  assert(size.x>.2&&size.y>.4&&size.z>.15,a.name)
  const sample=geom.attributes.position
  const points=Array.from({length:50},(_,i)=>sample.getY(Math.floor(sample.count*i/50)))
  shapes.add([sample.count,...size.toArray(),...points].join(','))
  if(catalog===furniture){
   checkDrag(bounds)
   const {penPoint,penSize,color}=geom.attributes
   assert.equal(penPoint.count,sample.count,a.id)
   assert.equal(penSize.count,sample.count,a.id)
   assert(color.normalized&&color.array instanceof Uint8Array,a.id)
   assert(penSize.data.array.some((v,i)=>i%5===4&&v>0),a.id+' pen coverage')
   // Cover the largest footprints of all figures, including both
   // outer feet. An overall bounding box misses holes in a seat or lid.
   assert(Math.abs(bounds.max.y-a.height)<.0001&&size.z<=.831,a.name)
   const ray=new T.Raycaster()
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    ray.set(new T.Vector3(.215*i/3,2,.175*j/3),new T.Vector3(0,-1,0))
    const hit=ray.intersectObject(mesh)[0]
    assert(hit&&Math.abs(hit.point.y-a.height)<.0001,a.name+' landing surface')
   }
   const d={furniture:a.id,toy:ids[0]},pair=collection.stand(T,d)
   pair.updateMatrixWorld(true)
   const toy=new T.Box3().setFromObject(pair.children[0])
   assert(Math.abs(bounds.max.y-a.height)<1e-4&&Math.abs(toy.min.y-a.height)<1e-4,a.name)
   assert(toy.max.y<1.5)
   pair.position.set(2.74,0,-3.5+.59);pair.rotation.y=-.14
   const placed=new T.Box3().setFromObject(pair)
   assert(placed.min.x>2.08&&placed.max.x<3.5&&placed.min.z>-3.5&&placed.max.z<-2.3,a.name)
  }
 }
 assert.equal(shapes.size,catalog.items.length,'Each design should have its own geometry')
}
// The real editor and Playtest pass only IDs to one another.
vm.runInContext(extract(lab,'window.savePlayEdits=','function change('),ctx)
const d={furniture:furniture.items[0].id,toy:ids[12]}
collection.apply(d)
assert.equal(collection.read().toy,d.toy)
assert.equal(collection.wins().length,0)
assert(!ctx.savePlayEdits({clawPrizes:['not-a-prize']}))
assert(ctx.savePlayEdits({clawPrizes:[ids[3],ids[5],ids[5]]}))
assert(ctx.savePlayEdits({clawPrizes:[ids[1]]}))
ctx.data={}
vm.runInContext(extract(lab,'try{data.clawPrizes=','data.editorBuild=labBuild'),ctx)
assert.deepEqual([...ctx.data.clawPrizes],[ids[3],ids[5],ids[1]])
const park=vm.createContext({ScribbleCollection:collection,labEditBridge:true,data:ctx.data,
 MH:{save(k,v){assert.equal(k,'arcade.claw.won');assert.equal(v[1],ids[5])}},
 webkit:{messageHandlers:{studio:{postMessage(m){assert.equal(m.request,-2);assert(ctx.savePlayEdits(m.worldEdit))}}}}})
park.window=park
vm.runInContext(extract(game,'window.homeDisplay=ScribbleCollection','window.gameSound.configure(data)'),park)
assert.equal(park.homeDisplay.toy,d.toy)
// An existing complete set still has two new prizes to earn.
park.saveClawPrizes(ids.slice(0,100))
assert.equal(collection.wins().length,100)
park.saveClawPrizes(ids)
assert.equal(collection.wins().length,ids.length)
assert(collection.wins().includes(ids[100])&&collection.wins().includes(ids[101]))
assert(!ctx.savePlayEdits({clawPrizes:[...ids,ids[0]]}),'Reject oversized prize lists')
assert.equal(collection.read().furniture,d.furniture)
collection.apply(null)
assert.equal(collection.read(),null)
assert.equal(collection.wins().length,ids.length)
for(const toy of ids.slice(100)){
 const pairing={furniture:furniture.items.at(-1).id,toy}
 collection.apply(pairing)
 assert.equal(collection.read().toy,toy)
 const stand=collection.stand(T,collection.read())
 assert.equal(stand.children[0].userData.collectibleId,toy)
}
collection.apply(null)
assert.equal(map.size,2)
// Exercise the same stack links that travel from Playtest to the editor.
// Heights come from the current models, never from the serialized draft.
{
 const {measure,fits}=vm.runInNewContext(extract(decor,' function measure(g)',' const above=e=>')+';({measure,fits})')
 const base={furniture:'stoop-table',x:-.5,z:.25,a:0,toy:''}
 const top={...base,furniture:'book-stack',on:base.furniture}
 const profile=e=>measure(collection.stand(T,e).geometry)
 const table=profile(base),books=profile(top)
 assert(fits(table,books,0))
 assert(!fits(table,books,1),'Rotated books overhang the table')
 assert(!fits(books,table,0),'The table cannot stand on the books')
 assert(ctx.savePlayEdits({treehouseFurniture:[top,base]}))
 const saved=collection.readFurniture()
 assert.deepEqual(JSON.parse(JSON.stringify(saved)),[top,base])
 assert(Math.abs(collection.stackY(saved,saved[0])-table.height)<.0001)
 const extra={...top,furniture:'tube-tv'}
 for(const bad of [[top],[base,top,extra],[base,{...top,x:1}],
                  [{...base,on:top.furniture},top],[{...base,toy:ids[0]},top]]){
  assert(!ctx.savePlayEdits({treehouseFurniture:bad}))
  assert.deepEqual(collection.readFurniture(),saved)
 }
 assert(ctx.savePlayEdits({treehouseFurniture:[base]}))
 assert.deepEqual(JSON.parse(JSON.stringify(collection.readFurniture())),[base])
}
// The camera can move outside the walls. Only the furniture is clamped.
{
 const O=new T.Vector3(5000,0,5000),P=O.clone().add(new T.Vector3(0,.015,3.15))
 const camera=new T.PerspectiveCamera(60,844/390,.04,40)
 const room={cutaway(){}}
 const orbit=vm.runInNewContext(extract(decor,' const limit=',' function aim(')+
  ';angle=>{yaw=angle;positionCamera()}',{P,O,room,camera,tilt:0})
 for(const yaw of [0,Math.PI/4,Math.PI]){
  orbit(yaw)
  assert(Math.abs(Math.hypot(camera.position.x-P.x,camera.position.z-P.z)-2.65)<1e-6)
  assert.equal(room.decorEye.y,1.3)
 }
 const src=source('Game/neighborhood.html')
 const {backdrop,dots,ink}=vm.runInNewContext(
  extract(src,'const obstructionDots=','// Walls face inward only')+
  extract(src,'const obstructionInk=', 'let OCC_ON=')+
  ';({backdrop:treehouseBackdrop(),dots:obstructionDots,ink:obstructionInk})',{THREE:T})
 assert(backdrop.material.fragmentShader.includes(dots)&&ink.includes(dots))
 assert(!backdrop.material.depthWrite&&!backdrop.frustumCulled)
}
// Walk behind two displays, then orbit, decorate and remove the stack.
{
 const world=source('Game/neighborhood.html'),room=script('interiors')
 const base={furniture:'stoop-table',x:0,z:1,a:0,toy:''}
 const layout=[base,{...base,furniture:'book-stack',on:base.furniture,toy:ids[0]},
  {...base,furniture:'barber-stand',z:2},{...base,furniture:'tube-tv',z:-1}]
 const R={blocks:[],group:new T.Group(),sill:{},box:{}},cam={position:new T.Vector3(0,.55,3)}
 vm.runInNewContext(extract(world,'const obstructionDots=','// Walls face inward only')+
  extract(world,'const obstructionInk=', 'let OCC_ON=')+
  extract(world,'function seeWhole(base)','const _seeB=')+
  extract(room,'  let stands=[],stacks=[]','\n },\n fridge(R)'),{
   THREE:T,ScribbleCollection:collection,api:{},R,cam,INTERIOR:{O:new T.Vector3()},
   window:{treehouseFurniture:layout},P:new T.Vector3(),wall:-3,sunlight(){},frames:[],bed:new T.Box3()
  })
 const [table,books,barber,tv]=R.furnitureGroup.children
 const parts=[table,books,books.children[0],barber],normal=parts.map(p=>p.material),clear=tv.material
 R.cutaway()
 const marked=parts.map(p=>p.material)
 assert(parts.every((p,i)=>p.visible&&p.material!==normal[i]&&p.material.userData.see))
 assert(tv.visible&&tv.material===clear)
 const shader={...T.ShaderLib.basic}
 marked[0].onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('if(!inkDot)discard;')&&shader.fragmentShader.includes('vPen'))
 cam.position.z=-.1
 R.cutaway()
 assert(parts.every((p,i)=>p.material===normal[i]))
 cam.position.z=3
 R.cutaway()
 assert(parts.every((p,i)=>p.material===marked[i]))
 R.decorating=true
 R.cutaway()
 assert(parts.every((p,i)=>p.material===normal[i]))
 R.decorating=false
 R.cutaway()
 let released=0
 marked.forEach(m=>m.addEventListener('dispose',()=>released++))
 assert(R.setFurniture([base]))
 assert(table.material===normal[0]&&released===3)
 assert(R.setFurniture([])&&released===4)
}
// Exercise the shop's actual save path against a private review document.
// Figure #001 and furniture #001 must never share a key.
const shop=script('collection-shop')
const reviews={items:{existing:true}}
const editorTest=vm.createContext({
 catalog:[figures,furniture],states:[{index:0},{index:0}],tab:0,visible:[0],
 status:{},reviews,window:{addEventListener(){}},crypto:require('node:crypto'),
 ScribbleFurniture:furniture,ScribbleToys:figures,rigReview:{jpg(){}},setTimeout,clearTimeout,reviewKey:'test-reviews',localStorage,labBuild:'test',
 mark(){},showVote(){},populate(){},send({reviews}){editorTest.window.reviewSaved(reviews.updated,true)}
})
vm.runInContext(extract(script('asset-rounds'),'function createReviewRounds(','const assetReviews=')+
 extract(shop,'const shopReviews=','const openCollectionShop=')+
 extract(shop,'const item=i=>','const pairing=')+
 extract(shop,'const entry=it=>',"const text=get('fcNote')")+
 `function saveReview(vote,note){edit({note});edit({vote})}
 function savedHistory(id){return rounds.history(id)}`+
 extract(shop,'function matchesReview(it)','function populate()'),editorTest)
// The category bar owns section changes. Jump from Notes to either
// catalog without replacing the other catalog's saved place or filters.
assert(shop.includes('banner()+assetCategoryBar()'))
assert(!shop.includes('data-category='))
const navigation={page:'Asset Library',catalogState:{objects:{section:'Furniture'}},draws:0,window:{addEventListener(){}},
 ScribbleFurniture:furniture,ScribbleToys:figures,createReviewRounds:()=>({}),mode(i){navigation.tab=i},
 draw(){navigation.draws++;navigation.tab=navigation.sections.indexOf(navigation.catalogState.objects.section)},
 tab:1,sections:['Collectibles','Furniture'],states:[{index:0,query:'claw'},{index:1,filter:'new'}]}
vm.runInNewContext(extract(shop,'const shopReviews=','const openCollectionShop=')+
 'const {rows}=shopReviews.store("collection");'+extract(shop,'function openRow(id)','function unrated()')+
 'shopReviews.bind({select:openRow})',navigation)
const link=id=>navigation.window.openShopItem('collection',id)
link()
link('toy:unknown-id')
assert.equal(navigation.catalogState.objects.section,'Furniture')
assert.equal(navigation.states[1].filter,'new')
link('toy:'+ids[4])
assert.equal(navigation.catalogState.objects.section,'Collectibles')
assert.equal(navigation.states[0].index,4)
assert.equal(navigation.states[0].query,'')
assert.equal(navigation.states[1].filter,'new')
link('toy:'+ids[9])
assert.equal(navigation.draws,1)
link('furniture:'+furniture.items[8].id)
assert.equal(navigation.catalogState.objects.section,'Furniture')
assert.equal(navigation.states[1].index,8)
assert.equal(navigation.states[0].index,9)
assert.equal(navigation.draws,2)
const {saveReview,vote,decision,matchesReview}=editorTest
saveReview('like','Keep the shoes.')
editorTest.tab=1
saveReview('','Try a brass pull.\nLower the shelf.')
assert.equal(decision(furniture.items[0]),'new')
vote('redo')
vote('replace')
const stored=JSON.parse(map.get('test-reviews'))
const rec=stored.collectionReview.record
assert(stored.items.existing)
assert.equal(rec['toy:'+ids[0]].vote,'like')
assert.equal(rec['toy:'+ids[0]].note,'Keep the shoes.')
assert.equal(rec['furniture:'+d.furniture].vote,'replace')
assert.equal(rec['furniture:'+d.furniture].note,'Try a brass pull.\nLower the shelf.')
vote('replace')
editorTest.states[1].filter='feedback'
assert(matchesReview(furniture.items[0]))
assert(!matchesReview(furniture.items[1]))
editorTest.states[1].filter=''
saveReview('','')
assert(!reviews.collectionReview.record['furniture:'+d.furniture])
editorTest.tab=0
// An older vote or a note alone puts the new sculpt in Revised. A fresh
// vote keeps the written feedback, with no effect on already liked items.
for(const [id,oldVote,edition] of [
 ['princess','',1],['kiss-me-dog','redo',1],['graffiti-kid','',2],['domino','redo',2],
 ['mountain-guy','redo',2],['jo','redo',2],['cheese-slice','redo',3],['berry-softie','redo',3],
 ['little-liberty','redo',3],['vinyl','',3],['moon-hop','redo',3],['lucky-claw','redo',3],
 ['mountain-guy','redo',3],['cheese-slice','redo',4],['berry-softie','redo',4],['vinyl','redo',4],['lucky-claw','redo',4]
]){
 const i=ids.indexOf(id),it=figures.items[i],key='toy:'+id
 assert(it.edition>edition)
 const records=reviews.collectionReview.record
 records[key]={name:it.name,edition,vote:oldVote,note:'Earlier feedback'}
 editorTest.states[0]={index:i,filter:'revised'}
 editorTest.visible=[i]
 assert(matchesReview(it)&&!matchesReview(figures.items[0]))
 vote('like')
 assert(!matchesReview(it))
 assert.equal(decision(it),'like')
 assert.equal(editorTest.savedHistory(key)[0].note,'Earlier feedback')
 assert.equal(reviews.collectionReview.record[key].note,'')
 assert(!reviews.collectionReview.record[key].draftId,'Do not submit historical requests')
 assert.equal(decision(figures.items[0]),'like')
}
editorTest.states[0].filter=''
for(const i of [100,101]){
 editorTest.states[0].index=i
 editorTest.visible=[i]
 saveReview('redo','Review #'+(i+1))
}
const expanded=JSON.parse(map.get('test-reviews')).collectionReview.record
assert.equal(expanded['toy:'+ids[0]].note,'Keep the shoes.')
for(const i of [100,101]){
 assert.equal(expanded['toy:'+ids[i]].number,i+1)
 assert.equal(expanded['toy:'+ids[i]].note,'Review #'+(i+1))
}
assert.equal(collection.wins().length,ids.length)
if(process.argv[2]){
 const editor=read('editor.js'),runtime=read('runtime.js')
 const treehouse=read('Park.html')
 assert.doesNotMatch(treehouse,/decorRoomArt|decorIllustration/)
 assert.match(treehouse,/id="decorCategories"[^>]*><\/header>\s*<section id="decorFurniture"/)
 for(const file of ['decor-scenes','treehouse-decor'])assert(treehouse.includes(script(file)),file)
 for(const f of files){
  assert(editor.includes(script(f)),f)
  assert(runtime.includes(script(f)),f)
 }
 assert(editor.includes(script('collection-shop')))
 assert(editor.includes(script('treehouse-preview')))
 // Use actual Playtest geometry with a drawing sink. Door hardware belongs
 // on its jamb, never at the scene origin between camera and product.
 const brush=new Proxy({},{get:(obj,k)=>obj[k]||(()=>brush)})
 const document={createElement:()=>({getContext:()=>brush})}
 const preview=Function('document','Path2D','ScribbleCollection',
  extract(editor,'function buildPreviewHome(','function collectionStudio(')+';return treehousePreview')(document,class{},collection)
 const checked=new WeakSet()
 const canvas={width:660,height:660},renderer={domElement:canvas,
  setSize(width,height){Object.assign(canvas,{width,height})},setViewport(){},
  render(scene,camera){
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
   scene.traverse(mesh=>{
    const g=mesh.geometry
    if(!g||checked.has(g))return
    checked.add(g)
    const label=mesh.name||g.type
    assert(g.attributes.position.array.every(Number.isFinite),label+' has invalid vertices')
    g.computeBoundingSphere()
    assert(Number.isFinite(g.boundingSphere.radius),label+' has invalid bounds')
   })
   const handle=scene.getObjectByName('Treehouse door fittings')
   assert(handle.getWorldPosition(new T.Vector3()).x>3)
   assert(scene.getObjectByName('Shoebox bed'))
   assert(Number.isFinite(camera.position.z)&&camera.position.z<3.5)
  }}
 const before=Array.from(map)
 const home=preview(T,renderer,{width:1344,height:840,getContext:()=>brush})
 for(const [i,f] of furniture.items.entries()){
  home.show({furniture:f.id,toy:ids[i%ids.length]})
  home.place(i%3);home.zoom(!!(i%2))
 }
 home.close()
 assert.deepEqual(canvas,{width:660,height:660})
 assert.deepEqual(Array.from(map),before)

 assert.equal(read('collection-shop.css'),source('collection-shop.css'))
 assert(read('navigation.js').includes('Asset Library'))
 assert(!read('navigation.js').includes('Furniture & Collectibles'))
 assert(runtime.includes('ScribbleCollection.stand(THREE,globalThis.homeDisplay)'))
 new vm.Script(editor);new vm.Script(runtime)
}
console.log('Collectibles · 102 sculpts, 200 furniture fits, editor persistence, prize merging and Playtest handoff passed')
