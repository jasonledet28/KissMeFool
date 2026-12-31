// Work on a copy until Apply. Historic buildings with no escapePlan use the original pen.
function openEscapeKit(asset,building='flats'){
 const T=window.THREE,dialog=document.createElement('dialog')
 dialog.id='escapeKit'
 dialog.setAttribute('aria-label','Fire escape kit')
 dialog.innerHTML=`<style>
 #escapeKit{width:min(1060px,94vw);height:min(770px,92vh);max-height:94vh;padding:0;border:1px solid var(--edge);border-radius:18px;background:var(--white);color:inherit}
 #escapeKit::backdrop{background:#182c27a8}
 #escapeKit[open]{display:grid;grid-template-rows:auto 1fr auto}
 #escapeKit header,#escapeKit footer{padding:14px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 #escapeKit header strong,#escapeKit footer small{margin-right:auto}
 #escapeKit header{margin:0;border-bottom:1px solid var(--edge)}
 #escapeKit header strong{font:700 23px Georgia;letter-spacing:-.5px}
 #escapeKit footer{border-top:1px solid var(--edge)}
 #escapeKit [hidden]{display:none}
 #escapeKit section{margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr) min(340px,45vw);min-height:0}
 #escapeKit .ekStage{position:relative;overflow:hidden;background:#eee9de}
 #escapeKit canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
 #escapeKit .ekStage .line{position:absolute;bottom:12px;left:14px}
 #escapeKit aside{overflow:auto;padding:0 18px 12px}
 #escapeKit label{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:8px 0;font-weight:650}
 #escapeKit select,#escapeKit input{max-width:58%;width:160px}
 #escapeKit .kicker{border-top:1px solid var(--edge);padding-top:12px;margin-top:14px}
 #escapeKit .ekHint{position:absolute;top:14px;left:16px;color:#536058}
 </style>
 <header><strong>Fire escape kit</strong><button data-action="assemble">Assembly</button><button data-action="close">Close</button></header>
 <section><div class="ekStage"><canvas tabindex="0" aria-label="Drag to orbit. Use arrow keys to rotate."></canvas>
 <small class="ekHint">Drag to rotate · Scroll to zoom</small>
 <div class="line"><button data-action="front">Front</button><button data-action="reset">Reset view</button><button data-action="wall">Show façade</button></div></div>
 <aside></aside></section>
 <footer><small role="status"></small><button data-action="save">Save preset</button><button class="primary" data-action="apply">Apply to building</button></footer>`
 const find=s=>dialog.querySelector(s),button=a=>find('[data-action="'+a+'"]'),canvas=find('canvas'),panel=find('aside'),status=find('[role=status]')
 root.append(dialog)
 dialog.showModal()
 button('close').onclick=()=>dialog.close()
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
 catch{status.textContent='3D unavailable. Close and reopen Studio to retry.';dialog.onclose=()=>dialog.remove();return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,4000),focus=new T.Vector3()
 let yaw=.36,tilt=.18,zoom=1,extent,drag,wall=false
 function render(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||!extent||!dialog.open)return
  renderer.setSize(w,h,false)
  const r=extent*.61/zoom/Math.min(w/h,1)
  Object.assign(camera,{left:-r*w/h,right:r*w/h,top:r,bottom:-r})
  camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(1800).add(focus)
  camera.lookAt(focus);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function clear(){
  scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
  scene.clear()
 }
 const observer=new ResizeObserver(render)
 observer.observe(canvas)
 dialog.onclose=()=>{observer.disconnect();clear();renderer.dispose();renderer.forceContextLoss();dialog.remove()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]}
 const orbit=(a,b)=>{yaw=a;tilt=Math.max(-1.4,Math.min(1.4,b));render()}
 canvas.onpointermove=e=>{if(drag)orbit(drag[2]+(drag[0]-e.clientX)*.012,drag[3]+(e.clientY-drag[1])*.012)}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();orbit(yaw+(e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0),tilt+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0))
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.5,Math.min(4,zoom*Math.exp(-e.deltaY*.002)));render()}
 button('front').onclick=()=>orbit(0,0)
 button('reset').onclick=()=>{zoom=1;orbit(.36,.18)}
 button('wall').onclick=()=>{wall=!wall;update()}
 const buildings=Object.fromEntries(streetKit.list.filter(o=>o.wall&&o.id!=='bodega'&&assetAvailable(o.id)&&streetKit.building(o.id,{escape:'center'}).escape==='center').map(o=>[o.id,o.name]))
 if(!buildings[building])building=Object.keys(buildings)[0]
 if(!building){status.textContent='Restore a compatible building in the library first.';return}
 const storage='scribble.escape.presets.v1'
 function read(){
  const list=JSON.parse(localStorage.getItem(storage)||'[]')
  if(!Array.isArray(list))throw Error()
  return list
 }
 let saved=[]
 try{saved=read()}catch{status.textContent='Cannot read local presets.'}
 const pieces=Object.fromEntries(Object.entries(escapeParts).filter(([id])=>assetAvailable(id)))
 let part=pieces[asset]?asset:'',assembly=!part,level=0,plan,position,preset,original,height=92
 function reset(){
  const b=streetKit.building(building,street.kits[building])
  position=b.escape==='off'?'center':b.escape
  original=!b.escapePlan&&!part
  preset=original?'classic':'custom'
  level=0
  plan=structuredClone(b.escapePlan||{levels:Array.from({length:b.rows},(_,i)=>escapeLevel(i)),depth:40,drop:'off',side:'left',roof:'off'})
  if(part==='escapeRoof')plan.roof='right'
  if(part==='escapeDrop')plan.drop='lowered'
  if(part==='escapeWalk')plan.levels[0].walk='toRight'
 }
 reset()
 function update(){
  const b=streetKit.building(building,{...street.kits[building],escape:position,escapePlan:original?null:plan})
  const o=plan.levels[level]
  const select=(key,label,values,value)=>'<label>'+label+'<select data-key="'+key+'">'+Object.entries(values).map(([k,v])=>'<option value="'+esc(String(k))+'"'+(String(value)===k?' selected':'')+'>'+esc(String(v))+'</option>').join('')+'</select></label>'
  const numbers=(a,z,step)=>Object.fromEntries(Array.from({length:Math.floor((z-a)/step)+1},(_,i)=>[a+i*step,a+i*step]))
  const side={left:'Left',right:'Right'},optional={off:'Off',...side}
  const show=id=>assembly||part===id
  const controls=[]
  if(assembly){
   controls.push(select('building','Building',buildings,building),select('position','Alignment',{left:'Left',center:'Center',right:'Right'},position),
   select('preset','Preset',{classic:'Original fire escape',custom:'Custom',...Object.fromEntries(saved.map((s,i)=>['p'+i,s.name]))},preset))
   if(original)controls.push('<small>Original alternating stairs, fitted to the building. Choose Custom to edit each floor.</small>')
   else controls.push(select('count','Balconies',numbers(1,b.rows,1),plan.levels.length))
  }else controls.push(select('part','Piece',pieces,part))
  if(!original){
   if(show('escapeBalcony')||part==='escapeBrace'||part==='escapeStairs')controls.push(select('depth','Depth',numbers(32,56,4),plan.depth))
   if(assembly)controls.push('<div class="kicker">From the bottom up</div>',select('level','Edit floor',Object.fromEntries(plan.levels.map((_,i)=>[i,'Level '+(i+1)])),level))
   if(assembly||['escapeBalcony','escapeRail','escapeBrace','escapeStairs'].includes(part))controls.push(select('width','Width',{88:'Narrow',128:'Standard',168:'Wide'},o.width))
   if(assembly)controls.push(select('offset','Shift',{0:'Aligned','-32':'Left','32':'Right'},o.offset))
   if(assembly&&level<plan.levels.length-1||!assembly&&part==='escapeStairs')controls.push(select('link','Stairs up',{left:'Up left',right:'Up right',...(assembly?{ladderLeft:'Ladder · left',ladderRight:'Ladder · right',none:'None'}:{})},o.link))
   if(!assembly&&['escapeStairs','escapeLadder','escapeRoof'].includes(part))controls.push(select('height','Height',numbers(52,156,8),height),'<small>Height snaps to the next floor or roof in Assembly.</small>')
   if(show('escapeRail'))controls.push(select('rail','Front railing',{full:'Full',partial:'Partial',open:'Open'},o.rail))
   if(show('escapeBrace'))controls.push(select('brace','Brackets',{...optional,pair:'Pair'},o.brace))
   if(show('escapeWalk')){
    controls.push(select('walk','Walkway',{off:'Off',toLeft:'Left',toRight:'Right',wrapLeft:'Wrap left',wrapRight:'Wrap right'},o.walk))
    if(o.walk!=='off')controls.push(select('length','Length',numbers(12,108,4),o.length))
   }
   if(assembly)controls.push('<div class="kicker">Top and bottom</div>')
   if(show('escapeRoof'))controls.push(select('roof','Roof ladder',optional,plan.roof))
   if(show('escapeDrop')){
    controls.push(select('drop','Drop ladder',{off:'Off',raised:'Raised',lowered:'Lowered'},plan.drop))
    if(plan.drop!=='off')controls.push(select('side','Ladder side',side,plan.side))
   }
   if(assembly)controls.push('<label>Preset name<input maxlength="48" placeholder="My fire escape"></label>')
  }
  const scroll=panel.scrollTop,name=find('aside input')?.value
  panel.innerHTML=controls.join('')
  if(name&&find('aside input'))find('aside input').value=name
  panel.scrollTop=scroll
  button('wall').hidden=!assembly
  button('wall').textContent=wall?'Hide façade':'Show façade'
  button('assemble').hidden=!Object.keys(pieces).length
  button('assemble').textContent=assembly?'Inspect piece':'Assembly'
  button('apply').hidden=!assembly
  button('save').hidden=!assembly||original
  clear()
  const opt=assembly?escapeOptions(b,street.tone):{escapePlan:{...plan,levels:[o]},escapePart:part,pitch:height,floors:1}
  const model=streetModel3(T,'escape',opt)
  scene.add(model)
  if(assembly&&wall){
   const h=streetKit.defs[building].h
   model.position.set(opt.wallX,h-b.top+10-b.rows*b.pitch,1)
   const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(streetKit.asset(building,street.tone,false,false,street.frame,{...street.kits[building],escape:'off'})),render)
   const face=new T.Mesh(new T.PlaneGeometry(256,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.4}))
   face.position.y=h/2;scene.add(face)
   const body=new T.Mesh(new T.BoxGeometry(242,h-b.roofY,112),new T.MeshBasicMaterial({color:streetKit.colors(street.tone)[b.wall]}))
   body.position.set(0,(h-b.roofY)/2,-57);scene.add(body)
  }
  const bounds=new T.Box3().setFromObject(scene)
  bounds.getCenter(focus);extent=Math.max(44,...bounds.getSize(new T.Vector3()).toArray())
  status.textContent=assembly?buildings[building]+' · '+(original?'Original fire escape':plan.levels.length+' of '+b.rows+' levels')+' · Placed copies keep their parts.':pieces[part]+' · Switch to Assembly to fit this piece.'
  if(bounds.isEmpty())status.textContent='This piece is off. Choose a visible option to inspect it.'
  render()
 }
 panel.onchange=e=>{
  const k=e.target.dataset.key,v=e.target.value
  if(!k)return
  const o=plan.levels[level]
  if(k==='building'){building=v;part='';reset()}
  else if(k==='position')position=v
  else if(k==='level')level=+v
  else if(k==='height')height=+v
  else if(k==='part'){part=v;enablePart()}
  else if(k==='preset'){
   preset=v;original=v==='classic'
   if(v.startsWith('p')){
    const savedKit=saved[+v.slice(1)]
    plan=structuredClone(savedKit.plan)
    position=savedKit.position
    plan.levels.length=Math.min(plan.levels.length,streetKit.building(building).rows)
    level=0
   }
  }else{
   preset='custom'
   if(k==='count'){
    while(plan.levels.length<+v)plan.levels.push(escapeLevel(plan.levels.length))
    plan.levels.length=+v;level=Math.min(level,+v-1)
   }else if(['side','drop','roof','depth'].includes(k))plan[k]=k==='depth'?+v:v
   else o[k]=['width','offset','length'].includes(k)?+v:v
  }
  update()
 }
 function enablePart(){
  const o=plan.levels[level]
  if(part==='escapeWalk'&&o.walk==='off')o.walk='toRight'
  if(part==='escapeDrop'&&plan.drop==='off')plan.drop='lowered'
  if(part==='escapeRoof'&&plan.roof==='off')plan.roof='right'
  if(part==='escapeBrace'&&o.brace==='off')o.brace='pair'
  if(part==='escapeRail'&&o.rail==='open')o.rail='full'
  if(part==='escapeLadder'||part==='escapeStairs'){
   if(plan.levels.length===1)plan.levels.push(escapeLevel(1))
   level=Math.min(level,plan.levels.length-2)
   plan.levels[level].link=part==='escapeLadder'?'ladderLeft':'right'
  }
 }
 button('assemble').onclick=()=>{
  assembly=!assembly
  if(!assembly){part=part||Object.keys(pieces)[0];original=false;preset='custom';enablePart()}
  update()
 }
 button('save').onclick=()=>{
  const input=find('aside input'),name=input.value.trim()
  if(!name){input.focus();status.textContent='Enter a preset name first.';return}
  try{
   const list=read()
   if(list.some(s=>s.name===name)||['Custom','Original fire escape'].includes(name)){status.textContent='That name is taken. Choose another.';return}
   list.push({name,plan:structuredClone(plan),position})
   localStorage.setItem(storage,JSON.stringify(list))
   saved=list;preset='p'+(list.length-1);update();find('aside input').value=''
   status.textContent='Saved locally · '+name
  }catch{status.textContent='Preset could not be saved.'}
 }
 button('apply').onclick=()=>{
  const choice={...street.kits[building],escape:position}
  if(original)delete choice.escapePlan
  else choice.escapePlan=structuredClone(plan)
  const kits={...street.kits,[building]:choice}
  try{localStorage.setItem(streetKey,JSON.stringify({...street,kits}))}
  catch{status.textContent='Could not save. Building unchanged.';return}
  street.kits=kits;kitSaved=true
  dialog.close();draw();note('Applied to '+buildings[building])
 }
 if(part)enablePart()
 update()
}
