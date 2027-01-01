const study3Key='scribble.objects.1'
const subjects3={treehouse:'Treehouse',escape:'Fire escape'}
for(const item of streetKit.list)if(!item.wall&&!streetKit.groundArt.has(item.id))subjects3[item.id]=item.name
const initial3={id:'meter',batch:false,match:true,weight:.75,accent:false,bright:false,wall:true,floors:3,width:128,depth:40,reverse:false,ladder:'Left',angle:31,elevation:12,zoom:100}
let obj3={...initial3},dispose3=()=>{}
try{
 const stored=JSON.parse(localStorage.getItem(study3Key))
 if(stored&&Object.hasOwn(subjects3,stored.id))for(const key in initial3)if(typeof stored[key]===typeof initial3[key])obj3[key]=stored[key]
}catch{}
// Keep drawing feedback independent of camera settings and map saves.
const reviewKey='scribble.object-reviews.v1'
const reviewStates=[['new','Unreviewed'],['revise','Needs work'],['keep','Keep']]
const startingRules=[
 'Use muted colors. Save saturation for things that need attention.',
 'Keep the outer silhouette clear. Use finer lines inside.',
 'Remove loose highlights and seams at joins.',
 'Give solid objects depth from every angle. Keep them planted on slopes.',
 'Use broad planes of light and shade on foliage. Keep the crowns free of ink waves.',
 'Check scale against a character, a door and neighboring props.'
].join('\n')
const priorNotes={
 bench:'Smaller seat, legs and arms near the ends. No loose highlights on slats.',
 hydrant:'Keep the narrower silhouette. Check the side outlets from both directions.',
 pear:'Rounded clusters with clean, unmarked foliage. Keep branch joins free of horizontal seams.',
 plane:'Mottled bark, branching silhouette and irregular crowns. No rings across the trunk.',
 ginkgo:'Keep gaps in the canopy and visible forks. Avoid straight highlight stripes.',
 pigeon:'Keep the smaller scale and check its feet at curb level.'
}
// The Mac document also holds cast, rig and appearance feedback. A blocked
// or malformed browser cache must never discard it when voting in the shop.
const validReviews=r=>r?.schema===1&&r.items&&typeof r.items==='object'&&!Array.isArray(r.items)&&typeof r.rules==='string'
const reviewFile=window.scribbleReviews
let reviews=validReviews(reviewFile)?reviewFile:{schema:1,items:{},rules:startingRules}
try{
 const local=JSON.parse(localStorage.getItem(reviewKey)||'null')
 if(validReviews(local)&&(!validReviews(reviewFile)||local.updated>(reviewFile.updated||'')))reviews=local
}catch{}
const reviewStatus=id=>reviews.items[id]?.status||'new'
const reviewOrder=['meter','bollard','phone','bus','traffic','pump','dolly','bag','barrier','weekly',
 'lamp','mail','news','litter','recycle','post','signal','board','box','cone','trafficBarrel',
 'bike','rack','bench','hydrant','subway','guard','fence','tubing','ball','pot','tub','planter',
 'shrub','plane','ginkgo','pear','blossom','spruce','table','chair','parasol','cart','crate','fruit',
 'roof','escape','cat','pigeon']
for(const id of Object.keys(subjects3))if(!reviewOrder.includes(id))reviewOrder.push(id)
const recentModels=reviewOrder.slice(0,10)
if(!recentModels.includes(obj3.id))obj3.batch=false
// Library votes are authoritative. assetReviews.get also reads older
// object-study decisions when an asset has no newer feedback.
function studyStatus(id){
 const vote=assetReviews.get(id).vote
 return vote==='Revise'?'revise':vote?'keep':'new'
}
function reviewPanel(id){
 return `<div class="review3"><div class=line><h2>Review</h2><small id=count3></small></div>
 <div id="studyFeedback"></div>
 ${priorNotes[id]?'<p>'+esc(priorNotes[id])+'</p>':''}
 <button id=flagged3>Next needs work ›</button>
 <button id=unseen3>Next unreviewed ›</button>
 <details><summary>Shared art direction</summary>
 <label>For future objects<textarea id=rules3 rows=8>${esc(reviews.rules)}</textarea></label></details>
 </div><hr>`
}
function bindReview(id,pick,queue,available){
 const rules=get('rules3'),next=get('unseen3')
 const refresh=()=>{
  const flagged=get('flagged3'),count=available.filter(key=>studyStatus(key)==='revise').length
  flagged.disabled=!count
  flagged.textContent='Next needs work ('+count+') ›'
  const left=queue.filter(key=>studyStatus(key)==='new').length
  get('count3').textContent=(queue.length-left)+' of '+queue.length+' reviewed'
  next.disabled=left===0||(left===1&&studyStatus(id)==='new')
  next.textContent=left===0?'All reviewed':'Next unreviewed ›'
  for(const el of get('pickModel').options){
   const mark={keep:'✓ ',revise:'↺ ',new:''}[studyStatus(el.value)]
   const label=mark+subjects3[el.value]
   if(el.textContent!==label)el.textContent=label
  }
 }
 get('flagged3').onclick=()=>{
  const i=available.indexOf(id)
  const target=available.slice(i+1).concat(available.slice(0,i+1)).find(key=>studyStatus(key)==='revise')
  if(!target)return
  obj3.batch=false
  const view=reviews.assetReview?.record?.[target]?.view||reviews.items[target]?.view
  if(view&&Number.isFinite(view.angle)&&Number.isFinite(view.elevation)){
   obj3.angle=view.angle;obj3.elevation=view.elevation
  }
  pick(target)
 }
 next.onclick=()=>{
  const i=queue.indexOf(id)
  const other=queue.slice(i+1).concat(queue.slice(0,i)).find(key=>studyStatus(key)==='new')
  if(other)pick(other)
 }
 rules.oninput=()=>assetReviews.saveRules(rules.value)
 const row=objectItems().find(item=>item.id===id)||{id,name:subjects3[id],group:'Props'}
 return assetReviewUI.bindStudy({
  row,refresh,
  view:()=>({angle:Math.round(obj3.angle),elevation:obj3.elevation}),
  step(delta){if(queue.length>1)pick(queue[(queue.indexOf(id)+delta+queue.length)%queue.length])},
  select(target){
   if(!assetAvailable(target))return
   if(!available.includes(target)){
    focusAsset(target)
    return window.labPage('Asset Library')
   }
   if(!queue.includes(target))obj3.batch=false
   pick(target)
  }
 })
}

function objectPage(){
 const s=obj3,available=reviewOrder.filter(assetAvailable),recent=recentModels.filter(assetAvailable)
 if(!available.length){window.labPage('Asset Library');return}
 if(!recent.length)s.batch=false
 const queue=s.batch?recent:available
 if(!queue.includes(s.id))s.id=queue[0]
 const fire=s.id==='escape',ref=fire?'flats':s.id
 const lighting=s.match?reviewLighting(window.THREE):null
 const row=(name,key,min,max,m=1,suffix='')=>`<label>${name}<output id="o-${key}">${Math.round(s[key]*m)}${suffix}</output><input type=range data-k="${key}" data-m="${m}" data-s="${suffix}" min="${min}" max="${max}" value="${Math.round(s[key]*m)}"></label>`
 const check=(name,key)=>`<label class=check3><input type=checkbox data-k="${key}" ${s[key]?'checked':''}> ${name}</label>`
 area.innerHTML=`<header><div><div class=kicker>Asset Library　 /　 3D review</div><h1>${esc(subjects3[s.id])}</h1></div><div class=line>${btn("‹ Asset Library","Asset Library")}<button id=batch3 ${recent.length?'':'disabled'} class="${s.batch?'active':''}" aria-pressed="${s.batch}">New ${recent.length}</button><button id=prevModel aria-label="Previous model">‹</button><select id=pickModel aria-label="3D object">${options(queue.map(key=>[key,subjects3[key]]),s.id)}</select><button id=nextModel aria-label="Next model">›</button></div></header>
 <div class=work3><div class=left3><div class="stage3 ${['greenWood','plazaArch','roof','shrub','crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale','chessTable','dominoTable','fountain','dolly','barrier','bollard','steam','weekly','box','bike','pump','swings','playTower','climber','soccerGoal'].includes(s.id)||streetKit.skateParts[s.id]||streetKit.fleet.some(v=>v.id===s.id&&v.id!=='compact')?'dock3':''}"><canvas id=orbit3></canvas><div class=tag3>${subjects3[s.id]}　 /　 <span id=angle3></span></div><div class=ref3>${fire?'Building':'Street view'}${catalogArt({id:ref})}</div></div>
 <div class=line><div class=line><button id=spin3>▶ Rotate</button><button id=front3>Front</button><button id=side3>Side</button><button id=back3>Back</button></div><small>Drag to orbit · Scroll to zoom</small></div></div>
 <aside class=card>${reviewPanel(s.id)}<div class="stack objectActions">${btn(fire?'Place with flats':'Place in World Editor','catalog-place:'+s.id,'primary')}${s.id==='fence'&&window.castArt?`<button id="ironEdit">Edit in Illustrator</button><button id="ironRefresh">Refresh SVG</button><small>${esc(window.castArt.errors.find(e=>e.startsWith('Fences/'))||'Shared by all iron fence panels. Start a new playtest after saving.')}</small>`:''}<button id="saveRender" disabled>Export view · PNG</button></div><hr><div class=line><h2>Drawing</h2><button id=reset3>Reset</button></div>
 <label class=check3><input id=matchStreet type=checkbox ${s.match?'checked':''}>Match world palette</label>
 <small>${s.match?esc(streetKit.colors(street.tone).name)+' palette · '+(lighting?'World shadow '+(lighting.prefs.worldShadow??50)+'%':'Shared model'):'Preview only · Changes stay here'}</small>
 ${s.match?'':`<div>${row('Ink weight','weight',30,140,100,'%')}
 ${check('Saturated accents','accent')}${check('Brighter base colors','bright')}</div>`}
 ${fire&&s.match?check('Show building','wall'):''}
 ${fire&&!s.match?`<hr><h2>Fire escape</h2>${check('Show building','wall')}${row('Floors','floors',1,5)}${row('Width','width',96,188)}${row('Depth','depth',26,66)}${check('Reverse stairs','reverse')}<label>Drop ladder<select data-k="ladder">${options(['Left','Right','Off'].map(i=>[i,i]),s.ladder)}</select></label>`:''}
 <hr><h2>Camera</h2>${row('Elevation','elevation',-45,75,1,'°')}${row('Zoom','zoom',50,240,1,'%')}
 <small id=status3>Study settings save locally. Your map stays unchanged.</small></aside></div>`
 if(get('ironEdit')){
  get('ironEdit').onclick=()=>send({sharedArt:'Fences/Iron'})
  get('ironRefresh').onclick=()=>send({sharedArt:'refresh'})
 }
 get('matchStreet').onchange=e=>{s.match=e.target.checked;draw()}
 const picker=get('pickModel')
 const pickModel=id=>{focusAsset(id);obj3.id=id;obj3.match=true;obj3.zoom=100;draw()}
 get('batch3').onclick=()=>{
  s.batch=!s.batch
  pickModel(s.batch?(recent.find(key=>studyStatus(key)==='new')||recent[0]):s.id)
 }
 const stopTiles=startBuildingTiles(area)
 const stopReview=bindReview(s.id,pickModel,queue,available)
 dispose3=()=>{stopTiles();stopReview();dispose3=()=>{}}
 picker.onchange=()=>pickModel(picker.value)
 for(const [button,step] of [['prevModel',-1],['nextModel',1]]){
  get(button).onclick=()=>pickModel(picker.options[(picker.selectedIndex+step+picker.length)%picker.length].value)
 }
 const T=window.THREE,canvas=get('orbit3')
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{get('status3').textContent='WebGL is unavailable. Reopen the app to retry.';return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene3=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,6000)
 const focus=new T.Vector3(),view=new T.Vector3()
 let extent=0,frame=0,spin=false,last=0,drag=null,closed=false,pending=0
 function clear(){
  scene3.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
  scene3.clear()
 }
 function save3(){
  try{localStorage.setItem(study3Key,JSON.stringify(s))}catch{get('status3').textContent='Local saving unavailable'}
 }
 function render(){
  if(closed)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  camera.aspect=w/h
  const a=s.angle*Math.PI/180,b=s.elevation*Math.PI/180
  const dist=extent*2.52/Math.min(1,camera.aspect)*100/s.zoom
  camera.near=dist*.04;camera.far=dist*4;camera.updateProjectionMatrix()
  view.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
  camera.position.copy(focus).addScaledVector(view,dist);camera.lookAt(focus)
  renderer.render(scene3,camera)
  get('angle3').textContent=Math.round((s.angle%360+360)%360)%360+'°'
 }
 function build(){
  clear()
  const settings=s.match?matchedStreetOptions(T,s.id):{...s,tone:street.tone,pitch:120}
  let centerX=0
  if(fire&&s.wall){
   const flat=streetKit.building('flats',{escape:'center'})
   const edges=escapeEdges(flat.bays)
   // Keep the free-standing measurement. A wall preview spans complete bays.
   const wide=settings.width>=144
   const left=wide?edges[0]:edges[1],right=edges[3]
   settings.width=right-left
   centerX=-(left+right)/2
   settings.pitch=(streetKit.defs.flats.h+120*(settings.floors-3)-189)/settings.floors
   if(!s.match)get('o-width').textContent=settings.width+' · fitted'
  }else if(fire&&!s.match)syncRange('width')
  const model=lighting?reviewFixture(T,s.id,settings,lighting):streetModel3(T,s.id,{...settings,studyOutlines:true})
  scene3.add(model)
  const bounds=new T.Box3().setFromObject(model),dims=bounds.getSize(new T.Vector3())
  bounds.getCenter(focus);extent=Math.max(dims.x,dims.y,dims.z)
  if(fire&&s.wall){
   const H=550+120*(settings.floors-3),Y=20+settings.floors*settings.pitch-H/2
   const solid=new T.Mesh(new T.BoxGeometry(241,H-24,69),new T.MeshBasicMaterial({color:streetKit.colors(settings.bright?0:street.tone).red}))
   solid.position.set(centerX,Y-11,-36);scene3.add(solid)
   const src=streetKit.doc(streetKit.facade('flats',settings.bright?0:street.tone,false,true,settings.floors,false,street.frame),256,H,3)
   const tex=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),render)
   tex.minFilter=T.LinearFilter
   const panel=new T.Mesh(new T.PlaneGeometry(256,H),new T.MeshBasicMaterial({map:tex,alphaTest:.5}))
   panel.position.set(centerX,Y,-.5)
   scene3.add(panel)
   extent=Math.max(342,extent*1.09)
  }else if(!fire&&!lighting){
   const shadow=new T.Mesh(new T.CircleGeometry(1,60),new T.MeshBasicMaterial({color:0x53472e,opacity:.12,transparent:true,side:T.DoubleSide}))
   shadow.rotation.x=-Math.PI/2;shadow.scale.set(dims.x*.49,dims.z*.49,1);shadow.position.y=bounds.min.y-.4
   scene3.add(shadow)
  }
  render()
 }
 function syncRange(key){
  const el=area.querySelector('[data-k="'+key+'"]')
  el.value=Math.round(s[key]*+el.dataset.m);get('o-'+key).textContent=el.value+el.dataset.s
 }
 function loop(time){
  if(!spin||closed)return
  if(last)s.angle=(s.angle+Math.min(time-last,60)*.024)%360
  last=time;render();frame=requestAnimationFrame(loop)
 }
 function rotate(on){
  cancelAnimationFrame(frame);spin=on;last=0;get('spin3').textContent=spin?'Ⅱ Pause':'▶ Rotate'
  if(spin)frame=requestAnimationFrame(loop);else save3()
 }
 get('spin3').onclick=()=>rotate(!spin)
 for(const [key,a] of [['front3',0],['side3',90],['back3',180]])get(key).onclick=()=>{
  if(a===180&&fire&&s.wall){s.wall=false;area.querySelector('[data-k=wall]').checked=false;build()}
  rotate(false);s.angle=a;s.elevation=0;syncRange('elevation');render();save3()
 }
 get('reset3').onclick=()=>{obj3={...initial3,id:s.id};draw()}
 canvas.onpointerdown=e=>{rotate(false);canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,s.angle,s.elevation]}
 canvas.onpointermove=e=>{
  if(!drag)return
  s.angle=(drag[2]-(e.clientX-drag[0])*.52)%360
  s.elevation=Math.round(Math.max(-45,Math.min(75,drag[3]+(e.clientY-drag[1])*.32)))
  syncRange('elevation');render()
 }
 canvas.onlostpointercapture=()=>{drag=null;save3()}
 canvas.onwheel=e=>{e.preventDefault();s.zoom=Math.max(50,Math.min(240,Math.round(s.zoom*Math.exp(-e.deltaY*.002))));syncRange('zoom');render();save3()}
 area.querySelectorAll('[data-k]').forEach(el=>el.oninput=()=>{
  const key=el.dataset.k
  s[key]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value/+el.dataset.m:el.value
  if(el.type==='range')syncRange(key)
  if(['zoom','elevation'].includes(key))render()
  else{cancelAnimationFrame(pending);pending=requestAnimationFrame(build)}
  save3()
 })
 const resize=new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);render()})
 resize.observe(canvas)
 dispose3=()=>{stopTiles();stopReview();closed=true;save3();resize.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(pending);clear();renderer.dispose();renderer.forceContextLoss();dispose3=()=>{}}
 build();save3()
 get('saveRender').disabled=false
 get('saveRender').onclick=()=>{
  render()
  const file=s.id+'-3D.png'
  canvas.toBlob(blob=>blob?window.download(blob,file):note('Could not export this view.'),'image/png')
 }
}
