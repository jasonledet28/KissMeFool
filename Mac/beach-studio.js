// The west face of the first waterfront house past the 7th Avenue courts.
globalThis.beachStudio=(()=>{
 const edge=WATER_OPENINGS[0][1]
 const lot=EDGE_LOTS.filter(l=>l.nz===-1&&l.z>BEACH_Z0&&l.x>edge).sort((a,b)=>a.x-b.x)[0]
 if(!lot||!muralKit)return
 const x=lot.x-lot.w/2-.035,z=lot.z,w=Math.min(lot.d-.55,(lot.h-.78)/.7),h=w*.7
 const base=Math.max(H(x,z-w/2),H(x,z+w/2))+.35
 const point=(u,v)=>[x,base+(1-v)*h,z+(u-.5)*w]
 const wallArt=new THREE.Group(),originX=lot.x,originZ=lot.z
 scene.add(wallArt)
 ;(lot.wallArt??=[]).push(visible=>wallArt.visible=visible)
 ;(lot.moveArt??=[]).push((cx,cy,cz,angle,k,y0)=>{
  wallArt.rotation.y=angle;wallArt.scale.setScalar(k)
  wallArt.position.set(cx,cy,cz).sub(new THREE.Vector3(originX,y0,originZ).multiplyScalar(k).applyQuaternion(wallArt.quaternion))
 })
 const {tiles,sheet}=muralKit
 const seed=[['rainbow',534,294,608],['blue',277,369,410],['swash',732,387,408],[11,220,270,223,-7],[24,785,240,204],[0,509,362,383,-8],['bird',234,445,192,0,1],['hat',284,353,108,10],['bird',780,449,194],['shades',757,400,104,-7],[4,506,156,125,6],[5,100,404,78,-9],[6,917,325,78,8],[13,509,589,352],[8,252,592,97],[19,742,580,81,9]]
 const key='scribble.beachWall.v1',native=typeof window.savedBeachWall==='string'
 let composition=seed,mesh,editing=null
 const validPiece=a=>Array.isArray(a)&&Object.hasOwn(tiles,a[0])&&a.length>=4&&a.slice(1).every(Number.isFinite)
 try{
  const data=JSON.parse((native?window.savedBeachWall:localStorage.getItem(key))||'null')
  if(Array.isArray(data)&&data.length<=80&&data.every(validPiece))composition=data
 }catch{}
 // A tap, a full turn, or two flips can add optional fields without changing the art.
 function muralKey(list){
  return JSON.stringify(list.map(([id,x,y,w,a=0,f=0])=>[id,...[x,y,w,(a%360+360)%360].map(n=>Math.round(n*100)),+!!f]))
 }
 function firstEdit(){return pieces.length>0&&muralKey(pieces)!==muralKey(composition)}
 function hang(){
  if(mesh){wallArt.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}
  mesh=null;if(!composition.length)return
  mesh=muralKit.make(composition,w,h,point)
  mesh.name='Beach mural';mesh.userData.seeFlat=true
  mesh.material.opacity=.95;wallArt.add(mesh)
 }
 hang()
 // Translucent mortar crosses the individual decals, like paint on masonry.
 const mortar=document.createElement('canvas');mortar.width=1000;mortar.height=700
 const m=mortar.getContext('2d')
 m.strokeStyle='rgba(55,43,30,.14)';m.lineWidth=1.6
 for(let j=0;j<28;j++){
  const y=j*25
  m.moveTo(0,y);m.lineTo(1000,y)
  for(let i=j%2?31:0;i<1000;i+=62){m.moveTo(i,y);m.lineTo(i,y+25)}
 }
 m.stroke()
 const brick=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mortar),transparent:true,depthWrite:false}))
 brick.position.set(x-.008,base+h/2,z);brick.rotation.y=-Math.PI/2;brick.renderOrder=2;brick.userData.seeFlat=true;wallArt.add(brick)

 const el=(tag,parent,cls,text)=>{
  const node=document.createElement(tag);if(cls)node.className=cls
  if(text)node.textContent=text
  parent.append(node);return node
 }
 const style=el('style',document.head)
 style.textContent=`
 #beachPaint button{font:800 clamp(13px,2vmin,18px) Nunito,ui-rounded,sans-serif;color:#251e19;background:#fff9e9;border:2.5px solid #251e19;border-radius:14px;cursor:pointer;touch-action:manipulation;padding:0}
 body.spritzTalk :is(#mCompass,#mHud,.previewDock,#ui,#mapBox,#pocketButton,#coinCount,#gumCount){visibility:hidden!important}
 html body.spritzTalk #introBox{width:min(510px,var(--ui-width) - 20px)!important}
 @media(max-height:520px){
 html body.spritzTalk #introBox{padding-inline:20px!important;padding-bottom:21px!important;font-size:15px!important}
 html body.spritzTalk #introBox .in{min-height:68px}
 html body.spritzTalk #introBox .tx{min-height:0}
 }
 #beachPaint{margin:auto;padding:0;width:var(--ui-width);height:var(--ui-height);max-width:none;max-height:none;overflow:hidden;border:0;color:#251e19;background:transparent;font:800 18px Nunito,ui-rounded,sans-serif;user-select:none;-webkit-user-select:none}
 #beachPaint[open]{display:grid;grid-template-rows:auto minmax(0,1fr);gap:clamp(6px,1.6vh,18px)}
 #beachPaint::backdrop{background:#241f19bb;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
 body:has(#beachPaint[open])>:not(canvas):not(#beachPaint){visibility:hidden!important}
 #beachPaint header,#beachPaint nav,#beachPaint footer{display:flex;align-items:center;gap:clamp(4px,.8vw,12px)}
 #beachPaint header{color:#fff9e9;font-size:clamp(16px,3vh,32px)}
 #beachPaint header button{padding:0 14px;min-height:clamp(36px,6vh,52px)}
 #beachPaint .paintSave{background:#ffda55}
 #beachPaint output{margin-left:auto;font-size:clamp(12px,2vh,17px)}
 #beachPaint main{display:grid;grid-template-columns:minmax(0,1fr) min(36%,64vh);gap:1.5vw;min-height:0}
 #beachPaint .easel{display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:0;min-width:0;container-type:size}
 #beachPaint .artboard,#beachPaint footer{--diam:min(7.6cqw,clamp(36px,7.5vh,62px));--space:clamp(10px,2vh,20px);flex:none}
 #beachPaint .artboard{display:block;width:min(100cqw,calc((100cqh - var(--diam) - var(--space)) / .7));height:auto;max-height:100%;border-radius:6px;touch-action:none;cursor:grab;box-shadow:0 0 0 3px #241f19}
 #beachPaint aside{display:grid;grid-template-rows:auto minmax(0,1fr);background:#fff9e9;border-radius:16px;padding:clamp(5px,1.25vh,16px);gap:1vh;min-height:0}
 #beachPaint nav{justify-content:space-between;font-size:clamp(13px,2.2vh,20px)}
 #beachPaint nav button{line-height:1;font-family:Arial,sans-serif;width:clamp(32px,6vh,48px);aspect-ratio:1;background:#ffda55;font-size:20px}
 #beachPaint .tiles{display:grid;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(3,minmax(0,1fr));gap:1vh}
 #beachPaint .tiles button{min-width:0;border:0;border-radius:10px;background:#eee6d5;display:grid;place-items:center;container-type:size}
 #beachPaint .tiles canvas{width:min(94cqw,94cqh);height:auto;pointer-events:none}
 #beachPaint button:hover:enabled{background:#ffe283}
 #beachPaint footer{justify-content:center;margin-top:var(--space);gap:min(1.5cqw,12px)}
 #beachPaint footer button{width:var(--diam);height:var(--diam);box-sizing:border-box;flex:none;display:grid;place-items:center;border-radius:50%;border-width:clamp(1.5px,.42cqw,2.5px)}
 #beachPaint footer svg{width:60%;height:60%}
 #beachPaint .dragArt{position:absolute;transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 4px 3px #251e1966);opacity:.9}
 #beachPaint.revealing :is(aside,header,footer){visibility:hidden}
 #beachPaint.revealing .artboard{position:absolute;inset:0;margin:auto;width:min(100%,var(--ui-height) / .7);cursor:default}
 #beachPaint.revealing .easel{container-type:normal}
 #beachPaint .lockedArt{position:relative}
 #beachPaint .lockedArt:after{content:'?';position:absolute;color:#fff9e9;font-size:clamp(16px,4vh,34px);text-shadow:0 1px 4px #251e19}
 #beachPaint output{text-align:right;line-height:1.1;min-width:0}
 #beachPaint header>*:not(output){flex:none}
 #beachPaint button:disabled{opacity:.48;cursor:default}
 #beachPaint button:active:enabled{transform:scale(.94)}
 @media(max-height:490px){
 #beachPaint .tiles{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}
 #beachPaint output{font-size:11px;text-align:right}
 #beachPaint header button{padding:0 8px}
 }`
 const dialog=el('dialog',document.body);dialog.id='beachPaint';dialog.setAttribute('aria-label','Beach mural')
 const bar=el('header',dialog)
 el('strong',bar,'','Beach mural')
 const message=el('output',bar),main=el('main',dialog),board=el('canvas',el('div',main,'easel'),'artboard')
 board.width=1500;board.height=1050;board.setAttribute('aria-label','Mural wall')
 const g=board.getContext('2d'),tray=el('aside',main),nav=el('nav',tray),grid=el('div',tray,'tiles'),tools=el('footer',board.parentElement)
 let pieces=[],sel=-1,undo=[],redo=[],drag=null,saving=false,page=0,asking=false
 function button(parent,name,action,text=name){
  const b=el('button',parent,'',text);b.type='button';b.title=name;b.setAttribute('aria-label',name)
  b.onclick=()=>{if(!saving&&!drag)action()};return b
 }
 const bonusPages=[
  ['Crew',15,1,16,'bird','flying',10],
  ['Brooklyn',0,12,13,17,'board','can'],
  ['Style','hat','shades',4,18,'wing','bolt'],
  ['Skies','rainbow',11,24,26,25,27],
  ['Marks',2,3,19,20,8,14],
  ['Color','swash','blue','flower',5,6,7],
  ['Extras',9,21,22,23,15,0]
 ]
 const names=['BK','Ghost','Dripping skull','Smiley','Crown','Cream star','Gold star','Dripping heart','Tag','Cream arrow','Grin','Rain cloud','Skyline','Train','Starburst','DJ ghost','Crowned ghost','Radio','Shining crown','Heart','Gold star','Little star','Tiny star','Gold arrow','Cloud','Mist','Low cloud','Wide cloud']
 // Six reusable designs, five one-time street finds and a gift from Mrs. Bloom.
 const starters=['bird',0,4,19,5,'swash']
 const finds=['can',15,'board','bolt',16]
 const gift='bloomFlower',album=[...starters,...finds,gift]
 const storage='scribble.graffiti.v1'
 const owned=new Set(starters)
 try{
  const old=JSON.parse((native?window.savedGraffiti:localStorage.getItem(storage))||'[]')
  if(Array.isArray(old))for(const id of old)if(album.includes(id))owned.add(id)
 }catch{}
 const allFound=()=>finds.every(id=>owned.has(id))
 const title=id=>id===gift?'Mrs. Bloom’s flower':({can:'Spray can',board:'Skateboard',bird:'Pigeon',swash:'Paint splash',bolt:'Lightning',spritzCap:'Spritz',suds:'Soap bubbles'})[id]||names[id]||id
 const clues=['Beside Spritz, toward the beach courts','3rd St near Prospect Park West','Montgomery Pl near Prospect Park West','1st St near 8th Ave','Montgomery Pl near 7th Ave','Run three laps with Mrs. Bloom']
 function storeFind(id){
  if(owned.has(id))return false
  const data=JSON.stringify([...owned,id])
  try{
   if(native)window.webkit.messageHandlers.studio.postMessage({graffiti:data})
   else localStorage.setItem(storage,data)
  }catch{console.warn('Could not save this sticker. Try again.');return false}
  owned.add(id);return true
 }
 function stamp(g,id,size,locked=false,outline=false){
  const r=tiles[id],s=size*.78/Math.max(r[2],r[3]),w=r[2]*s,h=r[3]*s
  const image=(dx,dy)=>g.drawImage(sheet,...r,(size-w)/2+dx,(size-h)/2+dy,w,h)
  if(outline){
   for(let i=0;i<16;i++)image(Math.cos(i*Math.PI/8)*size*.047,Math.sin(i*Math.PI/8)*size*.047)
  }
  image(0,0)
  if(locked||outline){
   g.globalCompositeOperation='source-in';g.fillStyle=locked?'#74634f':'#fff9e9';g.fillRect(0,0,size,size)
   g.globalCompositeOperation='source-over'
   if(!locked)image(0,0)
  }
 }
 function showAlbum(panel){
  panel.classList.add('graffitiAlbum')
  el('strong',panel,'','Graffiti · '+owned.size+' / '+album.length)
  const list=el('div',panel,'albumGrid')
  for(const [i,id] of album.entries()){
   const locked=!owned.has(id),hint=locked?clues[i-6]:title(id)+' · Ready to paint'
   const b=el('button',list);b.title=hint;b.setAttribute('aria-label',locked?'Find it · '+hint:title(id))
   b.onclick=()=>showAppHint(invBigEl,hint,2700)
   const art=el('canvas',b);art.width=art.height=160
   stamp(art.getContext('2d'),id,160,locked)
   if(locked)el('span',b,'','?')
  }
  el('small',panel,'',owned.size===12?'Collection complete!':'Tap a shadow for a clue')
 }
 function fly(id,start){
  const pic=el('canvas',document.body,'flyingSticker')
  pic.width=pic.height=256;stamp(pic.getContext('2d'),id,256,false,true)
  const r=pocketButton.getBoundingClientRect(),endX=r.width?r.left+r.width/2:76,endY=r.height?r.top+r.height/2:76
  const sx=start?.x??innerWidth/2,sy=start?.y??innerHeight*.58
  const at=(x,y,s,a)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+a+'deg) scale('+s+')'
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  // Peel the paper up from its lower edge before it takes flight.
  pic.style.transformOrigin='50% 42%'
  const anim=pic.animate(reduce?[{opacity:0},{opacity:0}]:[
   {transform:at(sx,sy,.58,0)+' perspective(240px) rotateX(-46deg)',clipPath:'inset(0 0 24% 0)',offset:0},
   {transform:at(sx,sy-28,1.08,9)+' perspective(240px) rotateX(0deg)',clipPath:'inset(0)',offset:.2},
   {transform:at(sx,sy-32,1,-4),offset:.43},
   {transform:at((sx+endX)*.58,Math.max(endY,sy*.31),.75,12),offset:.73},
   {transform:at(endX,endY,.14,-18),opacity:.6}
  ],{duration:reduce?1:1150,easing:'ease-in-out'})
  anim.onfinish=()=>{
   pic.remove()
   if(!reduce)pocketButton.animate([{transform:'scale(1)'},{transform:'scale(1.23) rotate(-6deg)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:355})
   MH.toast(id===gift?'Mrs. Bloom’s flower · Added to Graffiti':allFound()?'All five found! Spritz opened his full palette.':title(id)+' · '+finds.filter(q=>owned.has(q)).length+' / 5 found')
  }
 }
 function bloomGift(){
  if(storeFind(gift))fly(gift)
 }
 if(MH.load('bloom.laps',0)>=3&&!owned.has(gift))storeFind(gift)
 const spots=[]
 function placeSticker(id,x,z,nx,nz){
  if(owned.has(id))return
  const art=MH.card((g,W)=>stamp(g,id,W,false,true),.89,.89,x,z,{px:250,lift:.62,billboard:false})
  art.rotation.y=Math.atan2(nx,nz);art.renderOrder=4
  const glint=MH.card((g,W,H)=>{
   g.scale(W/100,H/100);g.fillStyle='#ffdc56';g.strokeStyle='#34261c';g.lineWidth=4
   const star=new Path2D('M50 4Q54 44 95 50Q55 56 50 96Q44 56 5 50Q45 45 50 4Z')
   g.fill(star);g.stroke(star)
  },.25,.25,x+.05*nx+.29*nz,z+.05*nz-.29*nx,{lift:1.35,billboard:false})
  glint.rotation.y=art.rotation.y;glint.renderOrder=5
  spots.push({id,x,z,nx,nz,art,glint})
 }
 function prepareFinds(){
  placeSticker(finds[0],x-.035,z+1.7,-1,0)
  for(const [i,k] of [1,2,3,4].entries()){
   const row=townWalls[k]
   if(!row)continue
   const [,sign,c,a,width]=row
   placeSticker(finds[i+1],a+sign*width*.28,c+sign*.075,0,sign)
  }
 }
 const townWalls=globalThis.GRAFFITI_TOWN.paintings.slice()
 const proj=new THREE.Vector3()
 function collect(s){
  if(!storeFind(s.id))return
  proj.copy(s.art.position);proj.y+=.445;proj.project(cam)
  fly(s.id,{x:(1+proj.x)*innerWidth/2,y:(1-proj.y)*innerHeight/2})
  for(const o of [s.art,s.glint]){
   MH.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()
  }
  spots.splice(spots.indexOf(s),1)
 }
 const front=s=>(P.x-s.x)*s.nx+(P.z-s.z)*s.nz>0
 MH.onTap(ray=>{
  if(artist.testing||artist.active()||city.active()||!free())return false
  const s=spots.find(s=>front(s)&&MH.near(s.x,s.z,5)&&MH.rayHits(s.art,ray))
  if(!s)return false
  collect(s);return true
 })
 let prepared=false,clock=0
 MH.onStep(dt=>{
  if(!muralKit.ready)return
  if(!prepared){prepareFinds();prepared=true}
  clock+=dt
  for(const s of spots){
   s.art.visible=s.glint.visible=!artist.testing&&!artist.active()&&!city.active()&&!INTERIOR.on&&MH.near(s.x,s.z,32)
   if(!s.art.visible)continue
   s.glint.scale.setScalar(.8+.3*Math.sin(5*clock))
   s.glint.rotation.z=.2*Math.sin(3*clock)
   if(front(s)&&MH.near(s.x,s.z,1.28)&&P.grounded&&free()){
    proj.copy(s.art.position);proj.y+=.445;proj.project(cam)
    if(Math.abs(proj.x)<1&&Math.abs(proj.y)<1&&Math.abs(proj.z)<1){collect(s);break}
   }
  }
 })
 button(nav,'Previous parts',()=>palette(-1),'←')
 const category=el('span',nav)
 button(nav,'Next parts',()=>palette(1),'→')
 function stickerPages(){
  if(artist.first)return [['Starter',...starters]]
  const pages=[['Starter',...starters],['Finds',...finds,gift]]
  if(artist.done())pages.push(['Spritz','spritzCap','suds','shades','rainbow','flying',17])
  if(allFound()){
   const extra=[...new Set(bonusPages.flatMap(a=>a.slice(1)))].filter(id=>!album.includes(id))
   for(let n=0;n<extra.length;n+=6)pages.push(['Studio '+(1+n/6),...extra.slice(n,n+6)])
  }
  return pages
 }
 function palette(delta){
  const pages=stickerPages()
  nav.querySelectorAll('button').forEach(b=>b.disabled=pages.length===1)
  page=(page+delta+pages.length)%pages.length
  const [name,...ids]=pages[page];category.textContent=name;grid.replaceChildren()
  for(const id of ids){
   const r=tiles[id],size=148/Math.max(r[2],r[3])
   if(album.includes(id)&&!owned.has(id)){
    const clue=clues[album.indexOf(id)-6]
    const locked=button(grid,clue,()=>{message.textContent=clue},'')
    const c=el('canvas',locked);c.width=c.height=160
    stamp(c.getContext('2d'),id,160,true)
    locked.classList.add('lockedArt')
    continue
   }
   const b=button(grid,'Add '+title(id),()=>{},'')
   wireTile(b,id,r)
   const c=el('canvas',b);c.width=c.height=160
   c.getContext('2d').drawImage(sheet,...r,80-r[2]*size/2,80-r[3]*size/2,r[2]*size,r[3]*size)
  }
 }
 function bounds(a){
  const [id,,,width,angle=0]=a,t=angle*Math.PI/180,r=tiles[id],ratio=r[3]/r[2]
  const c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t))
  return {width,height:width*ratio,t,dx:(c+s*ratio)/2,dy:(s+c*ratio)/2}
 }
 function fit(a){
  const {dx,dy}=bounds(a)
  a[3]=clamp(a[3],55,Math.min(500/dx,350/dy))
  a[1]=clamp(a[1],dx*a[3],1000-dx*a[3]);a[2]=clamp(a[2],dy*a[3],700-dy*a[3])
 }
 const controls=[]
 function draw(){
  g.setTransform(1.5,0,0,1.5,0,0);g.fillStyle=editing?.color||'#abb796';g.fillRect(0,0,1000,700)
  if(editing){g.fillStyle='#fff9e924';g.fillRect(0,0,1000,700)}
  muralKit.photo(g,pieces);g.drawImage(mortar,0,0)
  const a=pieces[sel]
  if(a){
   const {width,height,t}=bounds(a)
   g.save();g.translate(a[1],a[2]);g.rotate(t)
   const px=1000/(board.clientWidth||500)
   g.beginPath();g.rect(-width/2,-height/2,width,height)
   g.lineWidth=px*2;g.strokeStyle='#261f1b88';g.stroke()
   g.lineWidth=px;g.strokeStyle='#fff5d8';g.stroke()
   g.beginPath()
   const tick=Math.min(px*10,width/3,height/3)
   for(const i of [-1,1])for(const j of [-1,1]){
    g.moveTo(i*(width/2-tick),j*height/2);g.lineTo(i*width/2,j*height/2);g.lineTo(i*width/2,j*(height/2-tick))
   }
   g.lineJoin=g.lineCap='round';g.lineWidth=4*px;g.strokeStyle='#261f1b';g.stroke()
   g.lineWidth=2.5*px;g.strokeStyle='#ffda55';g.stroke()
   g.restore()
  }
  controls.forEach(([b,ok])=>b.disabled=!ok())
  const starting=artist.first&&!firstEdit()
  save.disabled=saving||starting
  message.textContent=starting?'Move a piece on the mural':pieces.length>=80?'Wall full':a?(navigator.maxTouchPoints>1?'Pinch or twist':'Drag to move'):'Tap or drag a piece'
 }
 const snapshot=()=>JSON.stringify([pieces,sel])
 function record(before){
  if(snapshot()===before)return
  undo.push(before);if(undo.length>80)undo.shift();redo=[]
 }
 function change(fn){const before=snapshot();fn();record(before);draw()}
 function history(from,to){to.push(snapshot());[pieces,sel]=JSON.parse(from.pop());draw()}
 function insert(a){
  if(pieces.length>=80)return
  fit(a);change(()=>{sel=pieces.length;pieces.push(a)})
 }
 const active=()=>sel>=0
 function tool(name,d,fn,ok=active){
  const b=button(tools,name,fn,'')
  b.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="#261f1b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
  controls.push([b,ok])
 }
 tool('Undo','M12 5 4 13l8 8M5 13h13q10 0 10 13',()=>history(undo,redo),()=>undo.length)
 tool('Redo','M20 5l8 8-8 8m7-8H14Q4 13 4 26',()=>history(redo,undo),()=>redo.length)
 function modify(fn){change(()=>{const a=pieces[sel];fn(a);fit(a)})}
 tool('Smaller','M6 16h20',()=>modify(a=>a[3]/=1.15))
 tool('Bigger','M6 16h20M16 6v20',()=>modify(a=>a[3]*=1.15))
 tool('Rotate left','M4 6v10h10M5 15a11 11 0 1 1 3 10',()=>modify(a=>a[4]=(a[4]||0)-15))
 tool('Rotate right','M28 6v10H18m9-1a11 11 0 1 0-3 10',()=>modify(a=>a[4]=(a[4]||0)+15))
 tool('Flip','M16 3v26M11 8 3 24h8ZM21 8l8 16h-8Z',()=>modify(a=>{a[4]??=0;a[5]=a[5]?0:1}))
 function layer(d){change(()=>{const a=pieces.splice(sel,1)[0];sel+=d;pieces.splice(sel,0,a)})}
 tool('Move forward','M4 22l12 6 12-6M4 16l12 6 12-6M9 11l7-7 7 7M16 4v12',()=>layer(1),()=>active()&&sel<pieces.length-1)
 tool('Move backward','M4 10l12-6 12 6M4 16l12-6 12 6M9 21l7 7 7-7M16 28V16',()=>layer(-1),()=>sel>0)
 tool('Duplicate','M11 4h17v17H11ZM6 11H4v17h17v-2',()=>{const a=pieces[sel].slice();a[1]+=45;a[2]+=40;insert(a)},()=>active()&&pieces.length<80)
 tool('Delete','M4 8h24M12 8V4h8v4M7 8l2 20h14l2-20M13 13v10m6-10v10',()=>change(()=>{pieces.splice(sel,1);sel=-1}))
 function cursor(e){
  const r=board.getBoundingClientRect()
  return [(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*700/r.height]
 }
 // A palette drag stays a preview until released on the wall.
 const fingers=new Map()
 function wireTile(b,id,r){
  let start
  b.onpointerdown=e=>{
   if(drag||saving||e.button!==0||pieces.length>=80)return
   b.setPointerCapture(e.pointerId)
   drag=start={tile:id,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null}
  }
  b.onpointermove=e=>{
   if(!start||start!==drag||start.id!==e.pointerId)return
   if(!start.ghost){
    if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return
    start.ghost=el('canvas',dialog,'dragArt')
    const preview=start.ghost
    preview.width=r[2];preview.height=r[3]
    preview.getContext('2d').drawImage(sheet,...r,0,0,r[2],r[3])
    preview.style.width=board.getBoundingClientRect().width*partWidth(r)/1000+'px'
   }
   const rect=dialog.getBoundingClientRect()
   start.ghost.style.left=(e.clientX-rect.left)+'px'
   start.ghost.style.top=(e.clientY-rect.top)+'px'
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   if(!start||start.id!==e.pointerId)return
   const state=start;start=null;state.ghost?.remove()
   if(drag!==state)return
   drag=null
   if(e.type!=='pointerup')return
   const [u,v]=cursor(e)
   if(!state.ghost)insert([id,500,350,partWidth(r),0,0])
   else if(u>=0&&u<=1000&&v>=0&&v<=700)insert([id,u,v,partWidth(r),0,0])
  }
  b.onclick=e=>{if(!e.detail&&!drag&&!saving)insert([id,500,350,partWidth(r),0,0])}
 }
 function partWidth(r){return Math.min(300,285*r[2]/r[3])}
 const pixels=sheet.getContext('2d')
 function pick(u,v){
  for(let i=pieces.length-1;i>=0;i--){
   const a=pieces[i],{width,height,t}=bounds(a),r=tiles[a[0]]
   const dx=u-a[1],dy=v-a[2],c=Math.cos(t),s=Math.sin(t)
   const q=.5+(dx*c+dy*s)*(a[5]?-1:1)/width,k=.5+(dy*c-dx*s)/height
   if(q>=0&&q<1&&k>=0&&k<1&&pixels.getImageData(r[0]+q*r[2],r[1]+k*r[3],1,1).data[3]>=20)return i
  }
  return -1
 }
 function gesture(){
  const [[x,y],[u,v]=[x,y]]=fingers.values()
  return {x:(x+u)/2,y:(y+v)/2,span:Math.max(1,Math.hypot(u-x,v-y)),angle:Math.atan2(v-y,u-x)}
 }
 function anchor(){drag.origin=gesture();drag.part=pieces[sel]?.slice()}
 board.onpointerdown=e=>{
  if(saving||e.button!==0||drag?.tile!==undefined||fingers.size>=2)return
  const pos=cursor(e)
  if(!fingers.size){
   drag={before:snapshot(),prior:sel}
   sel=pick(...pos)
  }else if(drag.prior>=0)sel=drag.prior
  else if(sel<0)sel=pick(...pos)
  fingers.set(e.pointerId,pos);board.setPointerCapture(e.pointerId)
  anchor();draw()
 }
 board.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,cursor(e))
  if(sel<0)return
  const a=pieces[sel],p=drag.part,o=drag.origin,n=gesture()
  const angle=n.angle-o.angle,c=Math.cos(angle),s=Math.sin(angle)
  a[4]=(p[4]||0)+angle*180/Math.PI
  a[3]=p[3]*n.span/o.span
  fit(a)
  const scale=a[3]/p[3],dx=p[1]-o.x,dy=p[2]-o.y
  a[1]=n.x+(dx*c-dy*s)*scale;a[2]=n.y+(dx*s+dy*c)*scale
  fit(a);draw()
 }
 board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
  if(!fingers.delete(e.pointerId))return
  if(e.type!=='pointerup'){
   fingers.clear();[pieces,sel]=JSON.parse(drag.before)
  }else if(fingers.size){anchor();return}
  else if(JSON.stringify(pieces)!==JSON.stringify(JSON.parse(drag.before)[0]))record(drag.before)
  drag=null;draw()
 }
 function release(){
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear()
  for(const k of Object.keys(inp))inp[k]=false
  dragging=false;tiltKey=0
 }
 function close(){if(!saving){drag?.ghost?.remove();fingers.clear();drag=null;dialog.close();editing=null;release()}}
 // Composite over the actual saved wall. No paint effects enter the decal list.
 function reveal(){
  const finish=()=>{
   dialog.classList.remove('revealing');saving=false;save.disabled=false
   const wall=editing
   close()
   if(wall){city.finish(wall);return}
   if(!artist.painted())MH.toast(artist.testing?'Test mural updated':'Beach mural saved!')
  }
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  sel=-1;draw()
  const still=document.createElement('canvas')
  still.width=board.width;still.height=board.height
  still.getContext('2d').drawImage(board,0,0)
  dialog.classList.add('revealing')
  const cloud=new Path2D('M-55 3Q-64-19-41-25C-42-45-17-53-3-39C14-61 49-44 44-22C68-13 64 17 45 21C45 44 16 53 2 38C-15 57-45 43-42 26Q-63 22-55 3Z')
  const curl=new Path2D('M-32-20Q-25-35-9-29M6 23C36 31 41-9 17-9Q2-9 9 4')
  const colors=['#ffcd4f','#f4887b','#81c9be','#c49bc4','#fff5de']
  const ease=v=>1-(1-clamp(v,0,1))**3
  const start=performance.now()
  function frame(now){
   const t=(now-start)/1000
   if(t>=2.25){finish();return}
   g.setTransform(1.5,0,0,1.5,0,0);g.drawImage(still,0,0,1000,700)
   const rise=ease(t/.28)-ease((t-1.15)/.42)
   const turn=-.86*rise+.04*Math.sin(t*34)*rise
   const cx=890,cy=955-rise*292
   const sx=cx+282*Math.sin(turn),sy=cy-282*Math.cos(turn)
   g.save();g.translate(cx,cy);g.rotate(turn)
   g.drawImage(rig.ctx.canvas,-144,-336,288,384);g.restore()
   g.lineCap='round'
   for(let i=0;i<120;i++){
    const q=(t-.18-i*.005)/.29
    if(q<0||q>1)continue
    g.beginPath();g.arc(sx+(450+Math.cos(i*17)*180-sx)*q,sy+(338+Math.sin(i*23)*125-sy)*q,2+i%7,0,Math.PI*2)
    g.fillStyle=colors[i%5];g.fill()
   }
   for(let i=0;i<19;i++){
    const a=i*2.4,u=t-.32-i*.017,travel=ease(u/.48),end=ease((u-.68-i%4*.05)/.85)
    const size=ease(u/.34)*(1-end)
    if(size<.002)continue
    const r=(i<12?430:i<18?214:0)*travel+155*end
    g.save();g.translate(500+r*Math.cos(a),350+.71*r*Math.sin(a)-135*end)
    g.rotate(.18*Math.sin(i+Math.floor(u*12)*.33))
    g.scale(size*3.4,size*3.4)
    g.fillStyle=colors[i%5];g.fill(cloud)
    g.lineWidth=1.8;g.strokeStyle='#291e1b';g.stroke(cloud)
    g.lineWidth=1;g.strokeStyle='#422d215e';g.stroke(curl)
    g.restore()
   }
   for(let i=0;i<32;i++){
    const q=(t-.45-i%6*.07)/1.12
    if(q<=0||q>=1)continue
    const a=i*2.4,r=(330+i%5*60)*ease(q*1.7),s=(8+i%4*6)*Math.sin(Math.PI*q)
    g.save();g.translate(500+r*Math.cos(a),350+.69*r*Math.sin(a)+70*q*q);g.rotate(a+q)
    if(i%3===0)g.drawImage(sheet,...tiles[i%2?5:6],-s,-s,2*s,2*s)
    else{g.fillStyle=colors[i%5];g.beginPath();g.ellipse(0,0,s*.65,s*.4,0,0,7);g.fill();g.strokeStyle='#2b211e';g.lineWidth=2;g.stroke()}
    g.restore()
   }
   requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 function saved(ok){
  if(!ok){saving=false;save.disabled=false;message.textContent='Could not save';return}
  if(editing)city.mount(editing,pieces)
  else{composition=pieces;hang()}
  reveal()
 }
 const clear=button(bar,'Clear wall',()=>change(()=>{pieces=[];sel=-1}),'Clear')
 controls.push([clear,()=>!artist.first&&pieces.length])
 button(bar,'Cancel',close)
 const save=button(bar,'Save mural',()=>{
  const data=JSON.stringify(pieces)
  if(editing&&!pieces.length){message.textContent='Add a sticker first';return}
  if(artist.first&&!firstEdit()){message.textContent='Change the mural first';return}
  saving=true;save.disabled=true
  if(artist.testing){saved(true);return}
  try{
   if(editing)city.store(editing,pieces)
   else if(native)window.webkit.messageHandlers.studio.postMessage({beachWall:data})
   else{localStorage.setItem(key,data);saved(true)}
  }catch{saved(false)}
 },'Save')
 save.className='paintSave'
 dialog.oncancel=e=>{e.preventDefault();close()}
 for(const type of ['pointerdown','pointerup','click','wheel','keyup'])dialog.addEventListener(type,e=>e.stopPropagation())
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();close()}
  if(!drag&&!saving&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();controls[e.shiftKey?1:0][0].click()
  }
 }
 function endTalk(){
  document.body.classList.remove('spritzTalk');asking=false;release()
 }
 function open(wall=null){
  endTalk();editing=wall
  bar.querySelector('strong').textContent=wall?wall.street:artist.first?'Spritz’s mural':'Beach mural'
  dialog.setAttribute('aria-label',wall?wall.street+' mural':'Beach mural')
  pieces=(wall?wall.art:composition).map(a=>a.slice());sel=-1;undo=[];redo=[];page=0
  if(artist.first&&!wall){
   const crown=pieces.findIndex(a=>a[0]===4)
   sel=crown<0?pieces.length-1:crown
  }
  palette(0);dialog.showModal();draw()
 }
 const az=z+3.25,ax=x-1.1
 const rig=shoeWearer('Spritz')
 /*ARTIST_WALLS*/
 /*ARTIST_TRACK*/
 const free=()=>!WARDROBE.ride&&!WARDROBE.sheet&&P2.stage!=='test'&&!INTERIOR.on&&!INTERIOR.busy&&state==='play'&&!window.labEditing&&!INTRO.hold&&!P2.running&&!P2.deliveryOn()&&!BLOOM.active()&&!LEND.active()&&(!MISSIONS.active||artist.active()||city.active())&&talk===null&&!mapBox.classList.contains('big')&&tasksPanel.style.display!=='block'&&!document.querySelector('dialog[open]')&&INTRO.ui.box.style.display!=='block'
 const cue={key:'spritz.invite',obj:rig.body,off:1.46,onSelect(){
  if(callout()===cue)artist.meet()
 }}
 // A tap on the art and a tap on Spritz lead into the same lesson.
 MH.onTap(ray=>{
  if(!artist.first||!mesh||!wallArt.visible||!P.grounded||!muralKit.ready||asking||!free())return false
  if(P.x>x||x-P.x>4||Math.abs(P.z-z)>w/2+1||!ray.intersectObject(mesh,false).length)return false
  artist.meet();return true
 })
 function callout(){
  if(INTERIOR.on)return INTERIOR.room?.guestCue?.()
  const tag=city.callout()||artist.tagCue()||artist.galleryCue()
  if(tag)return tag
  return rig.body.visible&&Math.hypot(P.x-ax,P.z-az)<3.1&&P.grounded&&muralKit.ready&&!asking&&free()?cue:null
 }
 let time=0,lastInk=-1
 MH.onStep(dt=>{
  time+=dt
  city.update()
  rig.body.visible=!INTERIOR.on&&residentInRange(rig.body,Math.hypot(cam.position.x-ax,cam.position.z-az))
  if(!rig.body.visible)return
  const dx=cam.position.x-ax,dz=cam.position.z-az
  rig.body.position.set(ax,surfaceY(ax,az),az);rig.body.rotation.y=Math.atan2(dx,dz)
  Object.assign(rig.shade,{x:ax,z:az})
  if(time-lastInk<.09)return
  lastInk=time;rig.beginInk(Math.hypot(dx,dz))
  const talk=asking&&!document.body.classList.contains('curatorTalk')
  if(!window.paintNeighborRig?.('spritz',rig.ctx,0,talk?'Talk':'Idle',time))
   neighbourInk(rig.ctx,'spritz',{time,back:false,step:0,jump:0,talk,weight:0,load:0})
  globalThis.followCast3?.(rig.body,'spritz',talk?'Talk':'Idle',time,talk?rig.body.rotation.y:-Math.PI/2)
  rig.texture.needsUpdate=true
 })
 function tasks(panel){
  if(artist.tasks(panel))return true
  el('h3',panel,'','Beach mural')
  const row=el('div',panel,'row');el('span',row,'','Spritz · Beach courts')
  const b=button(row,'Meet Spritz',()=>{
   panel.style.display='none'
   if(!free()){MH.toast('Finish your activity and step outside first.');return}
   release()
   const px=ax-2.3
   Object.assign(P,{x:px,z:az,y:surfaceY(px,az)+BALL_R,yaw:-Math.PI/2,vy:0,jumping:false,grounded:true})
   lookYaw=lookPitch=0
  },'Meet')
  b.className='go'
  const findRow=el('div',panel,'row')
  el('span',findRow,'','Street stickers · '+finds.filter(id=>owned.has(id)).length+' / 5')
  if(spots.length)button(findRow,'Next sticker',()=>{
   panel.style.display='none'
   if(!free()){MH.toast('Step outside in free play first.');return}
   const s=spots[0],x=s.x+2.7*s.nx,z=s.z+2.7*s.nz
   release()
   Object.assign(P,{x,z,y:surfaceY(x,z)+BALL_R,yaw:Math.atan2(s.nx,s.nz),vy:0,jumping:false,grounded:true})
   lookYaw=lookPitch=0
  },'Next sticker').className='go'
 }
 return {washTag:artist.washTag,get washing(){return artist.washing},museumTicket:artist.museumTicket,rebuildWalls:city.rebuild,playChapter:artist.playChapter,tasks,callout,saved,showAlbum,bloomGift,tools:artist.tools,get hasCollectible(){return owned.size>starters.length||artist.hasTools},get cleaned(){return artist.cleaned},get testing(){return artist.testing},get open(){return dialog.open||artist.drawing},get talking(){return asking}}
})()
