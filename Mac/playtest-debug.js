// Local development builds only. Keep aggregate playtest totals separate.
// Capture fixed game states, never touch coordinates, dialogue or player text.
window.installPlaytestDebug = function({menu,launch,shoeTools,profiles,setDeviceShoes,version}){
 const mobile=!!window.lacesDeviceFamily
 const key='laces.debug.v1', root=document.createElement('aside')
 root.id='lacesDebug'
 root.innerHTML=`<style>
 #lacesDebug{position:fixed;z-index:2147483646;top:max(6px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));pointer-events:auto;font:700 14px Nunito,system-ui;color:#fff9e9;touch-action:manipulation}
 #lacesDebug [hidden]{display:none!important}
 #lacesDebug button{appearance:none;cursor:pointer;border:0;border-radius:12px;background:#414941;color:inherit;font:inherit;min-height:44px;padding:0 12px;touch-action:manipulation}
 #lacesDebug .makeDefault{background:#fff9e9;color:#242b26;flex:1}
 #lacesDebug .makeDefault.saved{background:#bee7bf}
 #lacesDebug header button{padding:0 3px;min-width:44px;font-size:13px}
 #lacesDebug header strong{font-size:12px;min-width:0;overflow-wrap:anywhere}
 #lacesDebug .sound{min-width:46px;background:#414941;line-height:1.15}
 #lacesDebug .sound span{display:block;font-weight:800}
 #lacesDebug .sound[aria-checked=true]{background:#bee7bf;color:#242b26}
 #lacesDebug .flag{background:#ffcf3f;color:#211f1a;border:2px solid #211f1a}
 /* Size the actual hit boxes. The inventory dialog and expanded watch use
    their own layout. Keep the treehouse alignment at the original settings. */
 body{
  --pocket-home:var(--ui-side);
  --pocket-width:calc(var(--watch-width) * 214 / 228 * 64 / 55 * var(--pocket,1));
  /* Preserve 0–200% positions. Negative values move through the safe inset. */
  --pocket-safe:calc(env(safe-area-inset-left,0px) * (1 + min(0,var(--pocketEdge,1))));
  --watch-safe:calc(env(safe-area-inset-right,0px) * (1 + min(0,var(--watchEdge,1))));
  --pocket-left:max(var(--pocket-safe),calc(var(--pocket-home) * var(--pocketEdge,1)));
  --pocket-y:max(env(safe-area-inset-top,0px),calc(var(--ui-top) * var(--pocketTop,1)));
  --watch-y:max(env(safe-area-inset-top,0px),calc(var(--ui-top) * var(--watchTop,1)));
 }
 body.lacesDeviceDebug{--pocket-home:max(var(--ui-side),calc(env(safe-area-inset-left,0px) + 48px))}
 body #pocketButton{width:var(--pocket-width);left:var(--pocket-left);top:var(--pocket-y)}
 /* The outline starts at x=6 minus half its 2.37 stroke in the 64-unit SVG.
    Move just the drawing so the entire tap target stays on screen. */
 body #pocketButton>svg{translate:calc(100% * 4.815 / 64 * min(0,var(--pocketEdge,1))) 0}
 body:has(> #decorateHome:not([hidden])){
  --pocket-y:max(env(safe-area-inset-top,0px),calc((var(--ui-top) + var(--watch-width) * 140 / 228 - var(--pocket-width) * 30.5 / 64) * var(--pocketTop,1)))
 }
 body:has(> #decorateHome:not([hidden])) #pocketButton{top:var(--pocket-y);translate:none}
 #mapBox:not(.big){
  width:calc(var(--watch-width) * var(--watch,1));top:var(--watch-y);
  right:max(var(--watch-safe),calc(var(--ui-side) * var(--watchEdge,1)))
 }
 /* When there is no room on the left, park Debug beside the other edge. */
 body.lacesDeviceDebug #debugToggle{
  --flip:clamp(0px,calc((env(safe-area-inset-left,0px) + 44px - var(--pocket-left)) * 10000),calc(44px + var(--pocket-width)));
  position:fixed;left:max(env(safe-area-inset-left,0px),calc(var(--pocket-left) - 44px + var(--flip)));
  top:max(env(safe-area-inset-top,0px),calc(var(--pocket-y) + var(--pocket-width) * 30.5 / 64 - 22px));
  width:44px;height:44px;display:grid;place-items:center;padding:0;background:transparent;color:white
 }
 body.lacesDeviceDebug.opening #debugToggle{left:calc(var(--pocket-home) - 44px);top:var(--ui-top)}
 #debugToggle svg{display:block;width:32px;height:32px;pointer-events:none;background:#000;border-radius:50%}
 #debugToggle:active svg{transform:scale(.91)}
 #lacesDebug section{width:min(282px,100vw - 28px);max-height:calc(100dvh - 14px - env(safe-area-inset-bottom) - env(safe-area-inset-top));overflow:auto;overscroll-behavior:contain;background:#242b26f7;border-radius:18px;padding:10px 14px;touch-action:pan-y}
 #lacesDebug :is(header,footer,label){display:flex;align-items:center;justify-content:space-between;gap:6px}
 #lacesDebug output{color:#ffcf3f;font-variant-numeric:tabular-nums}
 #lacesDebug input{display:block;width:100%;height:38px;margin:0;accent-color:#ffcf3f;touch-action:none}
 #lacesDebug p{margin:5px 0;font-size:12px;line-height:1.25}
 #lacesDebug header{margin-bottom:6px}
 #lacesDebug footer button,#lacesDebug nav button{flex:1}
 #lacesDebug nav{display:flex;gap:4px;margin-bottom:8px}
 #lacesDebug nav button{padding:0 3px;font-size:12px;min-width:44px}
 #lacesDebug nav button:nth-child(2){flex:1.2}
 #lacesDebug[data-group=dialogue] .detail{display:none}
 #lacesDebug.tuningControls[data-group=pocket]{left:60%}
 #lacesDebug.tuningControls[data-group=watch]{left:40%}
 #lacesDebug nav button[aria-pressed=true]{background:#fff9e9;color:#242b26}
 #lacesDebug .controlPicker{display:flex;gap:4px;margin-bottom:4px}
 #lacesDebug .controlPicker button{flex:1;min-width:0;padding:0 2px;font-size:13px}
 #lacesDebug .controlPicker button[aria-pressed=true]{background:#ffcf3f;color:#211f1a}
 #lacesDebug.tuningControls[data-group=control]{left:max(28%,calc(141px + env(safe-area-inset-left,0px)))}
 #lacesDebug.tuningControls[data-group=control][data-control=joystick]{left:min(72%,calc(100% - 141px - env(safe-area-inset-right,0px)))}
 #lacesDebug[data-group=control] section{box-sizing:border-box}
 #lacesDebug[data-group=control] .detail{display:none}
 @media(max-height:440px){
  #lacesDebug[data-group=control] label{font-size:13px;line-height:15px}
  #lacesDebug .controlSliders input{height:28px}
  #lacesDebug[data-control=run] .runSliders input{height:24px}
  #lacesDebug[data-control=run][data-group=control] label{line-height:13px}
 }
 @media(max-height:360px){
  #lacesDebug[data-group=control] :is(header,nav,.controlPicker){margin-bottom:2px}
  #lacesDebug[data-group=control] label{font-size:12px;line-height:13px}
  #lacesDebug .controlSliders input{height:24px}
 }
 #lacesDebug.tuningControls{left:50%;translate:-50% 0}
 @media(max-width:600px){#lacesDebug nav button{font-size:11px}}
 @media(max-height:440px){#lacesDebug section{padding:6px 12px}#lacesDebug input{height:32px}#lacesDebug header,#lacesDebug nav{margin-bottom:3px}#lacesDebug p{margin:3px 0}}
 /* Keep the live dialogue visible below its controls on short phones. */
 @media (orientation:landscape) and (max-height:550px) and (min-width:550px){
  #lacesDebug[data-group=dialogue] section{
   display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;padding:6px 10px;
   width:min(700px,100vw - 2 * var(--ui-side));align-items:center
  }
  #lacesDebug[data-group=dialogue] :is(header,nav){margin:0}
  #lacesDebug .dialogueSliders{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);column-gap:14px}
  #lacesDebug .dialogueSliders label{grid-row:1;font-size:12px}
  #lacesDebug .dialogueSliders input{grid-row:2;height:30px;min-width:0}
  #lacesDebug[data-group=dialogue] .status{font-size:12px}
 }
 @media (orientation:landscape) and (max-height:380px) and (min-width:550px){
  #lacesDebug[data-group=dialogue] section{grid-template-columns:repeat(4,1fr);padding:4px 8px;column-gap:6px}
  #lacesDebug[data-group=dialogue] header{grid-column:1/3}
  #lacesDebug[data-group=dialogue] nav{grid-column:3/5}
  #lacesDebug .dialogueSliders{grid-column:1/4;column-gap:8px}
  #lacesDebug[data-group=dialogue] footer button{padding:0 3px;font-size:12px}
  #lacesDebug[data-group=dialogue] .status{position:absolute;width:1px;height:1px;overflow:hidden}
 }
 </style><button id="debugToggle" aria-label="Debug" title="Debug" aria-controls="debugPanel">
 <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
  <path d="M12 12a4 4 0 0 1 8 0zm-2 1.5h12V18a6 6 0 0 1-12 0z"/>
  <path d="m14 10-2-2.5m6 2.5 2-2.5M11 15l-3-3m13 3 3-3M8 17.5h3m10 0h3M11.5 20 8 23m12.5-3 3.5 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <path d="M16 16v8" stroke="black" stroke-width="1.6" stroke-linecap="round"/>
 </svg></button>
 <section id="debugPanel" aria-label="Debug" hidden>
 <header><strong>Debug · ${version}</strong><button class="makeDefault" hidden>Make Default</button><button class="sound" data-channel="music" role="switch" aria-label="Music" aria-checked="false">Music <span aria-hidden="true">Off</span></button><button class="sound" data-channel="sfx" role="switch" aria-label="SFX" aria-checked="false">SFX <span aria-hidden="true">Off</span></button><button class="done">Done</button></header>
 <nav aria-label="Debug settings"><button aria-pressed="true">View</button><button aria-pressed="false">Controls</button><button aria-pressed="false">Pocket</button><button aria-pressed="false">Watch</button><button aria-pressed="false" aria-label="Dialogue">Text</button></nav>
 <div class="viewSliders"></div>
 <div class="controlSliders" hidden>
  <div class="controlPicker" role="group" aria-label="Choose a control">
   <button data-control="joystick" aria-pressed="true">Joystick</button>
   <button data-control="jump" aria-pressed="false">Jump</button>
   <button data-control="run" aria-pressed="false">Run</button>
  </div>
  <div class="joystickSliders"></div><div class="jumpSliders" hidden></div><div class="runSliders" hidden></div>
 </div>
 <div class="pocketSliders" hidden></div><div class="watchSliders" hidden></div>
 <div class="dialogueSliders" hidden></div>
 <footer><button class="reset">Reset</button><button class="flag">Mark bug</button></footer>
 <p class="status" role="status"></p><p class="detail"></p></section>`
 const get=s=>root.querySelector(s),panel=get('section'),toggle=get('#debugToggle')
 if(mobile)document.body.classList.add('lacesDeviceDebug')
 document.body.append(root)
 for(const type of ['pointerdown','pointermove','pointerup','click','touchstart','touchmove','touchend','keydown','keyup','wheel'])
  root.addEventListener(type,e=>{if(e.key==='Escape')show(false);e.stopPropagation()})
 const saved=window.lacesDeviceSettings.normalize(profiles)
 // The dedicated record survives the rolling event log and clearing playtest
 // totals. Keep only the last explicit choice for this installation.
 const family=/^iPad/.test(window.lacesDeviceFamily)?'tablet':'phone'
 const defaultsKey='laces.defaults.v1',base={...saved[family]}
 const makeDefault=get('.makeDefault')
 // Both sets of controls reflect the current run. Neither channel is a device default.
 const soundSwitches=root.querySelectorAll('[data-channel]')
 function syncChannels(){
  const channels=window.gameSound.channels()
  for(const button of soundSwitches){
   const enabled=channels[button.dataset.channel]
   button.setAttribute('aria-checked',String(enabled))
   button.querySelector('span').textContent=enabled?'On':'Off'
  }
 }
 for(const button of soundSwitches)button.onclick=()=>{
  const channel=button.dataset.channel
  window.gameSound.setChannel(channel,!window.gameSound.channels()[channel])
  capture('sound')
 }
 window.addEventListener('laces-audio-change',syncChannels)
 syncChannels()
 if(mobile){
  get('header strong').hidden=true
  makeDefault.hidden=false
  try{
   const record=JSON.parse(localStorage.getItem(defaultsKey))
   if(record?.device===family){
    // Older devices stored only the original five settings.
    const chosen={...saved[family],...record.settings}
    const clean=window.lacesDeviceSettings.normalize({[family]:chosen})[family]
    if(Object.keys(clean).every(k=>clean[k]===chosen[k]))saved[family]=clean
   }
  }catch{} // Unavailable device storage still allows temporary adjustments.
 }
 function restoreLabel(){
  makeDefault.classList.remove('saved')
  makeDefault.textContent='Make Default'
 }
 let profile=null
 const values={},fields={}
 const tabs=root.querySelectorAll('nav button')
 const groups=['view','control','pocket','watch','dialogue']
 const choices=root.querySelectorAll('.controlPicker button')
 root.dataset.control='joystick'
 function positionControls(){
  const preview=!panel.hidden&&root.dataset.group==='control'&&root.dataset.control==='run'
  globalThis.positionPlayControls?.(values,preview)
 }
 window.addEventListener('resize',positionControls)
 for(const button of choices)button.onclick=()=>{
  root.dataset.control=button.dataset.control
  for(const item of choices){
   item.setAttribute('aria-pressed',String(item===button))
   get('.'+item.dataset.control+'Sliders').hidden=item!==button
  }
  panel.scrollTop=0
  positionControls()
 }
 function selectGroup(index){
  root.dataset.group=groups[index]
  root.classList.toggle('tuningControls',index!==0)
  tabs.forEach((tab,i)=>{
   get('.'+groups[i]+'Sliders').hidden=i!==index
   tab.setAttribute('aria-pressed',String(i===index))
  })
  restoreLabel()
  get('.status').textContent=groups[index]==='dialogue'?'Applies to this device’s speech bubbles.':index>=2?'Sides reach the screen at −100% and the safe area at 0%.':mobile?'Make Default saves all tabs.':'Reset restores this tab.'
  panel.scrollTop=0
  positionControls()
 }
 tabs.forEach((tab,i)=>tab.onclick=()=>selectGroup(i))
 function slider(name,title,min,max,value,apply,group='.viewSliders',step=5,unit='%'){
  const row=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
  input.type='range';input.min=min;input.max=max;input.step=step;input.id='debug-'+name
  row.htmlFor=input.id;row.append(title,out);get(group).append(row,input)
  function set(v){values[name]=v;input.value=v;out.value=v+unit;input.setAttribute('aria-valuetext',out.value)}
  set(value)
  input.oninput=()=>{
   restoreLabel();set(input.valueAsNumber);apply?.(values[name])
   if(root.dataset.group!=='view')positionControls()
   if(mobile)get('.status').textContent='Make Default saves all tabs.'
  }
  input.onchange=()=>capture('adjust')
  fields[name]=v=>{set(v);apply?.(v)}
  return set
 }
 slider('distance','Camera distance',70,170,100,v=>window.debugDistance=v/100)
 slider('height','Camera height',70,140,100,v=>window.debugHeight=v/100)
 const syncShoes=slider('shoes','High-top scale',70,150,window.shoeScalePercent,v=>shoeTools.apply({shoeScalePercent:v}))
 const offsets=[]
 for(const [id,label] of [['joystick','Joystick scale'],['jump','Jump button scale'],['run','Run speed']]){
  const group='.'+id+'Sliders'
  if(id==='run'){
   slider('runSpeed',label,100,250,150,v=>shoeRun.speed=v/100,group)
   slider('runOpacity','Inactive opacity',5,100,15,v=>document.documentElement.style.setProperty('--run-inactive-opacity',v/100),group)
  }
  else slider(id,label,75,150,100,v=>document.documentElement.style.setProperty('--'+id+'-scale',v/100),group)
  for(const [axis,title] of [['X','Left ↔ Right'],['Y','Down ↔ Up']]){
   offsets.push(id+axis)
   slider(id+axis,title,-100,100,0,null,group)
  }
 }
 const hudFields=[]
 for(const id of ['pocket','watch']){
  for(const [suffix,label] of [['','Size'],['Top','Top inset'],['Edge',id==='pocket'?'Left inset':'Right inset']]){
   const name=id+suffix
   hudFields.push(name)
   slider(name,label,suffix==='Edge'?-100:suffix?0:75,suffix?200:150,100,v=>document.documentElement.style.setProperty('--'+name,v/100),'.'+id+'Sliders')
  }
 }
 const dialogue=window.lacesDeviceSettings.controls.filter(({key})=>key.startsWith('dialogue'))
 const spacingVars={dialogueTop:'--dialogue-top',dialogueGap:'--dialogue-gap',dialogueLine:'--dialogue-line'}
 for(const {key:name,label:title,min,max,step,unit} of dialogue){
  slider(name,title.replace('Dialogue line spacing','Line spacing').replace('Speaker top inset','Top inset'),min,max,base[name],v=>{
   document.documentElement.style.setProperty(spacingVars[name],unit==='px'?v+'px':v/100)
  },'.dialogueSliders',step,unit)
 }
 function restoreDialogue(){
  const fallback=window.lacesDeviceSettings.defaults[innerHeight<=620?'phone':'tablet']
  for(const {key:name} of dialogue)fields[name](profile?.[name]??fallback[name])
 }
 function restoreControls(){
  fields.joystick(profile?.joystick??100)
  fields.jump(profile?.jump??100)
  fields.runSpeed(profile?.runSpeed??150)
  fields.runOpacity(profile?.runOpacity??15)
  for(const name of offsets)fields[name](profile?.[name]??0)
  positionControls()
 }
 function switchDevice(id){
  profile=id==='iphone'?saved.phone:id==='ipad'?saved.tablet:null
  restoreDialogue()
  for(const name of hudFields)fields[name](profile?.[name]??100)
  fields.distance(profile?.distance??100)
  fields.height(profile?.height??100)
  restoreControls()
  setDeviceShoes(profile?.shoes)
  syncShoes(window.shoeScalePercent)
 }
 if(mobile)switchDevice(family==='tablet'?'ipad':'iphone')
 let events=[],last='',lastSave=0,lastError=-Infinity
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))events=saved.slice(-80)}catch{}
 const round=v=>Math.round(v*100)/100
 function visible(el){
  if(!el||!el.getClientRects().length)return false
  const style=getComputedStyle(el)
  const r=el.getBoundingClientRect(),viewport=window.visualViewport
  const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0
  return style.visibility==='visible'&&style.opacity!=='0'&&r.right>x&&r.bottom>y&&
   r.left<x+(viewport?.width||innerWidth)&&r.top<y+(viewport?.height||innerHeight)
 }
 function capture(event){
  const intro=window.INTRO,ui=document.getElementById('ui')
  const mode={stage:intro?.stage,state,locked:!!intro?.lockInput,hold:!!intro?.hold,talking:talk!==null||!!intro?.inConversation?.(),
   hud:visible(ui),stick:visible(document.getElementById('shoeStick')),jump:visible(ui?.querySelector('[data-k="J"]')),watch:!!document.querySelector('#mapBox.big'),
   dashboard:!!window.playtestDashboard?.isOpen(),ride:window.WARDROBE?.ride?.kind||null,
   zoom:round(cam.zoom),fov:round(cam.fov),pageZoom:round(window.visualViewport?.scale||1)}
  const {music,sfx}=window.gameSound.channels()
  Object.assign(mode,{music,sfx,sound:music||sfx})
  const sig=JSON.stringify(mode),now=Date.now()
  if(!panel.hidden)get('.detail').textContent=[mobile?version:null,mode.stage,mode.hud?'HUD visible':'HUD hidden',mode.zoom+'× camera',mode.pageZoom+'× page'].filter(Boolean).join(' · ')
  if(event==='state'&&(sig===last||now-lastSave<1000))return
  last=sig;lastSave=now
  const {jump:jumpScale,joystick:joystickScale,watch:watchScale,...view}=values
  const entry={at:now,version,event,...mode,pitch:round(lookPitch),range:round(Math.hypot(cam.position.x-P.x,cam.position.y-P.y,cam.position.z-P.z)),...view,jumpScale,joystickScale,watchScale,shoes:window.shoeScalePercent}
  events.push(entry)
  // Keep the last two marks and the events immediately preceding each.
  const keep=new Set()
  events.map((e,i)=>e?.event==='bug'?i:-1).filter(i=>i>=0).slice(-2).forEach(i=>{
   for(let j=Math.max(0,i-8);j<=i;j++)keep.add(j)
  })
  events=events.filter((_,i)=>keep.has(i)||i>=events.length-60)
  try{localStorage.setItem(key,JSON.stringify(events));return true}catch{return false}
 }
 function show(on){
  panel.hidden=!on;toggle.hidden=on||!mobile
  if(!on)selectGroup(0)
  if(on){positionControls();syncShoes(window.shoeScalePercent);get('.status').textContent=mobile?'Make Default saves all tabs.':'Follow camera only · Marks stay on device.';capture('open')}
 }
 if(!mobile){
  toggle.hidden=true
  const button=document.createElement('button')
  button.className='go';button.textContent='Debug';button.onclick=()=>{menu.close();show(true)}
  launch.append(button)
 }
 toggle.onclick=()=>show(true);get('.done').onclick=()=>show(false)
 if(mobile)makeDefault.onclick=()=>{
  const settings={...values,shoes:window.shoeScalePercent}
  const record={at:Date.now(),version,device:family,base,settings}
  try{
   localStorage.setItem(defaultsKey,JSON.stringify(record))
  }catch{
   restoreLabel()
   makeDefault.textContent='Save failed · Retry'
   get('.status').textContent='Could not save. Previous defaults kept.'
   return
  }
  profile=saved[family]=settings
  capture('makeDefault')
  makeDefault.classList.add('saved')
  makeDefault.textContent='Saved ✓'
  get('.status').textContent='All tabs saved for the next playtest read.'
 }
 get('.reset').onclick=()=>{
  restoreLabel()
  const group=root.dataset.group
  if(group==='pocket'||group==='watch'){
   for(const name of hudFields)if(name.startsWith(group))fields[name](profile?.[name]??100)
   capture('reset');get('.status').textContent=group==='pocket'?'Pocket restored.':'Watch restored.'
   return
  }
  if(group==='dialogue'){
   restoreDialogue()
   capture('reset');get('.status').textContent='Dialogue spacing restored.'
   return
  }
  const controls=group==='control'
  if(controls)restoreControls()
  else for(const name of ['distance','height','shoes'])fields[name](profile?.[name]??100)
  if(!controls&&(state==='play'||state==='near')&&talk===null&&!window.INTRO?.lockInput&&!window.INTRO?.hold){
   lookPitch=lookYaw=tiltKey=0;shoeView.returning=false
  }
  capture('reset');get('.status').textContent=controls?'Controls restored.':'Camera and shoes restored.'
 }
 get('.flag').onclick=()=>{get('.status').textContent=capture('bug')?'Bug marked on this device.':'Could not save mark.'}
 window.addEventListener('laces-clear-playtest',()=>{events=[];localStorage.removeItem(key);last=''})
 if(mobile){
  setInterval(()=>{if(!document.hidden)capture('state')},500)
  for(const type of ['error','unhandledrejection','laces-diagnostic'])window.addEventListener(type,e=>{
   const now=Date.now()
   if(now-lastError<1000)return
   lastError=now;capture(type==='laces-diagnostic'?e.detail?.type:type)
  })
  document.addEventListener('visibilitychange',()=>capture(document.hidden?'background':'resume'))
  window.markLacesBug=()=>capture('bug');capture('start')
 }
 return switchDevice
}
