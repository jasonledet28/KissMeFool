// Local development builds only. Keep aggregate playtest totals separate.
// Capture fixed game states, never touch coordinates, dialogue or player text.
window.installPlaytestDebug = function({menu,launch,shoeTools,settings,version}){
 const mobile=!!window.lacesDeviceFamily
 const key='laces.debug.v1', root=document.createElement('aside')
 root.id='lacesDebug'
 root.innerHTML=`<style>
 #lacesDebug{position:fixed;z-index:2147483646;top:max(6px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));pointer-events:auto;font:700 14px Nunito,system-ui;color:#fff9e9;touch-action:manipulation}
 #lacesDebug [hidden]{display:none!important}
 #lacesDebug button{appearance:none;cursor:pointer;border:0;border-radius:12px;background:#414941;color:inherit;font:inherit;min-height:44px;padding:0 12px;touch-action:manipulation}
 #lacesDebug #debugToggle,#lacesDebug .flag{background:#ffcf3f;color:#211f1a;border:2px solid #211f1a}
 #lacesDebug #debugToggle{position:fixed;left:max(12px,env(safe-area-inset-left));top:calc(max(42px,env(safe-area-inset-top)) + 50px)}
 #lacesDebug section{width:min(260px,43vw);max-height:calc(100dvh - 14px - env(safe-area-inset-bottom) - env(safe-area-inset-top));overflow:auto;overscroll-behavior:contain;background:#242b26f7;border-radius:18px;padding:10px 14px;touch-action:pan-y}
 #lacesDebug :is(header,footer,label){display:flex;align-items:center;justify-content:space-between;gap:6px}
 #lacesDebug output{color:#ffcf3f;font-variant-numeric:tabular-nums}
 #lacesDebug input{display:block;width:100%;height:38px;margin:0;accent-color:#ffcf3f;touch-action:none}
 #lacesDebug p{margin:5px 0;font-size:12px;line-height:1.25}
 #lacesDebug header{margin-bottom:6px}
 #lacesDebug footer button{flex:1}
 </style><button id="debugToggle" aria-controls="debugPanel">Debug</button>
 <section id="debugPanel" aria-label="Debug" hidden>
 <header><strong>Debug · ${version}</strong><button class="done">Done</button></header>
 <div></div><footer><button class="reset">Reset</button><button class="flag">Mark bug</button></footer>
 <p class="status" role="status"></p><p class="detail"></p></section>`
 const get=s=>root.querySelector(s),panel=get('section'),toggle=get('#debugToggle')
 document.body.append(root)
 for(const type of ['pointerdown','pointermove','pointerup','click','touchstart','touchmove','touchend','keydown','keyup','wheel'])
  root.addEventListener(type,e=>{if(e.key==='Escape')show(false);e.stopPropagation()})
 const values={},fields=[]
 function slider(name,title,min,max,value,apply){
  const row=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
  input.type='range';input.min=min;input.max=max;input.step=5;input.id='debug-'+name
  row.htmlFor=input.id;row.append(title,out);get('div').append(row,input)
  function set(v){values[name]=v;input.value=v;out.value=v+'%';input.setAttribute('aria-valuetext',out.value)}
  set(value)
  input.oninput=()=>{set(input.valueAsNumber);apply(values[name])}
  input.onchange=()=>capture('adjust')
  fields.push(v=>{set(v);apply(v)})
  return set
 }
 slider('distance','Camera distance',70,170,100,v=>window.debugDistance=v/100)
 slider('height','Camera height',70,140,100,v=>window.debugHeight=v/100)
 const syncShoes=slider('shoes','High-top scale',70,150,settings.shoeScalePercent,v=>shoeTools.apply({shoeScalePercent:v}))
 let events=[],last='',lastSave=0,lastError=-Infinity
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))events=saved.slice(-80)}catch{}
 const round=v=>Math.round(v*100)/100
 function visible(el){
  if(!el||!el.getClientRects().length)return false
  const style=getComputedStyle(el)
  return style.visibility==='visible'&&style.opacity!=='0'
 }
 function capture(event){
  const intro=window.INTRO,ui=document.getElementById('ui')
  const mode={stage:intro?.stage,state,locked:!!intro?.lockInput,hold:!!intro?.hold,talking:talk!==null||!!intro?.inConversation?.(),
   hud:visible(ui),jump:visible(ui?.querySelector('[data-k="J"]')),watch:!!document.querySelector('#mapBox.big'),
   dashboard:!!window.playtestDashboard?.isOpen(),ride:window.WARDROBE?.ride?.kind||null,
   zoom:round(cam.zoom),fov:round(cam.fov),pageZoom:round(window.visualViewport?.scale||1)}
  const sig=JSON.stringify(mode),now=Date.now()
  if(!panel.hidden)get('.detail').textContent=[mode.stage,mode.hud?'HUD visible':'HUD hidden',mode.zoom+'× camera',mode.pageZoom+'× page'].join(' · ')
  if(event==='state'&&(sig===last||now-lastSave<1000))return
  last=sig;lastSave=now
  const entry={at:now,version,event,...mode,pitch:round(lookPitch),range:round(Math.hypot(cam.position.x-P.x,cam.position.y-P.y,cam.position.z-P.z)),...values,shoes:settings.shoeScalePercent}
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
  if(on){syncShoes(settings.shoeScalePercent);get('.status').textContent='Follow camera only · Marks stay on device.';capture('open')}
 }
 if(!mobile){
  toggle.hidden=true
  const button=document.createElement('button')
  button.className='go';button.textContent='Debug';button.onclick=()=>{menu.close();show(true)}
  launch.append(button)
 }
 toggle.onclick=()=>show(true);get('.done').onclick=()=>show(false)
 get('.reset').onclick=()=>{
  fields.forEach(set=>set(100))
  if((state==='play'||state==='near')&&talk===null&&!window.INTRO?.lockInput&&!window.INTRO?.hold){
   lookPitch=lookYaw=tiltKey=0;shoeView.returning=false
  }
  capture('reset');get('.status').textContent='Defaults restored. Story shots stay scripted.'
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
}
