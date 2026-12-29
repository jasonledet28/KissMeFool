// Library keys stay independent of labels, filtering, and palette positions.
const catalogState={people:{group:'All',q:'',id:'Mountain · Ink'},objects:{group:'All',q:'',id:'hydrant'}}
const peopleGroups=['Quirky characters','People','Bird characters','Mice','Custom']
const objectGroups=['Fences','Signs','Vehicles','Landmarks','Props','Trees','Buildings','Lighting','Street furniture','Plants','Ground details']
function characterItems(){
 return castChoices(library).map(id=>{
  const meta=castIndex[id],name=meta?(meta.label||id.slice(0,-6)):Object.hasOwn(castAliases,id)?id+' (custom)':id
  let group=4
  if(meta){
   // Duck uses the character skeleton but belongs in the bird browser.
   group=meta.resident===12?2:({characters:0,people:1,birds:2,mice:3})[meta.family]
  }
  return {id,name,group:peopleGroups[group],meta}
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
function characterSpec({id,name,meta}){
 const native=meta&&!meta.directional&&meta.resident==null&&meta.bird==null&&isOriginal(id)
 return {name,layer:'Characters',who:native?meta.who:-1,part:native?'':id}
}
const originals=new Map()
function isOriginal(id){
 if(!templates[id])return false
 if(!originals.has(id))originals.set(id,JSON.stringify(templates[id])===JSON.stringify(library.cast[id])&&!Object.values(library.cast[id]).flat().some(l=>rigAsset(library,l.k)!==stock[l.k]))
 return originals.get(id)
}
function objectItems(){
 return [...streetKit.list,{id:'escape',name:'Fire escape',layer:'Buildings'}].map(({id,name,layer})=>{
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
function browseCatalog(){
 const state=browsing(),people=isPeople()
 if(people&&state.group==='Custom'&&!Object.keys(library.cast).some(k=>!castIndex[k]))state.group='All'
 catalogRows=people?characterItems():objectItems()
 const groups=['All',...(people?peopleGroups:objectGroups)]
 const tabs=groups.map(g=>{
  const count=catalogRows.filter(a=>g==='All'||a.group===g).length
  return count?btn(g+'  '+count,'catalog-group:'+g,state.group===g?'active':''):''
 }).join('')
 return '<div class="line shelfbar"><input type=search aria-label="Search library" placeholder="Find '+(people?'a character':'an object')+'…" id=catalogSearch value="'+esc(state.q)+'">'+
 (people?btn('Hands & Feet','Hands & Feet')+btn('Compare art styles','Cast Study'):btn('Building Editor','Building Editor'))+'</div><div class=shelftabs>'+tabs+'</div><div class=shelf><div id=shelfGrid></div><aside class="card shelfDetail" id=shelfDetail></aside></div>'
}
function castPortrait(row){
 return isPeople()&&row.meta?.castId&&isOriginal(row.id)
}
function catalogArt(row){
 if(castPortrait(row))return '<img src="Cast/'+esc(row.meta.castId)+'-thumb.png" alt="" loading="lazy">'
 if(isPeople())return '<img data-catalog data-art="'+esc(row.id)+'" alt="" class="'+(['Mice','Bird characters'].includes(row.group)?'smallcast':'')+'">'
 if(row.id==='escape')return '<img alt="" src="data:image/png;base64,'+modelViews.escape[street.tone]+'">'
 return '<img alt="" src="'+streetSrc(streetSpec(row.id)).src+'">'
}
function filterCatalog(value){
 browsing().q=value
 bindCatalog()
}
function bindCatalog(){
 lazy.disconnect()
 const state=browsing(),q=state.q.trim().toLowerCase()
 const rows=catalogRows.filter(r=>(state.group==='All'||r.group===state.group)&&[r.name,r.group,...Object.keys(castAliases).filter(k=>castAliases[k]===r.id)].join(' ').toLowerCase().includes(q))
 const row=rows.find(a=>a.id===state.id)||rows[0]
 const grid=get('shelfGrid'),detail=get('shelfDetail')
 detail.hidden=!row
 if(!row){grid.innerHTML='<p>No matches in this category.</p>'+btn('Clear filters','catalog-group:All');detail.innerHTML='';return}
 state.id=row.id
 grid.innerHTML=(isPeople()?peopleGroups:objectGroups).map(group=>{
  const list=rows.filter(r=>r.group===group)
  if(!list.length)return ''
  return '<h2>'+group+' <small>'+list.length+'</small></h2><div class=shelfTiles>'+list.map(r=>{
   const mark=!isPeople()&&subjects3[r.id]?({keep:'✓',revise:'↺'}[reviewStatus(r.id)]||''):''
   return '<button data-do="catalog-pick:'+esc(r.id)+'" aria-pressed="'+(r.id===state.id)+'"><span>'+catalogArt(r)+'</span>'+esc(r.name)+(mark?'　'+mark:'')+'</button>'
  }).join('')+'</div>'
 }).join('')
 showItem(row)
 grid.querySelectorAll('[data-art]').forEach(img=>lazy.observe(img))
}
function showItem(row){
 const {id,name,group}=row,detail=get('shelfDetail'),people=isPeople()
 let actions=people?btn('Parts','catalog-parts:'+id)+btn('Animate','catalog-animate:'+id,'primary'):
 subjects3[id]?btn('Review in 3D','catalog-review:'+id,'primary'):group==='Buildings'?btn('Edit building','catalog-building:'+id,'primary'):''
 actions+=btn(id==='escape'?'Place with flats':'Place in World Editor','catalog-place:'+id)
 if(!people&&id!=='escape')actions+=btn('Export SVG','catalog-export:'+id)
 const sub=people?Object.keys(library.cast[id]).length+' views'+(castPortrait(row)?' · Cast Review portrait':''):subjects3[id]?reviewStates.find(r=>r[0]===reviewStatus(id))?.[1]||'':''
 detail.innerHTML='<div class=kicker>'+group+'</div><div class=shelfHero>'+catalogArt(row)+'</div><h2>'+esc(name)+'</h2><small>'+sub+'</small><div class=stack>'+actions+'</div>'
 detail.querySelectorAll('[data-art]').forEach(img=>lazy.observe(img))
}
function catalogAction(op,id){
 const state=browsing()
 if(op==='catalog-group'){state.group=id;state.q='';draw();return}
 if(op==='catalog-pick'){
  state.id=id
  get('shelfGrid').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='catalog-pick:'+id)))
  showItem(catalogRows.find(r=>r.id===id));return
 }
 if(op==='catalog-review'){Object.assign(obj3,{id,match:true,batch:false,zoom:100});window.labPage('3D Object Study');return}
 if(op==='catalog-building'){Object.assign(street,{id,tab:'Buildings'});window.labPage('Building Editor');return}
 if(op==='catalog-export'){
  const src=streetKit.asset(id,street.tone,false,false,street.frame,street.kits[id])
  window.download(new Blob([src],{type:'image/svg+xml'}),id+'.svg');return
 }
 if(op==='catalog-parts'){send({view:'Character Parts.html',character:id,index:-1});return}
 if(op==='catalog-animate'){openAnimation(id);window.labPage('Animation Lab');return}
 if(op==='catalog-place'){
  const people=isPeople()
  const art=id==='escape'?'flats':id
  const target=people?characterSpec(characterItems().find(r=>r.id===id)):streetSpec(art)
  category=streetKit.shelfGroup(target);query='';paletteScroll=0
  const index=palette().findIndex(p=>people?p.layer===category&&p.who===target.who&&p.part===target.part:p.artId===art)
  if(index<0){note('This item is unavailable.');return}
  window.labPage('World Editor')
  if(id==='escape'){copySource={...target,editScale:placementSizeFor(project.placementScales,target),kit:{...target.kit,escape:'center'}};pendingTool='copy'}
  else pendingTool=index
  draw()
 }
}

// Preserve the original ten motion keys. All other characters get an independent
// name-based key even when they share a skeleton.
function animationTarget(id){
 const meta=castIndex[id]
 if(!Object.hasOwn(library.cast,id))throw Error('Unknown character')
 const layered=!!meta?.directional||meta?.bird!=null||!isOriginal(id)
 const core=!layered&&meta?.resident==null
 return {id,jointed:id==='Mountain · Ink'||id==='Ghost · Ink',label:meta?(meta.label||id.slice(0,-6)):Object.hasOwn(castAliases,id)?id+' (custom)':id,who:meta?.who??2,resident:meta?.resident,layered,core}
}
window.animationTarget=animationTarget
window.rigModeContext=()=>C.part?{name:C.part,view:viewKeys[C.dir],pose:rest?setupPose||'Rest':C.act}:null
function openAnimation(id,context=library.editing?.[id]){
 const target=animationTarget(id)
 catalogState.people.id=id
 C.who=target.who;C.part=id
 compareOriginal=false;mode=0;shared=false;guide=false
 const view=context?.view??(library.name===id?library.view:'front')
 C.dir=Math.max(0,viewKeys.indexOf(view))
 const pose=context?.pose??(library.name===id?library.lastPose:'Walk')
 action(rigClips.includes(pose)?pose:'Idle',pose==='Base'||partActions.includes(pose)?pose:'Walk')
}
window.characterRecipe=c=>{
 const views=viewsFor(c.part),art={}
 for(const k of artworkKeys(Object.values(views).flat()))art[k]=rigAsset(library,k)
 return {format:'Character 1',name:c.part,view:views[viewKeys[c.dir]]?viewKeys[c.dir]:Object.keys(views)[0],views,art}
}
window.characterPose=(c,time,show,still)=>{
 const target=animationTarget(c.part)
 if(!still&&!target.layered&&!['Float','Hop'].includes(c.act))return rig({...c,who:target.who,resident:target.resident},time,show,still)
 const views=viewsFor(c.part),action=still?(setupPose||'Rest'):c.act
 const ls=poseLayers(views[viewKeys[c.dir]]||views.front||Object.values(views)[0],action)
 const layers=()=>ls,$=()=>({value:action})
 /*MATRIX*/
 const mats=matrixList(still?null:time,c)
 if(!still)classicMotion(mats,ls,c.dir,action,time,c,library,c.part)
 let art='',pins=''
 for(const l of mats.sequence||drawOrder(ls,action)){
  if(l.hide)continue
  const leg=mats.legs?.get(l)
  if(leg){
   if(mats.classic.sheetPath)art+=P(leg,4.1)
   else art+='<path d="'+leg+'" stroke="#241d17" stroke-width="12.6" fill="none"/><path d="'+leg+'" stroke="#fff9ea" stroke-width="6.55" fill="none"/>'
   continue
  }
  const item=rigAsset(library,l.k)
  const frame=frameDrawing(l,item,still?null:time,still&&action==='Talk')
  const m=mats.get(l).translate(l.x,l.y).scale(l.flip?-1:1,1)
  const transform='matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].join(' ')+')'
  const flight=flightDrawing(mats,l,item,frame,(t,d,w,fill,stroke)=>{
   art+='<g transform="matrix('+[t.a,t.b,t.c,t.d,t.e,t.f].join(' ')+')">'+P(d,w,fill,stroke)+'</g>'
  })
  if(!flight&&mats.sheet&&l.id==='body'){
   art+='<g transform="'+transform+'">'
   sheetDrawing(mats.sheet,(x,y,r,sx,sy,d,w,fill,stroke)=>{art+=G(P(d,w,fill,stroke),x,y,r,sx,sy)})
   art+='</g>'
  }else if(!flight)art+='<image preserveAspectRatio="none" transform="'+transform+'" x="'+frame.x+'" y="'+frame.y+'" width="' +frame.w+'" height="' +frame.h+'" href="'+frame.url+'"/>'
  if(show)pins+='<circle cx="'+m.e+'" cy="'+m.f+'" r="3" fill="#209984"/>'
 }
 const sample=mats.classic
 return {art:(sample?.vehicle?G(sample.vehicle,0,0,0,sample.side,1):'')+G(art+pins,-240,-395),side:c.dir>4?-1:1,shadow:sample?.shadow||'',distance:sample?.distance??140*c.stride/100}
}
