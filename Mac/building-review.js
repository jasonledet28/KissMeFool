// Use the district master before instancing, without adding it to a running world.
function libraryBuilding(THREE,id,district,texture){
 const data={district},surfaceY=()=>0
 /*BUILDERS*/
 if(id==='movies'){
  /*CINEMA*/
  return b
 }
 const model=group()
 if(id==='canalCondo'){
  buildCanalCondo(model,{x:0,z:0,w:12,d:10,tone,kit:kits[id]},texture)
  return model
 }
 const lot=district.lot,fw=lot?(lot.nz?lot.w:lot.d):id==='bodega'?4.61875:W
 const depth=lot?(lot.nz?lot.d:lot.w):D
 if(id==='bodega'&&(!lot||lot.editId==='B88')){
  bodegaLot(T,model,fw,depth,streetKit.colors(tone))
  model.remove(model.children[1])
  return model
 }
 const styled=lot?montgomeryParcels.has(lot.editId)||carrollParcels.has(lot.editId):hasDistantShop(id)
 const kit=streetKit.building(id,kits[id],frame)
 const front=house(id,kit,false,styled)
 if(kit.home&&lot)dressWindows(front,id,kit,lot,styled)
 model.add(front)
 model.scale.set(fw/W,1,depth/D)
 if(id==='antiqueShop'&&lot)fitAntiqueCorner(model,{...lot,fw,dep:depth})
 return model
}
// End library model

function reviewBuilding(row){
 // The Bodega paints both signs into a canvas at construction time.
 if(!document.getElementById('buildingReviewFont')){
  const style=document.createElement('style')
  style.id='buildingReviewFont'
  style.textContent=`/*SHOP_FONT*/`
  document.head.append(style)
 }
 const T=window.THREE,dialog=document.createElement('dialog')
 dialog.id='buildingReview'
 dialog.setAttribute('aria-label','3D building review')
 const choices=Object.values(streetKit.defs).filter(o=>o.layer==='Buildings'&&assetAvailable(o.id)).sort((a,b)=>a.name.localeCompare(b.name))
 dialog.innerHTML=`<style>
 #buildingReview{width:min(1080px,94vw);height:min(860px,92vh);max-height:94vh;border:1px solid var(--edge);border-radius:18px;color:inherit;background:var(--white);padding:0;box-shadow:0 14px 60px #182f2850}
 #buildingReview[open]{display:grid;grid-template-rows:auto minmax(120px,1fr) auto}
 #buildingReview::backdrop{background:#182c27a8}
 #buildingReview .line{padding:14px 20px;gap:8px}
 #buildingReview select{font-weight:650;min-width:170px;max-width:46vw}
 #buildingReview .stage{position:relative;background:#f1ebdb;overflow:hidden}
 #buildingReview canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}
 #buildingReview canvas:active{cursor:grabbing}
 #buildingReview .readout{position:absolute;bottom:12px;left:16px;background:#fffdf7e6;border-radius:7px;padding:5px 10px;pointer-events:none}
 #buildingReview .group{display:flex;align-items:center;gap:6px}
 #buildingReview output{font-variant-numeric:tabular-nums;min-width:48px;text-align:center}
 #buildingReview button{width:auto;min-width:36px}
 </style>
 <div class="line">
  <div class="group"><button aria-label="Previous building">←</button><select aria-label="Building">${choices.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join('')}</select><button aria-label="Next building">→</button></div>
  <small></small><button class="primary">Close</button>
 </div>
 <div class="stage"><canvas tabindex="0" aria-label="Building model. Drag to rotate and tilt or use the arrow keys."></canvas><span class="readout"></span></div>
 <div class="line">
  <div class="group"><button>Front</button><button>Side</button><button>Back</button><button>Reset</button></div>
  <small>Drag to rotate · Scroll to zoom · Shift-drag to pan</small>
  <div class="group"><button aria-label="Zoom out">−</button><output>100%</output><button aria-label="Zoom in">+</button></div>
 </div>`
 const find=s=>dialog.querySelector(s),picker=find('select'),canvas=find('canvas'),status=find('.readout')
 const [prev,next,close,front,side,back,reset,minus,plus]=dialog.querySelectorAll('button')
 picker.value=row.id
 get('shelfDetail').append(dialog)
 dialog.showModal()
 let renderer
 close.onclick=()=>dialog.close()
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}
 catch{
  status.textContent='3D is unavailable. Reopen Studio to retry.'
  dialog.onclose=()=>dialog.remove()
  return
 }
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.01,500)
 const shadows=/*SHADOW_SETTINGS*/
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem(gameToolsKey))||{}}catch{}
 shadows.set(prefs.worldShadow??50)
 updateBodegaInk({bodegaColor:'material',bodegaOpacity:65,bodegaWeight:100,...prefs})
 const prefix='data:image/svg+xml;charset=utf-8,'
 /*FACADE_TEXTURE*/
 const images=new Map(),center=new T.Vector3(),size=new T.Vector3()
 let yaw,pitch,zoom,panX,panY,drag,frame=0,ready=false,failed=false
 function schedule(){
  if(dialog.open&&!frame)frame=setTimeout(render,0)
 }
 function texture(src){
  if(images.has(src))return images.get(src)
  const image=new Image(),map=new T.Texture(image)
  map.minFilter=T.LinearFilter;map.generateMipmaps=false
  images.set(src,map)
  image.onload=()=>{map.needsUpdate=true;schedule()}
  image.onerror=()=>{failed=true;schedule()}
  image.src=streetSource(src)
  return map
 }
 function clear(){
  ready=false;failed=false
  const resources=new Set(images.values())
  scene.traverse(m=>{
   if(!m.isMesh)return
   resources.add(m.geometry)
   for(const mat of [].concat(m.material)){
    resources.add(mat)
    if(mat.map)resources.add(mat.map)
   }
  })
  for(const tex of images.values())tex.image.onload=tex.image.onerror=null
  for(const item of resources)item.dispose()
  images.clear();scene.clear()
 }
 function view(angle=18,tilt=11){
  yaw=angle;pitch=tilt;zoom=100;panX=panY=0;drag=null;schedule()
 }
 // Apply the game's lane cutouts to copies before resolving saved positions.
 const AVE=catalog.ave,SZ=catalog.sz,lots=catalog.lots.map(l=>({...l}))
 /*LANES*/
 function build(){
  clear()
  const id=picker.value
  // Prefer the inked district where a design is used on multiple streets.
  const matches=lots.flatMap((l,i)=>{
   const editId='B'+i
   if(l.deleted||districtLot(l)!==id)return []
   const saved=project.world?.[editId]
   return [{...l,x:saved?.x??l.x,z:saved?.z??l.z,editId}]
  })
  const lot=matches.find(l=>montgomeryParcels.has(l.editId)||carrollParcels.has(l.editId))||matches[0]
  find('small').textContent=[lot?.editId,streetKit.colors(street.tone).name,'World shadow '+(prefs.worldShadow??50)+'%'].filter(Boolean).join(' · ')
  try{
   const model=libraryBuilding(T,id,{...street,lot},texture)
   scene.add(model)
   model.traverse(m=>{
    if(m.geometry?.attributes.unshaded)shadows.bind(m.material,'faces')
    if(m.name==='Bodega contact shadows')shadows.bind(m.material,'contact')
   })
   const bounds=new T.Box3().setFromObject(model)
   bounds.getCenter(center);bounds.getSize(size)
   ready=true;view()
  }catch(e){
   console.error(e);renderer.clear();status.textContent='Could not load this building.'
  }
 }
 function render(){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!ready||!dialog.open||!w||!h)return
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  const a=yaw*Math.PI/180,b=pitch*Math.PI/180
  const direction=new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
  // Fit the projected box for this angle. Deep lots can be much wider in profile.
  const right=new T.Vector3().crossVectors(camera.up,direction).normalize(),up=new T.Vector3().crossVectors(direction,right)
  let dist=0
  for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
   const v=new T.Vector3(x,y,z).multiply(size)
   dist=Math.max(dist,v.dot(direction)+4.16*Math.max(Math.abs(v.dot(right))/camera.aspect,Math.abs(v.dot(up))))
  }
  camera.position.copy(center).addScaledVector(direction,dist);camera.lookAt(center)
  camera.zoom=zoom/100
  camera.setViewOffset(w,h,-panX,-panY,w,h)
  renderer.render(scene,camera)
  find('output').textContent=zoom+'%'
  status.textContent=failed?'Some artwork failed to load':Math.round((yaw%360+360)%360)%360+'°'
 }
 const resize=new ResizeObserver(schedule)
 resize.observe(canvas)
 function magnify(n){zoom=Math.max(50,Math.min(400,zoom+n));schedule()}
 function orbit(x,y){yaw=x;pitch=Math.max(-25,Math.min(85,y));schedule()}
 function step(d){picker.selectedIndex=(picker.selectedIndex+d+choices.length)%choices.length;build()}
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);picker.onchange=build
 front.onclick=()=>view(0,0);side.onclick=()=>view(90,0);back.onclick=()=>view(180,0);reset.onclick=()=>view()
 minus.onclick=()=>magnify(-25);plus.onclick=()=>magnify(25)
 canvas.onwheel=e=>{e.preventDefault();magnify(-Math.sign(e.deltaY)*5)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,panX,panY,pan:e.shiftKey}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(drag.pan){panX=drag.panX+dx;panY=drag.panY+dy;schedule()}
  else orbit(drag.yaw-dx*.5,drag.pitch+dy*.4)
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  const delta={ArrowLeft:[15,0],ArrowRight:[-15,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key]
  if(delta){e.preventDefault();orbit(yaw+delta[0],pitch+delta[1])}
 }
 dialog.onclose=()=>{
  resize.disconnect();clearTimeout(frame);clear();renderer.dispose();renderer.forceContextLoss();dialog.remove()
 }
 status.textContent='Loading building…'
 document.fonts.load('700 16px Nunito').then(()=>{
  if(dialog.open)build()
 },()=>{status.textContent='Could not load the shop lettering.'})
}
