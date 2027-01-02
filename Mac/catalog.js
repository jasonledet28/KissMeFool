// Library keys stay independent of labels, filtering, and palette positions.
const catalogState={people:{group:'All',q:'',id:'Mountain · Ink'},objects:{section:'World',group:'All',q:'',id:'hydrant'}}
let stopCatalogTiles=()=>{}
const peopleGroups=['Quirky characters','People','Bird characters','Mice','Custom']
const objectGroups=['Fences','Signs','Vehicles','Landmarks','Props','Trees','Buildings','Fire escapes','Kit parts','Lighting','Street furniture','Plants','Ground details']
function characterItems(){
 const {artist,broccoli}=neighborhoodCast()
 return castChoices(library).map(id=>{
  const archived=id==='Graffiti Kid · Ink'&&artist!==id
  // Keep recoverable originals in Custom without offering two defaults
  // for the same character in All or the World palette.
  const base=id.replace(/ · (Previous rig|Before split)(?: \d+)?$/,' · Ink')
  const backup=archived||base!==id&&Object.hasOwn(library.cast,base)
  const reviewed=id===artist||id===broccoli||typeof rigBatches!=='undefined'&&rigBatches.some(ids=>ids.includes(id))
  const meta=castIndex[id===artist?'Graffiti Kid · Ink':id]
  const name=archived?'Graffiti Kid · Original rig':id===artist?'Graffiti Kid':
   meta?(meta.label||id.slice(0,-6)):Object.hasOwn(castAliases,id)?id+' (custom)':id
  let group=4
  if(meta&&!archived){
   // Duck uses the character skeleton but belongs in the bird browser.
   group=meta.resident===12?2:({characters:0,people:1,birds:2,mice:3})[meta.family]
  }
  return {id,name,group:peopleGroups[group],meta,reviewed,backup}
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
function characterSpec({id,name,meta,reviewed}){
 const native=meta&&!layeredCast(id)&&!meta.directional&&meta.resident==null&&meta.bird==null&&isOriginal(id)
 return {name,layer:'Characters',reviewed,who:native?meta.who:-1,part:native?'':id}
}
const originals=new Map()
function isOriginal(id){
 if(!templates[id])return false
 if(!originals.has(id))originals.set(id,JSON.stringify(templates[id])===JSON.stringify(library.cast[id])&&!Object.values(library.cast[id]).flat().some(l=>rigAsset(library,l.k)!==stock[l.k]))
 return originals.get(id)
}
function objectItems(){
 return [...streetKit.list,streetKit.defs.dumpster,...Object.entries(fixtureParts).map(([id,p])=>({id,name:p.name,layer:'Kit parts'})),...Object.entries(escapeParts).map(([id,name])=>({id,name,layer:'Fire escapes'})),{id:'escape',name:'Fire escape',layer:'Buildings'}].map(({id,name,layer})=>{
  const group=['plazaArch','greenWood','glassTower','worksite'].includes(id)?'Landmarks':streetKit.fleet.some(v=>v.id===id)?'Vehicles':layer!=='Props'?layer:streetKit.groundArt.has(id)?'Ground details':
   streetKit.shelfGroup({id,layer})!=='Props'?streetKit.shelfGroup({id,layer}):
   ['lamp','globe','lantern'].includes(id)?'Lighting':
   ['pot','tub','planter','shrub'].includes(id)?'Plants':
   ['fountain','table','chair','parasol','bench','guard','rack','bollard'].includes(id)?'Street furniture':'Props'
  return {id,name,group}
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
const isPeople=()=>page==='Characters'
const browsing=()=>isPeople()?catalogState.people:catalogState.objects
let catalogRows=[]
// Sections only filter the library. Keep world picker layers and review IDs stable.
const assetSections={
 World:objectGroups,
 Furniture:[],Collectibles:[],Posters:[],Vinyl:[],
 Buildings:['Buildings','Landmarks','Fire escapes'],
 Exterior:['Street furniture','Lighting','Fences','Signs','Ground details','Kit parts'],
 Nature:['Trees','Plants'],Vehicles:['Vehicles'],Props:['Props'],Effects:[]
}
const collectionSection=s=>s==='Furniture'||s==='Collectibles'
const rideShelves={}
if(typeof bikeSkinRows!=='undefined')rideShelves['Bike skins']=bikeSkinRows
if(typeof scooterSkinRows!=='undefined')rideShelves['Scooter skins']=scooterSkinRows
for(const section of Object.keys(rideShelves))assetSections[section]=[]
const rideFolder=row=>row.group==='Scooter skins'?'Scooter-Skins':'Bike-Skins'
const wallGroups=['Posters','Vinyl']
const wallEntries=()=>typeof wallCatalogs==='undefined'?[]:wallGroups.flatMap(group=>wallCatalogs[group])
const removedPrints=()=>wallEntries().filter(r=>!assetAvailable(r.id))
function assetCategoryBar(items=objectItems()){
 const active=items.filter(r=>assetAvailable(r.id))
 const counts={Effects:6,Posters:100,Vinyl:100,Furniture:ScribbleFurniture.items.length,Collectibles:ScribbleToys.items.length,Removed:items.length-active.length}
 if(typeof wallCatalogs!=='undefined'){
  for(const group of wallGroups)counts[group]=wallCatalogs[group].filter(r=>assetAvailable(r.id)).length
  counts.Removed+=removedPrints().length
 }
 for(const [key,rows] of Object.entries(rideShelves))counts[key]=rows.length
 for(const [key,groups] of Object.entries(assetSections)){
  if(!Object.hasOwn(counts,key))counts[key]=active.filter(r=>groups.includes(r.group)).length
 }
 return '<nav class="asset-categories" aria-label="Asset categories">'+[...Object.keys(assetSections),'Removed'].map(key=>{
  if(key==='Removed'&&!counts[key])return ''
  const label=key==='World'?'All world':key
  return `<button data-do="catalog-section:${key}" aria-pressed="${catalogState.objects.section===key}">${label} <span>${counts[key]}</span></button>`
 }).join('')+'</nav>'
}
function setAssetSection(section,id){
 const state=catalogState.objects
 if(section!=='Removed'&&!Object.hasOwn(assetSections,section))section='World'
 Object.assign(state,{section,theme:'',rating:'',group:section==='Removed'?'Removed':'All',q:''})
 state.id=id||''
}
function focusAsset(id){
 for(const [key,rows] of Object.entries(rideShelves))if(rows.some(r=>r.id===id))return setAssetSection(key,id)
 if(typeof wallCatalogs!=='undefined')for(const [section,items] of Object.entries(wallCatalogs)){
  if(items.some(r=>r.id===id))return setAssetSection(section,id)
 }
 const item=objectItems().find(row=>row.id===id)
 const section=Object.keys(assetSections).find(k=>k!=='World'&&assetSections[k].includes(item?.group))
 setAssetSection(section||'World',id)
}
function wallShelf(state){
 const rides=rideShelves[state.section]
 catalogRows=rides||wallCatalogs[state.section].filter(r=>assetAvailable(r.id))
 const themes=[...new Set(catalogRows.map(r=>r.theme).filter(Boolean))].sort()
 return assetCategoryBar()+`<div class="line shelfbar wallBar">
  <input type="search" aria-label="Search library" placeholder="${rides?'Find a skin':state.section==='Vinyl' ?'Find an artist, album or parody':'Find a poster or film'}…" id="catalogSearch" value="${esc(state.q)}">
  <select id="wallTheme" aria-label="Theme"><option value="">All ${state.section==='Vinyl'?'genres':'themes'}</option>${themes.map(t=>'<option>'+esc(t)+'</option>').join('')}</select>
  <select id="wallFilter" aria-label="Review status"><option value="">All reviews</option><option>Unrated</option><option value="Keep">Keep current</option><option value="Like">Like it</option><option>Revise</option></select>
  ${rides?'':btn('Arrange in treehouse','catalog-wall')}
 </div>
 <div class="shelf wallShelf${rides?' bikeShelf':''}"><div id="shelfGrid"></div><aside class="card shelfDetail" id="shelfDetail"></aside></div>
 <dialog class="wallDialog" id="wallDialog"><div class="line"><strong></strong><button>Close</button></div></dialog>`
}
function bindWallShelf(state,q){
 const theme=get('wallTheme'),filter=get('wallFilter'),grid=get('shelfGrid'),detail=get('shelfDetail')
 theme.value=state.theme||'';filter.value=state.rating||''
 theme.onchange=filter.onchange=()=>{
  state.theme=theme.value;state.rating=filter.value;bindCatalog()
 }
 const rows=catalogRows.filter(r=>(!theme.value||r.theme===theme.value)&&
  (!filter.value||(assetReviews.get(r.id)?.vote||'Unrated')===filter.value)&&
  [r.name,r.theme,r.artist,r.original,r.original&&'parody'].join(' ').toLowerCase().includes(q))
 const row=rows.find(r=>r.id===state.id)||rows[0]
 dispose3()
 detail.hidden=!row
 if(!row){
  detail.replaceChildren()
  grid.innerHTML=!catalogRows.length?'<p>This collection is empty.</p>'+btn('View removed assets','catalog-section:Removed'):'<p>No matches in this collection.</p>'+btn('Clear filters','catalog-clearwall')
  return
 }
 state.id=row.id
 if(rideShelves[state.section]){
  grid.innerHTML='<div class="shelfTiles">'+rows.map(r=>`<button data-do="catalog-pick:${esc(r.id)}" data-name="${esc(r.name)}" aria-pressed="${r===row}"><span><img src="${rideFolder(r)}/${esc(r.thumb||r.front)}" alt=""></span><img class="bikePaint" src="${rideFolder(r)}/${esc(r.sample||r.strip)}" alt="">${esc(r.name)}<em class="ar-mark" aria-hidden="true"></em></button>`).join('')+'</div>'
 }else grid.innerHTML='<div class="shelfTiles">' +rows.map(r=>`<div class="shelfAsset"><button data-do="catalog-pick:${esc(r.id)}" data-name="${esc(r.name)}" aria-pressed="${r===row}"><span><img loading="lazy" src="Posters/${esc(r.src)}" alt=""></span>${esc(r.name)}${r.artist?'<small>'+esc(r.artist)+'</small>':''}<em class="ar-mark" aria-hidden="true"></em></button><button class="assetAction danger" data-do="catalog-remove:${esc(r.id)}" aria-label="Delete ${esc(r.name)}">Delete</button></div>`).join('')+'</div>'
 assetReviewUI.bind()
 showItem(row)
}
function openWallDialog(state,room){
 const row=catalogRows.find(r=>r.id===state.id)
 const dialog=get('wallDialog'),view=document.createElement(room?'iframe':'img')
 dialog.querySelector('strong').textContent=room?'Arrange in treehouse':[row.artist,row.name].filter(Boolean).join(' · ')
 if(rideShelves[row.group]){
  const controls=document.createElement('div')
  controls.className='line'
  const caption=document.createElement('small')
  for(const [key,label] of [['front','Side A'],['reverse','Side B'],['strip','Paint details']]){
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=()=>{
    for(const el of controls.children)el.setAttribute('aria-pressed',String(el===b))
    view.src=rideFolder(row)+'/'+row[key]
    view.alt=row.name+' · '+label
    caption.textContent=key==='strip'?(row.group==='Scooter skins'?'Deck · Sidewall · Steering tube':'Top tube · Down tube · Seat tube · Fork · Rear stays'):''
   }
   controls.append(b)
  }
  controls.firstChild.click()
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>{controls.remove();caption.remove();view.remove()}
  view.className='bikeInspect'
  dialog.append(controls,caption,view);dialog.showModal()
  return
 }
 if(room){
  view.title='Treehouse wall'
  const params=new URLSearchParams({art:row?.src||''})
  for(const item of removedPrints())params.append('hidden',item.src)
  view.src='Posters.html?'+params+'#'+state.section
 }else{
  view.alt=row.name;view.src='Posters/'+row.src
 }
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>view.remove()
 dialog.append(view);dialog.showModal()
}
function browseCatalog(){
 if(!isPeople()&&browsing().section==='Effects')return assetCategoryBar()+constructionShelf()
 const state=browsing(),people=isPeople()
 if(!people&&(wallGroups.includes(state.section)||rideShelves[state.section]))return wallShelf(state)
 if(people&&state.group==='Custom'&&!Object.keys(library.cast).some(k=>!castIndex[k]))state.group='All'
 const items=people?characterItems():objectItems()
 const removed=people?[]:items.filter(r=>!assetAvailable(r.id)).concat(removedPrints())
 if(!people&&state.section==='Removed'&&!removed.length)setAssetSection('World')
 if(!people&&state.section==='World')state.group='All'
 const subgroups=assetSections[state.section]||objectGroups
 const active=people?items:items.filter(r=>assetAvailable(r.id)&&subgroups.includes(r.group))
 if(!people&&state.group!=='All'&&!(state.group==='Removed'?removed.length:active.some(r=>r.group===state.group)))state.group='All'
 catalogRows=state.group==='Removed'?removed:active
 const groups=people?['All',...peopleGroups]:['World','Removed'].includes(state.section)||subgroups.length<2?[]:['All',...subgroups]
 const tabs=groups.map(g=>{
  const count=g==='Removed'?removed.length:active.filter(a=>g==='All'?!a.backup:a.group===g).length
  return count||g==='All'?btn(g+'  '+count,'catalog-group:'+g,state.group===g?'active':''):''
 }).join('')
 return (people?'':assetCategoryBar(items))+'<div class="line shelfbar"><input type=search aria-label="Search library" placeholder="Find '+(people?'a character':state.section==='World'?'a world asset':'in '+state.section)+'…" id=catalogSearch value="'+esc(state.q)+'">'+
 (people?btn('Character Creator','catalog-creator','primary')+`
  <select id="characterTools" aria-label="More character tools">
   <option value="" disabled selected>More tools</option>
   <optgroup label="2D reviews">
    <option>Rig Review</option><option>Cast Review</option><option>Hands &amp; Feet</option>
   </optgroup>
   <optgroup label="Compare">
    <option value="catalog-fittings">3D fittings</option>
    <option value="catalog-lineup">Court lineup</option><option value="catalog-neighbors">Neighbors</option><option value="Cast Study">Compare art styles</option>
   </optgroup>
  </select>`:(state.section==='World'||state.section==='Buildings'?btn('Building Editor','Building Editor'):''))+'</div>'+(tabs?'<div class=shelftabs>'+tabs+'</div>':'')+'<div class=shelf><div id=shelfGrid></div><aside class="card shelfDetail" id=shelfDetail></aside></div>'
}
function castPortrait(row){
 return isPeople()&&!row.reviewed&&row.meta?.castId&&isOriginal(row.id)
}
function catalogArt(row){
 if(rideShelves[row.group])return `<button data-do="catalog-enlarge"><img src="${rideFolder(row)}/${esc(row.front)}" alt="${esc(row.name)}"><small>Inspect frame</small></button>`
 if(row.src&&wallGroups.includes(row.group)&&!assetAvailable(row.id))return '<img loading="lazy" src="Posters/'+esc(row.src)+'" alt="">'
 if(row.src&&wallGroups.includes(row.group))return '<button data-do="catalog-enlarge" aria-label="Enlarge artwork"><img src="Posters/'+esc(row.src)+'" alt=""><small>Enlarge</small></button>' 
 if(isPeople()&&row.reviewed)return '<img data-catalog data-reviewed data-art="'+esc(row.id)+'" alt="">'
 if(castPortrait(row))return '<img src="Cast/'+esc(row.meta.castId)+'-thumb.png" alt="" loading="lazy">'
 if(isPeople())return '<img data-catalog data-art="'+esc(row.id)+'" alt="" class="'+(['Mice','Bird characters'].includes(row.group)?'smallcast':'')+'">'
 const id=row.id
 const image=(src,live=false)=>'<img alt="" '+(live?'data-building="'+esc(id)+'" ':'')+'src="'+src+'">'
 const vector=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 const png=data=>'data:image/png;base64,'+data
 if(Object.hasOwn(fixtureParts,id))return image(vector(fixtureParts[id].icon),true)
 if(Object.hasOwn(escapeParts,id))return image(typeof escapePartViews!=='undefined'&&escapePartViews[id]?png(escapePartViews[id]):vector(escapePrint(escapeSample(id),true)))
 const thumb=typeof modelViews!=='undefined'&&modelViews[id]?.[street.tone]
 const live=(streetKit.defs[id]?.layer==='Buildings'&&id!=='escape')||!!streetKit.skateParts?.[id]||['lotCourt','dumpster','iceCream','fence'].includes(id)
 return image(thumb||id==='escape'?png(thumb):streetSrc(streetSpec(id)).src,live)
}
function filterCatalog(value){
 browsing().q=value
 bindCatalog()
}
function bindCatalog(){
 stopCatalogTiles()
 if(!isPeople()&&browsing().section==='Effects'){lazy.disconnect();return bindConstructionReview()}
 lazy.disconnect()
 const tools=get('characterTools')
 if(tools)tools.onchange=()=>{
  const op=tools.value
  tools.selectedIndex=0
  if(op.startsWith('catalog-'))catalogAction(op)
  else if(op)window.navigateLab(op)
 }
 const state=browsing(),q=state.q.trim().toLowerCase()
 if(!isPeople()&&(wallGroups.includes(state.section)||rideShelves[state.section]))return bindWallShelf(state,q)
 const restoring=!isPeople()&&state.group==='Removed'
 const rows=catalogRows.filter(r=>(restoring||(state.group==='All'?!r.backup:r.group===state.group))&&[r.name,r.group,r.artist||'',r.original||'',...Object.keys(castAliases).filter(k=>castAliases[k]===r.id)].join(' ').toLowerCase().includes(q))
 const order=isPeople()?peopleGroups:restoring?[...objectGroups,...wallGroups]:assetSections[state.section]||objectGroups
 const row=rows.find(a=>a.id===state.id)||order.map(group=>rows.find(a=>a.group===group)).find(Boolean)
 const grid=get('shelfGrid'),detail=get('shelfDetail')
 detail.hidden=!row
 if(!row){
  grid.innerHTML=!isPeople()&&!catalogRows.length?'<p>Your library is empty.</p>'+btn('View removed assets','catalog-section:Removed'):
   '<p>No matches in this category.</p>'+btn('Clear filters','catalog-group:'+(restoring?'Removed':'All'))
  detail.innerHTML='';return
 }
 state.id=row.id
 grid.innerHTML=order.map(group=>{
  const list=rows.filter(r=>r.group===group)
  if(!list.length)return ''
  return '<h2>'+group+' <small>'+list.length+'</small></h2><div class=shelfTiles>'+list.map(r=>{
   const mark=!isPeople()&&!restoring?'<em class="ar-mark" aria-hidden="true"></em>':''
   const pick='<button data-do="catalog-pick:'+esc(r.id)+'" data-name="'+esc(r.name)+'" aria-pressed="'+(r.id===state.id)+'"><span>'+catalogArt(r)+'</span>'+esc(r.name)+mark+'</button>'
   if(isPeople())return pick
   const action=restoring?'Restore':'Remove'
   return '<div class=shelfAsset>'+pick+'<button class="assetAction '+(restoring?'':'danger')+'" data-do="catalog-'+action.toLowerCase()+':'+esc(r.id)+'" aria-label="'+action+' '+esc(r.name)+'">'+action+'</button></div>'
  }).join('')+'</div>'
 }).join('')
 if(!isPeople()&&!restoring)assetReviewUI.bind()
 showItem(row)
 if(!isPeople()&&typeof startBuildingTiles==="function")stopCatalogTiles=startBuildingTiles(area)
 grid.querySelectorAll('[data-art]').forEach(img=>lazy.observe(img))
}
/*BUILDING_REVIEW*/
function showItem(row){
 const {id,name,group}=row,detail=get('shelfDetail'),people=isPeople()
 if(!people&&rideShelves[group])return assetReviewUI.show(row,btn('Inspect frame','catalog-enlarge','primary'))
 if(!people&&wallGroups.includes(group)){
  if(!assetAvailable(id)){
   detail.innerHTML='<div class="kicker">'+group+'</div><div class="shelfHero">'+catalogArt(row)+'</div><h2>'+esc(name)+'</h2>'+btn('Restore to library','catalog-restore:'+id,'primary')
   return
  }
  assetReviewUI.show(row,btn('Delete','catalog-remove:'+id,'danger'))
  const caption=document.createElement('small')
  caption.textContent=[row.artist,row.theme,row.original&&'Parody of '+row.original,row.tagline].filter(Boolean).join(' · ')
  detail.querySelector('h2').after(caption)
  return
 }
 const motion=people&&animationReview.supports(id)
 let actions=people?
  (motion?btn('Animation Review','catalog-motion:'+id,'primary'):'')+
  btn('Parts','catalog-parts:'+id)+btn('Animate','catalog-animate:'+id,motion?'':'primary')+
  (row.meta?.castId||rigReview.supports(id)?btn('Rig Review','catalog-rig:'+id):''):
 subjects3[id]?btn('Review in 3D','catalog-review:'+id,'primary'):group==='Buildings'?btn('Edit building','catalog-building:'+id):''
 actions+=btn(id==='escape'?'Place with flats':'Place in World Editor','catalog-place:'+id)
 if(!people&&id!=='escape')actions+=btn('Export SVG','catalog-export:'+id)
 if(!people&&fixtureFamily(id))actions=btn('Open '+fixtureTitles[fixtureFamily(id)].toLowerCase()+' kit','catalog-fixture:'+id,'primary')+actions
 if(!people&&fixtureFamily(id)==='shops')actions+=btn('Open architecture kit','catalog-architecture:'+id)
 if(!people&&Object.hasOwn(fixtureParts,id))actions=btn('Build with this part','catalog-fixture:'+id,'primary')
 if(!people&&Object.hasOwn(escapeParts,id))actions=btn('Open fire escape kit','catalog-kit:'+id,'primary')
 if(!people&&id==='escape')actions=btn('Open fire escape kit','catalog-kit:escape','primary')+actions
 if(!people&&assetAvailable(id)){
  assetReviewUI.show(row,actions)
  if(group==='Buildings'&&id!=='escape'){
   const hero=detail.querySelector('.shelfHero')
   const open=document.createElement('button')
   open.className='primary'
   open.textContent='Review in 3D'
   open.onclick=()=>reviewBuilding(row)
   hero.after(open)
   hero.style.cursor='pointer'
   hero.title='Review in 3D'
   hero.onclick=open.onclick
  }
  return
 }
 if(!people)actions=btn('Restore to library','catalog-restore:'+id,'primary')
 const sub=people?Object.keys(library.cast[id]).length+' views'+(row.reviewed?' · Rig Review · Stand':castPortrait(row)?' · Cast Review portrait':''):subjects3[id]?reviewStates.find(r=>r[0]===reviewStatus(id))?.[1]||'':''
 detail.innerHTML='<div class=kicker>'+group+'</div><div class=shelfHero>'+catalogArt(row)+'</div><h2>'+esc(name)+'</h2><small>'+sub+'</small><div class=stack>'+actions+'</div>'
 detail.querySelectorAll('[data-art]').forEach(img=>lazy.observe(img))
}
function changeAssetMembership(id,remove){
 const row=catalogRows.find(r=>r.id===id)
 if(page!=='Asset Library'||!row||remove!==assetAvailable(id))return
 const print=wallGroups.includes(row.group)
 if(remove&&!confirm((print?'Delete “':'Remove “')+row.name+'” from the library and asset pickers? Existing placements and reviews stay intact. You can restore it from Removed.'))return
 try{
  const next=readRemovedAssets()
  if(remove)next.add(id);else next.delete(id)
  localStorage.setItem(removedAssetsKey,JSON.stringify([...next]))
  removedAssets=next
 }catch{return note('Could not save the library change. Try again.')}
 if(print&&remove&&browsing().id===id){
  const tiles=Array.from(get('shelfGrid').querySelectorAll('button[data-do^="catalog-pick:"]'))
  const i=tiles.findIndex(b=>b.dataset.do==='catalog-pick:'+id)
  browsing().id=(tiles[i+1]||tiles[i-1])?.dataset.do.slice('catalog-pick:'.length)||''
 }
 if(print&&!remove&&!removedPrints().length&&!objectItems().some(r=>!assetAvailable(r.id)))focusAsset(id)
 draw()
 note(row.name+(remove?' removed. Find it in Removed.':' restored to the library.'))
}
function catalogAction(op,id){
 const state=browsing()
 if(op==='catalog-section'&&!isPeople()){
  if(state.section===id)return
  setAssetSection(id);draw()
  root.querySelector?.('.asset-categories [aria-pressed=true]')?.focus({preventScroll:true})
  return
 }
 if(op==='catalog-wall'||op==='catalog-enlarge')return openWallDialog(state,op==='catalog-wall')
 if(op==='catalog-clearwall'){setAssetSection(state.section);draw();return}
 if(op==='catalog-architecture')return openFixtureKit(id,null,'architecture')
 if(op==='catalog-fixture')return openFixtureKit(id)
 if(op==='catalog-kit')return openEscapeKit(id)
 if(op==='catalog-remove'||op==='catalog-restore')return changeAssetMembership(id,op==='catalog-remove')
 if(op==='catalog-creator'){send({view:'Character Parts.html',character:'creator:human',index:-1});return}
 if(op==='catalog-fittings')return openFittings(state.id)
 if(op==='catalog-lineup')return showCourtLineup()
 if(op==='catalog-neighbors')return showCourtLineup('Neighbors')
 if(op==='catalog-group'){state.group=id;state.q='';draw();return}
 if(op==='catalog-pick'){
  // Keep the current draft editable when its vote changes, then drop it
  // from the filtered list as soon as another piece is selected.
  if(state.rating&&state.id!==id&&(assetReviews.get(state.id)?.vote||'Unrated')!==state.rating){
   state.id=id;bindCatalog();return
  }
  state.id=id
  get('shelfGrid').querySelectorAll('button[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='catalog-pick:'+id)))
  showItem(catalogRows.find(r=>r.id===id));return
 }
 if(op==='catalog-review'){Object.assign(obj3,{id,match:true,batch:false,zoom:100});window.labPage('3D Object Study');return}
 if(op==='catalog-building'){Object.assign(street,{id,tab:'Buildings'});window.labPage('Building Editor');return}
 if(op==='catalog-export'){
  const src=streetKit.asset(id,street.tone,false,false,street.frame,street.kits[id])
  window.download(new Blob([src],{type:'image/svg+xml'}),id+'.svg');return
 }
 if(op==='catalog-parts'){send({view:'Character Parts.html',character:id,index:-1});return}
 if(op==='catalog-motion'){animationReview.select(id);window.labPage('Animation Review');return}
 if(op==='catalog-rig'){rigReview.select(id);window.labPage('Rig Review');return}
 if(op==='catalog-animate'){openAnimation(id);window.labPage('Animation Lab');return}
 if(op==='catalog-place'){
  const people=isPeople()
  const art=id==='escape'?'flats':id
  const item=people&&characterItems().find(r=>r.id===id)
  const target=people?characterSpec(item):streetSpec(art)
  category=streetKit.shelfGroup(target);query='';paletteScroll=0
  const index=palette().findIndex(p=>people?p.layer===category&&p.who===target.who&&p.part===target.part:p.artId===art)
  if(index<0&&!item?.backup){note('This item is unavailable.');return}
  window.labPage('World Editor')
  if(id==='escape'){copySource={...target,editScale:placementSizeFor(project.placementScales,target),kit:{...target.kit,escape:'center',escapePlan:null}};pendingTool='copy'}
  else if(item?.backup){copySource={...target,originalRig:true};pendingTool='copy'}
  else pendingTool=index
  draw()
 }
}

// A separate clock lets the viewer scrub and compare the saved rigs without
// replacing the active motion, direction, or any of the solo overrides.
document.getElementById('courtOpen').hidden=false
document.getElementById('courtOpen').onclick=()=>showCourtLineup(lineupGroups.Neighbors.some(n=>C.part===n+' · Ink')?'Neighbors':'Court')
function showCourtLineup(groupName='Court',resume){
 const by=id=>document.getElementById(id),dialog=by('courtLineup')
 if(dialog.open)return
 by('lineupGroup').value=groupName
 by('courtTitle').textContent=groupName==='Court'?'Court lineup':'Neighbors'
 by('courtPlayers').classList.toggle('trio',groupName==='Neighbors')
 const names=lineupGroups[groupName],parts=names.map(name=>name+' · Ink')
 const actions=['Idle','Walk','Run','Wave','Talk'],directions=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
 const current=page==='Animation Lab'&&parts.includes(C.part)
 let act=current&&actions.includes(C.act)?C.act:'Walk',dir=current?C.dir:0
 const previous=play,slider=by('courtTime'),pause=by('courtPlay')
 let running=true,phase=0,seconds,frames,config,lastTime,request,solo,switchTo
 if(resume)({act,dir,running,phase}=resume)
 pause.textContent=running?'Ⅱ Pause':'▶ Play'
 by('lineupGroup').onchange=e=>{switchTo=e.target.value;dialog.close()}
 by('lineupTest').onclick=()=>{dialog.close();playtest('lineup',{parts,act,dir})}
 const art=names.map((name,i)=>{
  const button=make(name,()=>{solo=parts[i];dialog.close()})
  button.setAttribute('aria-label','Animate '+name+' solo')
  button.title='Animate '+name+' solo'
  const image=document.createElement('span')
  image.setAttribute('aria-hidden','true')
  button.prepend(image)
  return image
 })
 by('courtPlayers').replaceChildren(...art.map(el=>el.parentNode))
 const frame=()=>Math.floor(phase*frames+1e-6)%frames
 function drawLineup(){
  // A common viewBox and baseline preserve the characters' heights.
  for(const [i,c] of config.entries()){
   const n=Math.max(1,Math.round(seconds*c.fps))
   const u=running?Math.floor(phase*n+1e-6)%n/n:phase
   if(c.lastPose===u&&!c.handoff)continue
   const pose=window.characterPose(c,u,false,false,c.handoff)
   c.shown=pose.sampled
   if(c.handoff?.progress>=1)c.handoff=null
   art[i].innerHTML=svg(pose.shadow+pose.art,'-148 -366 296 386',296,386)
   c.lastPose=u
  }
  const f=frame()
  if(+slider.value!==f)slider.value=f
  by('courtFrame').textContent=(f+1)+' / '+frames
 }
 function refresh(outgoing){
  for(const [id,index] of [['courtActions',actions.indexOf(act)],['courtViews',dir]]){
   highlight(id,index)
   Array.from(by(id).children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  }
  config=parts.map((part,i)=>{
   const c={part,dir,act,who:animationTarget(part).who}
   if(outgoing)c.handoff={from:outgoing[i].shown,progress:0}
   return {...factory(c),...motions[act]?.base,...rigTuning(part,act,dir),...motions[act]?.players?.[motionId(c)],...c}
  })
  seconds=clipSeconds(config[0])
  frames=Math.round(seconds*24)
  slider.max=frames-1
  lastTime=0
  drawLineup()
 }
 function loop(now){
  if(!dialog.open)return
  if(running&&lastTime){
   const dt=Math.min(80,now-lastTime)
   phase=(phase+dt/(seconds*1000))%1
   for(const c of config)if(c.handoff)c.handoff.progress+=dt/actionBlendMs
   drawLineup()
  }
  lastTime=now
  request=requestAnimationFrame(loop)
 }
 function transport(on,f=frame()){
  running=on
  for(const c of config)if(c.handoff){c.handoff=null;c.lastPose=null}
  pause.textContent=on?'Ⅱ Pause':'▶ Play'
  phase=((f+frames)%frames)/frames
  lastTime=0
  drawLineup()
 }
 group('courtActions',actions,i=>{
  if(act===actions[i])return
  if(!sameStride(act,actions[i]))phase=0
  act=actions[i];refresh(running?config:null)
 })
 group('courtViews',directions,i=>{dir=i;refresh()})
 pause.onclick=()=>transport(!running)
 by('courtPrev').onclick=()=>transport(false,frame()-1)
 by('courtNext').onclick=()=>transport(false,frame()+1)
 slider.oninput=()=>transport(false,+slider.value)
 by('courtClose').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.target.tagName==='SELECT')return
  const key={Space:'courtPlay',ArrowLeft:'courtPrev',ArrowRight:'courtNext'}[e.code]
  if(key){e.preventDefault();by(key).click()}
 }
 dialog.onclose=()=>{
  cancelAnimationFrame(request)
  by('courtPlayers').replaceChildren()
  play=previous;prevTime=0
  if(switchTo)return showCourtLineup(switchTo,{act,dir,running,phase})
  if(solo){
   openAnimation(solo,{view:viewKeys[dir],pose:act})
   action(act)
   if(!running)seek(frame())
   window.labPage('Animation Lab')
  }
 }
 refresh()
 window.markerLab?.reset()
 play=false
 dialog.showModal()
 request=requestAnimationFrame(loop)
}

// Preserve the original ten motion keys. All other characters get an independent
// name-based key even when they share a skeleton.
function animationTarget(id){
 const revision=id==='Graffiti Kid · Cast revision'
 const meta=castIndex[revision?'Graffiti Kid · Ink':id]
 if(!Object.hasOwn(library.cast,id))throw Error('Unknown character')
 const layered=layeredCast(id)||!!meta?.directional||meta?.bird!=null||!isOriginal(id)
 const core=!layered&&meta?.resident==null
 const archived=id==='Graffiti Kid · Ink'&&library.cast['Graffiti Kid · Cast revision']
 const label=archived?'Graffiti Kid · Original rig':revision?'Graffiti Kid':
  meta?(meta.label||id.slice(0,-6)):Object.hasOwn(castAliases,id)?id+' (custom)':id
 return {id,actions:rigActionsFor(id),family:meta?.family,jointed:id==='Mountain · Ink'||id==='Ghost · Ink',label,who:meta?.who??2,resident:meta?.resident,layered,core}
}
function layeredCast(id){
 // Preserve the two native skeletons. The rest of the reviewed cast
 // should carry their saved layers and clothing into new placements.
 return id==='TV · Ink'||typeof rigBatches!=='undefined'&&
  !['Ghost · Ink','Mountain · Ink'].includes(id)&&rigBatches.some(g=>g.includes(id))
}
window.creatorMotionFor=id=>id&&!Object.hasOwn(templates,id)?creatorMotionSource(viewsFor(id)?.front):undefined
window.animationTarget=animationTarget
window.rigModeContext=()=>C.part?{name:C.part,view:viewKeys[C.dir],pose:rest?setupPose||'Rest':C.act}:null
function openAnimation(id,context=library.editing?.[id]){
 const target=animationTarget(id)
 catalogState.people.id=id
 C.who=target.who;C.part=id
 compareOriginal=false;mode=0;shared=false;guide=false
 const view=context?.view??(library.name===id?library.view:'front')
 C.dir=Math.max(0,viewKeys.indexOf(view))
 const pose=poseForRig(id,context?.pose??(library.name===id?library.lastPose:'Walk'))
 action(rigClips.includes(pose)?pose:'Idle',pose==='Base'||partActions.includes(pose)?pose:'Walk')
}
window.characterRecipe=c=>{
 const views=viewsFor(c.part),art={}
 for(const k of artworkKeys(Object.values(views).flat()))art[k]=rigAsset(library,k)
 return {format:'Character 1',name:c.part,view:views[viewKeys[c.dir]]?viewKeys[c.dir]:Object.keys(views)[0],views,art}
}
window.characterPose=(c,time,show,still,handoff,review)=>{
 const target=animationTarget(c.part)
 // Use the layered crown on the original Ghost skeleton in Animate, too.
 if(!review&&!still&&!target.layered&&c.part!=='Ghost · Ink'&&!['Float','Hop'].includes(c.act))return rig({...c,who:target.who,resident:target.resident},time,show,still)
 const views=viewsFor(c.part),action=still&&!review?(setupPose||'Rest'):c.act
 const ls=poseLayers(views[viewKeys[c.dir]]||views.front||Object.values(views)[0],action)
 const layers=()=>ls,$=()=>({value:action})
 /*MATRIX*/
 let mats=matrixList(still?null:time,still?{...c,act:action}:c,ls,library)
 if(review&&!still&&c.part==='Mountain · Ink'){
  const phase=time/orbitCycles({...c,who:0})
  // A live Solo tile can inherit the orbit. A seek always uses the
  // exact cloud positions from the chosen frame and lap.
  if(handoff&&review.orbitOffset==null)review.orbitOffset=(handoff.from.mats.orbit??phase)-phase
  const orbitOffset=review.orbitOffset??0
  mats.orbit=(phase+orbitOffset+1)%1
  classicMotion(mats,ls,c.dir,action,time,{...c,orbitOffset},library,c.part)
 }else if(!still)classicMotion(mats,ls,c.dir,action,time,c,library,c.part)
 if(!still&&handoff)mats=joinActions(handoff.from,{mats,ls,dir:c.dir,act:action},handoff.progress,library).mats
 if(review){
  // Use the actual saved layers even on an otherwise unedited original.
  const {ctx,images}=review,base=new DOMMatrix().scale(ctx.canvas.width/480)
  ctx.resetTransform();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
  const asset=k=>rigAsset(library,k)
  paintRigLayers(ctx,base,mats,ls,action,still?null:time,asset,
   (k,talk)=>images.get(talk?asset(k).talk.url:asset(k).url),im=>im)
  return {sampled:mats.court||mats.paths||mats.flight||mats.classic?{mats,ls,dir:c.dir,part:c.part,act:action}:null}
 }
 let art='',pins=''
 // Match the full Rear R reflection used by the Parts and review canvases.
 const rear=c.part==='Cowboy · Ink'&&mats.mirrorStand
 const painted=rear?rear.mirror:mats
 for(const l of painted.sequence||drawOrder(rear?rear.ls:ls,action)){
  if(l.hide)continue
  const leg=painted.legs?.get(l)
  if(leg){
   if(painted.classic.sheetPath)art+=P(leg,4.1)
   else art+='<path d="'+leg+'" stroke="#241d17" stroke-width="12.6" fill="none"/><path d="'+leg+'" stroke="#fff9ea" stroke-width="6.55" fill="none"/>'
   continue
  }
  const item=rigAsset(library,l.k)
  const frame=frameDrawing(l,item,still?null:time,still&&action==='Talk',painted.court)
  const m=drawingMatrix(painted,l).translate(l.x,l.y).scale(l.flip?-1:1,1)
  const transform='matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].join(' ')+')'
  const flight=flightDrawing(painted,l,item,frame,(t,d,w,fill,stroke)=>{
   art+='<g transform="matrix('+[t.a,t.b,t.c,t.d,t.e,t.f].join(' ')+')">'+P(d,w,fill,stroke)+'</g>'
  })
  if(!flight&&painted.sheet&&l.id==='body'){
   art+='<g transform="'+transform+'">'
   sheetDrawing(painted.sheet,(x,y,r,sx,sy,d,w,fill,stroke)=>{art+=G(P(d,w,fill,stroke),x,y,r,sx,sy)})
   art+='</g>'
  }else if(!flight&&painted.retouch?.has(l)){
   const group=(t,content)=>'<g transform="matrix('+[t.a,t.b,t.c,t.d,t.e,t.f].join(' ')+')">'+content+'</g>'
   paintTurn(painted.retouch.get(l),m,frame,(t,d,w,fill,stroke)=>{
    art+=group(t,P(d,w,fill,stroke))
   },(t,x,y,w,h,u,v,sw,sh)=>{
    art+=group(t,'<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" overflow="hidden" viewBox="'+[u,v,sw,sh].join(' ')+'"><image width="1" height="1" preserveAspectRatio="none" href="'+frame.url+'"/></svg>')
   })
  }else if(!flight)art+='<image preserveAspectRatio="none" transform="'+transform+'" x="'+frame.x+'" y="'+frame.y+'" width="' +frame.w+'" height="' +frame.h+'" href="'+frame.url+'"/>'
  if(show)pins+='<circle cx="'+m.e+'" cy="'+m.f+'" r="3" fill="#209984"/>'
 }
 if(rear){art='<g transform="translate(480 0) scale(-1 1)">'+art+pins+'</g>';pins=''}
 const sample=mats.classic
 // Ground contact belongs to the preview. Exports consume only the artwork.
 const shadow=sample?.shadow||(mats.court?.shadowWidth?E(0,4,mats.court.shadowWidth,4,'#372a191a'):'')
 return {sampled:mats.court||mats.paths||mats.flight||mats.classic?{mats,ls,dir:c.dir,part:c.part,act:action}:null,art:(sample?.vehicle?G(sample.vehicle,0,0,0,sample.side,1):'')+G(art+pins,-240,-395),side:c.dir>4?-1:1,shadow,distance:sample?.distance??(mats.court?.distance??140)*c.stride/100}
}

function openFittings(selected,stage){
 const rigEngine={rig,defaults,clips,sameStride,actionBlendMs,orbitCycles}
 /*FITTING_TOOLS*/
 if(stage)return modelReview(THREE,stage,960)
 const list=/*FIT_LIST*/[].filter(([,name,key])=>library.cast[key]?.front?.length)
 if(list.length)showFittings(list,(id,key)=>packLiveRig(key),Math.max(0,list.findIndex(a=>a[2]===selected)))
}
