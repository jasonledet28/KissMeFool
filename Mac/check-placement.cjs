// Exercise the actual World Editor palette and actions, without a WebKit session.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')
function section(file,from,to){
 const text=read(file),i=text.indexOf(from),j=text.indexOf(to,i)
 assert(i>=0&&j>i,from)
 return text.slice(i,j)
}
const run=Function('assert','catalog','crypto',[
 read('street-art'),read('district'),read('blocks'),
 'compactCatalog(catalog)',
 "const key='test',street={tone:3,kits:{},frame:'brick'},change=f=>f(),characterItems=()=>[],characterSpec=()=>{}",
 'let selected,project={world:{},actors:[]},copySource',
 'const activeActor=()=>project.actors.find(a=>a.id===selected)',
 section('world','const layerNames','function upgradeGumGoal'),
 section('world','const parcels=','const streetImages'),
 section('street','const streetSpec=','function buildingPage'),
 `let raw=null,confirmed=false,blocked=false
 const localStorage={getItem(){return raw},setItem(k,v){if(blocked)throw Error();raw=v}}
 const page='Asset Library',confirm=()=>confirmed,draw=()=>{},note=()=>{}
 const catalogRows=[...streetKit.list,{id:'escape',name:'Fire escape'}]`,
 section('catalog','const wallGroups=','function assetCategoryBar('),
 section('catalog','function changeAssetMembership(','function catalogAction('),
 section('live-edit','function editableArt(','// Stable slots'),
 'function livePicker(data){',
 section('live-edit',' const removedAssets=new Set(data.removedAssets)',' let failed=false,selected'),
 'return palette}',
 section('editor','const removedAssetsKey=','const gameToolsKey='),
 section('world','function palette()','function world(a)'),
 section('world','function worldSizeKey','function worldAction'),
 section('world','function placeAt','function paintMap'),
 `
 const fresh=i=>{pendingTool=i;placeAt({x:0,z:0});return current()}
 const items=palette()
 for(const [i,item] of items.entries()){
  if(item.layer==='Notes')continue
  const first=fresh(i),second=fresh(i),key=worldSizeKey(second)
  assert(key,item.artId||item.layer)
  const dims=['Ground','Collision'].includes(item.layer)
  const value=dims?{w:3.25,d:4.5}:.7
  const size=o=>dims?{w:o.w,d:o.d}:o.editScale
  Object.assign(second,dims?value:{editScale:value})
  resizeMatching()
  assert.deepEqual(size(project.world[first.id]),value,key)
  assert.deepEqual(project.placementScales[key],value,key)
  const third=fresh(i)
  assert.deepEqual(size(third),value,key)
  if(dims)third.d=7
  else third.editScale=1.2
  copySource=third
  assert.deepEqual(size(fresh('copy')),size(third),key)
  project=JSON.parse(JSON.stringify(project))
  assert.deepEqual(size(fresh(i)),value,key)
 }
 for(const part of ['','custom']){
  project.actors=[{id:'a',who:1,part,height:1.8},{id:'b',who:1,part,height:1.2}]
  selected='a';resizeMatching()
  assert.equal(project.actors[1].height,1.8)
  assert.equal(project.placementScales[actorSizeKey(current())],1.8)
 }
 // Never erase a placed model, size default or definition by clearing an old
 // library entry. Cancel and failed persistence must leave both pickers intact.
 const snapshot=JSON.stringify(project)
 changeAssetMembership('hydrant',true)
 assert.equal(raw,null)
 confirmed=blocked=true
 changeAssetMembership('hydrant',true)
 assert(assetAvailable('hydrant'))
 blocked=false
 const live=()=>livePicker({removedAssets:[...removedAssets]})
 assert(live().some(a=>a.id==='hydrant'))
 for(const id of ['hydrant','bagel','pear','escape'])changeAssetMembership(id,true)
 removedAssets=readRemovedAssets()
 assert.equal(removedAssets.size,4)
 assert(!palette().some(a=>removedAssets.has(a.artId)))
 assert(!live().some(a=>removedAssets.has(a.id)))
 assert.equal(JSON.stringify(project),snapshot)
 for(const id of removedAssets)changeAssetMembership(id,false)
 assert.deepEqual(palette(),items)
 assert(live().some(a=>a.id==='hydrant'))
 assert.equal(readRemovedAssets().size,0)
 assert(!validPlacementSize('ground:grass',{w:0,d:5}))
 assert(!validPlacementSize('bag',3))
 console.log('Placement defaults passed for '+(items.length-1)+' sized palette entries and both actor formats.')
 `
].join('\n'))
run(assert,require('./Game/catalog.json'),require('node:crypto'))
