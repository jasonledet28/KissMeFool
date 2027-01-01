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
 const controls=(()=>{
  const pen=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
  return {
   undo:pen('M9 4L3 9.5 9 15M4 9.5C13 9 21 8 20 19.5'),
   turn:pen('M20 10C18 1 6 1 4 9S10 25 18 18M14 9L20.5 11 21 4.5'),
   away:pen('M12 3L12 12M8 8L12 12 16 8M3 12L3.5 20.5Q12 21 20.5 20L21 12M3 12L6 15.5H18L21 12'),
   minus:pen('M4.5 12.2Q12 11.7 19.5 12'),
   plus:pen('M4.5 12.2Q12 11.7 19.5 12M12.2 4.5Q11.7 11 12 19.5'),
   prizes:'<svg aria-hidden="true" viewBox="0 0 66 48" fill="none" stroke="#352735" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M33 2V12M29 11C15 16 14 27 22 33M37 11C50 16 52 27 44 33"/>'+
    '<path fill="#82dfbd" d="M26 8Q33 6.5 40 8V15Q35 16.5 26 15Z"/>'+
    '<path fill="#ffd35b" d="M33 18L38 27L48 29L41 36L42 46L33 41L24 45L25 35L18 28L28 27Z"/>'+
    '<path stroke="#ef5948" d="M8 21L11 23M10 31L5 32M56 19L60 16M56 28L61 29"/></svg>'
  }
 })()

 const checkmark=document.getElementById('bubbleClose').innerHTML
 panel.innerHTML=`<style>
 #decorateHome{position:fixed;z-index:35;left:50%;transform:translateX(-50%);top:var(--ui-top,12px);min-height:48px;cursor:pointer;background:#fffaf0;color:#252126;border:3px solid;border-radius:28px;padding:0 16px 0 4px;font:900 clamp(16px,2vw,20px) Nunito,system-ui,sans-serif;touch-action:manipulation}
 #decorateHome:not([hidden]){display:flex;gap:4px;align-items:center}
 body:has(#watchTask:not([hidden]),.taskAlert:not([hidden]),#gumCount[style*="display: flex"],#mHud[style*="display: block"],#p2Timer[style*="display: block"]) #decorateHome{top:calc(var(--task-top,var(--ui-top,12px)) + 72px)}
 #decorateHome svg{width:40px;height:40px;filter:url(#bubBoil)}
 #decorateHome svg path:first-child{display:none}
 #decorateHome:active{transform:translateX(-50%) scale(.96)}
 #decorateRoom{--paper:#fcfaf4;--ink:#1a1a1a;--cream:#f3eee4;--gold:#ffda68;--mint:#97e4aa;--side:max(40px,var(--ui-side,40px));--top:max(40px,var(--ui-top,40px));--bottom:max(40px,var(--ui-bottom,40px));--tray:clamp(222px,32vw,386px);margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;background:var(--paper);color:var(--ink);border:0;padding:0;font:900 clamp(14px,1.6vw,17px)/1.12 Nunito,ui-rounded,sans-serif;user-select:none;-webkit-user-select:none;overflow:hidden}
 #decorateRoom[open]{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--tray) + var(--side))}
 #decorateRoom *{box-sizing:border-box}
 #decorateRoom button{font:inherit;color:inherit;cursor:pointer;border:2.5px solid;border-radius:22px 24px 21px 25px;background:var(--paper);padding:0 12px;min-height:44px;touch-action:manipulation}
 #decorateRoom button:disabled{color:#82786b;background:#ece3d2;border-color:#746758}
 #decorateRoom button:active{transform:scale(.95)}
 #decorateRoom button:focus-visible{outline:3px solid #13694e;outline-offset:-4px}
 #decorateRoom button[aria-pressed=true]{background:var(--gold);border-color:var(--ink)}
 #decorateRoom main{position:relative;min-width:0;min-height:0;overflow:visible}
 #decorateRoom nav,#decorateRoom footer{display:flex;align-items:center;position:absolute;z-index:1;pointer-events:none;left:var(--side);right:12px;gap:6px}
 #decorateRoom main button{pointer-events:auto;flex:none;display:flex;align-items:center;justify-content:center;gap:4px;box-shadow:0 2px 0 var(--ink)}
 #decorateRoom main button[hidden]{display:none}
 #decorateRoom main button:disabled{box-shadow:0 2px 0 #746758}
 #decorateRoom main button:active{box-shadow:none}
 #decorateRoom main button svg{width:23px;height:23px;flex:none}
 #decorateRoom nav{top:var(--top);justify-content:space-between}
 #decorateRoom .lens{display:flex;border:2.5px solid;background:var(--paper);border-radius:26px 24px 25px 22px;box-shadow:0 2px 0 var(--ink)}
 #decorateRoom .lens button{position:relative;width:44px;height:44px;padding:0;border:0;background:none;box-shadow:none}
 #decorateRoom .resetView:before,#decorateRoom .resetView:after{content:"";position:absolute;left:0;top:10px;height:24px;border-left:2px solid #cabea8;transform:rotate(3deg)}
 #decorateRoom .resetView:after{left:100%}
 #decorateRoom .view{cursor:grab;position:absolute;inset:0;touch-action:none}
 #decorateRoom .view:active{cursor:grabbing}
 #decorateRoom .view canvas,#decorateRoom .view svg{position:absolute;width:100%;height:100%;inset:0}
 #decorateRoom .view svg{pointer-events:none}
 #decorateRoom .done{background:var(--mint);gap:2px;padding-left:8px}
 #decorateRoom footer{justify-content:center;bottom:calc(var(--bottom) + 2px)}
 #decorateRoom output{font:800 clamp(13px,1.45vw,16px)/1.15 Nunito,ui-rounded,sans-serif;text-align:center;padding:7px 13px;background:var(--cream);border-radius:19px 16px 18px 15px}
 #decorateRoom aside{position:relative;z-index:2;margin:var(--top) var(--side) var(--bottom) 0;min-height:0;min-width:0;border:3px solid #29221f;border-radius:24px 21px 25px 22px;background:var(--paper);display:flex;flex-direction:column;padding:11px;gap:9px}
 #decorateRoom aside:before{content:"";position:absolute;inset:4px;pointer-events:none;border-radius:18px 15px 19px 16px;border:1.5px dashed #b89a73}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateX(calc(100% + var(--side)))}
 #decorateRoom.carrying aside{pointer-events:none}
 #decorateRoom.carrying .trayToggle{visibility:hidden}
 #decorateRoom .trayToggle{position:absolute;right:100%;top:calc(50% - 24px);width:48px;height:48px;padding:0;display:grid;place-items:center;background:var(--gold);border:3px solid;border-radius:24px 0 0 24px}
 #decorateRoom.trayHidden .trayToggle{translate:calc(-3px - var(--side)) 0;border-radius:24px}
 #decorateRoom .trayToggle svg{width:28px;height:28px}
 #decorateRoom.trayHidden .trayToggle svg{transform:rotate(180deg)}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom aside,#decorateRoom footer{transition:transform 210ms cubic-bezier(.2,.75,.25,1)}
 #decorateRoom .trayToggle{transition:translate 210ms cubic-bezier(.2,.75,.25,1),border-radius 210ms}
 #decorateRoom.carrying aside,#decorateRoom.carrying footer{transition-duration:155ms}
 }
 #decorateRoom header{--tab:51px;display:flex;gap:5px;flex:none}
 #decorateRoom .categories{display:flex;gap:5px;overflow-x:auto;padding-right:2px;overscroll-behavior-x:contain;scrollbar-width:none}
 #decorateRoom :is(.categories,section)::-webkit-scrollbar{display:none}
 #decorateRoom header button{display:grid;place-items:center;flex:0 0 var(--tab);height:var(--tab);padding:0;touch-action:pan-x;border-radius:50%;border:2px solid #cfbc9c;background:#f7efdc}
 #decorateRoom header svg{display:block;width:84%;height:84%;pointer-events:none}
 #decorateRoom header button[aria-pressed=true] svg{width:90%;height:90%}
 #decorateRoom section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;align-content:start;gap:5px;scrollbar-width:none;border-radius:8px 8px 12px 12px}
 #decorateRoom section button{position:relative;width:100%;height:100%;padding:0;touch-action:pan-y;border:none;background:none;border-radius:10px}
 #decorateRoom section button:after{content:"";position:absolute;left:0;right:-5px;bottom:-3px;border-bottom:1.5px dashed #d8c9ae;pointer-events:none}
 #decorateRoom section button:nth-child(3n):after{right:0}
 #decorateRoom section canvas{display:block;width:100%;height:100%;pointer-events:none;touch-action:pan-y;border-radius:10px}
 #decorateRoom .placed svg{position:absolute;right:1px;top:1px;width:clamp(19px,2.4vw,26px);height:auto;background:var(--mint);border:2px solid #26211d;border-radius:50% 47% 53% 48%;pointer-events:none}
 #decorateRoom section p{grid-column:1/-1;text-align:center;font-size:clamp(14px,1.5vw,17px);line-height:1.25;margin:0;padding:12px 8px}
 #decorateRoom section p svg{width:clamp(64px,11vw,108px);display:block;margin:0 auto 10px}
 #decorateRoom .livingScene{position:relative;flex:none;isolation:isolate;overflow:hidden;border-radius:14px 16px 13px 15px;background:#d8efe1;border:2px solid #372d29}
 #decorateRoom .livingScene:not([hidden]){display:flex;height:clamp(68px,min(10vw,21vh),126px)}
 #decorateRoom .nook{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 #decorateRoom .livingScene button{position:relative;flex:1;min-width:0;border:0;padding:0;background:none}
 #decorateRoom .livingScene button svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#332730;stroke-width:2.9;stroke-linejoin:round;stroke-linecap:round}
 #decorateRoom .livingScene.filtered button[aria-pressed=false] svg{stroke:#497566}
 #decorateRoom .livingScene.filtered button[aria-pressed=false] [fill]:not([fill=none]){fill:#f9fff2}
 #decorateRoom .livingScene button[aria-pressed=true] .rays{display:block}
 #decorateRoom .livingScene .rays{display:none;stroke:#197457;stroke-width:4}
 @media(prefers-reduced-motion:no-preference){
 #decorateRoom header button[aria-pressed=true] svg{animation:nookTap 240ms ease-out;transform-origin:center}
 #decorateRoom .livingScene button[aria-pressed=true] svg{animation:nookTap 240ms ease-out;transform-origin:50% 85%}
 }
 @keyframes nookTap{0%{transform:scale(.95)}52%{transform:scale(1.055)}}
 @media(max-height:440px){
 #decorateRoom aside{padding:9px;gap:6px}
 #decorateRoom aside:before{inset:3px}
 #decorateRoom header{--tab:50px}
 #decorateRoom button{font-size:14px;padding:0 9px}
 #decorateRoom output{font-size:13px;padding:6px 9px}
 }
 @media(max-width:740px){
 #decorateRoom :is(.undo,.turn){width:44px;padding:0}
 #decorateRoom :is(.undo,.turn) span{display:none}
 #decorateRoom nav,#decorateRoom footer{gap:4px;right:8px}
 #decorateRoom .done{padding:0 7px 0 4px}
 #decorateRoom .away{padding:0 8px}
 #decorateRoom .away svg{display:none}
 }
 @media(max-width:595px){
 #decorateRoom nav{gap:3px}
 #decorateRoom .done{padding:0 5px 0 3px}
 }
 @media(max-width:565px){
 #decorateRoom .done{width:44px;padding:0}
 #decorateRoom .done span{display:none}
 }
 @media(max-aspect-ratio:1/1){
 #decorateRoom[open]{--trayHeight:calc(clamp(254px,34vh,310px) + var(--bottom));grid-template-columns:1fr;grid-template-rows:1fr var(--trayHeight)}
 #decorateRoom:is(.trayHidden,.carrying) aside{transform:translateY(calc(100% + var(--bottom)))}
 #decorateRoom:is(.trayHidden,.carrying) footer{transform:translateY(var(--trayHeight))}
 #decorateRoom .livingScene:not([hidden]){height:clamp(62px,34vh - 192px,105px)}
 #decorateRoom nav{right:var(--side)}
 #decorateRoom footer{right:calc(var(--side) + 56px);bottom:8px}
 #decorateRoom:is(.trayHidden,.carrying) footer{bottom:calc(var(--bottom) + 2px)}
 #decorateRoom .trayToggle{right:0;top:auto;bottom:100%;border-radius:24px 24px 0 0}
 #decorateRoom.trayHidden .trayToggle{translate:0 calc(-3px - var(--bottom))}
 #decorateRoom .trayToggle svg{transform:rotate(90deg)}
 #decorateRoom.trayHidden .trayToggle svg{transform:rotate(-90deg)}
 #decorateRoom aside{margin:0 var(--side) var(--bottom);padding:9px;gap:6px}
 #decorateRoom section{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:80px;grid-template-rows:80px;overflow-x:auto}
 #decorateRoom section button,#decorateRoom section canvas{touch-action:pan-x}
 #decorateRoom section button:after{display:none}
 #decorateRoom section p{display:flex;align-items:center;gap:8px;grid-column:span 3;padding:0}
 #decorateRoom section p svg{margin:0;flex:none}
 }
 </style><main><nav><button class="undo" aria-label="Undo" title="Undo">${controls.undo}<span>Undo</span></button>
 <div class="lens"><button class="out" aria-label="Zoom out" title="Zoom out">${controls.minus}</button>
 <button class="resetView" aria-label="Reset view" title="Reset view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><circle cx="12" cy="12" r="3.5"/></svg></button>
 <button class="in" aria-label="Zoom in" title="Zoom in">${controls.plus}</button></div><button class="done" aria-label="Done" title="Done">${checkmark}<span>Done</span></button></nav>
 <div class="view"><canvas></canvas><svg><polygon fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="6 6"/></svg></div>
 <footer><output aria-live="polite"></output><button class="turn" aria-label="Turn" title="Turn">${controls.turn}<span>Turn</span></button><button class="away">${controls.away}Put away</button></footer></main>
 <aside><button class="trayToggle" aria-controls="decorCategories decorIllustration decorFurniture">
 <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 5Q15 9 19 14Q15 19 10 23" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
 </button><header id="decorCategories" role="group" aria-label="Furniture categories"></header>
 <div class="livingScene" id="decorIllustration" role="group" hidden></div>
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
  for(const b of tray.querySelectorAll('button')){
   const placed=rows.some(e=>e.furniture===b.dataset.id||e.toy===b.dataset.id)
   if(placed===b.classList.contains('placed'))continue
   b.classList.toggle('placed',placed)
   b.setAttribute('aria-label',placed?b.title+', in the room':b.title)
   if(placed)b.insertAdjacentHTML('beforeend',checkmark)
   else b.querySelector('svg')?.remove()
  }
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
 const illustration=$('.livingScene')
 let series=''
 const scrollKey=()=>series||category
 // Keep the controls mounted while switching filters so the tapped drawing
 // retains keyboard focus and only the new selection plays its accent.
 function showIllustration(name,filter){
  const art=decorRoomArt[name]
  if(illustration.dataset.room!==name){
   illustration.dataset.room=name
   illustration.hidden=!art
   illustration.style.backgroundColor=art?.wall||''
   illustration.setAttribute('aria-label',name+' furniture. Tap the selected drawing again to see all.')
   illustration.innerHTML=art?.html||''
  }
  series=art?filter:''
  illustration.classList.toggle('filtered',!!series)
  for(const b of illustration.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.series===series)
 }
 illustration.onclick=e=>{
  const b=e.target.closest('button[data-series]')
  if(b&&!drag&&!saving)browse(category,series===b.dataset.series?'':b.dataset.series)
 }
 function browse(i,filter=''){
  observer?.disconnect()
  if(tray.childElementCount)scroll.set(scrollKey(),[tray.scrollLeft,tray.scrollTop])
  category=i
  const group=groups[i],toy=i===groups.length-1
  showIllustration(group.name,filter)
  const items=series?group.items.filter(it=>it.series===series):group.items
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
   b.title=it.name;b.setAttribute('aria-label',it.name);b.dataset.id=it.id
   b.innerHTML='<canvas width="128" height="128"></canvas>'
   b.onpointerdown=e=>start(e,it,toy)
   b.onclick=e=>{if(!e.detail&&!saving&&!drag)choose(it,toy)}
   tray.append(b);observer.observe(b)
  }
  if(!list.size)tray.innerHTML='<p>'+controls.prizes+'Win a friend at the claw machine to bring it home.</p>'
  tray.scroll(...(scroll.get(scrollKey())||[0,0]))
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
  tabs.inert=illustration.inert=tray.inert=hidden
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
   b.title=name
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
  chair.hidden=true;room.decorating=true
  heading=Math.atan2(cam.position.x-P.x,cam.position.z-P.z)
  yaw=heading;tilt=zoom=0
  room.furnitureGroup.visible=false;room.group.add(draft)
  setTrayHidden(false)
  panel.showModal();resize();browse(category,series)
  if(category)strip.children[category-1].scrollIntoView({block:'nearest',inline:'center'})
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
