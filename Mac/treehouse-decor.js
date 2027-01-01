// Live room editor. The walking room owns committed meshes. Only draft stands
// and their floor guide are temporary. Use the game's WebGL context throughout.
const treehouseDecor=(()=>{
 const T=THREE,O=INTERIOR.O
 const chair=document.createElement('button'),panel=document.createElement('dialog')
 chair.id='decorateHome'
 chair.hidden=true
 chair.setAttribute('aria-label','Decorate treehouse')
 chair.innerHTML='<svg viewBox="0 0 60 60" fill="#ffbd44" stroke="#252126" stroke-width="3.4" stroke-linejoin="round"><path fill="#fffaf0" d="M30 2C65 2 67 58 30 58S-7 2 30 2Z"/><path d="M16 32L15 19Q15 9 30 10T45 19L44 32M18 40v8m24-8v8"/><path d="M12 39V28Q18 21 22 29V33H38V28Q42 21 48 28V40Q32 44 12 39Z"/></svg>'
 chair.append('Decorate')
 panel.id='decorateRoom'
 panel.setAttribute('aria-label','Decorate treehouse')
 panel.innerHTML=`<style>
 #decorateHome{position:fixed;z-index:35;left:50%;transform:translateX(-50%);top:var(--ui-top,12px);min-height:48px;cursor:pointer;background:#fffaf0;color:#252126;border:3px solid;border-radius:28px;padding:0 16px 0 4px;font:900 clamp(16px,2vw,20px) Nunito,system-ui,sans-serif;touch-action:manipulation}
 #decorateHome:not([hidden]){display:flex;gap:4px;align-items:center}
 body:has(#watchTask:not([hidden]),.taskAlert:not([hidden]),#gumCount[style*="display: flex"],#mHud[style*="display: block"],#p2Timer[style*="display: block"]) #decorateHome{top:calc(var(--task-top,var(--ui-top,12px)) + 72px)}
 #decorateHome svg{width:40px;height:40px;filter:url(#bubBoil)}
 #decorateHome svg path:first-child{display:none}
 #decorateHome:active{transform:translateX(-50%) scale(.96)}
 #decorateRoom{margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;background:#fff8e7;color:#282329;border:none;padding:0;font:bold 16px ui-rounded,"Arial Rounded MT Bold",sans-serif;user-select:none;-webkit-user-select:none;overflow:hidden}
 #decorateRoom[open]{display:grid;grid-template-columns:1fr clamp(240px,32vw,390px)}
 #decorateRoom *{box-sizing:border-box}
 #decorateRoom button{font:inherit;color:inherit;cursor:pointer;border:2.5px solid currentColor;border-radius:19px;background:#fffefa;padding:6px 12px;min-height:44px;touch-action:manipulation}
 #decorateRoom button:disabled{opacity:.38}
 #decorateRoom button:active{transform:scale(.95)}
 #decorateRoom button[aria-pressed=true]{background:#ffda68;border-color:#262129}
 #decorateRoom main{position:relative;min-width:0;min-height:0;overflow:visible}
 #decorateRoom nav,#decorateRoom footer{z-index:1;pointer-events:none}
 #decorateRoom main button{pointer-events:auto}
 #decorateRoom nav{display:flex;position:absolute;top:max(6px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));right:8px;gap:6px;align-items:center}
 #decorateRoom .lens{display:flex;gap:4px;margin-left:auto}
 #decorateRoom .lens button{width:44px;height:44px;padding:0;border-radius:50%;font:700 23px system-ui;line-height:1}
 #decorateRoom .lens svg{display:block;width:24px;height:24px;margin:auto}
 #decorateRoom .view{cursor:grab}
 #decorateRoom .view:active{cursor:grabbing}
 @media(max-width:385px){#decorateRoom nav{gap:2px;left:3px;right:3px}#decorateRoom nav button{font-size:13px;padding:3px 5px}#decorateRoom .lens{gap:1px}}
 #decorateRoom .done{margin-left:auto;background:#97e4aa;display:flex;align-items:center;gap:2px}
 #decorateRoom .done svg{width:22px;height:22px}
 #decorateRoom .view{position:absolute;inset:0;touch-action:none}
 #decorateRoom .view canvas,#decorateRoom .view svg{position:absolute;width:100%;height:100%;inset:0}
 #decorateRoom .view svg{pointer-events:none}
 #decorateRoom footer{display:flex;align-items:center;justify-content:center;gap:5px;position:absolute;bottom:max(8px,env(safe-area-inset-bottom));width:100%}
 #decorateRoom output{font-size:14px;text-align:center;max-width:48%;padding:6px 11px;background:#fffefaeb;border-radius:16px}
 #decorateRoom aside{position:relative;z-index:2}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateX(100%)}
 #decorateRoom.carrying aside{pointer-events:none}
 #decorateRoom.carrying .trayToggle{visibility:hidden}
 #decorateRoom .trayToggle{position:absolute;right:100%;top:calc(50% - 24px);width:48px;height:48px;padding:0;display:grid;place-items:center;background:#ffda68;border:3px solid;border-radius:24px 0 0 24px}
 /* Let the tab detach as the drawer leaves so its entire target is in reach. */
 #decorateRoom.trayHidden .trayToggle{translate:calc(-3px - max(40px,env(safe-area-inset-right))) 0;border-radius:24px}
 #decorateRoom .trayToggle svg{width:28px;height:28px}
 #decorateRoom.trayHidden .trayToggle svg{transform:rotate(180deg)}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom aside,#decorateRoom footer{transition:transform 210ms cubic-bezier(.2,.75,.25,1)}
 #decorateRoom .trayToggle{transition:translate 210ms cubic-bezier(.2,.75,.25,1),border-radius 210ms}
 #decorateRoom.carrying aside,#decorateRoom.carrying footer{transition-duration:155ms}
 }
 #decorateRoom aside{min-height:0;min-width:0;border-left:3px solid;background:#ffefcd;display:flex;flex-direction:column;padding:6px max(7px,env(safe-area-inset-right)) 5px 7px;gap:6px}
 #decorateRoom header{display:flex;gap:5px;overflow-x:auto;flex:none;scrollbar-width:thin}
 #decorateRoom header button{scroll-margin-left:51px;flex:0 0 76px;padding:1px;font-size:12px;white-space:nowrap;border-radius:13px}
 #decorateRoom header svg{display:block;width:68px;height:50px;margin:auto}
 #decorateRoom .all{position:sticky;left:0;z-index:1;flex-basis:46px}
 #decorateRoom section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:auto;overscroll-behavior:contain;align-content:start;gap:5px;padding-bottom:24px}
 #decorateRoom section button{position:relative;width:100%;height:100%;overflow:hidden;padding:0;border-radius:15px;border-color:#ddbc8d;touch-action:pan-y}
 #decorateRoom section canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;touch-action:pan-y}
 #decorateRoom section button.placed:after{content:"✓";position:absolute;right:3px;top:1px;color:#126c42}
 #decorateRoom section p{grid-column:1/-1;text-align:center;font-size:14px}
 #decorateRoom .livingScene{position:relative;flex:none;isolation:isolate;overflow:hidden;border-radius:15px;background:#d8efe1}
 #decorateRoom .livingScene:not([hidden]){display:flex;height:clamp(72px,10vw,126px)}
 #decorateRoom .nook{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 #decorateRoom .livingScene button{position:relative;flex:1;min-width:0;border:0;padding:0;background:none;outline-offset:-4px}
 #decorateRoom .livingScene button svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#332730;stroke-width:2.9;stroke-linejoin:round;stroke-linecap:round}
 #decorateRoom .livingScene.filtered button[aria-pressed=false] svg{stroke:#497566}
 #decorateRoom .livingScene.filtered button[aria-pressed=false] path[fill]:not([fill=none]){fill:#f9fff2}
 #decorateRoom .livingScene button[aria-pressed=true] .rays{display:block}
 #decorateRoom .livingScene .rays{display:none;stroke:#197457;stroke-width:4}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom .livingScene button[aria-pressed=true] svg{animation:nookTap 240ms ease-out;transform-origin:50% 85%}
 }
 @keyframes nookTap{0%{transform:scale(.95)}52%{transform:scale(1.055)}}
 #decorateRoom .livingScene:not([hidden])+section{background:#fffefa;border-radius:14px}
 #decorateRoom .livingScene:not([hidden])+section button{border:none}
 @media(max-aspect-ratio:1/1){
 #decorateRoom[open]{--trayHeight:calc(clamp(254px,34vh,310px) + max(0px,env(safe-area-inset-bottom) - 5px));grid-template-columns:1fr;grid-template-rows:1fr var(--trayHeight)}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateY(100%)}
 #decorateRoom:is(.trayHidden,.carrying) footer{transform:translateY(var(--trayHeight))}
 #decorateRoom .livingScene:not([hidden]){height:clamp(62px,34vh - 192px,105px)}
 #decorateRoom .livingScene:not([hidden])+section{padding-bottom:0;overflow-y:hidden;scrollbar-width:none}
 #decorateRoom footer{width:calc(100% - 94px)}
 #decorateRoom footer button{flex:none;font-size:14px;padding:4px 7px}
 #decorateRoom output{min-width:0;font-size:13px;padding:5px}
 #decorateRoom .trayToggle{right:40px;top:auto;bottom:100%;border-radius:24px 24px 0 0}
 #decorateRoom.trayHidden .trayToggle{translate:0 calc(-3px - max(40px,env(safe-area-inset-bottom)))}
 #decorateRoom .trayToggle svg{transform:rotate(90deg)}
 #decorateRoom.trayHidden .trayToggle svg{transform:rotate(-90deg)}
 #decorateRoom aside{border:0;border-top:3px solid;padding-bottom:max(6px,env(safe-area-inset-bottom))}
 #decorateRoom section{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:80px;grid-template-rows:80px;overflow-x:auto}#decorateRoom section button,#decorateRoom section canvas{touch-action:pan-x}
 }
 @media(max-height:440px){#decorateRoom button{font-size:14px;padding:4px 8px}#decorateRoom header svg{height:41px}#decorateRoom output{font-size:12px}}
 </style><main><nav><button class="undo">↶ Undo</button>
 <div class="lens"><button class="out" aria-label="Zoom out" title="Zoom out">−</button>
 <button class="resetView" aria-label="Reset view" title="Reset view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><circle cx="12" cy="12" r="3.5"/></svg></button>
 <button class="in" aria-label="Zoom in" title="Zoom in">+</button></div><button class="done">${document.getElementById('bubbleClose').innerHTML}Done</button></nav>
 <div class="view"><canvas></canvas><svg><polygon fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="6 6"/></svg></div>
 <footer><output aria-live="polite"></output><button class="turn">↻ Turn</button><button class="away">Put away</button></footer></main>
 <aside><button class="trayToggle" aria-controls="decorCategories decorLiving decorFurniture">
 <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 5Q15 9 19 14Q15 19 10 23" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
 </button><header id="decorCategories"></header>
 <div class="livingScene" id="decorLiving" role="group" aria-label="Living room furniture. Tap the selected drawing again to see all." hidden>
 <svg class="nook" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#80af9c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <!-- Painted planks and the treehouse porthole -->
  <path d="M0 19Q146 17 300 20M0 42Q168 44 300 41M0 67L300 66M20 0L19 74 0 94M279 0L281 74 300 94M20 74H281"/>
  <path d="M2 94Q146 92 298 94M70 74L52 110M115 74L108 110M189 74L197 110M235 74L250 110"/>
  <path fill="#fff6cc" d="M130 26C129 0 170-1 171 24S131 54 130 26Z"/>
  <path fill="#a8dfdf" d="M135 25C135 6 165 6 166 24S135 46 135 25Z"/>
  <path d="M151 10L150 40M135 25H166M31 9l5 1m43 16q8-4 14 0m113-15h7m57 18h-6M94 52l9-1"/>
  <path fill="#fff8df" d="M125 42Q152 41 176 42V46H125Z"/>
  <path fill="#f4d793" stroke="#c29660" d="M66 92Q68 81 151 81T235 92Q235 104 153 104T66 92Z"/>
  <path stroke="#fff6cc" d="M77 92Q79 85 150 85T224 92Q220 100 151 100T77 92Z"/>
 </svg>
 <button aria-label="Soft seats" title="Soft seats" data-series="Soft Seats">
 <svg viewBox="0 0 100 110" aria-hidden="true">
  <path fill="#834935" d="M28 81L27 93H34L38 82M68 83L72 94H79L78 80"/>
  <path fill="#ec7759" d="M23 68Q17 47 21 34C24 20 78 17 83 35Q87 49 81 68L80 81Q51 87 25 81Z"/>
  <path fill="#ffac80" d="M28 59Q25 44 30 36C36 29 70 27 75 35Q79 39 75 59Z"/>
  <path fill="#ffdf68" d="M35 42Q45 43 56 38L61 57Q52 61 40 61Z"/>
  <path d="M48 54Q37 49 43 46Q45 45 47 47Q49 42 52 45Q55 48 48 54Z" fill="#ea654a" stroke-width="1.6"/>
  <path fill="#d95542" d="M15 68C4 57 16 46 27 53Q34 56 32 72L72 71Q70 51 81 50C95 47 98 62 89 67L87 81Q54 88 18 83Z"/>
  <path fill="#ff9b68" d="M32 70Q30 60 37 59Q55 57 68 59Q74 60 72 71Q51 74 32 70Z"/>
  <path d="M16 66l9 1m55-1 9-1" fill="none"/>
 </svg></button>
 <button aria-label="Tables" title="Tables" data-series="Parlor Tables">
 <svg viewBox="0 0 100 110" aria-hidden="true">
  <path fill="#269886" d="M42 66Q48 82 35 85C12 88 23 96 51 95Q82 94 73 87C64 83 54 89 58 65Z"/>
  <path fill="#f3b04f" d="M10 60V66C16 78 86 76 90 65V59Z"/>
  <path fill="#fff2c7" d="M10 60C11 47 91 48 90 59S10 73 10 60Z"/>
  <path d="M47 76Q49 85 43 87M22 59Q27 56 34 57" fill="none"/>
 </svg></button>
 <button aria-label="Cabinet and books" title="Cabinet and books" data-series="Brownstone">
 <svg viewBox="0 0 100 110" aria-hidden="true">
  <path fill="#834935" d="M23 74L21 91H27L32 76M69 75L74 92H80L79 74"/>
  <path fill="#289884" d="M18 40L82 39 81 81Q51 83 19 80Z"/>
  <path fill="#97d7b7" d="M23 46H77V61Q50 63 23 61Z"/>
  <path fill="#ffce56" d="M46 53C46 47 55 48 54 53S46 58 46 53Z"/>
  <path fill="#684331" d="M25 65H76V77H25Z"/>
  <path fill="#f9b454" d="M30 71L58 70 59 77 30 76Z"/>
  <path fill="#80c6d6" d="M39 65H68V71H39Z"/>
  <path fill="#d88b43" d="M14 35L85 34 87 42Q53 45 13 43Z"/>
  <path fill="#fa8364" d="M39 27H71V34H39Z"/>
  <path fill="#fff2c7" d="M33 20L64 21 63 27 32 26Z"/>
 </svg></button>
 </div>
 <section id="decorFurniture"></section></aside>`
 document.body.append(chair,panel)
 const $=s=>panel.querySelector(s),view=$('.view'),canvas=$('canvas'),guide=$('polygon'),tray=$('section'),tabs=$('header')
 const camera=new T.PerspectiveCamera(60,1,.04,40),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),-O.y)
 const draft=new T.Group(),sizes=new Map(),undo=[],scroll=new Map()
 let room,rows,selected=-1,drag,dirty=false,saving=false,groups,category=1,observer,rect,opening,returnTimer
 const tell=t=>$('output').textContent=t
 function dispose(m){m.traverse(c=>{c.geometry?.dispose();c.material?.dispose()});m.parent?.remove(m)}
 function update(){
  draft.children.forEach((m,i)=>{
   const e=rows[i]
   const held=drag?.i===i?drag.pointer:null
   m.position.set(held?.x??e.x,held ? .53 : 0,held?.z??e.z)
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
    const {min,max}=m.geometry.boundingBox
    sizes.set(m.name,[Math.max(-min.x,max.x),Math.max(-min.z,max.z)])
   }
   draft.add(m)
  }
  update()
  $('.turn').hidden=$('.away').hidden=selected<0
  $('.undo').disabled=!undo.length
  for(const b of tray.querySelectorAll('button'))b.classList.toggle('placed',rows.some(e=>e.furniture===b.dataset.id||e.toy===b.dataset.id))
 }
 function bounds(e){
  const [w,d]=sizes.get(e.furniture),x=e.a%2?d:w,z=e.a%2?w:d
  return [e.x-x,e.z-z,e.x+x,e.z+z]
 }
 const hit=(a,b,g=0)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g
 const blocks=i=>room.decorBounds.concat(rows.filter((e,j)=>j!==i).map(bounds))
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
  const a=bounds(rows[i]),x=P.x-O.x,z=P.z-O.z
  if(a.some(v=>Math.abs(v)>3.485))return 'Stay on the floor'
  if(room.floorSocks&&hit(a,[-.68,-1.58,.08,-.82]))return 'Leave the socks clear'
  if(hit(a,[2.74,-.53,3.5,.53]))return 'Leave the door clear'
  if(hit(a,[x-.21,z-.21,x+.21,z+.21])||hit(a,[-.22,.98,.22,1.42]))return 'Leave room to stand'
  if(blocks(i).some(b=>hit(a,b,.019)))return 'Needs more space'
  return connected()?'':'Leave a path to the bed and door'
 }
 // Orbit the same spot and heading as Walk. The game camera stays parked
 // until Done or Cancel, including its pitch and any saved look offsets.
 const hint='Drag the room to look around'
 let heading,yaw,tilt,zoom
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
 function positionCamera(){
  const radius=2.65*Math.pow(1.25,zoom)
  const rise=limit(1.3+tilt*2.2+.18*zoom,.83,2.94)
  camera.position.set(P.x+Math.sin(yaw)*radius,O.y+rise,P.z+Math.cos(yaw)*radius)
  camera.rotation.set(-(.20+tilt),yaw,0,'YXZ')
  camera.updateMatrixWorld()
  room.decorEye=camera.position.clone().sub(O)
  room.cutaway()
  $('.out').disabled=zoom===4
  $('.in').disabled=zoom===-2
  dirty=true
 }
 function resetView(){
  yaw=heading;tilt=zoom=0
  positionCamera()
 }
 for(const [selector,delta] of [['.in',-1],['.out',1],['.resetView',0]]){
  $(selector).onclick=()=>{
   if(drag||saving)return
   if(!delta)return resetView()
   zoom=limit(zoom+delta,-2,4)
   positionCamera()
  }
 }
 function aim(x,y){
  ray.setFromCamera({x:(x-rect.left)*2/rect.width-1,y:1-(y-rect.top)*2/rect.height},camera)
  // Above the horizon there is no landing point. Still allow a mesh hit.
  if(ray.ray.direction.y>=-.02)return null
  return ray.ray.intersectPlane(floor,new T.Vector3())?.sub(O)
 }
 function project(x,z){
  return new T.Vector3(O.x+x,O.y,O.z+z).project(camera)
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
  const corners=[[x,z],[r,z],[r,b],[x,b]].map(([a,c])=>project(a,c))
  if(corners.some(p=>p.z>1||p.z< -1)){guide.removeAttribute('points');return}
  guide.setAttribute('points',corners.map(p=>[(p.x+1)*rect.width/2,(1-p.y)*rect.height/2].join(',')).join(' '))
  guide.setAttribute('stroke',drag?.error?'#cf3535':'#137653')
 }
 // Render visible inventory items only, using a small square viewport.
 const icons=new Map()
 function thumbnail(b,item,toy){
  const c=b.firstChild
  if(!icons.has(item.id)){
   const m=(toy?ScribbleToys:ScribbleFurniture).make(T,item),scene=new T.Scene()
   scene.background=new T.Color(0xfffefa)
   scene.add(m)
   const box=new T.Box3().setFromObject(m),center=box.getCenter(new T.Vector3())
   const s=box.getSize(new T.Vector3()),r=Math.max(s.x,s.z,s.y)*.76
   const cam=new T.OrthographicCamera(-r,r,r,-r,.01,50)
   cam.position.copy(center).add(new T.Vector3(3,3,7));cam.lookAt(center)
   const vp=renderer.getViewport(new T.Vector4()),size=128/renderer.getPixelRatio()
   renderer.setRenderTarget(null)
   renderer.setViewport(0,0,size,size)
   renderer.render(scene,cam)
   c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-128,128,128,0,0,128,128)
   renderer.setViewport(vp);dispose(m)
   const cache=c.cloneNode()
   cache.getContext('2d').drawImage(c,0,0)
   icons.set(item.id,cache)
  }else c.getContext('2d').drawImage(icons.get(item.id),0,0)
 }
 const living=$('.livingScene')
 let series=''
 const scrollKey=()=>series||category
 for(const [i,b] of [...living.querySelectorAll('button')].entries()){
  const rays=document.createElementNS('http://www.w3.org/2000/svg','path')
  rays.setAttribute('class','rays')
  rays.setAttribute('d','M0 0l-5-6M9-3l1-8M18 0l6-6')
  rays.setAttribute('transform',['translate(72 19)','translate(73 46)','translate(69 20)'][i])
  b.querySelector('svg').append(rays)
  b.onclick=()=>{
   if(!drag&&!saving)browse(category,series===b.dataset.series?'':b.dataset.series)
  }
 }
 function browse(i,filter=''){
  observer?.disconnect()
  if(tray.childElementCount)scroll.set(scrollKey(),[tray.scrollLeft,tray.scrollTop])
  category=i
  const group=groups[i],toy=i===groups.length-1
  living.hidden=group.name!=='Living room'
  series=living.hidden?'':filter
  living.classList.toggle('filtered',!!series)
  for(const b of living.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.series===series)
  const items=series?group.items.filter(it=>it.series===series):group.items
  Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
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
   b.title=it.name;b.setAttribute('aria-label',it.name);b.dataset.id=it.id
   b.innerHTML='<canvas width="128" height="128"></canvas>'
   b.onpointerdown=e=>start(e,it,toy)
   b.onclick=e=>{if(!e.detail&&!saving&&!drag)choose(it,toy)}
   tray.append(b);observer.observe(b)
  }
  if(!list.size)tray.innerHTML='<p>Win a friend at the claw machine to bring it home.</p>'
  tray.scroll(...(scroll.get(scrollKey())||[0,0]))
  tell(selected<0?hint:'Drag to move')
  sync()
 }
 const snapshot=()=>rows.map(e=>({...e}))
 function record(before){
  if(JSON.stringify(before)===JSON.stringify(rows))return
  undo.push(before)
  if(undo.length>60)undo.shift()
 }
 function choose(item,toy){
  const before=snapshot()
  if(toy){
   if(selected<0){tell('Pick a piece of furniture first');return}
   const e=rows[selected],remove=e.toy===item.id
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
    if(!found){rows=before;selected=-1;sync();tell('Make some room first');return}
   }
   tell(item.name)
  }
  record(before);sync()
 }
 // The mesh tracks the finger every frame. Only the landing guide uses
 // the room grid. Cross the midpoint plus a small margin before switching.
 const cell=.25
 function landingAxis(value,old,half,edges){
  if(old!=null&&Math.abs(value-old)<cell*.72)return old
  const grid=Math.round(value/cell)*cell
  const edge=edges.reduce((a,b)=>Math.abs(value-a)<Math.abs(value-b)?a:b)
  return Math.abs(value-edge)<=.11?edge:limit(grid,-3.45+half,3.45-half)
 }
 function advanceGuide(d,p){
  const e=rows[d.i],a=bounds(e),w=(a[2]-a[0])/2,h=(a[3]-a[1])/2
  const xs=[-3.45+w,3.45-w],zs=[-3.45+h,3.45-h]
  for(const [l,t,r,b] of blocks(d.i)){
   if(p.z+h>=t-.95&&p.z-h<=b+.95)xs.push(l-w-.05,r+w+.05,l+w,r-w,(l+r)/2)
   if(p.x+w>=l-.95&&p.x-w<=r+.95)zs.push(t-h-.05,b+h+.05,t+h,b-h,(t+b)/2)
  }
  const x=landingAxis(p.x,d.landing?.x,w,xs),z=landingAxis(p.z,d.landing?.z,h,zs)
  if(d.landing?.x===x&&d.landing?.z===z)return ''
  // Never publish an obstructed footprint, including one that seals the exit.
  const oldX=e.x,oldZ=e.z
  e.x=x;e.z=z
  const reason=invalid(d.i)
  if(reason){e.x=oldX;e.z=oldZ}
  else d.landing={x,z}
  return reason
 }
 // Manual hiding lasts for this visit. A drag only borrows the same slide.
 const trayToggle=$('.trayToggle')
 function setTrayHidden(hidden){
  panel.classList.toggle('trayHidden',hidden)
  tabs.inert=living.inert=tray.inert=hidden
  trayToggle.setAttribute('aria-expanded',String(!hidden))
  trayToggle.title=hidden?'Show furniture tray':'Hide furniture tray'
  trayToggle.setAttribute('aria-label',trayToggle.title)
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
 function start(ev,item=null,toy=false){
  if(saving||drag||ev.button!==0)return
  const sx=ev.clientX,sy=ev.clientY,id=ev.pointerId
  const p=aim(sx,sy)
  let i=item?rows.findIndex(e=>e.furniture===item.id):pick()
  if(!item&&i<0&&p){
   i=rows.findIndex(e=>{
    const [x,z,r,b]=bounds(e)
    return p.x>=x&&p.x<=r&&p.z>=z&&p.z<=b
   })
  }
  ev.currentTarget.setPointerCapture(id)
  // A pointer keeps its original job until release, even crossing a chair.
  if(!item&&i<0){
   drag={id,sx,sy,view:true,yaw,tilt}
   return
  }
  // Preserve the screen offset to the base, even for a grip above the horizon.
  const e=rows[i],base=item?null:project(e.x,e.z)
  const dx=item?0:rect.left+(1+base.x)*rect.width/2-sx
  const dy=item?0:rect.top+(1-base.y)*rect.height/2-sy
  drag={id,item,toy,before:snapshot(),old:selected,i:-1,index:i,dx,dy,landing:item?null:{x:e.x,z:e.z},sx,sy}
 }
 view.onpointerdown=e=>start(e)
 panel.onpointermove=ev=>{
  if(!drag||drag.id!==ev.pointerId)return
  const d=drag,x=ev.clientX,y=ev.clientY
  if(d.toy||!d.moved&&Math.hypot(x-d.sx,y-d.sy)<5)return
  d.moved=true
  if(d.view){
   yaw=d.yaw-(x-d.sx)*.008*(LOOK_FLIP_X?-1:1)
   tilt=limit(d.tilt-(y-d.sy)*.004*(LOOK_FLIP_Y?-1:1),-.24,.49)
   positionCamera()
   return
  }
  if(!d.carrying){
   // Starting a scroll along the inventory should never dismiss it.
   if(d.item){
    const bottom=matchMedia('(max-aspect-ratio:1/1)').matches
    const inward=bottom?d.sy-y:d.sx-x,along=bottom?x-d.sx:y-d.sy
    const inTray=bottom?y>=opening.bottom:x>=opening.right
    if(inward<5||(inTray&&inward<Math.abs(along))){d.browsing=true;return}
   }
   clearTimeout(returnTimer)
   panel.classList.add('carrying')
   d.carrying=true
  }
  const p=aim(x+d.dx,y+d.dy)
  if(!p||Math.max(Math.abs(p.x),Math.abs(p.z))>4.5){
   d.error='Drag onto the floor';tell(d.error);dirty=true
   return
  }
  if(d.i<0){
   settle=null
   if(d.index<0)d.index=rows.push({furniture:d.item.id,toy:'',x:0,z:0,a:0})-1
   d.i=selected=d.index;sync()
  }
  d.pointer=p
  const outside=x<rect.left||x>rect.right||y<rect.top||y>rect.bottom
  const reason=outside?'Drag into the room':advanceGuide(d,p)
  d.error=outside||!d.landing?reason:''
  tell(d.error||(reason?'Release on the dashes':'Release to place'))
  update()
 }
 let settle=null
 function finish(ev,cancel){
  const d=drag
  if(!d||ev&&ev.pointerId!==d.id)return
  drag=null
  if(d.view){
   if(cancel){yaw=d.yaw;tilt=d.tilt;positionCamera()}
   else if(!d.moved){selected=-1;sync();tell(hint)}
   return
  }
  if(d.carrying)endCarry(!cancel&&!d.error&&d.i>=0?260:0)
  if(cancel||d.error){rows=d.before;selected=d.old;tell(d.error||'Drag to move')}
  else if(d.i<0){
   if(d.item){if(!d.browsing)choose(d.item,d.toy);return}
   selected=d.index;tell('Drag to move')
  }else{
   record(d.before);tell('Placed')
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)settle={start:performance.now(),mesh:draft.children[selected],from:d.pointer,to:d.landing}
  }
  sync()
 }
 panel.onpointerup=e=>finish(e,false)
 panel.onpointercancel=e=>finish(e,true)
 panel.onlostpointercapture=e=>finish(e,true)
 window.addEventListener('blur',()=>finish(null,true))
 $('.turn').onclick=()=>{
  if(drag||saving)return
  const before=snapshot(),e=rows[selected]
  e.a=(e.a+1)%4
  const error=invalid(selected)
  if(error)rows=before
  else record(before)
  tell(error||'Turned');sync()
 }
 $('.away').onclick=()=>{
  if(drag||saving)return
  record(snapshot());rows.splice(selected,1);selected=-1;tell('Put away');sync()
 }
 $('.undo').onclick=()=>{
  if(drag||saving||!undo.length)return
  rows=undo.pop();selected=-1;tell('Undone');sync()
 }
 function close(){
  endCarry()
  observer.disconnect()
  scroll.set(scrollKey(),[tray.scrollLeft,tray.scrollTop]);tray.replaceChildren()
  for(const m of [...draft.children])dispose(m)
  room.group.remove(draft)
  room.furnitureGroup.visible=true;room.decorating=false;room.decorEye=null;room.cutaway()
  inp.F=inp.B=inp.L=inp.R=false
  panel.close();chair.hidden=false
 }
 function cancel(){if(!saving){finish(null,true);close()}}
 panel.oncancel=e=>{e.preventDefault();cancel()}
 $('.done').onclick=async()=>{
  if(drag||saving)return
  if(!undo.length){close();return}
  for(let i=0;i<rows.length;i++){
   const error=invalid(i)
   if(error){selected=i;sync();tell(error);return}
  }
  saving=true;tell('Saving…')
  try{
   await window.saveTreehouseFurniture(rows)
   room.setFurniture(rows);close()
  }catch(err){tell(err.message)}
  finally{saving=false}
 }
 chair.onclick=()=>{
  room=INTERIOR.room
  if(!room?.getFurniture||INTERIOR.busy||panel.open)return
  rows=room.getFurniture();selected=-1;undo.length=0;settle=null
  const items=ScribbleFurniture.items
  groups=[{name:'All',svg:'',items},...globalThis.decorScenes(items)]
  const prizes=new Set(rows.map(r=>r.toy))
  if(window.homeDisplay?.toy)prizes.add(window.homeDisplay.toy)
  for(const id of MH.load('arcade.claw.won',[])||[])prizes.add(id)
  groups.at(-1).items=ScribbleToys.items.filter(t=>prizes.has(t.id))
  tabs.replaceChildren()
  groups.forEach(({name,svg},i)=>{
   const b=document.createElement('button')
   b.innerHTML=svg;b.append(name)
   if(!i)b.className='all'
   b.onclick=()=>{if(!drag&&!saving){browse(i);b.scrollIntoView({block:'nearest',inline:'nearest'})}}
   tabs.append(b)
  })
  chair.hidden=true;room.decorating=true
  heading=Math.atan2(cam.position.x-P.x,cam.position.z-P.z)
  yaw=heading;tilt=zoom=0
  room.furnitureGroup.visible=false;room.group.add(draft)
  setTrayHidden(false)
  panel.showModal();resize();browse(category,series)
 }
 window.addEventListener('resize',()=>{if(panel.open){finish(null,true);endCarry();resize()}})
 for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
  if(panel.open)e.stopImmediatePropagation()
 },true)
 return {frame(){
  if(!panel.open){
   const show=INTERIOR.on&&INTERIOR.roomKey==='treehouse'&&!INTERIOR.busy&&state==='play'&&talk===null&&!window.labEditing&&!P2.running&&!globalThis.STORY?.modal()&&!mapBox.classList.contains('big')&&!invBigEl.open&&!globalThis.playtestDashboard?.isOpen()
   if(chair.hidden===show)chair.hidden=!show
   return false
  }
  if(settle){
   const m=settle.mesh,t=Math.min(1,(performance.now()-settle.start)/185)
   // Looking around during a drop must not leave a piece suspended.
   const grabbed=drag?.i>=0&&draft.children[drag.i]===m
   if(!grabbed){
    const {from,to}=settle,k=(1-t)**3
    const lift=t>=1?0:.53*k+.036*Math.sin(Math.PI*Math.max(0,(t-.48)/.52))
    m.position.set(to.x+(from.x-to.x)*k,lift,to.z+(from.z-to.z)*k)
   }
   if(t>=1||grabbed||m.parent!==draft)settle=null
   dirty=true
  }
  if(dirty)draw()
  return true
 }}
})()
