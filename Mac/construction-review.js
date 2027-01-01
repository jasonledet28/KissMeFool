// Asset Library runs a local clock. It never enters a mission or touches saves.
let leaveConstruction=null
function stopConstructionReview(){
 stopEffectFeedback()
 leaveConstruction?.()
 leaveConstruction=null
}
function constructionShelf(){
 return `<style>
 #buildFX{display:grid;grid-template-columns:minmax(0,1fr) minmax(176px,23%);gap:18px;align-items:start}
 #buildFX h2{margin:0 0 10px;font-size:18px}
 #buildFX h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;margin:18px 0 6px}
 #buildFX canvas{display:block;width:100%;height:clamp(210px,48vh,620px);border-radius:14px;background:linear-gradient(#a6c3bb,#efdfbd);cursor:grab;touch-action:none}
 #buildFX canvas:active{cursor:grabbing}
 #buildFX aside button{display:block;width:100%;text-align:left;margin:5px 0;padding:9px 11px}
 #buildFX button[aria-pressed=true]{color:white;background:var(--studio-forest)}
 #buildFX footer{display:flex;align-items:center;gap:9px;margin:10px 0;flex-wrap:wrap}
 #buildFX input{flex:1;min-width:80px;accent-color:var(--studio-forest)}
 #buildFX output{font-size:12px;font-variant-numeric:tabular-nums}
 #buildFX small{font-size:12px;line-height:1.45}
 @media(max-height:650px){
  #buildFX aside button{padding:4px 8px;margin:2px 0}
  #buildFX h3{margin:9px 0 4px}
  #buildFX>div{display:flex;flex-direction:column}
  #buildFX h2{margin-bottom:3px}
  #buildFX footer{order:1;margin:3px 0 7px}
  #buildFX canvas{order:2;height:clamp(165px,37vh,240px)}
  #buildFX small{order:3}
 }
 @media(max-width:740px){#buildFX{grid-template-columns:1fr;gap:8px}#buildFX aside button{width:auto;display:inline-block;margin-right:4px}#buildFX h3{margin-top:6px}}
 </style>
 <div id="buildFX"><div>
 <h2 id="fxTitle">${pigeonRepairPreset.name}</h2>
 <canvas id="fxView" aria-label="Construction effects preview"></canvas>
 <footer><button id="fxPlay" class="primary">Play</button><button id="fxReplay">Replay</button>
 <input id="fxTime" type="range" min="0" step=".01" aria-label="Preview time"><output id="fxClock"></output></footer>
 <small id="fxHelp">Drag to rotate · Double-click to reset</small>
 </div><aside>
 <h2>Construction kit</h2>
 <h3>Preset</h3><button data-fx="preset">${pigeonRepairPreset.name}</button>
 <h3>Parts</h3><button data-fx="gum">Gum toss</button><button data-fx="hammer">Claw hammer</button>
 <button data-fx="smoke">Dust cloud</button><button data-fx="chips">Wood chips</button>
 <button data-fx="marks">Impact marks</button>
 <small>Preview the effects on their own. Pigeon performs the repair in Playtest.</small>
 </aside></div>`
}
function bindConstructionReview(){
 stopConstructionReview()
 const T=window.THREE,canvas=get('fxView'),slider=get('fxTime'),play=get('fxPlay')
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
 catch{get('fxHelp').textContent='3D preview unavailable. Reopen Studio to retry.';return}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,30)
 const {shadows,prefs}=reviewLighting(T),preset=pigeonRepairPreset
 const fx=constructionKit(T,preset,shadows),nest=constructionNest(T,{x:0,y:0,z:0},shadows)
 const gum=constructionGum(T,shadows)
 scene.add(nest,fx.root,gum.root);fx.root.position.y=.46
 const choices=get('buildFX').querySelectorAll('[data-fx]')
 let time=0,layer='preset',poster=true,yaw=0,pitch=.15,drag,request=0,last=0
 const {catchAt}=preset
 function render(){
  const full=layer==='preset',u=Math.min(1,time/catchAt),q=u*u*(3-2*u)
  nest.visible=full
  nest.geometry.setDrawRange(0,time<fx.finishAt?nest.userData.bare:nest.geometry.attributes.position.count)
  gum.root.visible=(full||layer==='gum')&&time<catchAt
  if(gum.root.visible)gum.update(q)
  gum.root.position.set(-1.18*(1-q),-.47+q*.93+4*q*(1-q)*.66,.56)
  cam.position.set(6*Math.sin(yaw)*Math.cos(pitch),.46+6*Math.sin(pitch),6*Math.cos(yaw)*Math.cos(pitch))
  cam.lookAt(0,.46,0)
  fx.marks.quaternion.copy(cam.quaternion)
  fx.sample(time,layer)
  renderer.render(scene,cam)
  slider.value=time
  get('fxClock').textContent=(time-Number(slider.min)).toFixed(2)+' / '+(slider.max-slider.min).toFixed(2)+' s'
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
  renderer.setSize(w,h,false)
  const scale=Math.max(1.36/h,1.52/w)
  cam.left=-(cam.right=w*scale);cam.bottom=-(cam.top=h*scale)
  cam.updateProjectionMatrix();render()
 }
 function pause(){
  cancelAnimationFrame(request);request=0;play.textContent='Play'
 }
 function step(now){
  time=Math.min(+slider.max,time+(now-last)/1000);last=now;render()
  if(time>=+slider.max)pause()
  else request=requestAnimationFrame(step)
 }
 function run(){
  pause()
  if(poster||time>=+slider.max)time=+slider.min
  poster=false
  play.textContent='Pause';last=performance.now();request=requestAnimationFrame(step)
 }
 function select(button){
  pause();layer=button.dataset.fx
  for(const b of choices)b.setAttribute('aria-pressed',String(button===b))
  get('fxTitle').textContent=button.textContent
  slider.min=layer==='preset'||layer==='gum'?0:catchAt
  slider.max=layer==='gum'?catchAt:layer==='preset'?fx.duration:fx.finishAt+(layer==='hammer'?.795:1.12)
  poster=true;time=layer==='gum'?.52:catchAt+.43
  const saved=effectFeedback('Construction',layer,get('buildFX'),i=>select(choices[i]),()=>({time,yaw,pitch}),pause)
  if(saved&&Number.isFinite(saved.time)){
   time=Math.max(+slider.min,Math.min(+slider.max,saved.time));poster=false
   yaw=saved.yaw||0;pitch=saved.pitch??.15
  }
  render()
 }
 choices.forEach(b=>b.onclick=()=>select(b))
 play.onclick=()=>request?pause():run()
 get('fxReplay').onclick=()=>{time=+slider.min;run()}
 slider.oninput=()=>{pause();poster=false;time=+slider.value;render()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(drag[0]-e.clientX)*.013
  pitch=Math.max(-.95,Math.min(1.2,drag[3]+(e.clientY-drag[1])*.011));render()
 }
 canvas.ondblclick=()=>{yaw=0;pitch=.15;render()}
 get('fxHelp').textContent+=' · World shadow '+(prefs.worldShadow??50)+'%'
 const observer=new ResizeObserver(resize);observer.observe(canvas)
 leaveConstruction=()=>{
  pause();observer.disconnect();fx.dispose()
  nest.geometry.dispose();nest.material.dispose()
  gum.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 select(Array.from(choices).find(b=>b.dataset.fx===effectReturn?.key)||choices[0]);resize()
}
