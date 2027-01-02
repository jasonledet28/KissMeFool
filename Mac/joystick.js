// The stick shares the keyboard input path, including wearer and lesson locks.
const shoeStick=(()=>{
 const root=document.documentElement
 const touch=!!(globalThis.navigator?.maxTouchPoints||globalThis.matchMedia?.('(any-pointer: coarse)').matches||globalThis.location?.search?.includes('touch=1'))
 const pad=document.createElement('span'),style=document.createElement('style')
 pad.id='shoeStick';pad.setAttribute('role','group');pad.setAttribute('aria-label','Joystick. Push up to walk, down to back up, left or right to turn.')
 pad.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true">
 <path class="rim" d="M60 5C91 4 115 29 115 59S92 115 61 115 5 92 5 61 29 6 60 5Z"/>
 <path class="ticks" d="M53 20L60 14 67 20 M53 100L60 106 67 100 M20 53L14 60 20 67 M100 53L106 60 100 67"/>
 <g class="cap"><g class="thumb"><path d="M60 39C73 38 82 49 81 60S73 81 60 81 38 72 39 59 48 40 60 39Z"/>
 <g class="smile"><path d="M50 62Q59 77 70 61M55 54L55 57M65 54L65 57"/></g></g></g></svg>`
 style.textContent=`
 #shoeStick{display:none}
 #ui #shoeRun.placementPreview{transition:none;pointer-events:none}
 html:not(.stickMode) #ui button[data-k=J]{width:max(44px,calc(var(--phone-key,68px) * var(--jump-scale,1)));height:max(44px,calc(var(--phone-key,68px) * var(--jump-scale,1)))}
 html.stickMode #ui{align-items:flex-end;bottom:var(--ui-bottom);padding-inline:var(--ui-side)}
 html.stickMode #ui button:not([data-k=J]){display:none}
 html.stickMode{--jump-size:calc(clamp(68px,12vmin,86px) * var(--jump-scale,1));--jump-gap:12px}
 html.stickMode #ui button[data-k=J]{width:var(--jump-size);height:var(--jump-size);margin-bottom:var(--jump-gap);opacity:.7}
 html.stickMode #ui button[data-k=J]:active{opacity:1}
 html.stickMode #shoeStick{display:block;width:calc(clamp(118px,23vmin,158px) * var(--joystick-scale,1));aspect-ratio:1;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;opacity:.52;transition:opacity .18s}
 #shoeStick svg{width:100%;height:100%;pointer-events:none;overflow:visible;stroke-linejoin:round;stroke-linecap:round}
 html.stickMode #shoeStick.held{opacity:.76;cursor:grabbing}
 #shoeStick .rim{fill:none;stroke:#211f1a;stroke-opacity:.61;stroke-width:2}
 #shoeStick .ticks{display:none;opacity:.48;stroke:#fffbed;stroke-width:3.6;fill:none}
 #shoeStick .cap{fill:#211f1a;fill-opacity:.51;stroke:#fffbed;stroke-opacity:.45;stroke-width:1.4;transition:transform .13s}
 #shoeStick.held .cap{transition:none}
 #shoeStick .thumb{transform-origin:60px 60px;transition:transform .15s ease-out}
 #shoeStick.held .thumb{transform:scale(1.3);transition:transform .16s cubic-bezier(.22,1.65,.44,1)}
 #shoeStick.held .ticks{opacity:.4}
 #shoeStick.held[data-art=B] .rim{fill-opacity:.17}
 @media(prefers-reduced-motion:reduce){#shoeStick .thumb,#shoeStick.held .thumb,#shoeStick .cap{transition:none}}
 #shoeStick .smile{display:none}
 #shoeStick[data-art=B] .rim{fill:#211f1a;fill-opacity:.25;stroke:none}
 #shoeStick[data-art=B] .ticks{display:block}
 #shoeStick[data-art=C] .rim{stroke-dasharray:5 5}
 #shoeStick[data-art=C] .cap{fill:#ffd242;fill-opacity:.84;stroke:#241d18;stroke-opacity:.65}
 html.stickMode .previewDock{bottom:var(--ui-bottom)!important}
 html.stickMode .previewExit{font-size:11px!important;padding:7px 9px!important}
 html.stickMode .previewDock :is(#gameToolsButton,#tasksBtn,.devicePreview){width:34px}
 html.stickMode .previewDock #gameToolsButton svg{width:20px}
 @media(max-width:470px){html.stickMode .previewDock{left:calc(50% + 25px)!important}}
 @media(max-width:410px){
  html.stickMode .previewDock{gap:4px!important}
  html.stickMode .previewDock :is(#gameToolsButton,#tasksBtn,.devicePreview){width:30px}
  html.stickMode .previewExit{padding-inline:5px!important}
 }
 @media(max-width:520px){html.stickMode .previewDock{bottom:calc(150px + var(--ui-bottom))!important;left:50%!important}}
 @media(max-height:420px) and (min-width:521px) and (max-width:799px){
  html.stickMode body:not(.opening):not(.lending):not(.bloomRace):not(:has(#introBox[style*="display: block"],#mHud[style*="display: block"])) .previewDock{bottom:auto!important;top:var(--ui-top)}
 }
 #shoeStick[data-art=C] .smile{display:block;fill:none;stroke:#241d18;stroke-width:3;stroke-opacity:.9}
 @media(max-width:600px){
  html.stickMode #introBox{width:var(--ui-width)!important;min-width:0;padding-inline:21px!important;padding-bottom:26px!important}
 }
 @media(max-height:520px){
  html.stickMode #introBox{width:min(430px,calc(100vw - 332px))!important;padding-inline:22px!important;padding-bottom:15px!important}
 }
 html.stickMode body.opening #introBox{width:min(480px,var(--ui-width))!important}
 `
 document.head.appendChild(style)
 document.querySelector('#ui div').appendChild(pad)
 // Move the actual hit targets independently. Run is a sibling of Jump.
 // Measure after layout so device rotation, scale and safe insets are included.
 let layoutFrame=0,controls
 globalThis.positionPlayControls=(values,preview=false)=>{
  const jump=document.querySelector('#ui [data-k=J]'),run=document.getElementById('shoeRun')
  if(!jump||!run)return
  run.classList.toggle('placementPreview',preview)
  if(!controls){
   controls={joystick:pad,jump,run}
   // The HUD may be display:none during startup or a story. Retry when it returns.
   if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(()=>globalThis.positionPlayControls(values,run.classList.contains('placementPreview')))
    for(const el of Object.values(controls))observer.observe(el)
   }
  }
  if(layoutFrame)return
  layoutFrame=requestAnimationFrame(()=>{
   layoutFrame=0
   for(const el of Object.values(controls))el.style.translate=''
   if(!Object.keys(controls).some(k=>values[k+'X']||values[k+'Y']))return
   const width=innerWidth,height=innerHeight,reach=Math.min(width*.28,height*.42)
   const bottomOf=selector=>document.querySelector(selector)?.getBoundingClientRect().bottom||0
   const pocket=bottomOf('#pocketButton'),watch=bottomOf('#mapBox:not(.big)')
   const boxes={}
   for(const [name,el] of Object.entries(controls)){
    const r=el.getBoundingClientRect()
    if(!r.width)continue
    const x=r.left+r.width/2,y=r.top+r.height/2,stick=name==='joystick'
    const radius=Math.max(22,r.width/2),mid=width/2
    const left=stick?radius:mid+radius+2,right=stick?mid-radius-2:width-radius
    const halfHeight=Math.max(22,r.height/2)
    const top=(stick?pocket:watch)+5+halfHeight+(name==='run'?r.width*.3:0)
    const bottom=height-halfHeight
    const dx=(values[name+'X']||0)/100,dy=(values[name+'Y']||0)/100
    const cx=x+dx*Math.min(reach,Math.max(0,dx<0?x-left:right-x))
    const cy=y-dy*Math.min(reach,Math.max(0,dy<0?bottom-y:y-top))
    boxes[name]={el,x,y,radius,left,right,top,bottom,cx,cy}
   }
   const a=boxes.jump,b=boxes.run
   if(a&&b){
    // Find the nearest accessible Run position when the two discs would overlap.
    const gap=a.radius+b.radius+5
    if(Math.hypot(a.cx-b.cx,a.cy-b.cy)<gap){
     let best=Infinity,bx=b.cx,by=b.cy
     for(let i=0;i<72;i++){
      const t=i*Math.PI/36,x=a.cx+gap*Math.cos(t),y=a.cy+gap*Math.sin(t)
      if(x<b.left||x>b.right||y<b.top||y>b.bottom)continue
      const d=(x-b.cx)**2+(y-b.cy)**2
      if(d<best){best=d;bx=x;by=y}
     }
     b.cx=bx;b.cy=by
    }
   }
   for(const {el,x,y,cx,cy} of Object.values(boxes)){
    el.style.translate=(cx-x)+'px '+(cy-y)+'px'
   }
  })
 }
 const knob=pad.querySelector('.cap'),digital=new Set()
 let pointer=null,dx=0,dy=0,active=false,upHeld=false
 const hints={walk:'Push the joystick up to walk.',back:'Pull the joystick down to back up.',jump:'Tap the jump button on the right.',look:'Move the joystick left or right, or drag the screen.'}
 function hint(id,c){
  return active&&hints[id]&&c.hint===dialogueBook[id].cards.at(-1).hint?hints[id]:c.hint
 }
 function release(e){
  if(pointer===null||e?.pointerId!=null&&pointer!==e.pointerId)return
  pointer=null;dx=dy=0;upHeld=false
  for(const k of ['L','R','F','B'])inp[k]=digital.has(k)
  pad.classList.remove('held');knob.removeAttribute('transform')
 }
 function move(e){
  if(pointer!==e.pointerId)return
  const b=pad.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*120-60,y=(e.clientY-b.top)/b.height*120-60
  const d=Math.hypot(x,y),t=Math.min(1,29/(d||1))
  knob.setAttribute('transform','translate('+x*t+' '+y*t+')')
  // Ignore thumb drift. Give straight travel a generous channel.
  const axis=n=>Math.sign(n)*clamp((Math.abs(n)-.22)/.78,0,1)
  dx=axis(x/Math.max(35,d));dy=axis(y/Math.max(35,d))
  inp.L=dx<0;inp.R=dx>0;inp.F=dy<0;inp.B=dy>0
  // Require a return to the neutral channel before another upward flick.
  // Small pressure changes on a held throttle must not count as a trick.
  const upPressed=dy<-.2&&!upHeld
  upHeld=upPressed||upHeld&&dy<0
  if(typeof rememberSkateDirection==='function')rememberSkateDirection(upPressed)
 }
 pad.addEventListener('pointerdown',e=>{
  if(!active||pointer!==null||e.button!==0)return
  e.preventDefault();e.stopPropagation()
  if(state==='title'||state==='end'){begin();return}
  pointer=e.pointerId;pad.setPointerCapture(pointer);pad.classList.add('held');move(e)
 })
 pad.addEventListener('pointermove',move)
 for(const name of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(name,release)
 for(const name of ['blur','resize','pagehide'])addEventListener(name,()=>{digital.clear();release()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){digital.clear();release()}})
 function choose(value){
  release();active=value!=='auto'||touch
  pad.dataset.art=value==='auto'?'B':value
  root.classList.toggle('stickMode',active)
 }
 choose('B')
 return {hint,choose,release,digital,get art(){return pad.dataset.art},weight:k=>pointer===null||digital.has(k)?1:Math.abs(k==='L'||k==='R'?dx:dy)}
})()
