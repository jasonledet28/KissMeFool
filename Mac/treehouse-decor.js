// Live room editor. The walking room owns committed meshes. Only draft stands
// and their floor guide are temporary. Use the game's WebGL context throughout.
const treehouseDecor=(()=>{
 const T=THREE,O=INTERIOR.O
 const chair=document.createElement('button'),panel=document.createElement('dialog')
 chair.id='decorateHome'
 chair.hidden=true
 chair.setAttribute('aria-label','Decorate treehouse')
 chair.innerHTML=decorateChairArt
 panel.id='decorateRoom'
 panel.setAttribute('aria-label','Decorate treehouse')
 // Share the hand-drawn shape and line boil without the close button's rim.
 const face=document.querySelector('#mapClose svg path').getAttribute('d')
 const checkmark=document.querySelector('#bubbleClose svg')
 const controls=(()=>{
  const arrow='M31.5 34.2C22 41 10.5 34.4 11.4 23.3C12.1 11 29.5 6.9 34.7 21M26.5 18.4L35 22L36.8 13.8'
  const turn=id=>`<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
   <defs><mask id="${id}">
    <rect width="48" height="48" fill="white"/>
    <path d="${arrow}" stroke="black" stroke-width="5.2" fill="none"/>
   </mask></defs>
   <circle cx="24" cy="24" r="22.5" fill="#292725" mask="url(#${id})"/>
  </svg>`
  return {
   done:`<svg class="gameCloseArt" viewBox="2 2 44 44" aria-hidden="true"><path d="${face}"/>
    <g transform="translate(6 6) scale(1.125)">${checkmark.querySelector('path').outerHTML}</g>
   </svg>`,
   turn,
   away:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" fill="#fff9e9" stroke="#261f1b" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
  <path d="M17.6 11.2C17.3 4 17.7 3.4 23.5 3.2 29.3 3 30 3.8 30.3 11Z"/>
  <path d="M8 14.2Q8.6 26 10.3 40.4C10.7 44.2 12.6 44.8 23.7 44.9 35.7 45 37.1 44 37.6 40.1Q39.2 27.3 40 13.9Z"/>
  <path fill="#efdfbf" stroke="none" d="M10.1 16 38 15.8 37.4 22Q25 20.4 10.4 21.7Z"/>
  <path d="M4 15.8C4 11.5 6.4 9.9 10.8 9.6Q23.7 8.4 36.6 9.2C41.3 9.5 43.9 11.2 44 15.7Q44.1 17.1 42.2 17Q24 16.5 5.7 17.4 3.9 17.4 4 15.8Z"/>
  <path fill="none" stroke-width="2.7" d="M16.6 24Q17 31 17.7 37.4M24 23.7 24.1 38.1M31.5 23.8Q31.1 31 30.5 37.2"/>
</svg>`,
   prizes:'<svg aria-hidden="true" viewBox="0 0 66 48" fill="none" stroke="#352735" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M33 2V12M29 11C15 16 14 27 22 33M37 11C50 16 52 27 44 33"/>'+
    '<path fill="#82dfbd" d="M26 8Q33 6.5 40 8V15Q35 16.5 26 15Z"/>'+
    '<path fill="#ffd35b" d="M33 18L38 27L48 29L41 36L42 46L33 41L24 45L25 35L18 28L28 27Z"/>'+
    '<path stroke="#ef5948" d="M8 21L11 23M10 31L5 32M56 19L60 16M56 28L61 29"/></svg>'
  }
 })()

 panel.innerHTML=`<style>
 /* Keep the same cutout controls readable over the dark exterior. */
 #ui button.overCharcoal svg>circle,#decorateRoom footer.overCharcoal svg>circle{fill:#fffbed}
 #ui #shoeStick.overCharcoal[data-art=B] .rim{fill:#fffbed;fill-opacity:.34}
 #ui #shoeStick.overCharcoal[data-art=B] .ticks{opacity:.9}
 #ui #shoeStick.overCharcoal[data-art=B] .cap{stroke-opacity:.85}
 /* The watch face sits at y=140 in its 228-wide viewBox. Pocket's
    outline spans y=5 to 56 of 64. Align the drawings in Walk only. */
 body:has(> #decorateHome:not([hidden])){--decor-row-y:calc(var(--ui-top) + var(--watch-width) * 140 / 228)}
 body:has(> #decorateHome:not([hidden])) #pocketButton{top:var(--decor-row-y);translate:0 calc(-100% * 30.5 / 64)}
 #decorateHome{position:fixed;z-index:35;left:50%;transform:translateX(-50%);top:calc(var(--decor-row-y) - var(--ui-button-primary) / 2);width:var(--ui-button-primary);height:var(--ui-button-primary);cursor:pointer;background:none;border:0;padding:0;touch-action:manipulation}
 body:has(#watchTask:not([hidden]),.taskAlert:not([hidden]),#gumCount[style*="display: flex"],#mHud[style*="display: block"],#p2Timer[style*="display: block"]) #decorateHome{top:calc(var(--task-top,var(--ui-top,12px)) + 72px)}
 #decorateHome>svg,#decorateRoom footer button>svg{display:block;width:100%;height:100%;pointer-events:none}
 #decorateHome>svg{filter:drop-shadow(0 3px 1px #2c231744)}
 #decorateHome:active>svg{scale:.96}
 #decorateRoom{--paper:#fcfaf4;--ink:#1a1a1a;--gold:#ffda68;--mint:#97e4aa;--side:max(40px,var(--ui-side,40px));--top:max(40px,var(--ui-top,40px));--bottom:max(40px,var(--ui-bottom,40px));--tray:clamp(222px,32vw,386px);margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;background:var(--paper);color:var(--ink);border:0;padding:0;font:900 clamp(14px,1.6vw,17px)/1.12 Nunito,ui-rounded,sans-serif;user-select:none;-webkit-user-select:none;overflow:hidden}
 #decorateRoom[open]{display:grid;grid-template-columns:minmax(0,1fr) var(--tray)}
 #decorateRoom *{box-sizing:border-box}
 #decorateRoom button{font:inherit;color:inherit;cursor:pointer;border:2.5px solid;border-radius:22px 24px 21px 25px;background:var(--paper);padding:0 12px;min-height:44px;touch-action:manipulation}
 #decorateRoom aside button:active,#decorateRoom main button:active>svg{scale:.95}
 #decorateRoom button:focus-visible{outline:3px solid #13694e;outline-offset:-4px}
 #decorateRoom button[aria-pressed=true]{background:var(--gold);border-color:var(--ink)}
 #decorateRoom main{position:relative;min-width:0;min-height:0;overflow:visible}
 #decorateRoom nav,#decorateRoom footer{display:flex;align-items:center;position:absolute;z-index:1;pointer-events:none;left:var(--side);right:var(--side);gap:6px}
 #decorateRoom main button,#decorateRoom .trayToggle{pointer-events:auto;flex:none;display:block;width:var(--ui-button-secondary);aspect-ratio:1;background:none;color:#2a2118;border:0;padding:0;border-radius:50%}
 #decorateRoom .done{width:calc(var(--ui-button-primary) + 16px)}
 #decorateRoom .done svg>path{fill:#209753}
 #decorateRoom .done g path{stroke:#fff;stroke-width:4.2}
 #decorateRoom .done.problem svg>path{fill:#b83731}
 @media(prefers-reduced-motion:reduce){
 #decorateRoom button.done{filter:none!important}
 }
 #decorateRoom main button[hidden]{display:none}
 #decorateRoom nav{top:var(--top);justify-content:flex-start;z-index:4}
 #decorateRoom .notice{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 #decorateRoom .view{cursor:grab;position:absolute;inset:0;touch-action:none}
 #decorateRoom .view:active{cursor:grabbing}
 #decorateRoom .view canvas,#decorateRoom .view svg{position:absolute;width:100%;height:100%;inset:0}
 #decorateRoom .view svg{pointer-events:none}
 #decorateRoom footer{justify-content:center;bottom:var(--bottom)}
 #decorateRoom .turnLeft>svg{transform:scaleX(-1)}
 #decorateRoom .away{border-radius:8px;margin-left:6px}
 #decorateRoom .grabPreview[hidden]{display:none}
 #decorateRoom .grabPreview{position:absolute;pointer-events:none;z-index:3;width:72px;height:72px;transform:translate(-50%,-75%);background:var(--paper);border:3px solid var(--ink);border-radius:50%;box-shadow:0 4px 0 #291f1833}
 #decorateRoom.carrying{cursor:grabbing}
 #decorateRoom.carrying footer{visibility:hidden}
 /* The drawer and controls move independently of the camera's viewport. */
 #decorateRoom aside{--pad:12px;position:relative;z-index:2;min-height:0;min-width:0;border-left:3px solid #29221f;background:var(--paper);display:flex;flex-direction:column;gap:9px;padding:max(var(--pad),env(safe-area-inset-top)) max(var(--pad),env(safe-area-inset-right)) max(var(--pad),env(safe-area-inset-bottom)) var(--pad)}
 #decorateRoom aside:before{content:"";position:absolute;inset:0 auto 0 4px;pointer-events:none;border-left:1.5px dashed #b89a73}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateX(100%)}
 #decorateRoom:is(.trayHidden,.carrying) footer{transform:translateX(calc(var(--tray) / 2))}
 #decorateRoom.carrying aside{pointer-events:none}
 #decorateRoom.carrying .trayToggle{visibility:hidden}
 #decorateRoom .trayToggle{position:absolute;right:calc(100% + 3px);top:50%;margin-top:-30px;width:48px;height:60px;aspect-ratio:auto;display:grid;place-items:center;background:var(--gold);border:3px solid var(--ink);border-right:0;border-radius:21px 0 0 21px}
 #decorateRoom .trayToggle:active{scale:1;background:#ffc849}
 #decorateRoom .trayToggle .arrow{width:28px;height:28px;pointer-events:none}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom aside,#decorateRoom footer{transition:transform 210ms cubic-bezier(.2,.75,.25,1)}
 #decorateRoom.carrying aside,#decorateRoom.carrying footer{transition-duration:155ms}
 }
 #decorateRoom header{--tab:51px;display:flex;gap:5px;flex:none}
 #decorateRoom .categories{display:flex;gap:5px;overflow-x:auto;padding-right:2px;overscroll-behavior-x:contain;scrollbar-width:none}
 #decorateRoom :is(.categories,section)::-webkit-scrollbar{display:none}
 #decorateRoom header button{display:grid;place-items:center;flex:0 0 var(--tab);height:var(--tab);padding:0;touch-action:pan-x;border-radius:50%;border:2px solid #cfbc9c;background:#f7efdc}
 #decorateRoom header svg{display:block;width:84%;height:84%;pointer-events:none}
 #decorateRoom header button[aria-pressed=true] svg{width:90%;height:90%}
 #decorateRoom section{touch-action:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;align-content:start;gap:5px;scrollbar-width:none;border-radius:8px 8px 12px 12px}
 #decorateRoom section button{position:relative;width:100%;height:100%;padding:0;border:none;background:none;border-radius:10px}
 #decorateRoom section canvas{display:block;width:100%;height:100%;pointer-events:none;border-radius:10px}
 #decorateRoom .placed svg{position:absolute;right:1px;top:1px;width:clamp(19px,2.4vw,26px);height:auto;background:var(--mint);border:2px solid #26211d;border-radius:50% 47% 53% 48%;pointer-events:none}
 #decorateRoom .empty{display:grid;place-items:center;grid-column:1/-1}
 #decorateRoom .empty svg{width:clamp(64px,11vw,108px);max-height:100%}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom header button[aria-pressed=true] svg{animation:decorTabTap 240ms ease-out;transform-origin:center}
 }
 @keyframes decorTabTap{0%{transform:scale(.95)}52%{transform:scale(1.055)}}
 @media(max-height:440px){
 #decorateRoom aside{--pad:10px;gap:6px}
 #decorateRoom header{--tab:50px}
 }
 @media(max-aspect-ratio:1/1){
 #decorateRoom[open]{--trayHeight:calc(160px + env(safe-area-inset-bottom));grid-template-columns:1fr;grid-template-rows:1fr var(--trayHeight)}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateY(100%)}
 #decorateRoom:is(.trayHidden,.carrying) footer{transform:translateY(var(--trayHeight))}
 #decorateRoom footer{right:calc(var(--side) + 56px);bottom:8px}
 #decorateRoom:is(.trayHidden,.carrying) footer{bottom:calc(var(--bottom) + 2px)}
 #decorateRoom .trayToggle{right:var(--side);top:auto;bottom:calc(100% + 3px);width:56px;height:48px;margin:0;border:3px solid var(--ink);border-bottom:0;border-radius:18px 18px 0 0}
 #decorateRoom .trayToggle .arrow{transform:rotate(90deg)}

 #decorateRoom aside{border:0;border-top:3px solid #29221f;--pad:10px;gap:6px}
 #decorateRoom aside:before{inset:4px 0 auto;border:0;border-top:1.5px dashed #b89a73}
 #decorateRoom section{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:80px;grid-template-rows:80px;overflow-x:auto}
 #decorateRoom .empty{grid-column:span 3}
 }
 #decorateRoom section button.grabbable{-webkit-touch-callout:none;cursor:grab}
 </style><main><nav>
 <button class="done" aria-label="Done">${controls.done}</button></nav>
 <div class="notice" role="status"></div>
 <div class="view"><canvas></canvas><svg><polygon fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="6 6"/></svg></div>
 <footer>
 <button class="turnLeft" aria-label="Rotate left">${controls.turn('decorTurnLeft')}</button>
 <button class="turnRight" aria-label="Rotate right">${controls.turn('decorTurnRight')}</button>
 <button class="away" aria-label="Remove furniture">${controls.away}</button>
 </footer></main>
 <canvas class="grabPreview" width="128" height="128" hidden></canvas>
 <aside><button class="trayToggle" aria-controls="decorCategories decorFurniture">
 <svg class="arrow" aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path/></svg>
 </button><header id="decorCategories" role="group" aria-label="Furniture categories"></header>
 <section id="decorFurniture"></section></aside>`
 document.body.append(chair,panel)
 const $=s=>panel.querySelector(s),view=$('.view'),canvas=$('canvas'),guide=$('polygon'),tray=$('section'),tabs=$('header')
 const camera=new T.PerspectiveCamera(60,1,.04,40),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),-O.y)
 const draft=new T.Group(),sizes=new Map(),profiles=new Map(),scroll=new Map()
 let room,rows,selected=-1,drag,dirty=false,saving=false,groups,category=1,observer,rect,opening,returnTimer
 const tell=t=>{const el=$('.notice');if(el.textContent!==t)el.textContent=t}
 function dispose(m){m.traverse(c=>{c.geometry?.dispose();c.material?.dispose()});m.parent?.remove(m)}
 // Contact points come from the actual flat bottom and lid triangles.
 // Work in local space so a turned piece uses exactly the same drawing.
 function measure(g){
  const {min,max}=g.boundingBox,attr=g.getAttribute('position')
  const feet=new Map(),lid=[]
  for(let i=0;i<attr.count;i+=3){
   let top=true
   for(let j=i;j<i+3;j++){
    if(attr.getY(j)<max.y-.0001)top=false
    if(attr.getY(j)>min.y+.0001)continue
    const x=attr.getX(j),z=attr.getZ(j)
    feet.set(x+','+z,[x,z])
   }
   if(top){
    const x=attr.getX(i),z=attr.getZ(i)
    const u=attr.getX(i+1)-x,v=attr.getZ(i+1)-z,s=attr.getX(i+2)-x,t=attr.getZ(i+2)-z
    const det=u*t-v*s
    if(Math.abs(det)>1e-10)lid.push([x,z,u,v,s,t,det])
   }
  }
  return {feet:[...feet.values()],lid,height:max.y,half:[Math.max(-min.x,max.x),Math.max(-min.z,max.z)]}
 }
 function fits(base,top,turn){
  const [w,h]=base.half,[x,z]=top.half
  if((turn%2?z:x)>w+.001||(turn%2?x:z)>h+.001)return false
  return top.feet.every(([a,b])=>{
   // Allow a few millimetres of rounding along a bevelled rim.
   const px=[a,b,-a,-b][turn]*.99,pz=[b,-a,-b,a][turn]*.99
   return base.lid.some(([x,z,u,v,s,t,det])=>{
    const i=((px-x)*t-(pz-z)*s)/det,j=((pz-z)*u-(px-x)*v)/det
    return i>=-.0001&&j>=-.0001&&i+j<=1.0001
   })
  })
 }
 const above=e=>rows.find(r=>r.on===e.furniture)
 const elevation=e=>ScribbleCollection.stackY(rows,e)
 const profile=e=>profiles.get(e.furniture)
 function column(e){
  const parts=[]
  for(;e;e=above(e))parts.push(e)
  return parts
 }
 function rise(parts){
  return parts.reduce((h,e)=>h+profile(e).rise,0)
 }
 function supportError(base,parts){
  const e=parts[0]
  if(!base||base.toy||above(base)&&above(base)!==e)return 'Needs an empty surface'
  if(!fits(profile(base),profile(e),(e.a-base.a+4)%4))return 'Needs a wider surface'
  if(elevation(base)+profile(base).height+rise(parts)>room.h-.01)return 'Too high'
  return ''
 }
 function update(){
  draft.children.forEach((m,i)=>{
   const e=rows[i]
   const motion=drag?.pointer?drag:settle
   const held=motion?.group.includes(e)?motion.pointer:null
   const lift=held?held.y-elevation(motion.group[0]):0
   m.position.set(held?.x??e.x,elevation(e)+lift,held?.z??e.z)
   m.rotation.y=e.a*Math.PI/2
  })
  dirty=true
 }
 function sync(){
  for(const m of [...draft.children])if(!rows.some(e=>e.furniture===m.name&&e.toy===m.userData.prize))dispose(m)
  for(const e of rows){
   let m=draft.children.find(c=>c.name===e.furniture)
   if(!m){
    m=ScribbleCollection.stand(T,e)
    m.name=e.furniture;m.userData.prize=e.toy
    m.geometry.computeBoundingBox()
    const shape=measure(m.geometry)
    shape.rise=e.toy?new T.Box3().setFromObject(m).max.y:shape.height
    profiles.set(m.name,shape)
    sizes.set(m.name,shape.half)
   }
   draft.add(m)
  }
  update()
  for(const b of panel.querySelectorAll('footer button'))b.hidden=selected<0
  for(const b of tray.querySelectorAll('button')){
   const placed=rows.some(e=>e.furniture===b.dataset.id||e.toy===b.dataset.id)
   if(placed===b.classList.contains('placed'))continue
   b.classList.toggle('placed',placed)
   b.setAttribute('aria-label',placed?b.dataset.name+', in the room':b.dataset.name)
   if(placed)b.append(checkmark.cloneNode(true))
   else b.querySelector('svg')?.remove()
  }
 }
 function bounds(e){
  const [w,d]=sizes.get(e.furniture),x=e.a%2?d:w,z=e.a%2?w:d
  return [e.x-x,e.z-z,e.x+x,e.z+z]
 }
 const hit=(a,b,g=0)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g
 const blocks=i=>room.decorBounds.concat(rows.filter((e,j)=>j!==i&&!e.on).map(bounds))
 // Flood the same padded floor the player can walk on. A row of legal
 // individual placements must never close off the bed, spawn or exit.
 function connected(){
  const n=43,mask=new Uint8Array(n*n),queue=[],cell=(x,z)=>Math.round(x/.15+21)+n*Math.round(z/.15+21)
  for(const [x,z,r,b] of blocks(-1)){
   for(let j=Math.max(0,Math.ceil((z-.12)/.15+21));j<=Math.min(n-1,(b+.12)/.15+21);j++)
    for(let k=Math.max(0,Math.ceil((x-.12)/.15+21));k<=Math.min(n-1,(r+.12)/.15+21);k++)mask[j*n+k]=1
  }
  const visit=i=>{if(mask[i]===0){mask[i]=2;queue.push(i)}}
  visit(cell(0,1.2))
  let bed=false
  for(let j=0;j<queue.length;j++){
   const i=queue[j],x=i%n,z=Math.floor(i/n)
   if(x)visit(i-1)
   if(x<n-1)visit(i+1)
   visit(i+n);visit(i-n)
   if(Math.abs((x-21)*.15-room.bed[0])<room.boxHalf[0]&&Math.abs((z-21)*.15-room.bed[1])<room.boxHalf[1]+.85)bed=true
  }
  const x=P.x-O.x,z=P.z-O.z
  return bed&&mask[cell(3,0)]===2&&queue.some(i=>Math.hypot((i%n-21)*.15-x,(Math.floor(i/n)-21)*.15-z)<.24)
 }
 function invalid(i){
  const e=rows[i]
  if(e.on)return supportError(rows.find(r=>r.furniture===e.on),column(e))
  const a=bounds(rows[i]),x=P.x-O.x,z=P.z-O.z
  if(a.some(v=>Math.abs(v)>3.485))return 'Stay on the floor'
  if(room.floorSocks&&hit(a,[-.68,-1.58,.08,-.82]))return 'Leave the socks clear'
  if(hit(a,[2.74,-.53,3.5,.53]))return 'Leave the door clear'
  if(hit(a,[x-.21,z-.21,x+.21,z+.21])||hit(a,[-.22,.98,.22,1.42]))return 'Leave room to stand'
  if(blocks(i).some(b=>hit(a,b,.019)))return 'Needs more space'
  return connected()?'':'Leave a path to the bed and door'
 }
 // Orbit the same spot and heading as Walk. The game camera stays parked
 // until Done, including its pitch and any saved look offsets.
 let yaw,tilt
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
 function positionCamera(){
  const radius=2.65
  const rise=limit(1.3+tilt*2.2,.83,2.94)
  camera.position.set(P.x+Math.sin(yaw)*radius,O.y+rise,P.z+Math.cos(yaw)*radius)
  camera.rotation.set(-(.20+tilt),yaw,0,'YXZ')
  camera.updateMatrixWorld()
  room.decorEye=camera.position.clone().sub(O)
  room.cutaway()
  dirty=true
 }
 function aim(x,y){
  ray.setFromCamera({x:(x-rect.left)*2/rect.width-1,y:1-(y-rect.top)*2/rect.height},camera)
  // Above the horizon there is no landing point. Still allow a mesh hit.
  if(ray.ray.direction.y>=-.02)return null
  return ray.ray.intersectPlane(floor,new T.Vector3())?.sub(O)
 }
 function project(x,z,y=0){
  return new T.Vector3(O.x+x,O.y+y,O.z+z).project(camera)
 }
 function pick(){
  const obj=ray.intersectObjects(draft.children,true)[0]?.object
  return draft.children.findIndex(c=>c===obj||c===obj?.parent)
 }
 function resize(){
  // Render the room behind the tray, extending the lens to the right or
  // down. Sliding the overlay never rescales the floor or the grab point.
  rect=panel.getBoundingClientRect()
  opening=$('main').getBoundingClientRect()
  view.style.width=rect.width+'px'
  view.style.height=rect.height+'px'
  tray.style.gridAutoRows=matchMedia('(max-aspect-ratio:1/1)').matches?'80px':Math.floor((tray.clientWidth-10)/3)+'px'
  camera.setViewOffset(opening.width,opening.height,0,0,rect.width,rect.height)
  positionCamera()
  canvas.width=Math.round(rect.width*Math.min(2,devicePixelRatio));canvas.height=Math.round(rect.height*Math.min(2,devicePixelRatio))
  dirty=true
 }
 function draw(){
  dirty=false
  renderer.setRenderTarget(null)
  // Draw just the room. The player's shoes return with the walking view.
  const scene=INTERIOR.scene,background=scene.background
  const hidden=scene.children.filter(o=>o.visible&&o!==room.group)
  for(const o of hidden)o.visible=false
  scene.background=new T.Color(0xfff8e7)
  try{renderer.render(scene,camera)}
  finally{
   scene.background=background
   for(const o of hidden)o.visible=true
  }
  canvas.getContext('2d').drawImage(renderer.domElement,0,0,canvas.width,canvas.height)
  if(selected<0||drag?.i===selected&&!drag.landing){guide.removeAttribute('points');return}
  const [x,z,r,b]=bounds(rows[selected])
  const level=elevation(rows[selected])+.005
  const corners=[[x,z],[r,z],[r,b],[x,b]].map(([a,c])=>project(a,c,level))
  if(corners.some(p=>p.z>1||p.z< -1)){guide.removeAttribute('points');return}
  guide.setAttribute('points',corners.map(p=>[(p.x+1)*rect.width/2,(1-p.y)*rect.height/2].join(',')).join(' '))
  guide.setAttribute('stroke',drag?.error?'#cf3535':'#137653')
 }
 // Render visible inventory items only, using a small square viewport.
 const icons=new Map()
 // A single flat ink shape under the item grounds it on the paper. Only
 // the miniature uses this mesh. Its size follows the model's own bounds.
 const contact=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0xe7dcc8}))
 contact.rotation.x=-Math.PI/2
 function thumbnail(b,item,toy){
  const c=b.firstChild
  if(!icons.has(item.id)){
   const m=(toy?ScribbleToys:ScribbleFurniture).make(T,item),scene=new T.Scene()
   scene.background=new T.Color(0xfcfaf4)
   scene.add(m)
   const box=new T.Box3().setFromObject(m),center=box.getCenter(new T.Vector3())
   const s=box.getSize(new T.Vector3()),r=Math.max(s.x,s.z,s.y)*.76
   contact.position.set(center.x,box.min.y-.002,center.z)
   contact.scale.set(s.x*.58,s.z*.6,1)
   scene.add(contact)
   const cam=new T.OrthographicCamera(-r,r,r,-r,.01,50)
   cam.position.copy(center).add(new T.Vector3(3,3,7));cam.lookAt(center)
   const vp=renderer.getViewport(new T.Vector4()),size=128/renderer.getPixelRatio()
   renderer.setRenderTarget(null)
   renderer.setViewport(0,0,size,size)
   renderer.render(scene,cam)
   c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-128,128,128,0,0,128,128)
   renderer.setViewport(vp);scene.remove(contact);dispose(m)
   const cache=c.cloneNode()
   cache.getContext('2d').drawImage(c,0,0)
   icons.set(item.id,cache)
  }else c.getContext('2d').drawImage(icons.get(item.id),0,0)
 }
 function browse(i){
  observer?.disconnect()
  if(tray.childElementCount)scroll.set(category,[tray.scrollLeft,tray.scrollTop])
  category=i
  const items=groups[i].items,toy=i===groups.length-1
  tabs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  tray.replaceChildren()
  const list=new Map(items.map(it=>[it.id,it]))
  observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&tray.contains(e.target)){
    observer.unobserve(e.target)
    thumbnail(e.target,list.get(e.target.dataset.id),toy)
   }
  },{root:tray})
  for(const it of items){
   const b=document.createElement('button')
   b.dataset.name=it.name;b.setAttribute('aria-label',it.name);b.dataset.id=it.id
   b.innerHTML='<canvas width="128" height="128"></canvas>'
   if(!toy)b.classList.add('grabbable')
   b.onpointerdown=e=>start(e,it,toy)
   b.onclick=e=>{if(!e.detail&&!saving&&!drag)choose(it,toy)}
   tray.append(b);observer.observe(b)
  }
  if(!list.size)tray.innerHTML='<div class="empty" role="img" aria-label="Win a friend at the claw machine to bring it home.">'+controls.prizes+'</div>'
  tray.scroll(...(scroll.get(category)||[0,0]))
  // Fill the first visible rows before WebKit delivers its first intersection.
  // Only paint the rest as they enter view, even for the full catalog.
  const sideways=matchMedia('(max-aspect-ratio:1/1)').matches
  const pitch=sideways?85:parseInt(tray.style.gridAutoRows)+5
  const first=sideways?Math.floor(tray.scrollLeft/pitch):3*Math.floor(tray.scrollTop/pitch)
  const count=!sideways&&tray.clientHeight>pitch?6:3
  for(let j=first;j<Math.min(first+count,items.length);j++){
   const b=tray.children[j]
   observer.unobserve(b)
   thumbnail(b,items[j],toy)
  }
  sync()
 }
 const snapshot=()=>rows.map(e=>({...e}))
 function choose(item,toy){
  if(toy){
   if(selected<0){tell('Pick a piece of furniture first');return}
   const e=rows[selected],remove=e.toy===item.id
   if(!remove&&above(e)){tell('Pick an empty surface');return}
   if(!remove&&elevation(e)+profile(e).height+.46>room.h-.01){tell('Too high');return}
   for(const r of rows)if(r.toy===item.id)r.toy=''
   e.toy=remove?'':item.id
   tell(remove?'Prize put away':item.name)
  }else{
   selected=rows.findIndex(e=>e.furniture===item.id)
   if(selected<0){
    selected=rows.push({furniture:item.id,toy:'',x:0,z:0,a:0})-1
    sync()
    const e=rows[selected]
    // A tap should put the new piece in sight, even after a half-turn.
    let found=false
    search:for(let j=0;j<12;j++)for(let k=0;k<15;k++){
     const dx=(k%2?1:-1)*Math.ceil(k/2)*.055
     const p=aim(opening.left+opening.width*(.5+dx),opening.top+opening.height*(.62+(j%2?1:-1)*Math.ceil(j/2)*.053))
     if(!p)continue
     e.x=p.x;e.z=p.z
     if(!invalid(selected)){found=true;break search}
    }
    if(!found){rows.pop();selected=-1;sync();tell('Make some room first');return}
   }
   tell(item.name)
  }
  sync()
 }
 // The mesh tracks the finger every frame. Only the landing guide uses
 // the room grid. Cross the midpoint plus a small margin before switching.
 // The floor is centered on O. Reserve 5 cm of trim on each side for
 // the moving model as well as for the snapped footprint.
 const wallX=()=>room.w/2-.05,wallZ=()=>room.d/2-.05
 function constrainDrag(d,p){
  const [l,t,r,b]=bounds(rows[d.i]),w=(r-l)/2,h=(b-t)/2
  const x=limit(p.x,w-wallX(),wallX()-w),z=limit(p.z,h-wallZ(),wallZ()-h)
  const start=d.pointer||d.landing
  // Expand obstacles by the rotated piece's footprint. Sweep each axis
  // so even a single large pointer move stops at the face and slides along it.
  const obstacles=blocks(d.i)
  // Socks lie flat. Only invalid() reserves their spot for a drop.
  obstacles.push([2.74,-.53,room.w/2,.53])
  if(!start||start.on){
   return obstacles.some(o=>hit([x-w,z-h,x+w,z+h],o,.019))?null:{x,z}
  }
  let px=start.x,pz=start.z
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-px),Math.abs(z-pz))/.1))
  for(let j=1;j<=n;j++){
   let nx=start.x+(x-start.x)*j/n,nz=start.z+(z-start.z)*j/n
   for(const [left,top,right,bottom] of obstacles){
    if(pz+h<=top-.019||pz-h>=bottom+.019)continue
    if(px+w<=left-.019)nx=Math.min(nx,left-w-.0191)
    else if(px-w>=right+.019)nx=Math.max(nx,right+w+.0191)
   }
   for(const [left,top,right,bottom] of obstacles){
    if(nx+w<=left-.019||nx-w>=right+.019)continue
    if(pz+h<=top-.019)nz=Math.min(nz,top-h-.0191)
    else if(pz-h>=bottom+.019)nz=Math.max(nz,bottom+h+.0191)
   }
   px=nx;pz=nz
  }
  return {x:limit(px,w-wallX(),wallX()-w),z:limit(pz,h-wallZ(),wallZ()-h)}
 }
 const cell=.25
 function landingAxis(value,old,edges){
  if(old!=null&&Math.abs(value-old)<cell*.72)return old
  const grid=Math.round(value/cell)*cell
  const edge=edges.reduce((a,b)=>Math.abs(value-a)<Math.abs(value-b)?a:b)
  return limit(Math.abs(value-edge)<=.11?edge:grid,edges[0],edges[1])
 }
 // The contact plane, not the floor ray, owns a drop on a tabletop.
 // Test the projected quad with a small touch margin even at a low angle.
 function surfaceAt(d,x,y){
  const moving=d.group||column(rows[d.index])
  let best=null,depth=Infinity
  for(const e of rows){
   if(moving.includes(e)||above(e)&&above(e)!==moving[0])continue
   const top=elevation(e)+profile(e).height
   if(top>=camera.position.y-O.y)continue
   const [l,t,r,b]=bounds(e)
   const corners=[[l,t],[r,t],[r,b],[l,b]].map(([a,c])=>project(a,c,top))
   if(corners.some(p=>p.z>1||p.z< -1))continue
   const pts=corners.map(p=>[rect.left+(1+p.x)*rect.width/2,rect.top+(1-p.y)*rect.height/2])
   let low=Infinity,high=-Infinity
   for(let j=0;j<4;j++){
    const [u,v]=pts[j],[s,t]=pts[(j+1)%4]
    const dist=((s-u)*(y-v)-(t-v)*(x-u))/(Math.hypot(s-u,t-v)||1)
    low=Math.min(low,dist);high=Math.max(high,dist)
   }
   if(low< -12&&high>12)continue
   const center=project(e.x,e.z,top)
   if(center.z<depth){best=e;depth=center.z}
  }
  return best
 }
 function placeColumn(d,point){
  for(const e of d.group){e.x=point.x;e.z=point.z}
  if(point.on)d.group[0].on=point.on
  else delete d.group[0].on
 }
 function advanceGuide(d,p){
  const e=rows[d.i],a=bounds(e),w=(a[2]-a[0])/2,h=(a[3]-a[1])/2
  const xs=[w-wallX(),wallX()-w],zs=[h-wallZ(),wallZ()-h]
  for(const [l,t,r,b] of blocks(d.i)){
   if(p.z+h>=t-.95&&p.z-h<=b+.95)xs.push(l-w-.05,r+w+.05,l+w,r-w,(l+r)/2)
   if(p.x+w>=l-.95&&p.x-w<=r+.95)zs.push(t-h-.05,b+h+.05,t+h,b-h,(t+b)/2)
  }
  const last=d.landing?.on?null:d.landing
  const x=landingAxis(p.x,last?.x,xs),z=landingAxis(p.z,last?.z,zs)
  if(last?.x===x&&last?.z===z)return ''
  // Never publish an obstructed footprint, including one that seals the exit.
  const old={x:e.x,z:e.z,on:e.on}
  placeColumn(d,{x,z})
  const reason=invalid(d.i)
  if(reason)placeColumn(d,old)
  else d.landing={x,z}
  return reason
 }
 // Manual hiding lasts for this visit. A drag only borrows the same slide.
 const trayToggle=$('.trayToggle')
 function setTrayHidden(hidden){
  panel.classList.toggle('trayHidden',hidden)
  requestAnimationFrame(updateTurnContrast)
  tabs.inert=tray.inert=hidden
  trayToggle.setAttribute('aria-expanded',String(!hidden))
  trayToggle.querySelector('.arrow path').setAttribute('d',hidden?'M18 5Q13 9 9 14Q13 19 18 23':'M10 5Q15 9 19 14Q15 19 10 23')
  trayToggle.setAttribute('aria-label',hidden?'Show furniture tray':'Hide furniture tray')
 }
 trayToggle.onclick=()=>{
  if(!drag&&!saving)setTrayHidden(!panel.classList.contains('trayHidden'))
 }
 function endCarry(delay=0){
  clearTimeout(returnTimer)
  const restore=()=>panel.classList.remove('carrying')
  if(delay&&!matchMedia('(prefers-reduced-motion: reduce)').matches)returnTimer=setTimeout(restore,delay)
  else restore()
 }
 const preview=$('.grabPreview')
 function beginCarry(d){
  clearTimeout(d.hold)
  clearTimeout(returnTimer)
  panel.classList.add('carrying')
  d.carrying=true
 }
 function grab(d,button){
  if(drag!==d||d.moved)return
  beginCarry(d)
  const ctx=preview.getContext('2d')
  ctx.drawImage(button.querySelector('canvas'),0,0)
  preview.style.left=d.sx+'px';preview.style.top=d.sy+'px'
  preview.hidden=false
  tell(d.item.name+', grabbed')
 }
 function trayGesture(d){
  d.bottom=matchMedia('(max-aspect-ratio:1/1)').matches
  d.axis=d.bottom?'scrollLeft':'scrollTop'
  d.scroll=tray[d.axis]
 }
 // A press in the grid gutters can only scroll, even after crossing a tile.
 // Touch browsers may redirect a gap press to the nearest button. Check
 // the actual point before that button can arm its hold or tap action.
 tray.addEventListener('pointerdown',ev=>{
  if(saving||drag||ev.button!==0||document.elementFromPoint(ev.clientX,ev.clientY)!==tray)return
  ev.stopPropagation()
  tray.setPointerCapture(ev.pointerId)
  drag={id:ev.pointerId,sx:ev.clientX,sy:ev.clientY,browsing:true}
  trayGesture(drag)
 },true)
 function start(ev,item=null,toy=false){
  if(saving||drag||ev.button!==0)return
  if(settle){settle=null;update()}
  const sx=ev.clientX,sy=ev.clientY,id=ev.pointerId
  const p=aim(sx,sy)
  let i=item?rows.findIndex(e=>e.furniture===item.id):pick()
  if(!item&&i<0&&p){
   i=rows.findIndex(e=>{
    const [x,z,r,b]=bounds(e)
    return !e.on&&p.x>=x&&p.x<=r&&p.z>=z&&p.z<=b
   })
  }
  ev.currentTarget.setPointerCapture(id)
  // A pointer keeps its original job until release, even crossing a chair.
  if(!item&&i<0){
   drag={id,sx,sy,view:true,yaw,tilt}
   return
  }
  // Preserve the screen offset to the base, even for a grip above the horizon.
  const e=rows[i],base=item||e.on?null:project(e.x,e.z)
  const dx=!base?0:rect.left+(1+base.x)*rect.width/2-sx
  const dy=!base?0:rect.top+(1-base.y)*rect.height/2-sy
  const d=drag={id,item,toy,before:snapshot(),old:selected,i:-1,index:i,dx,dy,landing:item?null:{x:e.x,z:e.z,on:e.on},sx,sy}
  if(item){
   trayGesture(d)
   const button=ev.currentTarget
   if(!toy)d.hold=setTimeout(()=>grab(d,button),300)
  }
 }
 view.onpointerdown=e=>start(e)
 panel.onpointermove=ev=>{
  if(!drag||drag.id!==ev.pointerId)return
  const d=drag,x=ev.clientX,y=ev.clientY
  if(!d.moved&&Math.hypot(x-d.sx,y-d.sy)<5)return
  d.moved=true
  if(d.view){
   yaw=d.yaw-(x-d.sx)*.008*(LOOK_FLIP_X?-1:1)
   tilt=limit(d.tilt-(y-d.sy)*.004*(LOOK_FLIP_Y?-1:1),-.24,.49)
   positionCamera()
   return
  }
  if(!d.carrying){
   // Lock a swipe to browsing until release. Once grabbed, either axis
   // moves the item, including over the space vacated by the drawer.
   if(d.browsing||d.item){
    clearTimeout(d.hold)
    const inward=d.bottom?d.sy-y:d.sx-x,along=d.bottom?x-d.sx:y-d.sy
    if(d.browsing||d.toy||inward<5||inward<Math.abs(along)){
     d.browsing=true
     tray[d.axis]=d.scroll-along
     return
    }
   }
   beginCarry(d)
  }
  if(!preview.hidden){
   preview.style.left=x+'px';preview.style.top=y+'px'
  }
  const outside=x<rect.left||x>rect.right||y<rect.top||y>rect.bottom
  const base=outside?null:surfaceAt(d,x,y)
  const p=aim(x+d.dx,y+d.dy)
  if(!base&&!p&&d.landing)return
  if(!base&&(!p||d.i<0&&d.item&&Math.max(Math.abs(p.x),Math.abs(p.z))>4.5)){
   d.error='Drag onto the floor';tell(d.error);dirty=true
   return
  }
  if(d.i<0){
   if(d.index<0)d.index=rows.push({furniture:d.item.id,toy:'',x:0,z:0,a:0})-1
   d.i=selected=d.index
   d.group=column(rows[d.i])
   sync()
  }
  const error=base?supportError(base,d.group):''
  const held=base?{x:base.x,z:base.z,on:base.furniture}:constrainDrag(d,p)
  if(error||!held){
   if(d.i>=d.before.length&&!d.landing)draft.children[d.i].visible=false
   d.error=error||'Needs more space';tell(d.error);dirty=true
   return
  }
  draft.children[d.i].visible=true
  preview.hidden=true
  const level=base?elevation(base)+profile(base).height:0
  d.pointer={...held,y:Math.min(level+(base ? .18 : .53),room.h-.01-rise(d.group))}
  if(base){
   placeColumn(d,held)
   d.landing=held
   d.error='';tell('Release to stack');update()
   return
  }
  const reason=outside?'Drag into the room':advanceGuide(d,held)
  d.error=outside||!d.landing?reason:''
  tell(d.error||(reason?'Release on the dashes':'Release to place'))
  update()
 }
 let settle=null
 function finish(ev,cancel){
  const d=drag
  if(!d||ev&&ev.pointerId!==d.id)return
  clearTimeout(d.hold)
  preview.hidden=true
  drag=null
  if(d.browsing)return
  if(d.view){
   if(cancel){yaw=d.yaw;tilt=d.tilt;positionCamera()}
   else if(!d.moved){selected=-1;sync()}
   return
  }
  if(d.i>=0)draft.children[d.i].visible=true
  if(d.carrying)endCarry(!cancel&&!d.error&&d.i>=0?260:0)
  if(cancel||d.error||d.carrying&&!d.moved){rows=d.before;selected=d.old;tell(d.error||'Canceled')}
  else if(d.i<0){
   if(d.item){choose(d.item,d.toy);return}
   selected=d.index;tell('Drag to move')
  }else{
   tell('Placed')
   if(d.pointer&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    settle={start:performance.now(),group:d.group,from:d.pointer,pointer:d.pointer,to:{...d.landing,y:elevation(rows[d.i])}}
  }
  sync()
 }
 panel.onpointerup=e=>finish(e,false)
 panel.onpointercancel=e=>finish(e,true)
 panel.onlostpointercapture=e=>finish(e,true)
 window.addEventListener('blur',()=>finish(null,true))
 // Positive Y is counterclockwise when viewed from above.
 for(const [button,step] of [['.turnLeft',1],['.turnRight',-1]])$(button).onclick=()=>{
  if(drag||saving||selected<0)return
  const before=snapshot(),e=rows[selected]
  settle=null
  for(const part of column(e))part.a=(part.a+step+4)%4
  const error=invalid(selected)
  if(error)rows=before
  tell(error||(step>0?'Rotated left':'Rotated right'));sync()
 }
 $('.away').onclick=()=>{
  if(drag||saving||selected<0)return
  settle=null
  const before=snapshot(),e=rows[selected],child=above(e)
  rows.splice(selected,1)
  if(child){
   if(e.on)child.on=e.on
   else delete child.on
   const error=invalid(rows.indexOf(child))
   if(error){rows=before;tell(error);sync();return}
  }
  selected=-1;tell('Removed from room');sync()
 }
 function close(){
  settle=null
  endCarry()
  observer.disconnect()
  scroll.set(category,[tray.scrollLeft,tray.scrollTop]);tray.replaceChildren()
  for(const m of [...draft.children])dispose(m)
  room.group.remove(draft)
  room.furnitureGroup.visible=true;room.decorating=false;room.decorEye=null;room.cutaway()
  inp.F=inp.B=inp.L=inp.R=false
  panel.close();chair.hidden=false
 }
 // Escape or system Back may cancel a grab. Only Done exits the room editor.
 panel.oncancel=e=>{e.preventDefault();if(drag)finish(null,true)}
 $('.done').onclick=async()=>{
  if(drag||saving)return
  if(JSON.stringify(rows)===JSON.stringify(room.getFurniture())){close();return}
  for(let i=0;i<rows.length;i++){
   const error=invalid(i)
   if(error){selected=i;sync();tell(error);return}
  }
  saving=true;tell('Saving…')
  try{
   await window.saveTreehouseFurniture(rows)
   room.setFurniture(rows);close()
  }catch(err){
   $('.done').classList.add('problem')
   tell(err.message)
  }
  finally{saving=false}
 }
 chair.onclick=()=>{
  room=INTERIOR.room
  if(!room?.getFurniture||INTERIOR.busy||panel.open)return
  rows=room.getFurniture();selected=-1;settle=null
  $('.done').classList.remove('problem')
  tell('')
  const items=ScribbleFurniture.items
  groups=[{name:'All',items},...globalThis.decorScenes(items)]
  const prizes=new Set(rows.map(r=>r.toy))
  if(window.homeDisplay?.toy)prizes.add(window.homeDisplay.toy)
  for(const id of MH.load('arcade.claw.won',[])||[])prizes.add(id)
  groups.at(-1).items=ScribbleToys.items.filter(t=>prizes.has(t.id))
  // Pin All outside the scrolling row so icons never pass underneath it.
  const strip=document.createElement('div')
  strip.className='categories'
  strip.onwheel=e=>{
   if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){
    strip.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1)
    e.preventDefault()
   }
  }
  tabs.replaceChildren(strip)
  groups.forEach(({name},i)=>{
   const b=document.createElement('button')
   b.setAttribute('aria-label',name)
   b.innerHTML=decorCategoryIcons[name]
   b.onclick=()=>{
    if(drag||saving)return
    browse(i)
    if(i)b.scrollIntoView({block:'nearest',inline:'center'})
   }
   if(i)strip.append(b)
   else tabs.prepend(b)
  })
  resetContrast()
  chair.hidden=true;room.decorating=true
  yaw=Math.atan2(cam.position.x-P.x,cam.position.z-P.z);tilt=0
  room.furnitureGroup.visible=false;room.group.add(draft)
  setTrayHidden(false)
  panel.showModal();resize();browse(category)
  if(category)strip.children[category-1].scrollIntoView({block:'nearest',inline:'center'})
 }
 window.addEventListener('resize',()=>{if(panel.open){finish(null,true);endCarry();resize()}})
 for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
  if(panel.open)e.stopImmediatePropagation()
 },true)
 // The camera can look through the back of a wall. Test each control
 // against the room volume, without sampling pixels or moving the camera.
 const walkControls=[...document.querySelectorAll('#shoeStick,#ui button[data-k=J]')]
 const shell=new T.Box3(),sight=new T.Raycaster()
 let targets
 function resetContrast(){
  if(!targets)return
  for(const el of walkControls)el.classList.remove('overCharcoal')
  targets=null
 }
 window.addEventListener('resize',resetContrast)
 function setRoomBounds(r){
  shell.min.set(O.x-r.w/2,O.y,O.z-r.d/2)
  shell.max.set(O.x+r.w/2,O.y+r.h,O.z+r.d/2)
 }
 // Sample the lower arc where the cutout first meets the dark edge.
 // Switch both discs together, leaving the arrows transparent.
 const footer=$('footer'),turnButtons=[$('.turnLeft'),$('.turnRight')]
 function updateTurnContrast(){
  if(!panel.open||selected<0||panel.classList.contains('carrying'))return
  setRoomBounds(room)
  const dark=!shell.containsPoint(camera.position)&&turnButtons.some(el=>{
   const b=el.getBoundingClientRect()
   sight.setFromCamera({x:(b.left+b.right)/rect.width-1,y:1-2*(b.top+b.height*.78)/rect.height},camera)
   return !sight.ray.intersectsBox(shell)
  })
  footer.classList.toggle('overCharcoal',dark)
 }
 footer.ontransitionend=updateTurnContrast
 function updateContrast(){
  const r=INTERIOR.room
  if(!INTERIOR.on||INTERIOR.roomKey!=='treehouse'||!r)return resetContrast()
  setRoomBounds(r)
  if(shell.containsPoint(cam.position))return resetContrast()
  targets??=walkControls.map(el=>{
   const b=el.getBoundingClientRect()
   return {x:(b.left+b.right)/innerWidth-1,y:1-(b.top+b.bottom)/innerHeight}
  })
  walkControls.forEach((el,i)=>{
   sight.setFromCamera(targets[i],cam)
   el.classList.toggle('overCharcoal',!sight.ray.intersectsBox(shell))
  })
 }
 return {frame(){
  if(!panel.open){
   const show=INTERIOR.on&&INTERIOR.roomKey==='treehouse'&&!INTERIOR.busy&&state==='play'&&talk===null&&!window.labEditing&&!P2.running&&!globalThis.STORY?.modal()&&!mapBox.classList.contains('big')&&!invBigEl.open&&!globalThis.playtestDashboard?.isOpen()
   // This hook runs before Walk moves the camera. Read its rendered
   // matrices at the end of the frame, before the browser paints the HUD.
   if(show)queueMicrotask(updateContrast)
   else resetContrast()
   if(chair.hidden===show)chair.hidden=!show
   return false
  }
  if(settle){
   const {from,to}=settle,t=Math.min(1,(performance.now()-settle.start)/185)
   const k=(1-t)**3,bounce=.036*Math.sin(Math.PI*Math.max(0,(t-.48)/.52))
   settle.pointer={x:to.x+(from.x-to.x)*k,z:to.z+(from.z-to.z)*k,y:to.y+(from.y-to.y)*k+bounce}
   if(t>=1)settle=null
   update()
  }
  if(dirty){updateTurnContrast();draw()}
  return true
 }}
})()
