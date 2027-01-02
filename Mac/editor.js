// Animate uses the same directional defaults as the Parts renderer.
window.rigTuning=rigTuning
const labBuild='__APP_VERSION__'
const host=document.createElement('div')
document.body.appendChild(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML='<link rel="stylesheet" href="editor.css"><link rel="stylesheet" href="rig-review.css"><link rel="stylesheet" href="mission-ideas.css"><link rel="stylesheet" href="game-plan.css"><link rel="stylesheet" href="collection-shop.css"><link rel="stylesheet" href="agents.css"><link rel="stylesheet" href="asset-review.css"><link rel="stylesheet" href="asset-rounds.css"><link rel="stylesheet" href="studio.css"><div id="sceneAlert" role="alert" hidden></div><section></section>'
const area=root.querySelector('section'),get=id=>root.getElementById(id)
// Keep thousands of nested layers out of WebKit's native object conversion.
// The launch copy travels as one string. No changes to saved editor objects.
const send=body=>{
 if(body.play?.liveRigs)body={...body,play:{...body.play,liveRigs:JSON.stringify(body.play.liveRigs)}}
 window.webkit.messageHandlers.studio.postMessage(body)
 if(body.reviews||body.assetRound||body.rigRound||body.castRound||body.animationRound||body.collectionRound||body.boardRound||body.developmentRound)studioHome.changed()
}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='scribble.world.877b679',start={x:(catalog.ave[0]+catalog.ave[1])/2,z:3.825}
function upgradeProjectName(scene){
 if(!scene.lacesTitle&&scene.name==='Park Slope')scene.name='Laces'
 scene.lacesTitle=true
 return scene
}
const fresh=()=>({version:1,blockLayout:2,lacesTitle:true,name:'Laces',start:{...start},actors:[],world:{},rain:0})
let project=fresh(),library={cast:structuredClone(templates),custom:{}},page='Home',selected='',placing=false,history=[],future=[],lots=[],locked=false
fitCastPass(library);separateAccessories(library)
try{project=upgradeProjectName(JSON.parse(localStorage.getItem(key)||'null')||fresh());lots=JSON.parse(localStorage.getItem('lab.lots.877b679')||'[]')}catch{locked=true}
const activeActor=()=>project.actors.find(a=>a.id===selected)
let sceneDirty=false,timer,saveFailed=false
function showSceneState(failed){
 saveFailed=failed
 const warning=get('sceneAlert'),badge=get('savedWorld')
 if(warning){
  warning.hidden=!failed
  warning.innerHTML=!failed?'':locked?'World storage unavailable. Restore a backup from Project before making changes.':
    'World edits are only in memory. '+btn('Try saving again','save-world')+btn('Export scene','backup')
 }
 if(badge&&page!=='Missions'){
  badge.textContent=locked?'Check storage':failed?'Unsaved':'Saved locally'
  badge.classList.toggle('is-error',failed)
 }
}
function note(text){
 root.querySelector('.toast')?.remove()
 const n=document.createElement('div');n.className='toast';n.textContent=text;root.append(n);clearTimeout(timer);timer=setTimeout(()=>n.remove(),3300)
}
function snapshot(){return JSON.stringify(project)}
function checkpoint(){history.push(snapshot());if(history.length>80)history.shift();future=[]}
function save(){
 sceneDirty=true
 try{if(locked)throw Error();localStorage.setItem(key,snapshot());remember();showSceneState(false)}
 catch{showSceneState(true)}
}
window.savePlayEdits=edits=>{
 // Playtest runs in a disposable WebView. Keep tool preferences in this
 // editor, separate from projects, map transactions and undo history.
 if(edits?.treehouseFurniture!==undefined){
  try{return ScribbleCollection.saveFurniture(edits.treehouseFurniture)}
  catch{window.editFailure='Could not save your treehouse. Keep decorating or retry.';return false}
 }
 if(edits?.clawPrizes){
  try{return ScribbleCollection.addWins(edits.clawPrizes)}
  catch{window.editFailure='Could not save your claw prizes.';return false}
 }
 if(edits?.gameTools){
  try{
   localStorage.setItem(gameToolsKey,JSON.stringify(edits.gameTools))
   return true
  }catch{window.editFailure='Could not save Game tools on this device.';return false}
 }
 window.editFailure='Check the selected object and retry.'

 try{
  if(locked||!Array.isArray(edits)||!edits.length)return false
  // Both windows can edit the scene. Merge unrelated changes, but never
  // overwrite a placement that changed in Studio after this run began.
  const base=window.playWorldBaseline
  if(base){
   const equal=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null)
   for(const {id,model,scale,after} of edits){
    const current=model!=null?project.placementScales?.[model]??1:project.world?.[id]
    const original=model!=null?base.placementScales?.[model]??1:base.world?.[id]
    if(!equal(current,original)&&!equal(current,model!=null?scale:after)){
     window.editFailure='This placement changed in Studio. Undo the conflicting Playtest edit or revert the Studio change and retry.'
     return false
    }
   }
  }
  const next=structuredClone(project)
  next.world??={}
  for(const {id,after,model,scale} of edits){
   if(model!=null){
    if(!validPlacementSize(model,scale))return false
    next.placementScales={...next.placementScales,[model]:scale}
    continue
   }
   const b=next.world[id]||baseMap.get(id)
   if(!/^(?:[BPT]\d+|[a-f0-9-]{36})$/.test(id)||!['Props','Trees','Buildings','Ground'].includes((b||after)?.layer))return false
   if(after){
    if(b&&(after.layer!==b.layer||after.artId!==b.artId))return false
    next.world[id]=after
   }else if(b?.extra)delete next.world[id]
   else return false
  }
  window.editFailure='The map contains an invalid placement. Undo the last change and retry.'
  validateWorld(next)
  window.editFailure='Local storage unavailable. Your edits are still in this preview.'
  localStorage.setItem(key,JSON.stringify(next))
  if(base)for(const {id,model} of edits){
   if(model!=null)(base.placementScales??={})[model]=structuredClone(next.placementScales[model])
   else (base.world??={})[id]=structuredClone(next.world[id])
  }
  checkpoint();project=next;sceneDirty=true;remember();showSceneState(false);selected=''
  if(window.playWindowOpen&&page==='World Editor')draw()
  return true
 }catch{return false}
}
function change(f){checkpoint();f();save();draw()}
function undo(from,to){if(!from.length)return;to.push(snapshot());project=JSON.parse(from.pop());if(current()?.deleted)selected='';save();draw()}
const btn=(name,action,cls='')=>`<button class="${cls}" data-do="${esc(action)}">${esc(name)}</button>`
const options=(values,choice)=>values.map(([id,label])=>`<option value="${esc(id)}" ${id===choice?'selected':''}>${esc(label)}</option>`).join('')
const field=(label,name,v,type='text',extra='')=>`<label>${label}<input data-field="${name}" type="${type}" value="${esc(typeof v==='number'?+v.toFixed(3):v)}" ${extra}></label>`
const select=(label,name,opts,v)=>`<label>${label}<select data-field="${name}">${options(opts,v)}</select></label>`
const list=()=>project.actors.map(a=>[a.id,a.name])
const inkActions=Object.keys(clips).slice(0,15),partActions=rigActions
function config(a){
 const bank=motions[a.act]||{}
 return {...defaults,fps:a.act==='Run'?24:8,...bank.base,...bank.players?.[a.who],act:a.act,who:a.who,dir:a.dir}
}
function ink(i,act='Idle',time=0,dir=2){
 return svg(rig(config({who:i,act,dir}),time).art,'-168 -321 336 342',240,240)
}
function art(a){
 return a.part?`<img alt="" data-art="${esc(a.part)}">`:ink(a.who,a.act,.12,a.dir)
}
const images=new Map()
function viewsFor(part){
 const name=Object.hasOwn(library.cast,part)?part:castAliases[part]
 return name&&Object.hasOwn(library.cast,name)?library.cast[name]:undefined
}
async function pose(a,time=null,size=240){
 const part=placementRig(a)
 if(part!==a.part)a={...a,part}
 const views=viewsFor(a.part)
 if(!views)throw Error('Missing character in Character Parts')
 const action=a.act||'Rest'
 const ls=poseLayers(views[a.view]||views.front||views.side||Object.values(views)[0],action)
 const layers=()=>ls,$=()=>({value:action})
 /*MATRIX*/
 let canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const dir=Math.max(0,viewKeys.indexOf(a.view))
 const c=canvas.getContext('2d'),mats=matrixList(time,{...rigTuning(part,action,dir),...a.motion,part,dir,act:action},ls,library)
 const decoded=new Map(),asset=k=>rigAsset(library,k)
 for(const l of [...ls,...(mats.mirrorStand?.ls||[])]){
  if(l.hide)continue
  const item=asset(l.k)
  if(!item)continue
  const frame=frameDrawing(l,item,time,time==null&&action==='Talk',mats.court),key=frame.speak?'talk:'+l.k:l.k
  if(!images.has(key)){
   const image=new Image();image.src=frame.url;images.set(key,image.decode().then(()=>image))
  }
  decoded.set(key,await images.get(key))
 }
 paintRigLayers(c,new DOMMatrix().scale(size/480),mats,ls,action,time,asset,
  (k,talk)=>decoded.get(talk?'talk:'+k:k),im=>im)
 return canvas.toDataURL()
}
const lazy=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries)if(isIntersecting){
 lazy.unobserve(target);let a=activeActor()
 const part=target.dataset.art
 const art=target.hasAttribute('data-reviewed')?rigReview.portrait(part):
  pose(!target.hasAttribute('data-catalog')&&a?.part===part?a:{part,originalRig:true},null,480)
 art.then(url=>target.src=url).catch(e=>target.alt=e.message)
}})
let receivedRigLibrary=false
window.receiveCast=text=>{
 receivedRigLibrary=true
 library=JSON.parse(text);upgradeParts(library);fitCastPass(library);separateAccessories(library);originals.clear();images.clear();rigReview.clearPortraits()
 rigReview.receiveKids()
 animationReview.receiveKids()
 const context=library.openInAnimator
 delete library.openInAnimator
 if(context)openAnimation(context.name,context)
 else if(page==='Character Development')characterDevelopment.portrait()
 else if(page==='Rig Review')rigReview.refresh()
 else if(page==='Animation Review')animationReview.refresh()
 else if(page==='Animation Lab'&&C.part&&viewsFor(C.part))sync()
 if(page==='Characters'||page==='World Editor')draw()
}
window.labLots=data=>{lots=data;try{localStorage.setItem('lab.lots.877b679',JSON.stringify(data))}catch{};if(page==='World Editor')draw()}
function banner(){
 return `<header><div><div class=kicker>The Scribble　 /　${esc(project.name)}</div><h1>${page}</h1></div><div class=line><span class="badge${saveFailed&&page!=='Missions'?' is-error':''}" id=savedWorld role=status>${locked?'Check storage':saveFailed&&page!=='Missions'?'Unsaved':'Saved locally'}</span>${btn('▶　Playtest','Playtest','primary')}</div></header>`
}
// Pass a disposable wire scene into the sandbox, never the editor bridge.
const hasOpeningDemo=/*HAS_OPENING_DEMO*/false
function openOpeningDemo(){
 if(!hasOpeningDemo||testing||root.querySelector('dialog[open]'))return
 return playtest('wire',null,null,null,showOpeningDemo)
}
function showStyleScale(storybook=false){
 if(!hasOpeningDemo||testing||root.querySelector('dialog[open]'))return
 const d=document.createElement('dialog')
 d.className='openingDemo'
 const title=storybook?'Storybook 3D':'Character style scale'
 d.setAttribute('aria-label',title)
 d.innerHTML=`<button type="button" style="top:20px;left:24px">← Back to Home</button>
 <iframe title="${title}" sandbox="allow-scripts" src="${storybook?'Storybook-3D':'Style-Scale'}.html#lab"></iframe>`
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 root.append(d)
 d.showModal()
 d.querySelector('iframe').focus()
}
function showOpeningDemo(data){
 if(root.querySelector('dialog[open]'))return
 const d=document.createElement('dialog')
 d.className='openingDemo'
 d.setAttribute('aria-label','Brooklyn · 3D demo')
 d.innerHTML=`<button type="button">← Back to Home</button>
 <iframe title="Brooklyn · 3D demo" sandbox="allow-scripts" src="Brooklyn-3D.html#lab"></iframe>`
 const frame=d.querySelector('iframe')
 frame.onload=()=>{
  if(!d.open)return
  frame.onload=null
  frame.contentWindow.postMessage({studyWire:data},'*')
  frame.focus()
 }
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 root.append(d)
 d.showModal()
}
/*STUDIO_HOME*/
/*STUDY*/
/*STREET*/
// Saved world upgrades read the dialogue defaults during startup.
/*DIALOGUE_EDITOR*/
/*MISSION_IDEAS*/
/*GAME_PLAN*/
/*COLLECTION_SHOP*/
ScribbleFurniture.palette=()=>streetKit.colors(street.tone)
/*WORLD*/
/*DESIGN*/
/*SOUND_EDITOR*/
/*RIG_REVIEW*/
/*TEAM*/
/*CHARACTER_DEVELOPMENT*/
function openBusinessPlans(){
 const tasks=[
  ['ownership','Confirm who owns Laces','Review the LLC agreement, past employment terms and contributor contracts with an IP lawyer.'],
  ['name','Check the LACES name','Search for similar trademarks, games and brands before filing.'],
  ['archive','Archive a dated build','Keep the playable game, source code, original art and editable rigs together.'],
  ['inventory','Document where each asset came from','List original work, licensed and third-party material, and AI-generated contributions. Keep permissions and drafts.'],
  ['registration','Prepare the copyright registration','Confirm ownership and publication status. If still unpublished, prepare the current version as an unpublished game.'],
  ['license','Discuss a written publishing agreement','Agree with your co-owner on rights, revenue and responsibilities before using the shared LLC.'],
  ['notice','Add the copyright notice','Once ownership is confirmed, name the correct owner in the game and private pitch materials.']
 ]
 area.innerHTML=`<div id="business-plans">
  <header><div><div class="kicker">Laces · Studio</div><h1>Business Plans</h1></div>
  <span class="plan-status" role="status"></span></header>
  <div class="card"><div class="plan-title"><h2>Protect the IP</h2><strong aria-live="polite"></strong></div>
  <progress max="${tasks.length}" value="0" aria-label="IP checklist progress"></progress>
  ${tasks.map(([id,title,detail])=>`<label><input type="checkbox" value="${id}"><span>${title}<small>${detail}</small></span></label>`).join('')}
  </div></div>`
 const panel=get('business-plans'),checks=[...panel.querySelectorAll('input')]
 const storageId=box=>'lab.laces.ip.v1.'+box.value
 const status=panel.querySelector('.plan-status')
 function update(){
  const count=checks.filter(box=>box.checked).length
  panel.querySelector('progress').value=count
  panel.querySelector('strong').textContent=count+' of '+tasks.length+' complete'
 }
 try{
  for(const box of checks)box.checked=localStorage.getItem(storageId(box))==='1'
  status.textContent='Progress saves on this Mac'
 }catch{
  for(const box of checks)box.disabled=true
  status.textContent='Couldn’t load local progress'
 }
 update()
 panel.onchange=event=>{
  const box=event.target
  if(!checks.includes(box))return
  try{
   if(box.checked)localStorage.setItem(storageId(box),'1')
   else localStorage.removeItem(storageId(box))
   status.textContent='Saved on this Mac'
  }catch{
   box.checked=!box.checked
   status.textContent='Couldn’t save. Change undone.'
  }
  update()
 }
}

function actorPanel(a){
 const views=a?.part?Object.keys(viewsFor(a.part)||{}):[]
 const choices=a.part?rigActionsFor(a.part):inkActions
 // Older scenes can keep playing an assigned Float until the artist picks another action.
 const legacy=a.act==='Float'&&!choices.includes(a.act)?'<option selected disabled value="Float">Float (saved)</option>':''
 const actionMenu=legacy+options(choices.map(x=>[x,x==='Rest'?'Stand':x]),a.act)
 return `<div class=portrait style="height:110px">${art(a)}</div>${field('Name','name',a.name,'text','maxlength=50')}<label>Action<select data-field="act">${actionMenu}</select></label>
 ${a.part?select('Facing','view',views.map(x=>[x,x]),a.view):select('Facing','dir',angles.map((x,i)=>[i,x]),a.dir)}
 ${field('Height in game units','height',a.height,'number','min=".4" max="5" step=".1"')}
 ${page==='World Editor'?btn('Resize all','resizeMatching'):''}
 <div class=line>${field('X','x',a.x,'number','step="0.001" min="-185" max="137"')}${field('Z','z',a.z,'number','step="0.001" min="-125" max="218"')}</div>
 <hr><div class=line>${btn('Dialogue','placed-dialogue')}${btn('Message delivery','placed-missions')}${btn('Remove','remove','danger')}</div>`
}
function story(a){
 if(!a)return '<div class=card><h2>Who’s speaking?</h2><p>Place your first character to start writing.</p><br>'+btn('Choose character','Characters','primary')+'</div>'
 return `<div class=layout><div class=card><h2>${esc(a.name)}</h2>${page==='Dialogue'?`<div id=bubble class=bubble>${esc(a.lines)}</div><div class=portrait>${art(a)}</div><label>Dialogue · one line per interaction<textarea data-field=lines maxlength=1200>${esc(a.lines)}</textarea></label><p>Tap the character or speech bubble in Playtest. Lines cycle in order.</p>`:
 `<p>Talk to ${esc(a.name)}, deliver a message, then return for a reward.</p>
 ${select('Deliver to','target',[['','No mission'],...list().filter(([id])=>id!==a.id)],a.target)}
 ${project.actors.length<2?btn('Place another character','Characters'):''}
 ${field('Request','ask',a.ask)}${field('Recipient’s reply','reply',a.reply)}${field('Return dialogue','thanks',a.thanks)}${field('Reward · playtest stars','reward',a.reward,'number','min=0 max=999')}
 <p>Enabled when you choose a recipient. Progress resets each time you play.</p>`}</div><div class="card stack"><h3>Characters</h3>${project.actors.map(p=>btn(p.name,'pick:'+p.id,p===a?'active':'')).join('')}${btn('+ Add','Characters')}</div></div>`
}
// Read-only studies. Reuse the library's model builders and release them on navigation.
function openStyleGuide(furniture){
 const palette=streetKit.colors(street.tone)
 const samples=furniture?[
  ['Stoop sale','stoop-table','The drawer pull stands out against jade paint. A slim rim frames the clear tabletop.'],
  ['Early delivery','milk-crate','Look through the crate openings. A solid maple lid gives a collectible a level place to sit.'],
  ['Channel zero','tube-tv','The test pattern carries the strongest colors. The case and feet hold together as one simple shape.']
 ]:[
  ['Storefront',0,'The yellow awning draws the eye to the shop. The quieter upper story gives the lettering room.'],
  ['Doorway',1,'Follow the strong door frame down to the step. The finer scuffs break off before the corner.'],
  ['Fruit crate',2,'The fruit rises above the slats. Small nail heads and a broken grain line describe the wood.']
 ]
 const rules=furniture?[
  ['Start with the silhouette','Give each piece a shape you can recognize in the Decorate tray. Round the corners and keep feet, handles and joins easy to read.'],
  ['Choose a bright finish','Pull a brighter finish from the district palette. Pair a playful drawer or seat with wood or cream. Keep the little collectibles in their own colors.'],
  ['Turn it in the room','Carry the finish around the sides and back. Check all four turns, floor contact and a clear display surface in the treehouse.']
 ]:[
  ['Build real depth','Set doors behind their frames. Give awnings an underside and let sills project. Check both approaches from shoe height.'],
  ['Vary the pen pressure','Use a darker shade of each material for the outside edge. Taper the seams and leave gaps. A few mortar strokes or a broken roller mark are enough.'],
  ['Keep the street quiet','Use flat planes of light and shade. Save strong color for the entrance or sign. Check near and far at 50% World shadow. Keep tree crowns free of squiggles.']
 ]
 const colors=furniture?ScribbleFurniture.swatches(palette).filter(c=>['Jade','Lake','Tomato','Sunshine','Maple'].includes(c.name)):
  ['red','pine','yellow','denim','paper'].map(key=>({name:key[0].toUpperCase()+key.slice(1),hex:palette[key]}))
 area.innerHTML=`<div class="styleBook">
  <header><div><small>STYLE GUIDE &nbsp; / &nbsp; ${palette.name.toUpperCase()}</small><h1>${page}</h1></div>
   <button class="paletteLink">Color Palette ↗</button></header>
  <p class="lead">${furniture?'For placeable furniture in the treehouse. Give each piece one memorable shape and a brighter finish.':'For buildings, trees and street props. Give solid shapes the uneven lines of a drawing.'}</p>
  <div class="spread"><div class="study">
   <div class="art">${furniture?'<canvas width="660" height="660"></canvas>':'<img alt="Bodega on Seventh Avenue">'}</div>
   <div class="choices">${samples.map(([name])=>`<button class="sample">${name}</button>`).join('')}</div>
   <p aria-live="polite"></p>
   ${furniture?'<div class="turns"><button aria-label="Turn left">↶</button> Drag to rotate <button aria-label="Turn right">↷</button><button>Reset</button></div>':''}
  </div><div class="notes">
   ${rules.map(([title,body],i)=>`<div><small>0${i+1}</small><h2>${title}</h2><p>${body}</p></div>`).join('')}
   <h3>${furniture?'Linked finishes':'Storefront colors'}</h3>
   <div class="paints">${colors.map(({name,hex,key})=>`<div><i style="background:${hex}"></i><b>${name}</b>${key?'from '+key:hex.toUpperCase()}</div>`).join('')}</div>
  </div></div>
 </div>`
 const book=area.querySelector('.styleBook'),canvas=book.querySelector('canvas')
 book.querySelector('.paletteLink').onclick=()=>window.labPage('Color Palette')
 const studio=furniture?collectionStudio(canvas):null
 const buttons=book.querySelectorAll('.sample')
 function select(i){
  const [name,id,caption]=samples[i]
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  book.querySelector('.study p').textContent=caption
  if(studio){
   canvas.setAttribute('aria-label',name)
   studio.show(ScribbleFurniture.make(THREE,ScribbleFurniture.items.find(it=>it.id===id)))
  }else{
   const img=book.querySelector('img')
   img.alt='Bodega on Seventh Avenue · '+name
   img.dataset.building='guide-B88-'+id
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 book.querySelectorAll('.turns button').forEach((b,i)=>b.onclick=()=>i===2?studio.reset():studio.turn(i?Math.PI/2:-Math.PI/2))
 select(0)
 const stop=studio?()=>studio.close():startBuildingTiles(book)
 dispose3=()=>{stop();dispose3=()=>{}}
}

/*EFFECT_PREVIEWS*/
let designEffect='Construction'
function draw(){
 area.dataset.workspace=page
 teamPanel.leave()
 rigReview.leave()
 animationReview.leave()
 soundStudio.stop()
 dialogueStudio.stop()
 stopDesign()
 stopConstructionReview();stopCatalogTiles();clearInterval(castTimer)
 dispose3()
 sizeObserver.disconnect();if(page==='Animation Lab')return
 lazy.disconnect()
 const shop=page==='Accessories Shop'
 const review=page==='Animation Review'?animationReview:page==='Rig Review'?rigReview:null
 area.classList.toggle('rig-page',!!review)
 area.classList.toggle('reviewing',shop||page==='Cast Review'||page==='Color Palette'||page==='Cast Height Ruler')
 if(page==='Feedback Inbox'){area.classList.remove('editing');studioHome.inbox();return}
 if(page==='Business Plans'){
  area.classList.remove('editing')
  return openBusinessPlans()
 }
 if(page==='Character Development'){
  area.classList.remove('editing')
  return characterDevelopment.open()
 }
 if(page==='Cast Height Ruler'){
  area.classList.remove('editing')
  area.innerHTML='<iframe title="Cast Height Ruler" src="Cast-Ruler.html"></iframe>'
  return
 }
 if(page==='Bodega Style'||page==='Furniture Style'){
  area.classList.remove('editing')
  return openStyleGuide(page==='Furniture Style')
 }
 if(page==='Color Palette'){
  area.classList.remove('editing')
  area.innerHTML=`<iframe title="Color Palette" src="Color-Palette.html?tone=${encodeURIComponent(street.tone)}"></iframe>`
  return
 }
 if(page==='Agents'){
  area.classList.remove('editing')
  teamPanel.open()
  return
 }
 if(review){
  area.classList.remove('editing')
  review.open()
  return
 }
 if(page==='Asset Library'&&collectionSection(catalogState.objects.section)){
  area.classList.remove('editing')
  openCollectionShop()
  return
 }
 if(shop){
  area.classList.remove('editing')
  area.innerHTML='<iframe title="Accessories Shop" src="Accessories-Shop.html"></iframe>'
  return
 }
 if(page==='Cast Review'){
  area.classList.remove('editing')
  area.innerHTML='<iframe title="Cast Review" src="Cast-Review.html"></iframe>'
  return
 }
 area.classList.toggle('editing',page==='World Editor');if(page!=='World Editor'&&!activeActor())selected=project.actors[0]?.id||''
 const a=activeActor()
 if(page==='Sound Studio'){soundStudio.draw();return}
 if(page==='Dialogue'){dialogueStudio.draw(a);return}
 if(page==='Game Plan'){gamePlan.draw();return}
 if(page==='Missions'){missionIdeas.open(a);return}
 if(page==='Device Settings'){deviceSettingsPage(area);return}
 if(page==='UI Guide'||page==='Texture Editor'){designPage();return}
 if(page==='3D Object Study'){objectPage();return}
 if(page==='Building Editor'){area.innerHTML=buildingEditor();return}
 if(page==='Hands & Feet'){partsReview.draw();return}
 if(page==='Cast Study'){area.innerHTML=btn('‹ Characters','Characters')+(viewingTown?townSheet():studyPage());if(viewingTown)runTown();return}
 area.innerHTML=(page==='Home'?'':banner())+({
 'Home':studioHome.home,'Asset Library':browseCatalog,'Characters':browseCatalog,'World Editor':()=>world(a),
 'Effects':()=>`<nav class="asset-categories" aria-label="Effects">
  ${['Construction','Guidance','Reactions','Rain'].map(name=>`<button data-effect="${name}" aria-pressed="${designEffect===name}">${name}</button>`).join('')}
 </nav>`+(designEffect==='Construction'?constructionShelf():effectGroups[designEffect]?effectList(designEffect):`<div class=card><h2>Rain</h2><p>Set the amount of rain over the game camera.</p><canvas style="background:#ded9c9;width:100%;height:300px;border-radius:12px;margin-top:18px" id=rain width=920 height=300></canvas>${field('Intensity','rain',project.rain,'range','min=0 max=100')}<b id=amount>${project.rain}%</b></div>`),
 'Project':()=>`<div class=card><h2>Scene settings</h2>${field('Project name','name',project.name,'text','maxlength=48')}<hr><h2>Scene backup</h2><p>Includes environment changes, collision zones, placements, start, dialogue, missions and rain. Drawings and motion settings stay in their own tools. Use Character Parts backups and Animation Lab presets to move those separately.</p><br>${btn('Export scene','backup','primary')} ${btn('Restore scene','restore')}<input hidden type=file accept=".json" id=restore><hr><h3>Saved versions</h3>${versionsUI()}<hr><h3>Preview source</h3><p>Scribble Studio v${labBuild} · Local playtest based on 877b679. Edit building designs and the palette in Asset Library. Story, My scene and Waterfront use your map edits.</p></div>`
 })[page]()
 root.querySelectorAll('[data-art]').forEach(img=>lazy.observe(img))
 if(page==='Effects'){
  for(const tab of area.querySelectorAll('[data-effect]'))tab.onclick=()=>{
   if(designEffect===tab.dataset.effect)return
   designEffect=tab.dataset.effect;draw()
   area.querySelector('[data-effect][aria-pressed=true]')?.focus({preventScroll:true})
  }
  if(designEffect==='Construction')bindConstructionReview()
  else if(effectGroups[designEffect])bindEffectList(designEffect)
  else effectFeedback('Rain','rain',get('rain').parentNode,null,()=>({intensity:project.rain}))
 }
 if(page==='Home')studioHome.activate()
 if(page==='Characters'||page==='Asset Library')bindCatalog()
 if(get('map'))bindMap()
 if(get('restore'))get('restore').onchange=restore
}
// Cast height overrides use the ruler's 3x stand captures, floor y=1191.
// Graffiti Kid uses the exact mesh measurement (213.25 * 1.4 * 3).
const castStandPixels=Object.freeze({"ghost":897,"mountain":771,"artist":895.65,"cop":932,"bloom":1075,"b0":554,"r33":439,"r36":439,"r34":439,"ballmouse":439,"r35":439,"r37":459,"r38":488,"r39":439,"r40":450,"r41":439,"r42":454,"r43":450,"r44":439,"r45":439,"r46":444,"r47":453,"r48":452,"r49":452,"r50":439,"r51":450,"r52":439,"r53":449,"r54":450,"r55":470,"r56":450,"r57":439,"r58":507,"r59":488,"r60":447,"r61":585,"r62":396,"r27":862,"gus":1005,"skater":966,"hoops":961,"pip":816,"nico":857,"ace":979,"pizza":994,"mail":1030,"kid":1010,"dance":1013,"spritz":966,"curator":1017,"king":1002,"surveyor":1006,"buyer":988,"curly":951,"r2":808,"r9":888,"r15":828,"r0":977,"r3":837,"r7":923,"r21":803,"r23":857,"r24":893,"r25":770,"r26":830,"r28":868,"r29":809,"r30":1026,"r32":808,"r31":949,"r1":913,"r4":902,"r6":901,"r8":844,"r20":915,"r22":850,"r10":849,"r11":861,"r12":864,"r13":841,"r14":861,"r16":904,"r17":987,"r18":883,"r19":801,"capbird":694,"b1":525,"b2":528,"b3":510,"b4":585,"b5":510,"b6":516,"b7":501,"b8":510,"b9":601,"b10":462,"b11":552,"b12":534,"b13":568,"b14":522,"b15":495,"b16":510,"b17":594,"b18":507,"b19":534})
const validCastHeight=(id,h)=>Object.hasOwn(castStandPixels,id)&&Number.isFinite(h)&&h>=.1&&h<=2.25&&Math.abs(h*100-Math.round(h*100))<1e-7
function readCastHeights(world){
 return Object.fromEntries(Object.entries(world.castHeights||{}).filter(([id,h])=>validCastHeight(id,h)))
}
window.addEventListener('message',event=>{
 const msg=event.data
 if(!['castHeightRead','castHeightApply'].includes(msg?.type))return
 const frame=page==='Cast Height Ruler'?area.querySelector('iframe'):page==='Animation Review'?get('rrRulerDialog')?.querySelector('iframe'):null
 if(!frame||event.source!==frame.contentWindow||frame.getAttribute('src').split('#')[0]!=='Cast-Ruler.html')return
 const reply=extra=>event.source.postMessage({type:'castHeights',heights:readCastHeights(project),...extra},'*')
 if(msg.type==='castHeightRead')return reply()
 const {id,height}=msg
 if(typeof id!=='string'||!Object.hasOwn(castStandPixels,id)||(height!==null&&!validCastHeight(id,height)))return reply({error:'Check the character and height.'})
 if(locked)return reply({error:'This project is locked.'})
 const next={...project,castHeights:{...project.castHeights}}
 if(height===null)delete next.castHeights[id]
 else next.castHeights[id]=height
 if(!Object.keys(next.castHeights).length)delete next.castHeights
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{return reply({error:'Could not save the height. Your preview is still here.'})}
 checkpoint();project=next;sceneDirty=true;remember()
 if(typeof showSceneState==='function')showSceneState(false)
 reply({savedId:id})
})
// Apply an approved batch once, only to the exact saved cast it was reviewed
// against. Future manual changes, resets and restored backups take precedence.
function applyHeightEdit(request){
 if(!request||locked)return
 const {before,changes}=request
 const receipt='scribble.height-edit.'+labBuild
 try{
  if(localStorage.getItem(receipt))return
  const world=JSON.parse(localStorage.getItem(key))
  const old=world?.castHeights
  if(!old||!before||!changes||Object.keys(old).length!==Object.keys(before).length||
     !Object.entries(before).every(([id,h])=>validCastHeight(id,h)&&old[id]===h)||
     !Object.entries(changes).every(([id,h])=>validCastHeight(id,h)))return
  const castHeights={...old,...changes}
  localStorage.setItem(receipt,'1')
  try{localStorage.setItem(key,JSON.stringify({...world,castHeights}))}
  catch(error){localStorage.removeItem(receipt);throw error}
  checkpoint()
  project.castHeights=castHeights
 }catch{note('Could not apply the reviewed heights. Check project storage.')}
}
applyHeightEdit(null/*APPROVED_HEIGHT_EDIT*/)
function prepareCastHeights(data){
 data.castHeights=readCastHeights(data)
 data.castUnits=Object.fromEntries(Object.entries(data.castHeights).map(([id,h])=>[id,3*h/castStandPixels[id]]))
}
function sizeCastPlacement(data,a){
 // Only generated lineups and untouched new placements inherit a default.
 if(!data.lineup&&(a.castDefaultHeight!==a.height||a.castDefaultHeight==null))return
 const role=a.part==='Graffiti Kid · Cast revision'?'artist':castIndex[a.part]?.castId
 const unit=data.castUnits[role]
 if(!unit)return
 a.height=unit*(role==='mountain'?257:role==='b0'?400*185/211:480/1.35)
 a.castHeight=data.castHeights[role]
}
function add(name,who,part,location){
 const id=crypto.randomUUID()
 change(()=>{
  const views=Object.keys(viewsFor(part)||{})
  project.actors.push({id,name,who,part,view:views.includes('front')?'front':views[0]||'',dir:0,act:'Idle',height:project.placementScales?.[actorSizeKey({who,part})]??(part==='Graffiti Kid · Cast revision'||part==='Graffiti Kid · Ink'?480/(1.35*1.4*213.25):1.65),x:+Math.max(-183,Math.min(137,project.start.x+(project.start.x>115?-1:1)*(1.6+project.actors.length%5*3))).toFixed(3),z:Math.min(218,project.start.z+Math.floor(project.actors.length/5)*2),lines:'Hi there!',target:'',ask:'Can you pass along a message?',reply:'Thanks for letting me know!',thanks:'You made my day!',reward:1})
  const placed=project.actors.at(-1)
  if(part&&project.placementScales?.[actorSizeKey(placed)]==null)placed.castDefaultHeight=placed.height
  lastPoint=null;if(location)Object.assign(project.actors.at(-1),location);selected=id;page='World Editor';placing=false;focusMap(12);hidden.delete('Characters');window.setSection(page);send({title:page})
 })
 window.scrollTo(0,0)
}
async function restore(e){
 const file=e.target.files[0];if(!file)return
 try{
  const p=JSON.parse(await file.text())
  const point=a=>Number.isFinite(a.x)&&Number.isFinite(a.z)&&a.x>=-185&&a.x<=137&&a.z>=-125&&a.z<=218
  if(p.version!==1||typeof p.name!=='string'||!point(p.start)||!Number.isFinite(p.rain)||p.rain<0||p.rain>100||!Array.isArray(p.actors)||new Set(p.actors.map(a=>a.id)).size!==p.actors.length)throw Error()
  for(const a of p.actors){
   if(!point(a)||!Number.isFinite(a.height)||a.height<.4||a.height>5||!Number.isFinite(a.reward)||!Number.isInteger(a.dir)||!angles[a.dir]||!(/^[a-f0-9-]{36}$/.test(a.id))||!['name','lines','target','ask','reply','thanks','part','view'].every(k=>typeof a[k]==='string')||!(a.part?partActions:inkActions).includes(a.act)||(!a.part&&(!Number.isInteger(a.who)||!cast[a.who]))||(a.part&&!viewsFor(a.part))||(a.target&&!p.actors.some(b=>b.id===a.target&&a!==b)))throw Error()
  }
  validateWorld(p);if(confirm('Replace the current scene with this backup?')){await soundStudio.unpack(p);change(()=>{project=upgradeProjectName(p);focusMap(1);locked=false})}
 }catch{note('Check the scene file and any missing Character Parts drawings.')}
 e.target.value=''
}
root.addEventListener('click',e=>{
 const op=e.target.closest('button')?.dataset.do;if(!op)return
 const value=op.slice(op.indexOf(':')+1)
 if(op==='plan-next')return gamePlan.reviewNext()
 if(op==='save-world')return save()
 if(op.startsWith('hub-'))return studioHome.action(op.split(':')[0],value)
 if(op==='style-scale')return showStyleScale()
 if(op==='storybook-demo')return showStyleScale(true)
 if(op==='opening-demo')return openOpeningDemo()
 if(op==='placed-missions'){window.labPage('Missions',true);return}
 if(op==='placed-dialogue'){window.labPage('Dialogue',true);return}
 if(op.startsWith('catalog-')){catalogAction(op.split(':')[0],value);return}
 if(op.startsWith('street-')){streetAction(op,value);return}
 if(op.startsWith('parts-')){partsReview.act(op,value);return}
 if(op.startsWith('study-')){studyAction(op,value);return}
 if(worldAction(op,value))return;else if(op.startsWith('zoom:')){focusMap(+value);draw()}
 else if(op.startsWith('pick:')){selected=value;focusMap(zoom);draw()}
 else if(op.startsWith('ink:'))add(cast[+value],+value,'')
 else if(op.startsWith('part:'))add(value,-1,value)
 else if(op==='start'){placing=!placing;focusMap(1);draw()}
 else if(op==='remove'&&confirm('Remove this placement and its mission links?'))change(()=>{
  project.actors=project.actors.filter(a=>a.id!==selected)
  project.actors.forEach(a=>{if(a.target===selected)a.target=''})
 })
 else if(op==='remove')return
 else if(op==='undo')undo(history,future)
 else if(op==='redo')undo(future,history)
 else if(op==='backup')soundStudio.backup()
 else if(op==='restore')get('restore').click()
 else window.navigateLab(op)
})
root.addEventListener('focusin',e=>{if(e.target.dataset.field)checkpoint()})
root.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='catalogSearch'){filterCatalog(el.value);return}
 if(el.id==='search'){
  root.querySelectorAll('[data-name]').forEach(card=>card.style.display=card.dataset.name.includes(el.value.toLowerCase())?'':'none');return
 }
 const k=el.dataset.field;if(!k)return
 const obj=['Project','Effects'].includes(page)?project:activeActor()
 if(!obj)return
 if(el.type==='number'&&el.value==='')return
 obj[k]=['number','range'].includes(el.type)?Math.min(+el.max,Math.max(+el.min,+el.value)):k==='dir'?+el.value:el.value
 if(page==='World Editor')paintMap();if(k==='lines')get('bubble').textContent=obj.lines
 if(k==='rain')get('amount').textContent=obj.rain+'%'
 save()
})
root.addEventListener('change',e=>{if(e.target.dataset.field&&e.target.tagName==='SELECT')draw()})
root.addEventListener('focusout',e=>{
 const el=e.target
 if(page!=='World Editor'||!el.dataset.field||!el.isConnected)return
 const a=activeActor()
 if(a&&el.type==='number')el.value=a[el.dataset.field]

})
function rain(t){
 const canvas=get('rain')
 if(canvas){
  const c=canvas.getContext('2d');c.clearRect(0,0,920,300);c.strokeStyle='#4f656c';c.beginPath()
  for(let i=0;i<project.rain*3;i++){let y=(i*83+t*.48)%330-20,x=(i*139-y*.22+920)%920;c.moveTo(x,y);c.lineTo(x-3,y+13)}
  c.stroke()
 }
 requestAnimationFrame(rain)
}
requestAnimationFrame(rain)
let testing=false
// Library membership belongs to this editor, independent of scenes and review notes.
// Keep every model definition available for rendering and loading old placements.
const removedAssetsKey='scribble.removed-assets.v1'
function readRemovedAssets(){
 const ids=JSON.parse(localStorage.getItem(removedAssetsKey)??'[]')
 if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string'))throw Error('Invalid removed assets')
 return new Set(ids)
}
let removedAssets=new Set()
try{removedAssets=readRemovedAssets()}catch{}
// Keep retired print reviews on disk, outside the current inbox and submit queue.
const assetAvailable=id=>{
 if(removedAssets.has(id))return false
 const shelf=id.startsWith('poster-')?'Posters':id.startsWith('vinyl-')?'Vinyl':null
 return !shelf||typeof wallCatalogs==='undefined'||wallCatalogs[shelf].some(row=>row.id===id)
}
const gameToolsKey='scribble.game-tools.v1'
// Resolve the former default on preview and on a disposable Playtest
// copy. Leave explicit Custom placements and the original save intact.
function placementRig(a){
 if(!a.originalRig&&a.part==='Graffiti Kid · Ink'&&a.name!=='Graffiti Kid · Original rig'&&
    rigActionsFor('Graffiti Kid · Cast revision').includes(a.act||'Rest')&&viewsFor('Graffiti Kid · Cast revision'))
  return 'Graffiti Kid · Cast revision'
 return a.part
}
function packLiveRig(part){
 const views=viewsFor(part),art={},custom={},settings={}
 const motionSource=window.creatorMotionFor(part)
 const original=templates[motionSource||(part==='Graffiti Kid · Cast revision'?'Graffiti Kid · Ink':part)]
 const classic=part==='Mountain · Ink'||part==='Ghost · Ink'
 // The joint solver compares the saved legs with the original registration,
 // including when every instance of that drawing has been swapped.
 const keys=artworkKeys(Object.values(views).flat())
 if(classic)keys.push(...artworkKeys(Object.values(original).flat()))
 for(const k of new Set(keys)){
  const item=rigAsset(library,k)
  if(!item)throw Error('Missing art for '+part)
  const stockShorts=item.kind==='shorts'&&item===retiredParts[k]
  const dest=item===stock[k]||stockShorts?art:custom
  if(classic&&stock[k])art[k]={master:stock[k].master}
  dest[k]={url:item.url}
  if(item.kind==='shorts'&&item.partStyle)dest[k].partStyle=item.partStyle
  if(item.master)dest[k].master=item.master
  if(item.bleed)dest[k].bleed=item.bleed
  if(item.elbow)dest[k].elbow=item.elbow
  if(item.talk)dest[k].talk=item.talk
 }
 const byView={}
 for(const act of ['Idle','Walk','Run','Wave','Talk','Float','Hop']){
  const c={part,act},personal=motions[act]?.players?.[motionId(c)]
  const base={...factory(c),...motions[act]?.base}
  settings[act]={...base,...personal}
  if(approvedRigMotion[part]?.[act])rigViewKeys.forEach((view,dir)=>{
   const tuned=rigTuning(part,act,dir)
   if(tuned)(byView[act]??={})[dir]={...base,...tuned,...personal}
  })
 }
 // The UFO has its own cycle lengths, including the two-second Walk.
 const durations=part==='Alien · Ink'?Object.fromEntries(Object.keys(settings).map(act=>[act,clipSeconds({part,act})])):undefined
 const reference=original&&Object.fromEntries(Object.entries(original).map(([key,ls])=>[key,referenceLayers(ls,views[key])]))
 const parts3D=['pizza','surveyor','buyer'].includes(castIndex[part]?.castId)?project.parts3D:undefined
 return {views,original:reference,motionSource,stock:art,custom,settings,byView,durations,parts3D}
}
// Both the neighborhood and the disposable group preview resolve the same
// current Parts project. Leave earlier edits on the artist's Ink rig intact.
function neighborhoodCast(){
 const revision='Graffiti Kid · Cast revision'
 const artist=viewsFor(revision)?revision:'Graffiti Kid · Ink'
 return {mountain:'Mountain · Ink',ghost:'Ghost · Ink',artist,bloom:'Mrs. Bloom · Ink',cop:'Coffee Cop · Ink',broccoli:'Broccoli · Ink'}
}
const sixLines={
 mountain:'I like this view better from down here.\nMind the clouds. They follow me.',
 ghost:'You can see me?\nGood. I waved at a mailbox for ten minutes.',
 artist:'Ever notice how much blank wall there is?\nYou should see what Spritz did down by the water.',
 bloom:'I hope those shoes can keep up.\nThree laps. Then we dance.',
 cop:'I had my eye on that crown.\nI take my coffee very seriously.',
 broccoli:'I get a little taller every time it rains.\nPlease don’t call it a haircut.'
}
function lineupActors({parts,dir,act,six}){
 const lines={Jo:'One more shot?',Pip:'Bet I can beat you to the hoop.',Nico:'Watch my feet.',Ace:'Your ball.',Sal:'Got a minute?',Bea:'Special delivery!',Kit:'Can you keep up?'}
 const names=['Mountain Guy','Ghost','Graffiti Kid','Mrs. Bloom','Coffee Cop','Broccoli']
 return parts.map((part,i)=>{
  const name=six?names[i]:part.split(' ·')[0]
  const canFloat=rigActionsFor(part).includes('Float')
  return {id:'lineup-'+i,name,part,view:viewKeys[dir],canFloat,act:act==='Float'&&!canFloat?'Idle':act,height:part==='Graffiti Kid · Cast revision'||part==='Graffiti Kid · Ink'?480/(1.35*1.4*213.25):1.85,lines:six?Object.values(sixLines)[i]:lines[name]||'Hello!',target:'',reward:1}
 })
}
async function playtest(mode,point,focus,readerPreview,study){
 if(!study&&window.playWindowOpen)return send({focusPlaytest:true})
 if(testing)return
 // A native refresh replays the original choice, before six or an activity
 // is translated into a generic scene and its temporary actors.
 const launch=[...arguments]
 testing=true
 try{
  soundStudio.pause()
  const data=structuredClone(project)
  prepareCastHeights(data)
  try{data.treehousePosters=JSON.parse(localStorage.getItem('laces.treehouse.posters.v1')||'[]')}catch{data.treehousePosters=[]}
  if(mode==='six'){
   point={parts:Object.values(neighborhoodCast()),six:true,act:'Idle',dir:0}
   mode='lineup'
  }
  if(mode?.startsWith('activity:')){data.activity=mode.slice(9);mode='scene'}
  else delete data.activity
  await soundStudio.pack(data)
  if(Number.isInteger(readerPreview))data.readerPreview=readerPreview
  data.appearance=structuredClone(reviews.appearance||{})
  data.motions=structuredClone(motions)
  data.residentKeys=Object.fromEntries(Object.entries(castIndex).filter(([,v])=>v.resident!=null).map(([id,v])=>[v.resident,'part:'+id]))
  data.district={tone:street.tone,frame:street.frame,kits:structuredClone(street.kits||districtDefaults)}
  if(mode==='surface'){data.surfaceTest=designState.texture;mode=designState.texture==='water'?'water':'scene'}
  data.noWorldEdit=mode==='example'||mode==='street';data.mode=mode;if(mode==='street')streetDemo(data);if(point&&mode!=='lineup')data.start=point;if(focus)data.focus={x:focus.x,z:focus.z};if(mode==='example')data.world={};validateWorld(data)
  if(mode==='lineup'){
   // Only the disposable Playtest copy gets this cast and starting position.
   data.mode='scene';data.noWorldEdit=true;data.rain=0;data.world={}
   data.lineup={act:point.act,six:!!point.six,round:!!point.round};data.actors=lineupActors(point)
   if(point.round)data.liveRigs=Object.fromEntries(point.parts.map(id=>[id,packLiveRig(id)]))
  }
  if(mode==='example'){
   const base={act:'Idle',dir:0,height:1.65,z:start.z,lines:'Hi there!',target:'',reward:1,ask:'Can you pass along a message?',reply:'Thanks for letting me know!',thanks:'You made my day!'}
   data.mode='scene';data.start=start;data.rain=0
   data.actors=[{...base,id:'demo-a',name:'Mountain',who:0,x:start.x+1.6,target:'demo-b'},{...base,id:'demo-b',name:'Artist Mouse',part:'Artist Mouse · Ink',view:'front',x:start.x+4.6}]
  }
  if(!data.lineup||data.lineup.six){
   data.neighborhoodCast=neighborhoodCast()
   data.neighborLines=sixLines
   data.liveRigs={}
   for(const [role,id] of Object.entries(data.neighborhoodCast)){
    // A custom library may intentionally have deleted a character.
    if(!viewsFor(id)&&!data.lineup){delete data.neighborhoodCast[role];continue}
    data.liveRigs[id]=packLiveRig(id)
   }
   // Resolve the current library for each launch. Old scene snapshots never
   // own model geometry, motion or a second copy of the shared part settings.
   if(!data.lineup){
    data.reviewCast={}
    for(const part of rigBatches.flat()){
     const role=castIndex[part]?.castId
     if(!role||data.neighborhoodCast[role]||!viewsFor(part))continue
     data.reviewCast[role]=part
     data.liveRigs[part]??=packLiveRig(part)
    }
   }
  }
  for(const a of data.actors){
   if(a.part){
    const current=a.part.replace(/ · (Previous rig|Before split)(?: \d+)?$/,' · Ink')
    if(!data.lineup?.round&&viewsFor(current))a.part=current
    if(!data.lineup&&a.part==='Ghost Mouse'&&viewsFor('Ghost Mouse · Ink'))a.part='Ghost Mouse · Ink'
    a.part=placementRig(a)
   }
   sizeCastPlacement(data,a)
   // Old world instances have a native index but no part identifier.
   // Do not promote residents, which borrow the same body templates.
   if(!a.part&&a.resident==null&&a.motion?.resident==null&&[2,3,4,5].includes(a.who)&&data.reviewCast){
    const id=({2:'Cap Bird',3:'Basketball Mouse',4:'TV',5:'Curly Boy'})[a.who]+' · Ink'
    if(rigBatches.some(batch=>batch.includes(id))&&viewsFor(id)&&rigActionsFor(id).includes(a.act)){
     data.liveRigs[id]??=packLiveRig(id)
     a.part=id;a.view=viewKeys[a.dir??0];a.legacyCast=true
    }
   }
   if(!a.part&&[0,1].includes(a.who)&&rigActions.includes(a.act)){
    const saved=data.neighborhoodCast?.[a.who===0?'mountain':'ghost']
    if(saved){a.part=saved;a.view=viewKeys[a.dir??0];a.legacyCast=true}
   }
   if(!a.part)a.motion=config(a)
   else {
    // Preserve the selected view as the heading of the character on the map.
    const id=Object.hasOwn(library.cast,a.part)?a.part:castAliases[a.part]
    const target=animationTarget(id),bank=motions[a.act]
    a.motion={...defaults,fps:a.act==='Run'?24:8,...bank?.base,...bank?.players?.['part:'+id],who:target.who,act:a.act}
    const clip={...a.motion,part:id},hover=saucerClip(clip)
    if(hover)a.motion.frameRate=12
    const views=viewsFor(id),count=a.motion.frameRate?Math.round(a.motion.frameRate*clipSeconds(clip)):a.act==='Idle'||a.act==='Rest'?1:8
    a.dir=Math.max(0,viewKeys.indexOf(a.view))
    if(data.liveRigs?.[id]&&(rigActions.includes(a.act)||data.reviewCast&&castIndex[id]?.castId)){a.part=id;delete a.drawings;continue}
    if(!target.layered&&Object.hasOwn(clips,a.act)){
     a.part='';a.who=target.who;a.motion.resident=target.resident
     if(target.core)a.motion=config(a)
     continue
    }
    if(hover||courtClip(clip)||creatorClip(clip)&&rigActions.includes(a.act)||(templates[id]||id==='Graffiti Kid · Cast revision')&&castClip(clip)){
     a.part=id
     delete a.drawings
     data.liveRigs??={}
     data.liveRigs[id]??=packLiveRig(id)
     continue
    }
    a.drawings={}
    for(const [dir,view] of viewKeys.entries()){
     if(!views[view]||!poseLayers(views[view],a.act).some(l=>!l.hide))continue
     const frames=a.drawings[dir]=[]
     for(let i=0;i<count;i++)frames.push(await pose({...a,part:id,view},count===1?null:i/count,320))
    }
    if(!Object.keys(a.drawings).length)throw Error('No drawings for '+a.name)
   }
  }
  // The disposable Playtest store gets a snapshot of Studio's saved room.
  try{data.clawPrizes=ScribbleCollection.wins()}catch{}
  try{data.homeDisplay=ScribbleCollection.read()}catch{}
  try{data.treehouseFurniture=ScribbleCollection.readFurniture()}
  catch{data.treehouseFurniture=null;data.treehouseFurnitureUnreadable=true}
  data.deviceSettings=window.lacesDeviceSettings?.read()
  data.editorBuild=labBuild
  data.removedAssets=[...removedAssets]
  try{data.gameTools=JSON.parse(localStorage.getItem(gameToolsKey)||'{}')}catch{data.gameTools={}}
  if(typeof study==='function')return study(data)
  window.playWorldBaseline=structuredClone({world:data.world,placementScales:data.placementScales})
  note('Loading '+project.name+'…');send({play:data,back:page,launch})
 }catch(e){note('Preview unavailable. '+e.message)}finally{testing=false}
}
// The initial routes use the existing preview modes. Activity IDs select
// disposable chapter or stage starts in the same edited scene.
const playTabs=[
 {title:'Stories',unit:'Chapter',groups:[
  ['Opening',[['wire','Shoes on the wire','Meet the pigeon and collect gum for the nest.']]],
  ['The Box',[['box','Something feels familiar','Follow the price tag from your shoebox to Foot Rocker.']]],
  ['The Rat King',[
   ['rat1','Save the block','Stop Fry Guys with a little help from the mice.'],
   ['rat2','Open the music venue','Promote street shows and put on opening night.']]],
  ['The Artist',[
   ['art1','Meet Spritz','Edit Spritz’s mural, then clean 20 tags and return for a can.'],
   ['art2','Paint Brooklyn','Create murals on five buildings.'],
   ['art3','The sketchbook','Draw at seven locations around Brooklyn.'],
   ['art4','Opening night','Preview the gallery and its opening night.']]]
 ]},
 {title:'Character Stories',unit:'Stage',groups:[
  ['Mrs. Bloom',[
   ['bloom1','Cross the street','Help Mrs. Bloom reach the opposite sidewalk.'],
   ['bloom2','Run the track','Finish three laps together.']]],
  ['Gum Busters',[
   ['gus0','Meet Gus','Find the parked van and talk to the driver.'],
   ...[1,2,3].flatMap(n=>[
    ['gus'+(2*n-1),'Fill trap '+n,'Zap gum '+(15*n-14)+'–'+15*n+' on the sidewalks.'],
    ['gus'+(2*n),'Unload trap '+n,n===3?'Empty the last trap and see Gus off.':'Return to the van with a full trap.']
   ])]]
 ]},
 {title:'Mini Tasks',groups:[]},
 {title:'Scenes',groups:[['Quick starts',[
  ['scene','My scene','Start at the green pin.'],
  ['treehouse','Treehouse','Tap the cream chair at the top of the screen to decorate.'],
  ['hardware','Hardware','Tap the rake inside Hardware to borrow it. Walk through leaves, pause to make a pile, then jump.'],
  ['playground','Playground','Find Catie’s sketchbook beside the swings on 8th Avenue.'],
  ['bodega','Bodega','Walk around the storefront at 7th Avenue and Montgomery Place.'],
  ['tricks','Skateboard tricks','Slide off Jump. ← Frontside 360, ↖ Shove-it, ↑ Kickflip, ↗ Heelflip, → Tre Flip. On keyboard, use Space and arrows.'],
  ['cinema','Prospect Cinema','Walk through the doors for A Pigeon on the Roof.'],
  ['arcade','Arcade','Walk in to play the cabinets, pinball and prize claw.'],
  ['soda209','209 Soda Station','Walk toward the door. Pause to see it open a little, then walk in.'],
  ['water','Waterfront','Start at the 8th Avenue pier.'],
  ['example','Example','Deliver a message in a separate sample scene.']
 ]]]}
]
// The first row keeps the original chapter launch. Other rows name a preview checkpoint.
const playSteps={
 box:[['','Day 2 · Tap the price tag'],['store','Walk into Foot Rocker'],['rack','Try on designer laces']],
 wire:[['','Start from the beginning'],['collect','Collect gum'],['bring','Bring gum to Pigeon'],['follow','Follow Pigeon to the treehouse'],['gift','Pigeon gives scooter']],
 rat1:[['','Talk to Pigeon'],['shoes','Get stinky shoes'],['subway','Go to the subway'],['royal','Board the Royal Express'],['cheese','Find the cheese'],['king','Meet the King at Green-Wood'],['covers','Open the manholes'],['march','Lead the mice to the tree']],
 rat2:[['','Meet R.A.T.'],['1','Post three flyers'],['2','Earn $60 in tips'],['3','Buy the club'],['4','Clean the club'],['5','Recruit Pip and DJ Brie'],['6','Pick a poster'],['post','Put up posters'],['7','Open the show']],
 art1:[['','Meet Spritz'],['paint','Edit Spritz’s mural'],['wash','Clean 20 tags'],['return','Return to Spritz']],
 bloom2:[['','Run the first lap'],['2','Run the second lap'],['3','Run the last lap']]
}
function playCard(id,title,detail,badge){
 const steps=playSteps[id]
 const heading=(badge?'<span>'+badge+'</span>':'')+'<div><strong>'+title+'</strong><small>'+detail+'</small></div>'
 const play='<b aria-hidden="true">▶</b>'
 if(!steps)return `<button data-start="${id}">${heading}${play}</button>`
 return `<div class="playChapter"><button aria-controls="steps-${id}" aria-expanded="false">${heading}<b>${steps.length} steps</b></button>
 <div id="steps-${id}" role="group" aria-label="${title}" hidden>${steps.map(([step,label],i)=>
  `<button data-start="${step?id+'.'+step:id}"><span>${i+1}</span>${label}${play}</button>`).join('')}</div></div>`
}
let playTab=0,shownKnockIntro=false
function showPlaytest(){
 const d=document.createElement('dialog')
 d.className='card playPicker'
 d.innerHTML=`<header><div><h2 id="playTitle">Playtest</h2><small>${esc(project.name)} · Scribble Studio v${labBuild}</small></div>
 <div><button data-home>Back</button> <button data-replay>Replay intro</button> <button aria-label="Close" data-close>×</button></div></header>
 <div role="tablist" aria-label="Playtest categories">${playTabs.map((tab,i)=>`<button role="tab" id="playTab${i}" data-tab="${i}" aria-controls="playList">${tab.title}</button>`).join('')}</div>
 <div role="tabpanel" id="playList"></div>`
 const tabs=[...d.querySelectorAll('[role=tab]')],list=d.querySelector('#playList')
 // Share the device title screen, retaining Studio's full picker for More starts.
 const cover=document.createElement('div')
 cover.className='playCover'
 const home=cover.attachShadow({mode:'open'})
 home.innerHTML=/*GAME_HOME*/''
 d.prepend(cover)
 function showHome(active){
  d.classList.toggle('atHome',active)
  cover.hidden=!active
  d.setAttribute('aria-label',active?'Laces':'Playtest')
  if(active)home.querySelector('[data-start="wire"]').focus()
  else tabs[playTab].focus()
 }
 function select(i){
  playTab=i
  const {groups,unit}=playTabs[i]
  tabs.forEach((t,j)=>{t.tabIndex=i===j?0:-1;t.setAttribute('aria-selected',String(i===j))})
  list.setAttribute('aria-labelledby',tabs[i].id)
  list.innerHTML=groups.length?groups.map(([name,rows])=>`<div class="playGroup"><h3>${name}</h3>
    ${rows.map(([id,title,detail],j)=>playCard(id,title,detail,unit?(id==='wire'?'Start':unit+' '+(j+1)) : '')).join('')}</div>`).join(''):
   '<div class="playEmpty"><h3>No mini tasks yet</h3><p>Activities with one or two tasks will appear here.</p></div>'
  list.scrollTop=0
 }
 d.onclick=e=>{
  const btn=e.composedPath().find(node=>node.tagName==='BUTTON')
  if(!btn)return
  if(btn.hasAttribute('data-more'))return showHome(false)
  if(btn.hasAttribute('data-home'))return showHome(true)
  if(btn.hasAttribute('data-replay')){showHome(true);return playKnockIntro()}
  if(btn.dataset.tab!=null)return select(+btn.dataset.tab)
  if(btn.hasAttribute('aria-expanded')){
   const rows=btn.nextElementSibling,open=rows.hidden
   rows.hidden=!open
   btn.setAttribute('aria-expanded',String(open))
   if(open)btn.parentElement.scrollIntoView({block:'nearest'})
   return
  }
  d.close()
  const id=btn.dataset.start
  if(id)playtest(['wire','scene','water','example','soda209','cinema','arcade','tricks','bodega','hardware','playground','treehouse'].includes(id)?id:'activity:'+id)
 }
 d.onkeydown=e=>{
  if(e.target.getAttribute('role')!=='tab')return
  const n=tabs.length,i={ArrowLeft:(playTab+n-1)%n,ArrowRight:(playTab+1)%n,Home:0,End:n-1}[e.key]
  if(i!=null){e.preventDefault();select(i);tabs[i].focus()}
 }
 d.onclose=()=>d.remove()
 select(playTab)
 root.append(d);d.showModal();showHome(true)
 if(!shownKnockIntro){shownKnockIntro=true;playKnockIntro()}
}
const oldKey=document.onkeydown
document.onkeydown=e=>{if(page==='Animation Lab'&&!root.querySelector('dialog[open]'))oldKey(e)}
// Keep the task launch behind the same main-frame boundary as review saves.
window.castReference=(id,image)=>{
 const rig=rigReview.reference(id,image)
 if(animationReview.reference(id,image)||rig)return
 if(page==='Cast Review')area.querySelector('iframe')?.contentWindow?.postMessage({castAction:'reference',id,image},'*')
}
window.castRoundState=info=>{
 if(page==='Cast Review')area.querySelector('iframe')?.contentWindow?.postMessage({castAction:'roundState',...info},'*')
}
// Only the main frame can open the Mac save panel.
window.addEventListener('message',event=>{
 if(page!=='Cast Review'||event.source!==area.querySelector('iframe')?.contentWindow)return
 const msg=event.data
 const reply=value=>event.source.postMessage(value,'*')
 if(msg?.castAction==='load'){
  reply({castAction:'loaded',record:reviews.castReview?.record||{}})
  send({castRound:'load'})
  return
 }
 if(msg?.castAction==='reference'){
  send({castRound:'reference',id:msg.id,...(msg.image?{image:msg.image}:{})})
  return
 }
 if(msg?.castAction==='submit'){
  send({castRound:'submit',base:msg.base,record:reviews.castReview?.record||{}})
  return
 }
 if(msg?.castAction==='report'){
  send({castRound:'report'})
  return
 }
 if(msg?.castAction==='save'){
  if(!msg.record||typeof msg.record!=='object'||Array.isArray(msg.record))return
  const updated=new Date().toISOString()
  reviews.castReview={type:'laces-cast-v1',record:msg.record,updated}
  reviews.updated=updated
  let local=false
  try{localStorage.setItem(reviewKey,JSON.stringify(reviews));local=true}catch{}
  window.reviewSaved=(time,ok)=>{
   if(time===updated)reply({castAction:'saved',serial:msg.serial,ok,local})
  }
  send({reviews})
  return
 }
 if(typeof event.data?.castNotes==='string')window.download(new Blob([event.data.castNotes],{type:'text/plain'}),'Laces-cast-notes.txt')
})
// Only the active shop can review a print. Apply one decision at a time to
// the editor's current document so the iframe cannot replace other reviews.
window.addEventListener('message',event=>{
 const msg=event.data
 if(!msg?.boardReview||page!=='Accessories Shop'||!event.source||event.source!==area.querySelector('iframe')?.contentWindow)return
 const reply=data=>event.source.postMessage(data,'*')
 const record=reviews.skateboardReview?.record||{}
 if(msg.boardReview==='load')return reply({boardReview:'loaded',record})
 if(msg.boardReview!=='vote')return
 const {face,number,name,vote,serial}=msg
 const items=face==='deck'?skateDesigns.decks:face==='grip'?skateDesigns.grips:null
 const edition=skateDesigns.edition(face,number-1)
 if((msg.edition??1)!==edition||!items||!Number.isInteger(number)||number<1||number>items.length||items[number-1]!==name||
    !['like','redo','replace',''].includes(vote))return reply({boardReview:'invalid',serial})
 const updated=new Date(Math.max(Date.now(),(Date.parse(reviews.updated)||0)+1)).toISOString()
 const id=face+':'+number
 const prev=record[id]
 if(vote||prev?.note||prev?.reference)record[id]={...(prev?.edition===edition?prev:{}),name,vote,edition,version:labBuild,updated}
 else delete record[id]
 reviews.skateboardReview={type:'laces-skateboard-v1',record,updated}
 reviews.updated=updated
 let local=false
 try{localStorage.setItem(reviewKey,JSON.stringify(reviews));local=true}catch{}
 const saved=ok=>reply({boardReview:'saved',serial,ok,local})
 window.reviewSaved=(time,ok)=>{if(time===updated)saved(ok)}
 try{send({reviews})}catch{saved(false)}
})
window.labPage=(name,placed=false)=>{
 if(name==='Playtest'&&window.playWindowOpen)return send({focusPlaytest:true})
 root.querySelector('dialog.openingDemo[open]')?.close()
 if(name==='UI Editor')name='UI Guide'
 if(name==='Street Study'){setAssetSection('World');name='Asset Library'}
 if(name==='Furniture & Collectibles'){setAssetSection('Collectibles');name='Asset Library'}
 if(name!=='Playtest')studioHome.rememberPage(name)
 if(name==='Playtest')soundStudio.pause()
 else soundStudio.stop()
 if(name==='Missions')missionIdeas.deliveries=!!placed
 if(name==='Dialogue')dialogueStudio.enter(placed)
 if(name!=='Playtest')dialogueStudio.stop()
 if(name==='Playtest')return showPlaytest()
 stopConstructionReview();stopCatalogTiles();clearInterval(castTimer);dispose3();send({title:name});page=name;pendingTool=null;placing=false;root.querySelector('.toast')?.remove();window.setSection?.(name)
 const animate=page==='Animation Lab'
 if(animate){rigReview.leave();animationReview.leave();teamPanel.leave()}
 else window.animationClock.leave()
 window.markerLab.invalidate()
 host.hidden=animate;document.querySelectorAll('body>header,body>main,body>footer').forEach(el=>el.hidden=!animate)
 if(animate)sync();else draw()
 window.scrollTo(0,0)
}

if(locked)showSceneState(true)
window.addEventListener('message',event=>{
 if(page!=='Asset Library'||!['Posters','Vinyl'].includes(catalogState.objects.section)||!event.source||event.source!==area.querySelector('iframe')?.contentWindow)return
 const layout=event.data?.treehouseLayout
 if(!Array.isArray(layout)||layout.length>8||!layout.every(p=>p&&/^[a-z0-9-]{1,96}\.svg$/.test(p.src)&&[p.x,p.y,p.w].every(Number.isFinite)))return
 let wallStatus='Applied for next playtest'
 try{localStorage.setItem('laces.treehouse.posters.v1',JSON.stringify(layout.map(({src,x,y,w})=>({src,x,y,w}))))}
 catch{wallStatus='Storage unavailable. Layout was not applied.'}
 event.source.postMessage({wallStatus},'*')
})
window.replayLaunch=args=>playtest(...args)
window.labNotice=note
window.labRefreshState=()=>{
 if(rigReview.busy||animationReview.busy||assetReviews.busy||characterDevelopment.busy||missionIdeas.unsaved||gamePlan.unsaved)return null
 if(saveFailed||window.shopReviewState?.('collection')?.busy||window.shopReviewState?.('board')?.busy)return null
 if(soundStudio.busy||testing||locked||!kitSaved||!studySaved||window.motionSaveFailed||window.presetSaveFailed||root.querySelector('dialog[open]')||document.querySelector('dialog[open]')||!document.getElementById('export')||document.getElementById('export').disabled)return null
 if(sceneDirty&&localStorage.getItem(key)!==snapshot())return null
 if(reviews.updated&&reviews.updated!==initialReviewTime&&localStorage.getItem(reviewKey)!==JSON.stringify(reviews))return null
 return {page,deliveries:page==='Missions'&&missionIdeas.deliveries,people:catalogState.people,objects:catalogState.objects,animation:C.part||cast[C.who]+' · Ink',rig:window.rigModeContext(),act:C.act,dir:C.dir,selected}
}
const initialReviewTime=reviews.updated
window.resumeLab=s=>{
 Object.assign(catalogState.people,s.people)
 Object.assign(catalogState.objects,s.objects)
 selected=s.selected
 if(s.page==='Animation Lab'&&Object.hasOwn(library.cast,s.animation)){
  if(s.rig||!Object.hasOwn(s,'rig'))openAnimation(s.animation,s.rig||undefined)
  else {C.act=s.act;C.dir=s.dir;C.who=animationTarget(s.animation).who}
 }
 window.labPage(s.page,s.page==='Missions'&&s.deliveries)
}
