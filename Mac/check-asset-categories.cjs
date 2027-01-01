// node Mac/check-asset-categories.cjs
// Exercise the editor's actual catalog, palette and selection paths with a
// scratch store. No WebKit window, submission, project or user data required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
function section(name,from,until){
 const text=read(name),i=text.indexOf(from),j=text.indexOf(until,i+from.length)
 assert(i>=0&&j>i,name+' · '+from)
 return text.slice(i,j)
}
const memory=new Map(),messages=[],controls={}
const hero={style:{},after(){}}
const grid={querySelectorAll(){return []},querySelector(){return null}}
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
const mountain='Mountain · Ink',custom='Custom · Ink'
const scene={world:{P1:{artId:'hydrant',layer:'Props'}}}
const votes={assetReview:{record:{hydrant:{note:'Keep the handle'}}}}
let choice,selectNote,study,markup,confirm=true,clicked
const ctx=vm.createContext({
 localStorage:storage,addEventListener(){},root:{addEventListener(type,f){if(type==='click')clicked=f}},
 get:id=>controls[id],document:{createElement:()=>({})},lazy:{disconnect(){},observe(){}},
 esc:String,btn:(label,id)=>'<button data-do="'+id+'">'+label+'</button>',
 send:m=>messages.push(m),note(){},confirm:()=>confirm,
 catalogArt:()=>'',streetSrc:()=>({src:''}),escapePrint:()=>'',escapeSample:()=>null,modelViews:{escape:[]},
 project:scene,reviews:votes,saveFailed:false,locked:false,groundOptions:[],street:{tone:0,kits:{}},subjects3:{},obj3:{},
 assetReviews:{},animationReview:{supports:id=>id===mountain,select:id=>choice=id},
 library:{cast:{[mountain]:{front:[]},[custom]:{front:[]}}},castIndex:{[mountain]:{castId:'mountain',family:'characters'}},
 castAliases:{},castChoices:lib=>Object.keys(lib.cast),neighborhoodCast:()=>({}),templates:{},layeredCast:()=>true,
 createReviewRounds:()=>({load(){},get(){return {}},inbox(fn){selectNote=fn}}),
 draw,labPage(name){ctx.page=name;draw()},page:'Asset Library'
})
ctx.window=ctx
const run=code=>vm.runInContext(code,ctx)
for(const file of ['street-art','collectible-toys','display-furniture','furniture-house','furniture-goods','furniture-block','display-collection'])run(read(file))
run([
 read('construction-kit'),read('construction-review'),
 read('fixture-kit'),read('fixture-parts'),read('fixture-editor'),
 section('escape-kit','const escapeParts=','function escapeLevel'),
 section('editor','function banner()','// Pass a disposable'),
 section('editor','const removedAssetsKey=','const gameToolsKey='),
 section('street','const streetSpec=','function buildingPage('),
 section('world','function palette()', 'function world('),
 section('catalog','const catalogState=','// A separate clock'),
 section('collection-shop','const shopReviews=', 'const openCollectionShop='),
 section('object-study','function bindReview(', 'function objectPage('),
 read('asset-review'),read('studio-home'),
 section('editor',"root.addEventListener('click'","root.addEventListener('focusin'")
].join('\n'))
const {objects,people}=run('catalogState')
const sections=run('assetSections')
const catalog=run('objectItems()'),collections=run("shopReviews.store('collection').rows")
const names=rows=>Array.from(rows,x=>x.id).sort()
const reviewUI=run('assetReviewUI')
reviewUI.bind=()=>{}
reviewUI.show=()=>{}
reviewUI.bindStudy=handlers=>{study=handlers}
function draw(){
 if(!['Asset Library','Characters'].includes(ctx.page))return
 if(ctx.page==='Asset Library'&&run('collectionSection(catalogState.objects.section)')){
  markup=run('banner()+assetCategoryBar()')
  run('shopReviews').bind({select(id){choice=id}})
 }else{
  controls.shelfGrid=grid
  controls.shelfDetail={replaceChildren(){},querySelector:()=>hero,querySelectorAll:()=>[]}
  markup=run('banner()+browseCatalog()')
  if(objects.section!=='Effects'||ctx.page!=='Asset Library')ctx.bindCatalog()
  const titles=[...grid.innerHTML.matchAll(/<h2>([^<]+) <small>(\d+)<\/small><\/h2>(.*?)(?=<h2>|$)/gs)]
  for(const [,name,count,items] of titles)assert.equal(+count,items.match(/data-do="catalog-pick:/g)?.length,name+' title count')
  if(!markup.includes('wallShelf'))assert.equal(titles.reduce((n,m)=>n+Number(m[2]),0),visible().length)
 }
 assert.deepEqual([...markup.matchAll(/<h1>([^<]+)<\/h1>/g)].map(m=>m[1]),[ctx.page])
 if(ctx.page==='Asset Library')checkTabs()
}
function checkTabs(){
 const ids=['World','Furniture','Collectibles','Posters','Vinyl','Buildings','Exterior','Nature','Vehicles','Props','Effects']
 const removed=ctx.readRemovedAssets()
 if(removed.size)ids.push('Removed')
 const tabs=[...markup.matchAll(/data-do="catalog-section:(\w+)" aria-pressed="(true|false)">([^<]+) <span>(\d+)<\/span>/g)]
 assert.deepEqual(tabs.map(m=>m[1]).sort(),ids.sort(),'category IDs')
 assert.deepEqual(tabs.filter(m=>m[2]==='true').map(m=>m[1]),[objects.section])
 for(const [,id,,label,count] of tabs){
  assert.equal(label,id==='World'?'All world':id)
  const total=ctx.wallCatalogs?.[id]?ctx.wallCatalogs[id].filter(r=>!removed.has(r.id)).length:id==='Effects'?6:id==='Posters'?100:id==='Vinyl'?100:id==='Removed'?removed.size:id==='Furniture'?ctx.ScribbleFurniture.items.length:
   id==='Collectibles'?ctx.ScribbleToys.items.length:
   catalog.filter(r=>!removed.has(r.id)&&sections[id].includes(r.group)).length
  assert.equal(+count,total,label+' total')
  if(objects.section===id&&objects.group!=='All'&&id!=='Removed')continue
  if(id==='Effects'&&objects.section===id){
   assert.equal([...markup.matchAll(/data-fx="/g)].length,+count)
   assert(markup.includes('Pigeon’s Nest Repair')&&markup.includes('fxReplay')&&markup.includes('fxTime'))
   continue
  }
  if(id===objects.section&&!objects.q&&!objects.rating&&!run('collectionSection(catalogState.objects.section)'))assert.equal(+count,visible().length)
 }
}
function click(op){
 clicked({target:{closest:()=>({dataset:{do:op}})}})
}
function choose(name){
 click('catalog-section:'+name)
 assert.equal(objects.section,name)
 assert(markup.includes('catalog-section:'+name),name+' category missing')
}
const visible=()=>[...grid.innerHTML.matchAll(/data-do="catalog-pick:([^"]+)"/g)].map(m=>m[1]).sort()
const paletteIds=()=>Array.from(ctx.palette(),x=>x.artId).filter(Boolean).sort()
const nav=vm.runInNewContext(section('navigation','const groups=','shadow.innerHTML=')+';({groups,parents})')
const pages=Array.from(nav.groups.flatMap(([,entries])=>entries),e=>e[0])
for(const page of ['Asset Library','Characters'])assert.equal(pages.filter(p=>p===page).length,1)
for(const page of ['Furniture & Collectibles','Furniture','Collectibles'])assert(!pages.includes(page))
assert.equal(nav.parents['3D Object Study'],'Asset Library')
assert.equal(nav.parents['Character Parts'],'Characters')
draw()
const world=names(run('streetKit.list')),parts=Object.keys(run('escapeParts'))
const kit=Object.keys(run('fixtureParts'))
const all=[...world,'dumpster',...parts,...kit,'escape'].sort()
// The full-size dumpster is a separate in-game model, outside the street atlas.
const palette=[...world,'dumpster'].sort()
assert.deepEqual(names(catalog),all)
assert.equal(new Set(all).size,all.length)
assert.deepEqual(visible(),all,'All world must include presets and kit parts')
assert.deepEqual(paletteIds(),palette)
choose('Effects')
assert.deepEqual(paletteIds(),palette,'Effect presets stay outside the placement palette')
choose('World')
assert.deepEqual(visible(),all)
const seen=[]
for(const category of ['Buildings','Exterior','Nature','Vehicles','Props']){
 ctx.filterCatalog('no match')
 choose(category)
 assert.equal(objects.q,'')
 const ids=visible()
 assert(ids.length>0,category)
 seen.push(...ids)
 assert.deepEqual(paletteIds(),palette,category+' altered the World Editor palette')
 if(category==='Exterior')for(const id of kit)assert(ids.includes(id))
 if(category==='Buildings')for(const id of [...parts,'escape'])assert(ids.includes(id))
}
assert.deepEqual(seen.sort(),all,'each world object belongs to exactly one category')
for(const row of catalog){
 ctx.focusAsset(row.id)
 assert(sections[objects.section].includes(row.group),row.id)
 assert.equal(objects.id,row.id)
}
choose('World')
const before=JSON.stringify([scene,votes])
confirm=false;click('catalog-remove:hydrant')
assert(visible().includes('hydrant'))
confirm=true;click('catalog-remove:hydrant')
assert(!visible().includes('hydrant')&&!paletteIds().includes('hydrant'))
assert(ctx.readRemovedAssets().has('hydrant'))
choose('Removed')
assert.deepEqual(visible(),['hydrant'])
click('catalog-restore:hydrant')
assert.equal(objects.section,'World')
assert.deepEqual(visible(),all)
assert.deepEqual(paletteIds(),palette)
assert.equal(JSON.stringify([scene,votes]),before,'placements or votes were changed')
const cases=[['Furniture','furniture',ctx.ScribbleFurniture],['Collectibles','toy',ctx.ScribbleToys]]
for(const [group,prefix,lib] of cases){
 choose(group)
 assert(lib.items.length)
 for(const [i,item] of lib.items.entries()){
  const row=collections.get(prefix+':'+item.id)
  assert.equal(row.group,group)
  assert.equal(row.number,i+1)
  assert.equal(row.name,item.name)
  assert.equal(row.edition,item.edition||1)
 }
}
assert.equal(collections.size,cases.reduce((n,[,,lib])=>n+lib.items.length,0))
ctx.openShopNotes('collection')
for(const [group,prefix,lib] of cases){
 const id=prefix+':'+lib.items.at(-1).id
 selectNote(id)
 assert.equal(objects.section,group)
 assert.equal(choice,id,'collection note must open the exact design')
 choice=null
 click('hub-art:collectionReview:'+id)
 assert.equal(ctx.page,'Asset Library')
 assert.equal(objects.section,group)
 assert.equal(choice,id,'Home must retain the entire colon-separated ID')
}
choose('Vehicles')
ctx.filterCatalog('ambulance')
reviewUI.select('hydrant')
assert.equal(objects.id,'hydrant')
assert.equal(objects.q,'')
assert(visible().includes('hydrant'))
const prior=JSON.stringify(objects)
ctx.labPage('Characters')
assert(!markup.includes('catalog-section:'))
assert.deepEqual(visible(),[mountain,custom].sort())
assert.equal(people.id,mountain)
click('catalog-parts:'+custom)
assert.equal(messages.at(-1).character,custom)
click('catalog-motion:'+mountain)
assert.equal(choice,mountain)
assert.equal(ctx.page,'Animation Review')
assert.equal(JSON.stringify(objects),prior,'character actions changed the world selection')
ctx.labPage('Asset Library')
choose('Vehicles')
ctx.labPage('3D Object Study')
controls.rules3={};controls.unseen3={};controls.flagged3={}
ctx.bindReview('ambulance',()=>{},['ambulance'],['ambulance'])
study.select('escapeBalcony')
assert.equal(ctx.page,'Asset Library')
assert.equal(objects.id,'escapeBalcony','3D note must select its target outside the previous filter')
assert(visible().includes('escapeBalcony'))
console.log('PASS',all.length,'world assets,',collections.size,'designs, category IDs and counts, removal and restore, note links, character tools')

// Use the packaged manifests in the build and a small fixture when run alone.
const packaged=process.argv[2]
ctx.wallCatalogs=packaged?JSON.parse(fs.readFileSync(path.join(packaged,'editor.js'),'utf8').split('const wallCatalogs=')[1].split('\n')[0]):{
 Posters:[{id:'poster-one',name:'One',group:'Posters',theme:'Movie',src:'one.svg'}],
 Vinyl:[{id:'vinyl-one',name:'First',artist:'A',group:'Vinyl',theme:'Soul',src:'lp-one.svg'}]
}
ctx.dispose3=()=>{}
controls.wallTheme={};controls.wallFilter={}
ctx.assetReviews.get=id=>votes.assetReview.record[id]||{}
const prints=Object.values(ctx.wallCatalogs).flat()
assert.equal(new Set([...catalog,...prints].map(r=>r.id)).size,catalog.length+prints.length)
for(const [section,entries] of Object.entries(ctx.wallCatalogs)){
 if(packaged){
  // Compare against every published print, including later vinyl releases.
  const manifest=fs.readFileSync(path.join(packaged,'Posters',section.toLowerCase()+'.js'),'utf8')
  const rows=JSON.parse(manifest.slice(manifest.indexOf('=')+1))
  assert(rows.length>=100,section)
  assert.deepEqual(entries.map(r=>r.src),rows.map(r=>r.src),section)
 }
 const target=entries.at(-1)
 ctx.focusAsset(target.id);draw()
 assert.equal(objects.section,section)
 assert.equal(objects.id,target.id)
 assert.deepEqual(visible(),names(entries))
 assert(markup.includes('catalog-wall')&&!markup.includes('<iframe'))
 assert(ctx.catalogArt(target).includes('catalog-enlarge'))
 votes.assetReview.record[target.id]={vote:'Like'}
 controls.wallFilter.value='Like';controls.wallFilter.onchange()
 assert.deepEqual(visible(),[target.id])
 assert(grid.innerHTML.includes('aria-label="Delete '+target.name+'"'))
 const saved=JSON.stringify([scene,votes])
 confirm=false;click('catalog-remove:'+target.id)
 assert.deepEqual(visible(),[target.id])
 confirm=true;click('catalog-remove:'+target.id)
 assert(!visible().includes(target.id)&&ctx.readRemovedAssets().has(target.id))
 choose('Removed')
 assert.deepEqual(visible(),[target.id])
 assert(grid.innerHTML.includes('catalog-restore:'+target.id))
 click('catalog-restore:'+target.id)
 assert.equal(objects.section,section)
 assert.deepEqual(visible(),names(entries))
 assert.equal(objects.id,target.id)
 assert.equal(JSON.stringify([scene,votes]),saved)
}
ctx.focusAsset('hydrant');draw()
assert(visible().includes('hydrant'))
console.log('Poster and vinyl review selection, status filter and world return passed')
