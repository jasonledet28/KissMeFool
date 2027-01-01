const designIcons=null/*ICONS*/,waterFragment=null/*WATER*/
/*BUBBLE*/
const [nextIcon,boilFilter,nudgeStyle,checkIcon]=null/*TALK*/
// The guide groups examples by use. IDs still point to the original appearance
// records, so opening an example never migrates a review or changes Playtest.
const uiPatterns=[
 ['Buttons',[
  ['introBox','Next','Dialogue with another line, including Pigeon’s opening and the gum lesson.','Tap the bubble to complete the line. After a short beat, tap Next to advance. The arrow moves right and back over 1.6 seconds by default. Keep the 48 px circle anchored at the bottom right as the text wraps.'],
  ['bubble','Done','The last line of a conversation.','Show the steady checkmark a beat after the last letter. A tap returns control to the player. Keep the X out of speech bubbles.'],
  ['dismiss','Close','The watch, Pocket and panels that can be put away.','The hand-drawn X wiggles inside a fixed target. A tap dismisses the view once. Closing directions leaves the task running.']
 ]],
 ...labDesign.buttonGroups,
 ['Shortcuts',[
  ['pocketButton','Pocket','The upper left during neighborhood play.','The stitched pocket opens inventory. Keep its yellow tag visible and line up the cream fabric with the watch face.'],
  ['decorateHome','Decorate','The top center of the treehouse, between Pocket and the watch.','Tap the stitched chair to arrange the room. Use the chair itself as the button, 64 px on phones and 72 px on tablets.'],
  ['mapBox','Watch map','The small map at the upper right.','A tap expands the map. Keep the player marker clear and leave space for the street name.'],
  ['tasksBtn','Tasks','The task shortcut when available.','Open the task list without starting or stopping a job.'],
  ['homeBtn','Home','The home shortcut in layouts that offer it.','Return to the treehouse once it is unlocked. The cutout needs a contrasting background.']
 ]],
 ['Movement',[
  ['walkKey','Walk','The directional controls along the bottom edge.','Hold to walk forward. Stop on release and leave the floor ahead visible.'],
  ['leftKey','Turn left','The left turn control in the arrow layout.','Hold to turn left. Keep the curve and touch area paired with Turn right.'],
  ['rightKey','Turn right','The right turn control in the arrow layout.','Hold to turn right. Keep the curve and touch area paired with Turn left.'],
  ['runKey','Run','Above and left of Jump.','Hold while moving forward to run, kick faster on a skateboard or scooter, or pedal faster on a bike. The green arc refills after a short rest. If it empties, wait for a full arc and press again. Run turns gray when unavailable. Adjust inactive opacity in Debug → Controls → Run.'],
  ['jumpKey','Jump','The action button beside the movement controls.','Tap to jump on foot. On a ride, hold for height. Lift for a plain jump or slide off the top or sides for a trick. The other thumb steers.']
 ]],
 ['Prompts and choices',[
  ['talkCue','Talk indicator','Above a character who is ready to talk.','Three dots invite a tap. The outline can move gently while the bubble stays still.'],
  ['p2Choice','Story choice','A decision during a story.','Name the choices clearly. Wait for an answer before advancing.'],
  ['prompt','Action prompt','Near a place or object that offers an action.','Show a short hint while the action is available. Clear it when the player moves away.'],
  ['quest','Quest prompt','The active objective at the top of the screen.','Give the player one clear task. Let a temporary alert take its place, then restore it.']
 ]],
 ['Location and time',[
  ['where','Street name','Below the small map.','Update the name as the player moves. Keep the label short enough to clear other controls.'],
  ['dayClock','Day clock','The day and time display during neighborhood play.','Keep the time readable at a glance. Use a countdown for a timed challenge.'],
  ['p2Timer','Mission timer','A timed challenge in progress.','Show remaining minutes and seconds. Clear the countdown when the challenge ends.']
 ]],
 ['Counters and progress',[
  ['gumCount','Gum counter','The top center during the gum hunt.','Count a stomp once, as the gum reaches the counter. Give the last pickup time to register before the next instruction.'],
  ['coinCount','Coin counter','On Pocket when the player earns or spends money.','Pulse the balance when it changes. A cancelled purchase leaves it alone.'],
  ['count','Pieces counter','A collection challenge with a fixed goal.','Show the collected amount and the goal together. Flash once when a piece is added.'],
  ['ropeCount','Jump rope score','During jump rope and at the end of the round.','Count a successful jump once. Keep the final score visible long enough to read.'],
  ['mHud','Mission progress','A task that tracks several steps.','Pair the current action with its progress. Update the numbers without covering the watch.']
 ]],
 ['Panels',[
  ['tasksPanel','Tasks panel','The expanded list of tasks.','Keep each objective beside its progress. Dismissing the list leaves active tasks running.'],
  ['invBig','Inventory panel','Pocket’s expanded view.','Group collected items so players can find them again. Closing the panel preserves the collection.']
 ]]
]
const uiGuide=new Map(uiPatterns.flatMap(([group,rows])=>rows.map(([id,name,where,behavior])=>[id,{group,name,where,behavior}])))
const guideCategories=['All','Dialogue','Controls','Tasks','Watch & Pocket','Shops','Create','Games']
function categoryFor(id){
 if(['introBox','bubble','talkCue','p2Choice'].includes(id))return 'Dialogue'
 if(['tasksBtn','tasksPanel','quest','p2Timer'].includes(id))return 'Tasks'
 if(['mapBox','pocketButton','invBig','coinCount'].includes(id))return 'Watch & Pocket'
 if(id==='decorateHome')return 'Create'
 if(id==='ropeCount')return 'Games'
 return ({Answers:'Dialogue','Tasks and activities':'Tasks','Counters and progress':'Tasks',
  'Watch and Pocket':'Watch & Pocket','Location and time':'Watch & Pocket',
  'Shops and equipment':'Shops',Decorate:'Create','Making art':'Create','Tables and arcade':'Games'})[uiGuide.get(id).group]||'Controls'
}

const dialogueApproval={
 introBox:'Keep the scalloped ink cloud, animated outline, yellow name and round cream button. The opening arrow stays at the lower right.',
 talkCue:'Keep the compact black bubble, centered point and three cream dots above the mouse. The line moves slightly while the bubble holds its position.'
}
const designState={texture:'grass',ui:'introBox',category:'All',filter:'all',search:'',repeat:1,original:false,undo:new Map()}
let stopDesign=()=>{}
function designPage(){
 const S=designState,D=labDesign,isTex=page==='Texture Editor',kind=isTex?'texture':'ui'
 if(S.kind!==kind){S.filter='all';S.search='';S.kind=kind}
 const ids=isTex?D.textureIds:[...uiGuide.keys()].filter(k=>S.category==='All'||categoryFor(k)===S.category),id=S[kind],item=D.items[id],bank=reviews.appearance||{}
 const typing=id==='introBox'
 const appearanceFields=Object.entries(item.fields).filter(([k])=>k!=='typeDelay')
 const entry=k=>isTex?D.items[k]:uiGuide.get(k),pattern=entry(id)
 let editing=isTex
 const record=bank[id]??{status:dialogueApproval[id]?'keep':'new',notes:dialogueApproval[id]||'',values:{}}
 const o=D.read(id,bank),d=D.defaults[id],undo=S.undo.get(id)||[]
 S.undo.set(id,undo)
 let guideEdit=false
 let anim=0,timeout=0,disposable=null,active=true,changeStart=null
 const status=k=>bank[k]?.status||(dialogueApproval[k]?'keep':'new')
 const edited=k=>Object.keys(bank[k]?.values||{}).length>0
 const count=()=>ids.filter(k=>status(k)!=='new').length+' / '+ids.length+' reviewed'
 const showValue=(v,unit)=>unit==='tenths'?(v/10).toFixed(1)+' px':v+(unit||'')
 const field=([key,[label,v,min,max,step=1,unit]])=>typeof v==='boolean'?
  `<label class="dsRange"><span>${label}<input type=checkbox data-param="${key}" ${o[key]?'checked':''}></span></label>`:
  typeof v==='string'?
  `<label class="dsColor"><span>${label}</span><input type=color data-param="${key}" value="${o[key]}"><input aria-label="${label} hex" maxlength=7 data-hex="${key}" value="${o[key]}"></label>`:
  `<label class="dsRange"><span>${label}<output id="val-${key}">${showValue(o[key],unit)}</output></span><input type=range data-param="${key}" min="${min}" max="${max}" step="${step}" value="${o[key]}"></label>`
 area.innerHTML=`<div class="ds${isTex?'':' uiGuide'}"><header><div><div class=kicker>${isTex?'THE SCRIBBLE　 /　 ART DIRECTION':'STYLE GUIDE'}</div><h1>${page}</h1></div>
 <div class=line><small id=dsSave role=status>Autosaves on this Mac</small><button id=dsRetry hidden>Retry save</button><button id=dsExport>Export log</button><button class=primary id=dsPlay>▶ Test edits</button></div></header>
 ${isTex?'':`<div id=dsCategories role=group aria-label="UI categories">${guideCategories.map(c=>`<button data-category="${esc(c)}" aria-pressed="${S.category===c}">${esc(c)}</button>`).join('')}</div>`}
 <div class=dsLayout><aside class="card dsRail"><div class=line><b>${isTex?'Surfaces':'Patterns'}</b><small id=dsCount></small></div>
 <input id=dsSearch type=search aria-label="Search ${isTex?'textures':'UI patterns'}" placeholder="Find ${isTex?'a texture':'a pattern'}" value="${esc(S.search)}">
 <select id=dsFilter aria-label="Filter by review status">${options([['all','All items'],['edited','Edited'],...reviewStates],S.filter)}</select><div id=dsList></div></aside>
 <div class=dsMain><article class="card dsArt"><div class=line>
 <div>${isTex?'':'<div class=kicker>'+pattern.group+'</div>'}<h2>${pattern.name}</h2></div>
 <div class=line>${isTex&&id!=='puddle'?'<button id=dsTile>Tile</button>':''}<button id=dsCompare>Original</button>
 ${isTex?'':'<button id=dsEdit aria-expanded="false" aria-controls="dsInspector">Edit</button>'}</div></div>
 <div id=dsStage ${id==='foundObjects'?'':'inert'}></div>
 ${typing?`<div id=dsTyping><label class=dsRange><span>Typing delay<output id=val-typeDelay></output></span>
 <input type=range aria-label="Typing delay" data-param=typeDelay min=15 max=90 step=1>
 <span><small>Faster</small><small>Slower</small></span></label><button id=dsReplay>Replay line</button></div>`:''}
 ${isTex?'<p>'+item.description+'</p>':`<dl class=uiUsage><dt>Where</dt><dd>${pattern.where}</dd><dt>Behavior</dt><dd>${pattern.behavior}</dd></dl>`}
 <small id=dsCaption></small></article>
 <div class="card dsNotes"><div class=line><h2>${isTex?'Review':'Feedback'}</h2><select id=dsDecision aria-label="Review status">${options(reviewStates,record.status)}</select></div>
 <textarea id=dsNotes aria-label="Review notes" placeholder="What should change?" rows=3>${esc(record.notes||'')}</textarea>
 <div class=line><small id=dsWhen></small><button id=dsNext>Next unreviewed ›</button></div></div></div>
 <aside id=dsInspector class="card dsEdit"><div class=line><h2>Appearance</h2><button id=dsReset>Reset</button></div>
 <div id=dsParams>${appearanceFields.map(field).join('')}</div><div class=line><small id=dsChanged></small><button id=dsUndo>Undo</button></div></aside></div></div>`
 const stage=get('dsStage'),saveLabel=get('dsSave'),list=get('dsList')
 function showEdit(open){
  editing=open
  get('dsInspector').hidden=get('dsCompare').hidden=get('dsPlay').hidden=!open
  area.querySelector('.uiGuide').classList.toggle('isEditing',open)
  get('dsEdit').textContent=open?'Done editing':'Edit'
  get('dsEdit').setAttribute('aria-expanded',String(open))
  if(!open&&S.original){S.original=false;render()}
  get('dsCaption').hidden=!open
 }
 if(!isTex){
  showEdit(false)
  get('dsEdit').onclick=()=>showEdit(!editing)
 }
 const pick=k=>{if(!k)return;S[kind]=k;S.original=false;draw()}
 if(!isTex)get('dsCategories').onclick=e=>{
  const c=e.target.dataset.category
  if(!c)return
  S.category=c
  const members=[...uiGuide.keys()].filter(k=>c==='All'||categoryFor(k)===c)
  const match=members.find(matches)
  if(!match){S.filter='all';S.search=''}
  pick(c==='All'&&matches(id)?id:match||members[0])
  get('dsCategories').querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 function matches(k){
  const it=entry(k)
  const text=[it.name,it.group,it.where,it.behavior,D.items[k].name,k==='introBox'?'typing speed typing delay':'',bank[k]?.notes??dialogueApproval[k]].join(' ')
  return (S.filter==='all'||(S.filter==='edited'?edited(k):status(k)===S.filter))&&text.toLowerCase().includes(S.search.trim().toLowerCase())
 }
 function nextItem(){
  const i=ids.indexOf(id)
  return [...ids.slice(i+1),...ids.slice(0,i)].find(k=>status(k)==='new'&&(isTex||matches(k)))
 }
 function listItems(){
  let group=''
  list.innerHTML=ids.filter(matches).map(k=>{
   const it=entry(k),label=it.group!==group?'<div class=kicker>'+it.group+'</div>':''
   group=it.group
   return label+'<button data-choice="'+k+'" aria-pressed="'+(id===k)+'" title="'+reviewStates.find(r=>r[0]===status(k))?.[1]+'">'+
    (isTex?'<i style="background:'+D.read(k,bank).base+'"></i>':'')+'<span>'+it.name+(edited(k)?' •':'')+'</span><b class="'+status(k)+'">'+({new:'○',keep:'✓',revise:'↺'}[status(k)])+'</b></button>'
  }).join('')||'<p>No matching items</p>'
  get('dsCount').textContent=count()
  get('dsNext').disabled=!nextItem()
 }
 list.onclick=e=>{const k=e.target.closest('button')?.dataset.choice;if(k)pick(k)}
 get('dsFilter').onchange=e=>{S.filter=e.target.value;listItems()}
 get('dsSearch').oninput=e=>{S.search=e.target.value;listItems()}
 get('dsNext').onclick=()=>{if(isTex){S.filter='all';S.search=''}pick(nextItem())}
 function saved(text,retry=false){
  saveLabel.textContent=text
  get('dsRetry').hidden=!retry
 }
 function persist(){
  clearTimeout(timeout);timeout=0
  const time=reviews.updated
  if(window.webkit?.messageHandlers?.studio){
   window.reviewSaved=(stamp,ok)=>{
    if(stamp!==time||stamp!==reviews.updated||!active)return
    if(ok)guideEdit=false
    saved(ok?'Saved in Object Reviews.json':'Disk save failed',!ok)
   }
   try{send({reviews,guideEdit})}catch{saved('Disk save failed',true)}
  }
 }
 function saveLocal(){
  try{localStorage.setItem(reviewKey,JSON.stringify(reviews));saved('Saved locally')}catch{saved('Unsaved',true)}
 }
 get('dsRetry').onclick=()=>{saveLocal();persist()}
 function summary(){
  const n=Object.keys(record.values||{}).length
  get('dsChanged').textContent=n?n+' edited':'Default values'
  get('dsUndo').disabled=!undo.length
  get('dsReset').disabled=!n
  get('dsWhen').textContent=record.updated?'Edited '+new Date(record.updated).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'No edits yet'
 }
 function saveEntry(appearance=false){
  const was=edited(id)
  if(appearance&&!isTex)guideEdit=true
  if(appearance)record.values=Object.fromEntries(Object.entries(o).filter(([k,v])=>d[k]!==v))
  record.name=item.name;record.tool=page;record.version=labBuild
  record.updated=reviews.updated=new Date().toISOString()
  bank[id]=record
  reviews.appearance=bank
  saveLocal()
  clearTimeout(timeout);timeout=setTimeout(persist,240)
  summary()
  if(was!==edited(id)||S.search)listItems()
 }
 function checkpointDesign(){
  if(!undo.length||JSON.stringify(undo.at(-1))!==JSON.stringify(o))undo.push({...o})
  if(undo.length>30)undo.shift()
 }
 function stopPreview(){cancelAnimationFrame(anim);disposable?.();disposable=null}
 stopDesign=()=>{stopPreview();if(timeout)persist();active=false;stopDesign=()=>{}}
 function render(){
  stopPreview()
  const v=S.original?d:o
  if(typing){
   const slider=get('dsTyping').querySelector('input')
   slider.value=v.typeDelay
   slider.setAttribute('aria-valuetext',v.typeDelay+' milliseconds per character')
   get('val-typeDelay').textContent=v.typeDelay+' ms / character'
  }
  get('dsCompare').textContent=S.original?'Show edits':'Original'
  get('dsCompare').classList.toggle('active',S.original)
  get('dsCaption').textContent=(S.original?'Original':'Current')+'　·　'+(isTex?(id==='puddle'?'On edited sidewalk':S.repeat+' × '+S.repeat+' tile preview'):'Edits save automatically and update every use in Playtest.')
  if(!isTex){disposable=designSample(stage,id,v,D.read('introBox',bank).typeDelay);return}
  const tile=D.paint(id,v),n=S.repeat
  if(get('dsTile'))get('dsTile').textContent=n===1?'Tile 3 × 3':'Single tile'
  if(id==='water'&&window.THREE){
   try{disposable=designWater(stage,tile,v,n);return}catch{get('dsCaption').textContent='Water layers · See shimmer in Playtest'}
  }
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=768;stage.replaceChildren(canvas)
  const c=canvas.getContext('2d')
  function repeat(img,size,dy=0){
   for(let j=-1;j<=size;j++)for(let i=0;i<size;i++)c.drawImage(img,i*768/size,(j+dy)*768/size,768/size,768/size)
  }
  if(id==='water'){
   const drift=t=>{repeat(tile[0],n,(t*v.flow/2000000)%1);repeat(tile[1],n,-(t*v.flow/1200000)%1);anim=requestAnimationFrame(drift)}
   drift(0)
  }else if(id==='puddle'){
   repeat(D.paint('sidewalk',D.read('sidewalk',bank)),3);c.drawImage(tile,0,144,768,480)
  }else{
   repeat(tile,n)
   if(id==='sidewalk'){
    c.strokeStyle=v.joint;c.globalAlpha=v.joints/100;c.lineWidth=3
    for(let j=0;j<n;j++){const y=(j+.5)*768/n;c.beginPath();c.moveTo(0,y);c.lineTo(768,y);c.stroke()}
   }
  }
 }
 function refresh(){S.original=false;render();saveEntry(true)}
 const params=get('dsParams')
 params.oninput=e=>{
  const el=e.target,k=el.dataset.param||el.dataset.hex
  if(!k)return
  const v=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value
  if(typeof v==='string'&&!/^#[a-f0-9]{6}$/i.test(v))return
  if(changeStart!==el){checkpointDesign();changeStart=el}
  o[k]=typeof v==='string'?v.toLowerCase():v
  if(el.type==='range')get('val-'+k).textContent=showValue(o[k],item.fields[k][5])
  else if(el.type!=='checkbox')params.querySelector(el.dataset.hex?'[data-param="'+k+'"]':'[data-hex="'+k+'"]').value=o[k]
  refresh()
 }
 params.onchange=()=>{changeStart=null}
 if(typing){
  get('dsTyping').oninput=params.oninput
  get('dsTyping').onchange=get('dsTyping').onfocusout=params.onchange
  get('dsReplay').onclick=render
 }
 params.onfocusout=e=>{const k=e.target.dataset.hex;if(k)e.target.value=o[k];changeStart=null}
 function restore(values){
  Object.assign(o,values)
  params.innerHTML=appearanceFields.map(field).join('')
  changeStart=null;refresh()
 }
 get('dsUndo').onclick=()=>restore(undo.pop())
 get('dsReset').onclick=()=>{checkpointDesign();restore(d)}
 get('dsNotes').oninput=e=>{record.notes=e.target.value;saveEntry()}
 get('dsDecision').onchange=e=>{record.status=e.target.value;saveEntry();listItems()}
 get('dsCompare').onclick=()=>{S.original=!S.original;render()}
 if(get('dsTile'))get('dsTile').onclick=()=>{S.repeat=S.repeat===1?3:1;render()}
 get('dsPlay').onclick=()=>{if(timeout)persist();if(isTex)playtest('surface');else window.labPage('Playtest')}
 get('dsExport').onclick=()=>{
  const items=ids.map(k=>({id:k,...(isTex?{name:D.items[k].name}:entry(k)),status:status(k),notes:bank[k]?.notes??dialogueApproval[k]??'',updated:bank[k]?.updated,values:D.read(k,bank)}))
  window.download(new Blob([JSON.stringify({tool:page,version:labBuild,items},null,2)],{type:'application/json'}),page.replace(' ','-')+'.json')
 }
 listItems();summary();render()
 const chosen=list.querySelector('[aria-pressed=true]')
 if(chosen){
  list.scrollTop=Math.max(0,chosen.offsetTop-list.clientHeight/2)
  list.scrollLeft=Math.max(0,chosen.offsetLeft-list.clientWidth/2)
 }
}
// Use the same fragment shader and canvas layers as the harbor.
let designGpu
function designWater(stage,layers,o,n){
 const T=window.THREE
 const renderer=designGpu??=new T.WebGLRenderer({antialias:false})
 renderer.setSize(640,640,false)
 stage.replaceChildren(renderer.domElement)
 const textures=layers.map(c=>{const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={t:{value:0},shimmer:{value:o.shimmer/100},baseT:{value:textures[0]},inkT:{value:textures[1]},fogC:{value:new T.Color(0xffffff)},fN:{value:50},fF:{value:100},span:{value:n*9}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:'uniform float span;varying vec3 wp;varying float vd;void main(){wp=vec3(uv.x,0.,uv.y)*span;vd=3.;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:waterFragment})
 const geom=new T.PlaneGeometry(2,2),plane=new T.Mesh(geom,mat)
 plane.frustumCulled=false;scene.add(plane)
 let frame
 function loop(t){uniforms.t.value=t*o.flow/100000;renderer.render(scene,cam);if(o.flow)frame=requestAnimationFrame(loop)}
 loop(performance.now())
 return ()=>{cancelAnimationFrame(frame);geom.dispose();mat.dispose();textures.forEach(t=>t.dispose())}
}
function designSample(stage,id,v,delay){
 const card=labDesign.items[id],host=document.createElement('div')
 stage.replaceChildren(host)
 const dom=host.attachShadow({mode:'open'})
 let sample=card.sample
 if(card.shape==='inspection'){
  dom.innerHTML=`<style>
   :host{grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr);display:grid;place-items:center;width:100%;height:100%;min-height:0}
   button{box-sizing:border-box;min-height:0;width:100%;display:grid;grid-template-rows:minmax(0,1fr) auto;justify-items:center;gap:6px;height:100%;max-width:100%;padding:14px;background:none;border:0;cursor:pointer}
   img{min-width:0;min-height:0;width:100%;height:100%;object-fit:contain}
   span{background:#fff8e5;color:#261f1b;font:800 15px/1.2 ui-rounded,system-ui;padding:8px 16px;border:2px solid;border-radius:16px;outline:3px solid;outline-offset:3px}
   button:focus-visible{outline:3px solid #261f1b;outline-offset:-5px}
   ${labDesign.buttonCSS(id,v,'span',true)}
  </style><button type="button" aria-haspopup="dialog"><img src="Catie/Cover.webp" alt=""><span>${sample}</span></button>`
  dom.querySelector('button').onclick=()=>globalThis.inspectCatieBook()
  return
 }
 if(card.shape){
  const art=designIcons[id],kind=card.shape
  let markup=art||sample
  if(kind==='pair'){
   const [a,b]=art||[sample,sample]
   markup=`<button>${a}</button><button aria-current="page" aria-pressed="true">${b}</button>`
  }else if(id==='decorTurn'){
   markup=`<button>${art}</button><button class="contrast">${art.replaceAll('guideTurn','guideContrast')}</button>`
  }else{
   if(kind==='inventory')markup='<small>'+sample+'</small>'
   if(kind==='tool')markup=sample+art
   if(kind==='swatch')markup=''
   markup=`<button class="${kind==='inventory'?'equipped':''}">${markup}</button>`
  }
  dom.innerHTML=`<style>
   :host{display:grid;place-items:center;width:100%;height:100%;pointer-events:none}
   #demo{display:flex;align-items:center;justify-content:center;gap:12px}
   button{display:flex;align-items:center;justify-content:center;gap:10px;background:transparent;color:#261f1b;border:0;padding:0;font:800 19px/1.2 ui-rounded,system-ui}
   .label button,.canvas button,.tool button,.pair button,.inventory small,.focus button,.swatch button{min-height:46px;padding:0 18px;border:2px solid #261f1b;border-radius:16px}
   .canvas button{border:0;border-radius:12px;font-weight:900}
   .inventory small{display:grid;place-items:center;border-radius:30px}
   .swatch button{background:#da5144;border-radius:50%;width:46px}
   .focus button{outline:3px solid;outline-offset:4px}
   svg{display:block;width:60px;overflow:visible}
   .round button{width:48px;height:48px;border-radius:50%}
   .round svg,.tool svg{width:24px}
   .tab button{width:48px;height:60px;border:3px solid;border-right:0;border-radius:18px 0 0 18px}
   .tab svg{width:28px}
   .badge svg{border:2px solid;border-radius:48%;width:26px;box-sizing:border-box}
   .decorCategory button,.appTile button{padding:0;width:56px;height:56px;border-radius:50%}
   .appTile button{border-radius:30% 28% 31% 28%;box-shadow:0 3px #261f1b}
   .appTile button[aria-current]{box-shadow:0 2px #261f1b,0 0 0 2px #fff9e9}
   .decorCategory button{width:51px;height:51px}
   .decorCategory button svg{width:84%}
   .decorCategory button[aria-pressed=true] svg{width:90%}
   .pair svg{width:46px}
   .decorTurn button:first-child svg{transform:scaleX(-1)}
   .contrast{background:#292725;border-radius:18px;padding:10px}
   .decorDone svg{width:80px}
   @media(prefers-reduced-motion:no-preference){.decorDone svg{filter:url(#bubBoil)}}
   ${labDesign.buttonCSS(id,v,'#demo button',true)}
   </style><svg style="position:absolute;width:0;height:0">${boilFilter}</svg>
   <div id=demo class="${id} ${kind}">${markup}</div>`
  if(id!=='decorDone'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const noise=dom.querySelector('#bubBoilN')
  let seed=1
  const tick=setInterval(()=>noise.setAttribute('seed',seed=seed%7+1),111)
  return ()=>clearInterval(tick)
 }
 if(id==='dismiss'||id==='pocketButton'||id==='decorateHome'){
  dom.innerHTML=`<style>
  :host{display:grid;place-items:center;width:100%;height:100%}
  #demo{width:${id==='dismiss'?56:72}px;overflow:visible}
  ${id==='dismiss'?'@media(prefers-reduced-motion:no-preference){#demo{filter:url(#bubBoil)}}':''}
  ${labDesign.css(id,v,'#demo',true)}
  </style><svg width="0" height="0" style="position:absolute">${boilFilter}</svg>${designIcons[id]}`
  dom.lastElementChild.id='demo'
  if(id!=='dismiss'||!v.wiggle||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const noise=dom.querySelector('#bubBoilN')
  let seed=1
  const tick=setInterval(()=>noise.setAttribute('seed',seed=seed%7+1),111)
  return ()=>clearInterval(tick)
 }
 if(card.icon)sample=designIcons[id]
 if(id==='gumCount')sample='<i></i><b>COLLECT GUM</b><span><strong>7</strong><small>/10</small></span>'
 if(id==='mapBox')sample='<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#e9dfca" stroke="#26221b" stroke-width="3"/><path d="M10 38H110M6 66H115M20 95H100M42 7V113M85 10V110" stroke="#fffdf1" stroke-width="7"/><path d="M58 51L70 70L59 65L49 70Z" fill="#f3b93d" stroke="#241f1a" stroke-width="3"/></svg>'
 if(['introBox','bubble','talkCue'].includes(id)){
  const idle=id==='talkCue',intro=id==='introBox'
  const w=idle?98:intro?520:360,h=idle?82:intro?126:168
  const body='<svg class=cloud id=bubbleBody viewBox="0 0 '+w+' '+h+'"><path d="'+bubbleD(w,h,!idle,idle)+'"/></svg>'
  const content=idle?'<span id=bubbleLabel>•••</span>':intro?'<span><b>PIGEON</b><span class=t>Oooo, funny place for a pair of shoes.</span></span><button aria-label="Next">'+nextIcon+'</button>':'<span id=bubbleText>Wanna play?</span><button aria-label="Done">'+checkIcon+'</button>'
  dom.innerHTML=`<style>
  :host{display:grid;place-content:center;place-items:center;position:relative;width:100%;height:100%;pointer-events:none}
  #demo{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;width:${w}px;height:${h}px;box-sizing:border-box;padding:${idle?'0 0 19px':intro?'25px 86px 15px 26px':'19px 24px 88px'};font:600 17px/1.45 ui-rounded,system-ui}
  .cloud{position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke-linejoin:round}
  .cloud,#bubbleLabel{filter:url(#bubBoil)}
  #bubbleLabel{letter-spacing:3px}
  span,button{position:relative}b{display:block;letter-spacing:.04em;font-size:13px;margin-bottom:8px}
  button{flex:none;background:#f5efe0;width:48px;height:48px;border:2px solid #f5efe0;border-radius:50%;display:grid;place-items:center;font-size:30px;padding:0}
  .bubble button{position:absolute;right:26px;bottom:15px}
  button svg{width:24px;height:24px}
  ${nudgeStyle}
  #demo.introBox{height:auto;min-height:98px;justify-content:flex-start;overflow-wrap:anywhere}
  .introBox button{position:absolute;bottom:15px;right:26px}
  .introBox .cloud,.bubble .cloud{transform:scaleY(-1)}
  ${labDesign.css(id,v,'#demo',true)}
  </style><svg style="position:absolute;width:0;height:0">${boilFilter}</svg><div id=demo class="${id}">${body}${content}</div>`
  if(!dom.querySelector)return
  const noise=dom.querySelector('#bubBoilN'),box=dom.querySelector('#demo')
  const fit=()=>{
   const height=intro?box.offsetHeight:h
   if(intro){
    const svg=box.querySelector('.cloud')
    svg.setAttribute('viewBox','0 0 '+w+' '+height)
    svg.querySelector('path').setAttribute('d',bubbleD(w,height,true,false))
   }
   box.style.transform='scale('+Math.min(1,(stage.clientWidth-26)/w,(stage.clientHeight-26)/height)+')'
  }
  const resize=new ResizeObserver(fit);resize.observe(stage);fit()
  let seed=1
  const tick=matchMedia('(prefers-reduced-motion: reduce)').matches?0:setInterval(()=>noise.setAttribute('seed',seed=seed%7+1),111)
  let speech
  if(!idle){
   const line=box.querySelector(intro?'.t':'#bubbleText')
   speech=labDesign.typeSpeech(line,line.textContent,{
    delay:intro?v.typeDelay:delay,buttons:box.querySelectorAll('button')
   })
   fit()
  }
  return ()=>{speech?.cancel();clearInterval(tick);resize.disconnect()}
 }
 dom.innerHTML=`<style>
 :host{display:grid;place-content:center;place-items:center;position:relative;width:100%;height:100%;pointer-events:none}
 #demo{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;
 font:15px/1.35 ui-rounded,system-ui;color:#1a1a1a;padding:8px 14px;max-width:92%;text-align:center}
 #demo.panel{border:2px solid}
 #demo.icon{width:${id==='homeBtn'?56:id==='runKey'?46:68}px;height:auto;padding:0}
 svg{width:100%;display:block}
 .cloud{height:100%;position:absolute;inset:0;overflow:visible}
 span,button{position:relative}
 button{border:2px solid #f5efe0;border-radius:50%;width:38px;height:38px;font-size:28px}
 b{display:block;font-size:13px}
 #demo.bubble,#demo.introBox{width:280px;height:126px;padding:12px 22px 29px}
 #demo.mapBox{width:132px;padding:0}
 #demo.tasksBtn{width:56px;height:56px;border-radius:50%;font-weight:bold}
 #demo.gumCount{display:flex;align-items:center;gap:.55em;padding:0 .95em 0 .18em;height:3.28em;background:#221f1c;border-radius:2em .65em .65em 2em;line-height:1}
 #demo.gumCount i{width:3em;height:3em;background:/*GUM_ART*/ center/contain no-repeat}
 #demo.gumCount b{white-space:nowrap;font-weight:900}
 #demo.gumCount span{color:#fff9e9;white-space:nowrap}
 #demo.gumCount strong{font-size:1.85em;letter-spacing:-.045em;font-weight:900}
 #demo.gumCount small{font-size:.85em;font-weight:800}
 #demo.ropeCount{font-weight:bold;text-shadow:2px 2px #fff9eb}
 #demo.coinCount,#demo.dayClock,#demo.p2Timer{font-weight:bold}
 #demo.p2Timer,#demo.p2Choice{border-radius:16px}
 #demo.p2Choice,#demo.tasksPanel,#demo.invBig{display:block;text-align:left;padding:22px;width:280px}
 ${labDesign.css(id,v,'#demo',true)}
 </style><div id=demo class="${id} ${card.icon?'icon':''} ${v.radius!=null?'panel':''}">${sample}</div>`
}
