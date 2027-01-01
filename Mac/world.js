const layerNames=['Buildings','Ground','Trees','Props','Characters','Missions','Collision','Notes']
const hidden=new Set(['Collision']), baseMap=new Map(), versionsKey=key+'.versions'
const treeNames=['London plane','Guarded pear','Cherry blossom','Evergreen','Golden ginkgo','Summer sycamore','Small pear','Winter sycamore']
const propNames={lampA:'Lamp A',lampB:'Lamp B',lampC:'Lamp C',mailUS:'Mailbox',mailArch:'Post box',wire:'Wire bin',barr:'Barrier',news:'News box',free:'Free papers',wheeled:'Wheel bin',trash:'Trash can',recycle:'Recycling',rack:'Bike rack'}
const kinds={row:'Rowhouse',shop:'Shop',elev:'Elevator flats',flat:'Flats'}
const coordKey=o=>o.x.toFixed(4)+','+o.z.toFixed(4)
function register(layer,items){items.forEach((o,index)=>{const id=layer[0]+index;baseMap.set(id,{...o,id,index,layer})})}
register('Buildings',catalog.lots.map(l=>({...l,source:coordKey(l)})))
baseMap.set(meetingHomeId,meetingHomeParcel(catalog.ave[1]))
const landmarks=new Map(landmarkParcels(catalog.ave).map(o=>[o.id,o]))
for(const o of [...landmarks.values(),...catalog.edge.map(waterfrontParcel)])baseMap.set(o.id,o)
register('Trees',catalog.trees)
for(const o of parkRowTrees)if(!parkAnchor(o))baseMap.set(o.id,o)
register('Props',Object.entries(catalog.props).flatMap(([v,ls])=>ls.map(o=>({...o,v,source:v+':'+coordKey({x:o.originalX??o.x,z:o.originalZ??o.z}),r:catalog.solids.find(c=>c.x===o.x&&c.z===o.z)?.r??.2}))))
for(const o of streetKit.playgrounds)baseMap.set(o.id,o)
for(const o of meetingFencePanels(catalog.ave[1]))baseMap.set(o.id,o)
const titleOf=o=>landmarks.get(o.id)?.name??(o.id===meetingHomeId?'Meeting Home':o.layer==='Ground'?groundStyles[o.finish].name:districtView(o).artId?streetKit.defs[districtView(o).artId].name:o.layer==='Buildings'?kinds[o.kind]||'Building':o.layer==='Trees'?treeNames[o.v]:o.layer==='Props'?propNames[o.v]||o.v[0].toUpperCase()+o.v.slice(1):o.layer==='Collision'?'Collision zone':o.layer==='Notes'?'Note':o.name||'Player start')
const objects=()=>[...baseMap.values()].map(o=>project.world?.[o.id]||o).concat(Object.values(project.world||{}).filter(o=>o.extra&&!baseMap.has(o.id))).filter(o=>!o.deleted&&!(o.layer==='Buildings'&&!o.extra&&(canalParcel(baseMap.get(o.id)||o)||poolParcel(o))))
const objectBy=id=>project.world?.[id]||baseMap.get(id)
const current=()=>selected==='start'?project.start:activeActor()||objectBy(selected)
let zoom=1,center={x:-27.5,z:54.5},category='Props',query='',pendingTool=null,lastPoint=null,paletteScroll=0,visiblePins=[],lastVersion=0
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
const pointAt=(x,z)=>({x:+limit(x,-185,137).toFixed(3),z:+limit(z,-125,218).toFixed(3)})
function focusMap(n){zoom=n;center=n===1?{x:-27.5,z:54.5}:{...(current()||project.start)}}
// Upgrade in memory on load, import and snapshot restore. No write until the next normal save.
function upgradeGumGoal(p){
 if(p.gumGoal===10)return
 // Only update the old quantities in gum dialogue. Keep custom cards, labels and speakers.
 for(const id of ['nest','first','hunt','count','pass']){
  const list=p.dialogue?.[id]
  if(!Array.isArray(list))continue
  for(const card of list)if(typeof card?.text==='string'){
   card.text=card.text.replace(/\b(25|15)\b/g,'10').replace(/\b(24|14)\b/g,'9')
  }
 }
 p.gumGoal=10
}
function upgradeBlocks(p){
 if(p.blockLayout===2)return
 const move=o=>{
  if(!o||!Number.isFinite(o.x))return
  const x=o.x
  o.x=compactX(x,o.z)
  if(o.layer==='Collision')o.w=compactX(x+o.w/2,o.z)-compactX(x-o.w/2,o.z)
 }
 move(p.start)
 for(const actor of p.actors||[])move(actor)
 const original=new Map(catalog.lots.map(l=>[coordKey({x:l.oldX,z:l.z}),l]))
 for(const [id,o] of Object.entries(p.world||{})){
  const base=baseMap.get(id)
  if(o.layer==='Buildings'&&!o.artId){
   let lot=original.get(o.source)
   if(!lot)continue
   if(lot.retired){
    // A removed parcel's deletion is already satisfied. Keep moved houses as standalone copies.
    if(base){
     delete p.world[id]
     if(o.deleted)continue
     o.id=crypto.randomUUID();o.extra=true;p.world[o.id]=o
    }
    const old=lot
    lot=catalog.lots.filter(l=>!l.deleted&&l.z===old.z&&l.nz===old.nz)
      .sort((a,b)=>Math.abs(a.oldX-old.oldX)-Math.abs(b.oldX-old.oldX))[0]
   }
   o.source=coordKey(lot);o.w=lot.w
  }
  if(base&&!o.extra&&base.oldX!=null){
   o.x=Math.abs(o.x-base.oldX)<3?base.x+(o.x-base.oldX):compactX(o.x,o.z)
   if(base.layer==='Props')o.source=base.source
  }else move(o)
 }
 p.blockLayout=2
}
upgradeBlocks(project)
upgradeMeetingHome(project.world?.[meetingHomeId])
installCanalCondo(project)
// Only the landscaped lot has space here. The original map still has the
// Meeting Home across this footprint. Keep removals and later edits intact.
function installLotCourt(p){
 const pavement=p.world?.['b8b9e815-f752-451b-b7da-b59407d8199d']
 if(p.lotCourtPlaced||!pavement||pavement.deleted||pavement.finish!=='sidewalk')return
 if(Math.abs(pavement.x-3.06)>.2||Math.abs(pavement.z+12.57)>.2||p.world[meetingHomeId]?.z==null||p.world[meetingHomeId].z>-22)return
 const id='a27cc4d6-91a4-43d6-9e4c-1798623ba208'
 p.world[id]??={id,extra:true,layer:'Props',artId:'lotCourt',x:-1.65,z:-11.6,r:.18,tone:3,editAngle:0}
 p.lotCourtPlaced=true
}
installLotCourt(project)
upgradeGumGoal(project)
upgradeGumLesson(project)
upgradeTreehouseWelcome(project)
upgradeOpening(project)
function validateWorld(p){
 upgradeGumGoal(p)
 upgradeGumLesson(p)
 upgradeTreehouseWelcome(p)
 upgradeOpening(p)
 upgradeBlocks(p)
 if(p.dialogue!=null&&(typeof p.dialogue!=='object'||Array.isArray(p.dialogue)||Object.entries(p.dialogue).some(([id,cards])=>!validDialogue(id,cards))))throw Error('Invalid dialogue')
 if(p.placementScales!=null){
  if(typeof p.placementScales!=='object'||Array.isArray(p.placementScales))throw Error('Invalid placement sizes')
  for(const [model,scale] of Object.entries(p.placementScales)){
   if(!validPlacementSize(model,scale))throw Error('Invalid placement size')
  }
 }
 p.world??={}
 if(typeof p.world!=='object'||Array.isArray(p.world))throw Error()
 for(const [id,o] of Object.entries(p.world)){
  const b=baseMap.get(id)
  if(o.id!==id||!(b?b.layer===o.layer&&(b.fixtureSlot!=null?o.extra===true&&o.fixtureSlot===b.fixtureSlot&&o.artId===b.artId:!o.extra):o.extra===true&&/^[a-f0-9-]{36}$/.test(id))||!['Trees','Buildings','Props','Ground','Collision','Notes'].includes(o.layer)||!Number.isFinite(o.x)||!Number.isFinite(o.z)||Math.abs(o.x)>300||Math.abs(o.z)>300||typeof(o.note??'')!=='string')throw Error()
  if(o.editScale!=null&&(!Number.isFinite(o.editScale)||o.editScale<.5||o.editScale>2))throw Error()
  if(o.editAngle!=null&&!Number.isFinite(o.editAngle))throw Error()
  if(o.editFacing!=null&&(!Array.isArray(o.editFacing)||!o.editFacing.every(Number.isFinite)))throw Error()
  if(o.editFoot!=null&&(![o.editFoot.hx,o.editFoot.hz].every(n=>Number.isFinite(n)&&n>0&&n<=10)))throw Error()
  if(o.rowOffset!=null&&![7,10,13,16,19].includes(o.rowOffset))throw Error()
  if(o.fixtureSlot!=null&&(!o.artId||!Number.isSafeInteger(o.fixtureSlot)||o.fixtureSlot<0||id!=='f1ed0000-0000-4000-8000-'+o.fixtureSlot.toString(16).padStart(12,'0')))throw Error()
  if(o.edition!=null&&(![0,1,2].includes(o.edition)||o.artId!=='news'))throw Error()
  if(o.railWidth!=null&&(streetKit.shelfGroup(o)!=='Fences'||![o.railWidth,o.railHeight,o.railDepth].every(n=>Number.isFinite(n)&&n>0&&n<=60)||!Number.isFinite(o.railLift)))throw Error()
  if(o.fixtureScale!=null&&(!Number.isFinite(o.fixtureScale)||o.fixtureScale<=0||o.fixtureScale>.1))throw Error()
  if(id===meetingHomeId||landmarks.has(id)||b?.yardIndex!=null){
   if(id===meetingHomeId)upgradeMeetingHome(o)
   if(o.artId!=null||o.source!==b.source||o.kind!==b.kind||o.w!==b.w||o.d!==b.d||o.tint!==b.tint)throw Error()
   continue
  }
  if(o.layer==='Ground'){
   if(!o.extra||o.artId!=null||!Object.hasOwn(groundStyles,o.finish)||![o.w,o.d].every(v=>Number.isFinite(v)&&v>=.5&&v<=60))throw Error()
   continue
  }
  if(o.artId){
   if(!o.extra||typeof o.artId!=='string'||!Object.hasOwn(streetKit.defs,o.artId)||streetKit.defs[o.artId].layer!==o.layer||![0,1,2,3].includes(o.tone))throw Error()
   const slot=streetKit.defs[o.artId].rideSlot
   if(slot!=null&&(o.fixtureSlot!==slot||o.deleted))throw Error()
   if(o.layer==='Buildings'){
    if(![0,1,2,3].includes(o.turn)||![o.w,o.d].every(n=>Number.isFinite(n)&&n>=1&&n<=12))throw Error()
   }else if(!Number.isFinite(o.r)||o.r<0||o.r>5)throw Error()
   continue
  }
  if(o.layer==='Props'&&(!Object.hasOwn(catalog.props,o.v)||!Number.isFinite(o.ry)||!Number.isFinite(o.r)||o.r<0||o.r>5||b&&o.source!==b.source))throw Error()
  if(o.parkSize!=null&&(!Number.isFinite(o.parkSize)||o.parkSize<1.25||o.parkSize>1.45))throw Error()
  if(o.layer==='Trees'&&(!Number.isInteger(o.v)||!treeNames[o.v]||b&&o.index!==b.index))throw Error()
  if(o.layer==='Buildings'&&b&&o.source!==b.source)throw Error()
  if(o.layer==='Buildings'&&!catalog.lots.some(l=>coordKey(l)===o.source&&l.w===o.w&&l.d===o.d&&l.kind===o.kind))throw Error()
  if(o.layer==='Collision'&&![o.w,o.d].every(x=>Number.isFinite(x)&&x>=.1&&x<=60))throw Error()
 }
}
function versions(){return JSON.parse(localStorage.getItem(versionsKey)||'[]')}
function remember(force=false){
 try{
  const now=Date.now(),v=versions()
  if(!force&&now-lastVersion<60000)return
  if(!force&&v[0]?.data===snapshot())return
  v.unshift({time:now,data:snapshot()});lastVersion=now
  localStorage.setItem(versionsKey,JSON.stringify(v.slice(0,8)))
 }catch{note('Version storage full. Export a scene backup.')}
}
function versionsUI(){return '<p>Up to eight local snapshots, saved as you edit.</p>'+btn('Save version','version')+versions().map((v,i)=>'<div class=line style="margin-top:8px">'+new Date(v.time).toLocaleString()+btn('Restore','version:'+i)+'</div>').join('')}
if(!locked)remember()
const parcels=new Map(catalog.lots.filter(l=>!l.deleted).map(l=>[coordKey(l),l]))
function districtView(o){
 if(o.id===meetingHomeId||landmarks.has(o.id)||o.artId)return o
 const l=parcels.get(o.source)||baseMap.get(o.id)||o
 const artId=o.layer==='Buildings'?districtLot(l):o.layer==='Props'?districtProps[o.v]:o.layer==='Trees'?districtTrees[o.v]:null
 return artId?{...o,artId,turn:l.nx>0?1:l.nx<0?3:l.nz<0?2:0,tone:street.tone,kit:o.layer==='Buildings'?{frame:street.frame,...street.kits[artId]}:undefined}:o
}
const streetImages=new Map()
function streetSrc(o){
 const key=o.artId+':'+o.tone+JSON.stringify(o.kit||{})
 if(!streetImages.has(key)){
  const img=new Image()
  img.onload=()=>{if(page==='World Editor')paintMap()}
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(streetKit.asset(o.artId,o.tone,false,false,'brick',o.kit))
  streetImages.set(key,img)
 }
 return streetImages.get(key)
}
function preview(o){
 if(o.layer==='Ground')return groundIcon(o.finish)
 o=districtView(o)
 if(o.artId)return '<img src="'+streetSrc(o).src+'">'
 if(o.layer==='Characters')return o.part?'<img '+(o.reviewed?'data-reviewed ':'')+'data-art="'+esc(o.part)+'">':ink(o.who)
 if(o.layer==='Buildings')return `<svg viewBox="0 0 50 50"><rect x="7" y="6" width="36" height="40" fill="#${o.tint.toString(16)}" stroke="#302718" stroke-width="2"/><path d="M4 6H46M6 10H44M14 16v6m11-6v6m11-6v6M14 28v6m22-6v6M25 34v12" stroke="#433528" stroke-width="5"/></svg>`
 return o.layer==='Notes'?'✎':'▨'
}
function palette(){
 return [...groundOptions.map(({finish,w,d,layer})=>({finish,w,d,layer})),...streetKit.list.filter(a=>assetAvailable(a.id)).map(a=>streetSpec(a.id)),streetSpec('dumpster'),...characterItems().filter(row=>!row.backup).map(characterSpec),{layer:'Collision',w:2,d:2},{layer:'Notes',note:''}]
}
function world(a){
 const o=objectBy(selected),items=palette()
 return `<div class=desk><aside class=tray><h3>Assets</h3><input type=search id=filter placeholder="Search all assets" value="${esc(query)}"><select id=category>${options([...layerNames,'Fences','Signs'].filter(x=>x!=='Missions').map(x=>[x,x]),category)}</select>
 <div class=tiles id=tiles>${items.map((p,i)=>`<button data-do="place:${i}" data-group="${streetKit.shelfGroup(p)}" data-term="${esc((p.layer+' '+titleOf(p)).toLowerCase())}" class="${pendingTool===i?'active':''}"><span>${preview(p)}</span>${esc(titleOf(p))}</button>`).join('')}</div></aside>
 <div class=surface><div class=bar>${btn('Undo','undo')}${btn('Redo','redo')}${btn('Fit','fit')}${btn('−','minus')}${btn('+','plus')}${btn('Set start','spawn',placing?'active':'')}${btn('▶ Here','here','primary')}</div>
 <canvas id=map></canvas><div class=hint id=hint>${placing?'Click the map to set the start':pendingTool!==null?'Click to place '+esc(titleOf(pendingTool==='copy'?copySource:items[pendingTool]))+' · Esc cancels':'Scroll to zoom · Shift-drag to pan · Click a spot, then ▶ Here'}</div></div>
 <aside class=tray><h3>Properties</h3>${a?actorPanel(a):o&&!o.deleted?inspector(o):selected==='start'?'<h2>Player start</h2>'+xy(project.start):'<p>Select an object or choose an asset and click the map.</p>'}
 <hr><h3>Layers</h3><small>Visibility in editor</small>${layerNames.map(l=>`<label class=layer><input type=checkbox data-layer="${l}" ${hidden.has(l)?'':'checked'}>${l}</label>`).join('')}
 <hr><h3>Scene changes</h3><div class=stack>${[...project.actors,...Object.values(project.world||{})].map(t=>btn((t.deleted?'Removed · ':'')+titleOf(t),'locate:'+t.id,t.id===selected?'active':'')).join('')||'<small>No edits yet</small>'}</div></aside></div>`
}
const num=(label,k,v,min,max)=>`<label>${label}<input type=number data-prop="${k}" min="${min}" max="${max}" step="0.01" value="${+v.toFixed(3)}"></label>`
const xy=o=>'<div class=pair>'+num('X','x',o.x,-185,137)+num('Z','z',o.z,-125,218)+'</div>'
function editableFixtureId(o){
 if(o?.extra&&fixtureFamily(o.artId))return o.artId
 if(o?.layer==='Props'&&!o.artId&&['lights','benches','bins'].includes(fixtureFamily(districtProps[o.v])))return districtProps[o.v]
}
function inspector(o){
 if(streetKit.defs[o.artId]?.rideSlot!=null)return `<h2>${esc(titleOf(o))}</h2>${xy(o)}
  <div class=pair>${num('Scale','editScale',o.editScale??1,.5,2)}${num('Angle','editAngle',o.editAngle??0,0,360)}</div>
  ${btn('Revert','revert')}`
 const variants=o.artId?[]:o.layer==='Trees'?treeNames.map((n,i)=>[i,n]).filter(([i])=>i===o.v||assetAvailable(districtTrees[i])):
  o.layer==='Props'?Object.keys(catalog.props).filter(v=>v===o.v||assetAvailable(districtProps[v])).map(v=>[v,titleOf({layer:'Props',v})]):[]
 return `<h2>${esc(titleOf(o))}</h2>${variants.length?'<select data-prop="v">'+options(variants,o.v)+'</select>':''}${xy(o)}
 ${o.artId?'<label>Palette<select data-prop="tone">'+options(tones,o.tone)+'</select></label>'+(o.layer==='Buildings'?'<label>Front<select data-prop="turn">'+options([[0,'Down'],[1,'Right'],[2,'Up'],[3,'Left']],o.turn)+'</select></label>':''):''}
 ${o.layer==='Buildings'||streetKit.skateParts[o.artId]||streetKit.playFeet[o.artId]||streetKit.shelfGroup(o)==='Fences'||(o.artId||o.v)==='subway'?num('Angle','editAngle',o.editAngle??0,0,360):(o.layer==='Props'||o.artId&&o.layer==='Trees')?num('Collision radius','r',o.r,0,5):o.layer==='Ground'?num('Angle','editAngle',o.editAngle??0,0,360)+'<label>Surface<select data-prop="finish">'+options(groundOptions.map(a=>[a.finish,a.name]),o.finish)+'</select></label><div class=pair>'+num('Width','w',o.w,.5,60)+num('Depth','d',o.d,.5,60)+'</div>':o.layer==='Collision'?'<div class=pair>'+num('Width','w',o.w,.1,60)+num('Depth','d',o.d,.1,60)+'</div>':o.layer==='Buildings'?'<small>Footprint '+o.w.toFixed(1)+' × '+o.d.toFixed(1)+'</small>':''}
 ${['Props','Trees','Buildings'].includes(o.layer)?num('Scale','editScale',o.editScale??1,.5,2):''}
 ${worldSizeKey(o)?btn('Resize all','resizeMatching'):''}
 <label>Notes<textarea data-prop=note maxlength=500>${esc(o.note||'')}</textarea></label>
 ${o.extra&&fixtureFamily(o.artId)==='shops'?btn('Edit architecture','edit-architecture'):''}
 ${editableFixtureId(o)?btn('Edit assembly','edit-fixture'):''}
 ${o.artId==='canalCondo'?btn('Apply current condo parts','apply-condo'):''}
 ${o.id===meetingHomeId||landmarks.has(o.id)||o.yardIndex!=null?'':btn('Duplicate','duplicate')} ${btn('Remove','erase','danger')} ${baseMap.has(o.id)&&project.world?.[o.id]?btn('Revert','revert'):''}`
}
function editable(){
 const o=current()
 if(!o?.layer)return o
 project.world??={}
 return project.world[o.id]??={...o}
}
function worldSizeKey(o){
 if(['Ground','Collision'].includes(o.layer))return placementKey(o)
 const view=districtView(o)
 return view.artId&&streetKit.defs[view.artId]?.rideSlot==null?placementKey(view):null
}
function resizeMatching(){
 const o=current(),actor=activeActor(),rect=['Ground','Collision'].includes(o.layer)
 const model=actor?actorSizeKey(o):worldSizeKey(o)
 const size=actor?o.height:rect?{w:o.w,d:o.d}:o.editScale??1
 if(!validPlacementSize(model,size))return
 change(()=>{
  project.placementScales={...project.placementScales,[model]:size}
  if(actor){
   for(const a of project.actors)if(actorSizeKey(a)===model)a.height=size
  }else{
   project.world??={}
   for(const item of objects())if(worldSizeKey(item)===model)
    project.world[item.id]={...item,...(rect?size:{editScale:size})}
  }
 })
}
function worldAction(op,v){
 if(op==='undo'||op==='redo'||op==='fit'){pendingTool=null;placing=false;lastPoint=null}
 if(op==='version'){remember(true);draw();return true}
 if(op.startsWith('version:')){
  const p=JSON.parse(versions()[+v].data);validateWorld(p)
  if(confirm('Restore this version? Your current scene will be saved first.')){remember(true);change(()=>{project=upgradeProjectName(p);selected='';focusMap(1)})}
  return true
 }
 if(page!=='World Editor')return false
 if(op==='edit-architecture'){const o=current();if(o?.extra)openFixtureKit(o.artId,o,'architecture');return true}
 if(op==='edit-fixture'){const o=current(),asset=editableFixtureId(o);if(asset)openFixtureKit(asset,{...o,artId:asset});return true}
 if(op==='resizeMatching'){resizeMatching();return true}
 if(op.startsWith('place:')){pendingTool=+v;placing=false}
 else if(op==='spawn'){placing=!placing;pendingTool=null}
 else if(op==='fit'){selected='';focusMap(1)}
 else if(op==='minus'||op==='plus'){zoom=limit(zoom*(op==='plus'?1.6:1/1.6),1,90)}
 else if(op==='here'){const p=lastPoint||current()||(zoom===1?project.start:center);playtest('scene',pointAt(p.x,p.z),!lastPoint&&selected!=='start'&&current());return true}
 else if(op==='duplicate'){pendingTool='copy';copySource={...current()};placing=false}
 else if(op==='apply-condo'&&current()?.artId==='canalCondo')change(()=>{editable().kit={...street.kits.canalCondo}})
 else if(op==='erase'){if(confirm('Remove this object from the scene?'))change(()=>{const o=editable();if(o.extra&&o.fixtureSlot==null)delete project.world[selected];else o.deleted=true;selected='' });return true}
 else if(op==='revert'){change(()=>delete project.world[selected]);return true}
 else if(op.startsWith('locate:')){
  selected=v;const o=current()
  if(o.deleted){if(confirm('Restore '+titleOf(o)+'?'))change(()=>delete project.world[v]);return true}
  hidden.delete(o.layer||'Characters');lastPoint=null;focusMap(14)
 }else return false
 draw();return true
}
let copySource
function placeAt(p){
 const spec=pendingTool==='copy'?copySource:palette()[pendingTool]
 if(pendingTool!=='copy'){
  if(spec.layer==='Ground'||spec.layer==='Collision')Object.assign(spec,placementSizeFor(project.placementScales,spec))
  else if(spec.artId)spec.editScale=placementSizeFor(project.placementScales,spec)
 }
 pendingTool=null;hidden.delete(spec.layer);lastPoint=null
 if(spec.layer==='Characters'){
  add(spec.name,spec.who,spec.part||'',spec.originalRig?{...p,originalRig:true}:p);return
 }
 change(()=>{
  const id=crypto.randomUUID();project.world??={}
  project.world[id]={...spec,...p,id,extra:true};delete project.world[id].fixtureSlot;selected=id
 })
}
function paintMap(){
 const cv=get('map');if(!cv||!cv.clientWidth)return
 const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,devicePixelRatio),s=Math.min(w/355,h/359)*zoom
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const ctx=cv.getContext('2d'),X=x=>(x-center.x)*s+w/2,Y=z=>(z-center.z)*s+h/2
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#f3eddd';ctx.fillRect(0,0,w,h)
 const box=(x,z,b,d,c)=>{ctx.fillStyle=c;ctx.fillRect(X(x),Y(z),b*s,d*s)}
 const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 const text=(x,y,t,c='#424d43',size=11)=>{ctx.fillStyle=c;ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(t,x,y+4)}
 const [seventh,eighth]=catalog.ave,west=seventh-6.75,school=start.x,cemetery=(eighth+catalog.ave[2])/2
 box(west,-51.25,93.45-west,196.25,'#dfd5bf');box(93,-125,44,300,'#b4cfab');box(cemetery,152,63.25-cemetery,66,'#c3cdad')
 box(-205,-125,west+192,359,'#99cdd6');box(-205,163,205+cemetery-.5,71,'#99cdd6');box(seventh-64.2,146.6,58,33,'#ebd29f')
 box(west,162.3,eighth-west,4,'#ba905c');box(eighth-2.5,162.3,5,41,'#ba905c');box(seventh-1.5,166,5,33,'#ba905c')
 for(const x of catalog.ave)box(x-4.6,-49.5,9.2,192.5,'#fffdf7')
 catalog.sz.forEach((z,i)=>{
  box(west,z-2.75,74.6-west,5.5,'#fffdf7')
  if(zoom>1.5&&X(west)<w&&X(74)>0)text(limit(X(school),65,w-65),Y(z),['Carroll St','Montgomery Pl','1st St','2nd St','3rd St'][i],'#837967')
 })
 canalMap(box,'#fff6dc','#68b8c2','#fffdf7')
 const pier=carouselPier(west-8)
 box(west-8,-51.65,8,196.65,'#dfd5bf')
 carouselPierMap(box,pier)
 circle(X(pier.x),Y(pier.z),4.6*s,'#ffd47f')
 circle(X(pier.x),Y(pier.z),3.3*s,'#ba5845')
 circle(X(pier.x),Y(pier.z),1.4*s,'#fff6dc')
 cityPoolMap(box)
 if(s>6)text(X(cityPool.x),Y(cityPool.z),'No P in Pool-Pool','#164751')
 if(zoom<2)catalog.ave.forEach((x,i)=>text(X(x),Y(-58.25),['7th Ave','8th Ave','Park West'][i]))
 text(X(school),Y(186),'Waterfront');text(X(115),Y(12),'Park')
 visiblePins=[]
 const objectsNow=objects(),entrances=[]
 const pass=o=>X(o.x)>-25&&X(o.x)<w+25&&Y(o.z)>-25&&Y(o.z)<h+25
 function pin(o,id,r,b=0,d=0){
  const x=X(o.x),y=Y(o.z);visiblePins.push({x,y,id,r,b,d,a:o.layer==='Buildings'||o.layer==='Ground'||o.artId==='stoneFence'||streetKit.skateParts[o.artId]||o.artId==='lotCourt'?(o.editAngle||0)*Math.PI/180:0})
  if(selected===id){ctx.strokeStyle='#d04b27';ctx.lineWidth=2.5;ctx.strokeRect(x-(b||r)-3,y-(d||r)-3,(b||r)*2+6,(d||r)*2+6)}
 }
 if(!hidden.has('Ground'))for(const o of objectsNow){
  if(o.layer!=='Ground')continue
  const b=o.w*s/2,d=o.d*s/2
  const x=X(o.x),y=Y(o.z)
  ctx.save();ctx.translate(x,y);ctx.rotate(-(o.editAngle||0)*Math.PI/180);ctx.translate(-x,-y)
  box(o.x-o.w/2,o.z-o.d/2,o.w,o.d,groundStyles[o.finish].color)
  ctx.strokeStyle='#51473866';ctx.lineWidth=1;ctx.strokeRect(X(o.x)-b,Y(o.z)-d,2*b,2*d)
  if(b>42&&d>12)text(X(o.x),Y(o.z),titleOf(o))
  pin(o,o.id,0,b,d);ctx.restore()
 }
 for(const raw of objectsNow){
  const o=districtView(raw)
  if(o.layer==='Ground'||hidden.has(o.layer)||o.layer==='Collision'||o.layer==='Notes')continue
  const x=X(o.x),y=Y(o.z)
  if(o.layer==='Buildings'){
   const k=s*(o.editScale??1),b=o.w*k/2,d=o.d*k/2,r=Math.hypot(b,d)
   if(x+r<0||x-r>w||y+r<0||y-r>h)continue
   ctx.save();ctx.translate(x,y);ctx.rotate(-(o.editAngle||0)*Math.PI/180)
   ctx.fillStyle=o.artId?streetKit.colors(o.tone)[streetKit.building(o.artId,o.kit).wall]:'#'+o.tint.toString(16)
   ctx.fillRect(-b,-d,2*b,2*d)
   if(o.kind==='arena'){ctx.fillStyle='#96ad67';ctx.fillRect(-b*.8,-d*.75,b*1.6,d*1.5)}
   ctx.strokeStyle='#846248';ctx.lineWidth=.7;ctx.strokeRect(-b,-d,b*2,d*2)
   // The dark edge indicates the entrance. Keep labels upright at any angle.
   ctx.save()
   const turn=o.turn??(o.nz<0?2:0),u=turn%2?d:b,v=turn%2?b:d
   ctx.rotate(-turn*Math.PI/2)
   ctx.fillStyle='#364f47';ctx.fillRect(-u*.65,v-Math.min(3,v*.25),u*1.3,Math.min(4,v*.3))
   ctx.restore()
   ctx.translate(-x,-y);pin(o,o.id,0,b,d);ctx.restore()
   if(b>26&&d>10||zoom>1.5&&(o.id===meetingHomeId||landmarks.has(o.id)))text(x,y,titleOf(o))
  }else if(streetKit.skateParts[o.artId]){
   const {kind,length,width}=streetKit.skateParts[o.artId],k=s*(o.editScale??1)
   const b=length*k/2,d=Math.max(width*k/2,kind==='rail'?2:1)
   ctx.save();ctx.translate(x,y);ctx.rotate(-(o.editAngle||0)*Math.PI/180)
   ctx.lineWidth=1;ctx.strokeStyle='#403b35';ctx.fillStyle='#cb8268'
   if(kind==='bowl'){
    for(const [size,c] of [[1,'#c7856c'],[.8,'#468b99'],[.69,'#e3c8ae']]){
     ctx.beginPath();ctx.ellipse(0,0,b*size,d*size,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.stroke()
    }
   }else{
    ctx.fillStyle=kind==='rail'?'#364952':kind==='stairs'||kind==='ledge'?'#dfc9af':'#c37b5f'
    ctx.fillRect(-b,-d,2*b,2*d);ctx.strokeRect(-b,-d,2*b,2*d)
    if(kind==='stairs')for(let i=0;i<5;i++)ctx.fillRect(b-(i+1)*.42*k,-d,.04*k,d*2)
    if(kind!=='rail'&&b>5){
     ctx.strokeStyle='#fff8de';ctx.lineWidth=1.8;ctx.beginPath()
     ctx.moveTo(-b*.66,-d*.5);ctx.lineTo(-b*.26,0);ctx.lineTo(-b*.66,d*.5);ctx.stroke()
    }
   }
   ctx.restore();pin(o,o.id,0,b,d)
  }else if(o.artId==='lotCourt'){
   const k=s*(o.editScale??1)
   ctx.save();ctx.translate(x,y);ctx.rotate(-(o.editAngle||0)*Math.PI/180);ctx.scale(k,k)
   paintLotCourt(ctx);ctx.restore()
   pin(o,o.id,0,k*lotCourt.w/2,k*lotCourt.d/2)
  }else if(o.artId==='stoneFence'&&pass(o)){
   const k=s*(o.editScale??1),b=(o.railWidth??72/56)*k/2,d=Math.max(2,.136*k)
   ctx.save();ctx.translate(x,y);ctx.rotate(-(o.editAngle||0)*Math.PI/180);ctx.translate(-x,-y)
   ctx.fillStyle='#76563d';ctx.fillRect(x-b,y-d*.65,b*2,d*1.3)
   ctx.fillStyle='#f4dfb8';ctx.fillRect(x-b,y-d*.4,b*2,d*.8)
   for(const u of [x-b,x+b]){
    ctx.fillRect(u-d,y-d,d*2,d*2)
    ctx.strokeStyle='#896949';ctx.lineWidth=1;ctx.strokeRect(u-d,y-d,d*2,d*2)
   }
   pin(o,o.id,0,b,Math.max(4,d));ctx.restore()
  }else if(o.artId==='subway'&&pass(o)){
   entrances.push(o)
  }else if(pass(o)){
   if(o.artId){
    const img=streetSrc(o),a=streetKit.defs[o.artId],size=limit(s*a.w/56,7,46),k=size/Math.max(a.w,a.h)
    if(img.naturalWidth&&size>10)ctx.drawImage(img,x-a.w*k/2,y-a.h*k/2,a.w*k,a.h*k)
    else circle(x,y,size*.45,'#256351')
    pin(o,o.id,size*.55)

   }
  }
 }
 // Give subway stairs an identifiable target above ordinary props.
 for(const o of entrances){
  const x=X(o.x),y=Y(o.z),r=limit(s*1.4*(o.editScale??1),9,24)
  circle(x,y,r+1.6,'#fff9e9');circle(x,y,r,'#346252')
  ctx.save();ctx.translate(x,y);ctx.scale(r/10,r/10);ctx.strokeStyle='#fff9e9';ctx.lineWidth=1.8
  ctx.beginPath();ctx.moveTo(-6,-5)
  for(let i=0;i<3;i++){ctx.lineTo(-2+4*i,-5+i*3.5);ctx.lineTo(-2+4*i,-1.5+i*3.5)}
  ctx.stroke();ctx.restore();pin(o,o.id,r+1)
 }
 if(!hidden.has('Collision')){
  const edited=Object.keys(project.world||{}).map(k=>baseMap.get(k)).filter(Boolean)
  edited.push(baseMap.get(meetingHomeId),...landmarks.values())
  for(const b of poolBarriers())box(b.x-b.hx,b.z-b.hz,b.hx*2,b.hz*2,'#cf362c55')
  for(const o of catalog.solids){
   if(poolParcel(o))continue
   if(!pass(o)||edited.some(b=>Math.abs(b.x-o.x)<.001&&Math.abs(b.z-o.z)<.001))continue
   if(o.r)circle(X(o.x),Y(o.z),o.r*s,'#cf362c80');else box(o.x-o.hx,o.z-o.hz,2*o.hx,2*o.hz,'#cf362c55')
  }
  for(const o of objectsNow)if(o.id===meetingHomeId||landmarks.has(o.id)||o.yardIndex!=null||o.fixtureSlot!=null||project.world?.[o.id]){
   if(o.layer==='Collision'||o.layer==='Buildings'){
    const k=o.editScale??1
    if(o.layer==='Buildings'){
     ctx.save();ctx.translate(X(o.x),Y(o.z));ctx.rotate(-(o.editAngle||0)*Math.PI/180)
     ctx.fillStyle='#ca303073';ctx.fillRect(-o.w*k*s/2,-o.d*k*s/2,o.w*k*s,o.d*k*s)
     ctx.restore()
    }else box(o.x-o.w*k/2,o.z-o.d*k/2,o.w*k,o.d*k,'#ca303073')
    if(o.layer==='Collision')pin(o,o.id,0,o.w*s/2,o.d*s/2)
   }else if(o.layer==='Trees'||o.layer==='Props'){
    const k=s*(o.editScale??1)
    if(streetKit.playFeet[o.artId]){
     const unit=k*(o.fixtureScale??1/56)
     ctx.save();ctx.translate(X(o.x),Y(o.z));ctx.rotate(-(o.editAngle||0)*Math.PI/180)
     ctx.fillStyle='#cf362c77'
     for(const [u,v,hx,hz] of streetKit.playFeet[o.artId])ctx.fillRect((u-hx)*unit,(v-hz)*unit,2*hx*unit,2*hz*unit)
     ctx.restore()
    }else if((o.artId||o.v)==='subway'){
     ctx.save();ctx.translate(X(o.x),Y(o.z));ctx.rotate(-(o.editFacing?.[0]||0)-(o.editAngle||0)*Math.PI/180)
     ctx.fillStyle='#cf362c77';ctx.fillRect(-1.4*k,-.15*k,2.8*k,.3*k);ctx.restore()
    }else if(o.editFoot||o.railWidth||streetKit.shelfGroup(o)==='Fences'){
     const {hx,hz}=o.artId==='stoneFence'?{hx:(o.railWidth??72/56)/2+.106,hz:.106}:o.editFoot||{hx:(o.railWidth??(o.artId==='fence'?132/56:streetKit.defs[o.artId].w/56))/2,hz:.08}
     const gap=o.artId==='chainGap'?hx*streetKit.chainGapRatio:0
     ctx.save();ctx.translate(X(o.x),Y(o.z));ctx.rotate(-(o.editAngle||0)*Math.PI/180)
     ctx.fillStyle='#cf362c77'
     ctx.fillRect(-hx*k,-hz*k,(hx-gap)*k,2*hz*k)
     ctx.fillRect(gap*k,-hz*k,(hx-gap)*k,2*hz*k);ctx.restore()
    }else if(!streetKit.skateParts[o.artId])circle(X(o.x),Y(o.z),(o.r??.2)*k,'#cf362c88')
   }
  }
 }
 if(!hidden.has('Missions'))for(const a of project.actors){
  const b=project.actors.find(t=>t.id===a.target);if(!b)continue
  ctx.beginPath();ctx.moveTo(X(a.x),Y(a.z));ctx.lineTo(X(b.x),Y(b.z));ctx.setLineDash([5,4]);ctx.lineWidth=3;ctx.strokeStyle='#885197';ctx.stroke();ctx.setLineDash([])
 }
 function badge(o,id,t,color){
  if(!pass(o))return
  circle(X(o.x),Y(o.z),12,'#242d24');circle(X(o.x),Y(o.z),10,color);text(X(o.x),Y(o.z),t,'white');pin(o,id,12)
 }
 if(!hidden.has('Notes'))objectsNow.filter(o=>o.layer==='Notes').forEach(o=>badge(o,o.id,'✎','#a16d1f'))
 badge(project.start,'start','S','#206752')
 if(!hidden.has('Characters'))project.actors.forEach((a,i)=>badge(a,a.id,i+1,'#945280'))
 if(lastPoint){circle(X(lastPoint.x),Y(lastPoint.z),6,'#cc532c');circle(X(lastPoint.x),Y(lastPoint.z),3,'white')}
}
const sizeObserver=new ResizeObserver(paintMap)
function bindMap(){
 const m=get('map'),tiles=get('tiles')
 sizeObserver.disconnect();sizeObserver.observe(m)

 function filter(){
  query=get('filter').value;category=get('category').value
  for(const b of tiles.children)b.hidden=query?!b.dataset.term.includes(query.toLowerCase()):b.dataset.group!==category
 }
 get('filter').oninput=filter;get('category').onchange=()=>{get('filter').value='';filter()}
 filter();tiles.scrollTop=paletteScroll;tiles.onscroll=()=>paletteScroll=tiles.scrollTop
 root.querySelectorAll('[data-layer]').forEach(el=>el.onchange=()=>{hidden[el.checked?'delete':'add'](el.dataset.layer);paintMap()})
 root.querySelectorAll('[data-prop]').forEach(el=>{
  const k=el.dataset.prop
  el.onfocus=checkpoint
  el.oninput=()=>{
   if(el.type==='number'&&!el.value)return
   const o=editable()
   if(k==='turn'){
    if(o.turn%2!==+el.value%2)[o.w,o.d]=[o.d,o.w]
    // An explicit Front selection supersedes the previous 3D orientation.
    delete o.editFacing
    o.editAngle=0
   }
   if(k==='v'&&o.v!==el.value&&o.layer==='Props')delete o.fixtureKit
   o[k]=['tone','turn'].includes(k)?+el.value:el.type==='number'?limit(+el.value,+el.min,+el.max):k==='v'&&o.layer==='Trees'?+el.value:el.value
   lastPoint=null;save();paintMap()
  }
  el.onchange=()=>{if(['v','turn','tone','finish'].includes(k))draw();else if(el.type==='number')el.value=current()[k]}
 })
 const scale=()=>Math.min(m.clientWidth/355,m.clientHeight/359)*zoom
 const pos=e=>{const r=m.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 const at=({x,y})=>({x:center.x+(x-m.clientWidth/2)/scale(),z:center.z+(y-m.clientHeight/2)/scale()})
 let drag
 m.onwheel=e=>{
  e.preventDefault();const p=pos(e),a=at(p);zoom=limit(zoom*Math.exp(-e.deltaY*.003),1,90)
  const b=at(p);center=zoom===1?{x:-27.5,z:54.5}:{x:center.x+a.x-b.x,z:center.z+a.z-b.z};paintMap()
 }
 m.onpointerdown=e=>{
  const p=pos(e),a=at(p),pt=pointAt(a.x,a.z)
  if(placing){placing=false;selected='start';lastPoint=null;change(()=>project.start=pt);return}
  if(pendingTool!==null){placeAt(pt);return}
  const hit=!e.shiftKey&&visiblePins.slice().reverse().find(t=>{
   const dx=t.x-p.x,dy=t.y-p.y,c=Math.cos(t.a),s=Math.sin(t.a)
   return Math.abs(c*dx-s*dy)<(t.b||t.r+2)&&Math.abs(s*dx+c*dy)<(t.d||t.r+2)
  })
  selected=hit?.id||'';lastPoint=hit?null:pt
  drag={p,c:{...center},o:hit?{...current()}:null};m.setPointerCapture(e.pointerId)
 }
 m.onpointermove=e=>{
  if(!drag)return
  const p=pos(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  if(!drag.moved&&drag.o)checkpoint()
  drag.moved=true
  if(drag.o)Object.assign(editable(),pointAt(drag.o.x+dx/scale(),drag.o.z+dy/scale()))
  else {center={x:drag.c.x-dx/scale(),z:drag.c.z-dy/scale()};lastPoint=null}
  paintMap()
 }
 m.onpointerup=m.onpointercancel=()=>{if(!drag)return;if(drag.o&&drag.moved)save();drag=null;draw()}
 paintMap()
}
window.addEventListener('keydown',e=>{
 if(page!=='World Editor'||root.querySelector('dialog[open]')||root.activeElement?.matches('textarea,input,select'))return
 if(e.key==='Escape'){pendingTool=null;placing=false;draw()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?undo(future,history):undo(history,future)}
})
