const fixtureStorage='scribble.fixture-presets.v1'
const fixtureAngles={0:'Front',90:'Right',180:'Back',270:'Left'}
function fixtureChoices(q,id){
 const result=[]
 const field=(key,label,values,value=q[key])=>result.push({key,label,values,value})
 const heights=(a,b)=>Object.fromEntries(Array.from({length:1+(b-a)/5},(_,i)=>[a+i*5,a+i*5]))
 const sides={off:'None',left:'Left',right:'Right'}
 switch(q.kind){
 case 'signs':
  field('pole','Pole',{standard:'Standard',tall:'Tall',street:'Street name',decorative:'Decorative',transit:'Transit'})
  q.faces.forEach((f,i)=>{
   const key=k=>i?k+i:k
   field(key('face'),'Sign '+(i+1),i?{off:'None',...fixtureFaces}:fixtureFaces,f.face)
   if(f.face==='off')return
   if(['street','parking'].includes(f.face))field(key('text'),f.face==='parking'?'Hours':'Lettering',null,f.text)
   const options=heights(f.face==='bus'?125:55,205)
   options[f.y]=f.y
   field(key('y'),'Height',options,f.y)
   field(key('angle'),'Facing',fixtureAngles,f.angle)
  })
  break
 case 'lights':
  field('base','Base',{turned:'Turned',stepped:'Stepped',park:'Park'})
  field('pole','Pole',{iron:'Iron',green:'Green taper',park:'Slim'})
  field('height','Height',{150:'Short',164:'Standard',175:'Park',179:'Shepherd',205:'Tall'})
  field('head','Lamp head',{lamp:'Bell',globe:'Globe',lantern:'Lantern',parkLight:'Park pendant'})
  field('arm','Arm',['lamp','parkLight'].includes(q.head)?{curve:'Curved',straight:'Straight'}:{off:'Post top',straight:'Straight'})
  field('angle','Arm direction',fixtureAngles)
  field('banner','Star banner',sides)
  break
 case 'fences':
  field('post','Post',{iron:'Iron',wire:'Zinc',wood:'Wood',stone:'Stone'})
  field('cap','Cap',{off:'None',flat:'Flat',tiered:'Tiered',ball:'Round'})
  field('ends','Posts',{both:'Both ends',left:'Left only',right:'Right only'})
  if(id==='chainGap')field('panel','Panel',{torn:'Crawl opening'})
  else{
   field('panel','Panel',{iron:'Iron bars',wire:'Chain link',wood:'Wood slats',stone:'Balusters'})
   field('gate','Closed gate',{off:'None',left:'Left hinge',right:'Right hinge'})
  }
  break
 case 'shops':
  field('name','Sign lettering',null)
  field('trim','Sign color',{original:'Original',pine:'Pine',denim:'Denim',red:'Red',yellow:'Yellow',sand:'Sand',clay:'Clay',brown:'Brown'})
  field('awning','Awning',{off:'None',striped:'Striped',solid:'Solid'})
  field('door','Door',{pine:'Pine',red:'Red',yellow:'Yellow',denim:'Denim',brown:'Brown'})
  field('pane','Shop window',{original:'Original',split:'Two panes',three:'Three panes'})
  field('shelves','Window display',{original:'Original',empty:'Clear',books:'Books',fruit:'Produce',pots:'Plants'})
  break
 }
 return result
}
function fixtureShopChoice(base,q,original){
 const next={...base}
 for(const key of ['awning','door','shopName','shopTrim','pane','shelves'])delete next[key]
 if(!original){
  Object.assign(next,{awning:q.awning,door:q.door,shopName:fixtureText(q.name),pane:q.pane,shelves:q.shelves})
  if(q.trim!=='original')next.shopTrim=q.trim
 }
 return next
}
function openFixtureKit(asset,placed=null){
 const part=fixtureParts[asset],kind=fixtureFamily(part?.base||asset)
 if(!kind)return
 const shop=kind==='shops',T=window.THREE
 const available=fixtureGroups[kind].filter(id=>streetKit.defs[id]&&(assetAvailable(id)||placed?.artId===id))
 let id=part?.base||asset
 if(!available.includes(id))id=available[0]
 if(!id)return note('Restore a matching asset first.')
 const dialog=document.createElement('dialog')
 dialog.id='fixtureKit'
 dialog.setAttribute('aria-label',fixtureTitles[kind]+' kit')
 dialog.innerHTML=`<style>
 #fixtureKit{width:min(1040px,95vw);height:min(790px,94vh);max-height:96vh;border:1px solid var(--edge);border-radius:18px;padding:0;background:var(--white);color:inherit}
 #fixtureKit[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
 #fixtureKit::backdrop{background:#182c27a8}
 #fixtureKit header,#fixtureKit footer{display:flex;align-items:center;gap:9px;padding:13px 18px;margin:0;flex-wrap:wrap}
 #fixtureKit header{border-bottom:1px solid var(--edge)}
 #fixtureKit footer{border-top:1px solid var(--edge)}
 #fixtureKit header h2,#fixtureKit footer small{margin:0 auto 0 0}
 #fixtureKit footer small{flex:1;min-width:140px}
 #fixtureKit .fkBody{display:grid;grid-template-columns:minmax(0,1fr) min(350px,45vw);min-height:0}
 #fixtureKit .fkStage{position:relative;background:#eee9de;overflow:hidden}
 #fixtureKit canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}
 #fixtureKit .fkStage small{position:absolute;top:14px;left:16px}
 #fixtureKit .fkStage .line{position:absolute;bottom:14px;left:16px;gap:6px}
 #fixtureKit aside{overflow:auto;padding:0 18px 15px}
 #fixtureKit label{display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:650;margin:9px 0}
 #fixtureKit select,#fixtureKit input{max-width:57%;width:172px;min-height:31px;padding:5px}
 #fixtureKit .kicker{padding-top:12px;border-top:1px solid var(--edge);margin-top:14px}
 #fixtureKit [hidden]{display:none}
 </style>
 <header><h2>${fixtureTitles[kind]} kit</h2><button data-action="reset">Original preset</button><button data-action="close">Close</button></header>
 <div class="fkBody"><div class="fkStage"><canvas tabindex="0" aria-label="Drag to rotate or use the arrow keys"></canvas><small>Drag to rotate · Scroll to zoom</small>
 <div class="line"><button data-action="front">Front</button><button data-action="back">Back</button><button data-action="view">Reset view</button></div></div>
 <aside><div class="fkControls"></div><div class="kicker">Save assembly</div><label>Preset name<input maxlength="40" placeholder="New preset" data-name></label><button data-action="save">Save preset</button></aside></div>
 <footer><small role="status"></small><button data-action="apply">${placed?'Apply to selection':'Apply to building'}</button><button class="primary" data-action="place">Place in World Editor</button></footer>`
 root.append(dialog);dialog.showModal()
 const el=s=>dialog.querySelector(s),button=k=>el('[data-action="'+k+'"]'),canvas=el('canvas'),panel=el('.fkControls'),status=el('[role=status]')
 button('close').onclick=()=>dialog.close()
 button('place').hidden=!!placed
 button('apply').hidden=!placed&&!shop
 const tone=placed?.tone??street.tone
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
 catch{status.textContent='3D unavailable. Reopen Studio to retry.';dialog.onclose=()=>dialog.remove();return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,4000),focus=new T.Vector3()
 const textures=new Map()
 let yaw=.37,tilt=.15,zoom=1,extent,drag,model
 function render(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||!extent||!dialog.open)return
  renderer.setSize(w,h,false)
  const r=extent*.63/zoom/Math.min(1,w/h)
  Object.assign(camera,{left:-r*w/h,right:r*w/h,top:r,bottom:-r})
  camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(extent*4).add(focus)
  camera.lookAt(focus);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function clear(){
  scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
  scene.clear();textures.clear()
 }
 const watch=new ResizeObserver(render)
 watch.observe(canvas)
 dialog.onclose=()=>{watch.disconnect();clear();renderer.dispose();renderer.forceContextLoss();dialog.remove()}
 const orbit=(a,b)=>{yaw=a;tilt=Math.max(-1.35,Math.min(1.35,b));render()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]}
 canvas.onpointermove=e=>{if(drag)orbit(drag[2]+(drag[0]-e.clientX)*.012,drag[3]+(e.clientY-drag[1])*.012)}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();orbit(yaw+(e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0),tilt+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0))
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.5,Math.min(5,zoom*Math.exp(-e.deltaY*.002)));render()}
 button('front').onclick=()=>orbit(0,0)
 button('back').onclick=()=>orbit(Math.PI,0)
 button('view').onclick=()=>{zoom=1;orbit(.37,.15)}
 function read(){
  const list=JSON.parse(localStorage.getItem(fixtureStorage)||'[]')
  if(!Array.isArray(list))throw Error()
  return list
 }
 let saved=[],q,original,preset
 try{saved=read()}catch{}
 const base=()=>placed?.kit||street.kits[id]||{}
 function load(current){
  const b=base()
  q=fixtureDefault(id);original=true;preset='stock'
  if(current&&placed?.fixtureKit){q=structuredClone(placed.fixtureKit);original=false}
  if(current&&shop&&['door','awning','shopTrim','shopName','shelves','pane'].some(k=>k in b)){
   const shopKit=streetKit.building(id,b)
   Object.assign(q,{door:shopKit.door,awning:shopKit.awning,trim:b.shopTrim||'original',name:shopKit.shopName,pane:shopKit.pane,shelves:shopKit.shelves})
   original=false
  }
  if(!original)preset='edit'
 }
 function texture(src){
  if(!textures.has(src))textures.set(src,new T.TextureLoader().load(src,render))
  return textures.get(src)
 }
 function preview(){
  clear()
  if(shop){
   const kit=fixtureShopChoice(base(),q,original)
   model=libraryBuilding(T,id,{tone,frame:street.frame,kits:{[id]:kit}},texture)
  }else{
   model=streetModel3(T,id,{tone,fixtureKit:original?null:q})
   if(kind==='lights')blockFixture(T,model,id,streetKit.colors(tone))
  }
  scene.add(model)
  const box=new T.Box3().setFromObject(scene)
  box.getCenter(focus);extent=Math.max(1,...box.getSize(new T.Vector3()).toArray())
  render()
  const error=original?'':fixtureFit(q)
  for(const key of ['save','place','apply'])button(key).disabled=!!error
  status.textContent=error||(original?'Original preset':shop?'Existing entrance and upper floors stay in place.':kind==='fences'?'The panel keeps its footprint.':'Custom assembly')
 }
 function control({key,label,values,value}){
  const attrs=' data-key="'+key+'"'
  return '<label>'+label+(values?'<select'+attrs+'>'+Object.entries(values).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===String(value)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'<input'+attrs+' maxlength="16" value="'+esc(value)+'" placeholder="Original">')+'</label>'
 }
 function update(){
  const options={stock:'Original preset',edit:'Custom'}
  saved.forEach((row,i)=>{
   if(row.q.kind===kind&&available.includes(row.id)&&(kind!=='fences'||(id==='chainGap')===(row.id==='chainGap')))options['p'+i]=row.name
  })
  const list=Object.fromEntries(available.map(k=>[k,streetKit.defs[k].name]))
  const scroll=el('aside').scrollTop
  panel.innerHTML=(placed?'':control({key:'asset',label:shop?'Building':'Base asset',values:list,value:id}))+control({key:'preset',label:'Preset',values:options,value:preset})+
   '<div class="kicker">Parts</div>'+fixtureChoices(q,id).map(control).join('')
  el('aside').scrollTop=scroll
  preview()
 }
 panel.onchange=e=>{
  const k=e.target.dataset.key,v=e.target.value
  if(k==='asset'){id=v;load(true)}
  else if(k==='preset'){
   if(v==='stock')load(false)
   else if(v==='edit'){original=false;preset=v}
   else{
    const item=saved[+v.slice(1)]
    if(!placed&&!shop)id=item.id
    q=structuredClone(item.q);original=item.original&&id===item.id;preset=v
   }
  }else{
   preset='edit';original=false
   if(kind==='signs'&&k!=='pole'){
    const i=Number(k.slice(-1))||0,key=k.replace(/[12]$/,'')
    const f=q.faces[i]
    f[key]=key==='angle'||key==='y'?+v:key==='text'?fixtureText(v):v
    if(key==='face'&&v==='bus')f.y=176
   }else{
    q[k]=['angle','height'].includes(k)?+v:k==='name'?fixtureText(v):v
    if(k==='head')q.arm=['lamp','parkLight'].includes(v)?'curve':'off'
   }
  }
  update()
 }
 button('reset').onclick=()=>{load(false);update()}
 button('save').onclick=()=>{
  const name=el('[data-name]').value.trim()
  if(!name){el('[data-name]').focus();status.textContent='Enter a preset name first.';return}
  try{
   const list=read()
   if(list.some(r=>r.name===name&&r.q.kind===kind)||['Custom','Original preset'].includes(name)){status.textContent='Choose a different preset name.';return}
   list.push({id,q:structuredClone(q),original,name})
   localStorage.setItem(fixtureStorage,JSON.stringify(list));saved=list
   preset='p'+(saved.length-1);update();el('[data-name]').value='';status.textContent='Saved locally · '+name
  }catch{status.textContent='Could not save this preset.'}
 }
 function assign(target){
  if(shop)target.kit=fixtureShopChoice(base(),q,original)
  else if(original)delete target.fixtureKit
  else target.fixtureKit=structuredClone(q)
 }
 button('place').onclick=()=>{
  const target=streetSpec(id)
  assign(target)
  target.editScale=placementSizeFor(project.placementScales,target)
  dialog.close();category=streetKit.shelfGroup(target);query='';paletteScroll=0
  window.labPage('World Editor');copySource=target;pendingTool='copy';draw()
 }
 button('apply').onclick=()=>{
  if(placed){
   if(current()?.id!==placed.id)return
   dialog.close();change(()=>assign(editable()));return
  }
  if(!shop)return
  const kits={...street.kits,[id]:fixtureShopChoice(base(),q,original)}
  try{localStorage.setItem(streetKey,JSON.stringify({...street,kits}))}
  catch{status.textContent='Storage unavailable. No changes applied.';return}
  street.kits=kits;kitSaved=true;dialog.close();draw();note('Applied to '+streetKit.defs[id].name)
 }
 load(true);update()
 if(part)el('[data-key="'+part.key+'"]')?.focus()
}
