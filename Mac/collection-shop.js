// Furniture and figures use one turntable and the same meshes as Playtest.
// Draw the visible thumbnails a few at a time. Never create a context per card.
function collectionStudio(canvas){
 const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(660,660,false)
 const target=new T.Vector3(),bounds=new T.Box3(),center=new T.Vector3()
 let model,yaw=-.24,pitch=.22
 function release(mesh){
  scene.remove(mesh)
  mesh.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 function paint(mesh,out,angle,tilt,small=false){
  bounds.setFromObject(mesh)
  bounds.getCenter(center)
  target.set(center.x,center.y,center.z)
  camera.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(5).add(target)
  camera.lookAt(target)
  const extents=bounds.getSize(new T.Vector3())
  let span=Math.max(extents.x,extents.y,extents.z)*(small?.63:.66)
  if(!small){
   // Include the diagonal of a deep piece when the turntable is tilted.
   camera.updateMatrixWorld()
   const m=camera.matrixWorld.elements
   for(const axis of [0,4]){
    const projected=Math.abs(m[axis])*extents.x+Math.abs(m[axis+1])*extents.y+Math.abs(m[axis+2])*extents.z
    span=Math.max(span,projected*.515)
   }
  }
  camera.left=camera.bottom=-span
  camera.right=camera.top=span
  camera.updateProjectionMatrix()
  const pixels=small?220:660
  renderer.setViewport(0,0,pixels,pixels)
  renderer.render(scene,camera)
  const ctx=out.getContext('2d')
  ctx.clearRect(0,0,out.width,out.height)
  ctx.drawImage(renderer.domElement,0,renderer.domElement.height-pixels,pixels,pixels,0,0,out.width,out.height)
 }
 const draw=()=>paint(model,canvas,yaw,pitch)
 const reset=()=>{yaw=-.24;pitch=.22;draw()}
 let x,y,pointer
 canvas.onpointerdown=e=>{
  if(pointer!=null)return
  canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;x=e.clientX;y=e.clientY
 }
 canvas.onlostpointercapture=()=>{pointer=null}
 canvas.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  yaw-=(e.clientX-x)*.018
  pitch=Math.max(-.35,Math.min(1.19,pitch+(e.clientY-y)*.012))
  x=e.clientX;y=e.clientY;draw()
 }
 return {
  show(mesh){if(model)release(model);model=mesh;scene.add(model);draw()},
  turn(d){yaw+=d;draw()},reset,
  thumbnail(mesh,out){
   model.visible=false;scene.add(mesh)
   try{paint(mesh,out,-.25,.22,true)}
   finally{release(mesh);model.visible=true}
  },
  room(out){return treehousePreview(T,renderer,out)},
  close(){if(model)release(model);renderer.dispose();renderer.forceContextLoss()}
 }
}

const openCollectionShop=(()=>{
 const catalog=[ScribbleToys,ScribbleFurniture]
 const choices=[['like','Like','✓'],['redo','Redo','↻'],['replace','Delete and create new','×']]
 const sections=['Collectibles','Furniture']
 const number=i=>'#'+String(i+1).padStart(3,'0')
 const states=catalog.map(()=>({index:0,query:'',series:'',filter:''}))
 let tab=0,together=false,includeToy=true,started=false
 return function(){
  let saved=null,won=new Set(),saveError=''
  try{saved=ScribbleCollection.read()}catch{saveError='Could not load your treehouse display.'}
  try{won=new Set(ScribbleCollection.wins())}catch{saveError='Could not read claw prizes.'}
  if(!started&&saved){
   for(let i=0;i<2;i++)states[i].index=Math.max(0,catalog[i].items.findIndex(t=>t.id===(i?saved.furniture:saved.toy)))
   includeToy=!!saved.toy
  }
  started=true
  const arrow='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 2 9l5 5M2 9h12a6 6 0 0 1 0 12h-2"/></svg>'
  area.innerHTML=banner()+`<div class="fc-shop" id="fcShop">
   <div class="line fc-intro">
    <nav aria-label="Collection type">${sections.map((name,i)=>`<button data-category="${i}">${name} <span>${catalog[i].items.length}</span></button>`).join('')}</nav>
    <div id="fcProgress" class="fc-won"><b>${won.size} / ${ScribbleToys.items.length}</b> won at Prize Claw</div>
   </div>
   <div class="fc-body">
    <article class="card fc-preview">
     <div class="line"><span id="fcSeries" class="kicker"></span><b id="fcNumber"></b></div>
     <div class="fc-stage">
      <canvas id="fcFigure" width="660" height="660" role="img"></canvas>
      <div class="fc-turn"><button id="fcLeft" aria-label="Rotate left">${arrow}</button><button id="fcReset" title="Reset rotation">Reset view</button><button id="fcRight" aria-label="Rotate right">${arrow}</button></div>
     </div>
     <div class="fc-name"><button id="fcPrev" aria-label="Previous item">‹</button><h2 id="fcName"></h2><button id="fcNext" aria-label="Next item">›</button></div>
     <p id="fcDetail"></p>
     <div class="fc-review" role="group" aria-label="Review this design">
      ${choices.map(([id,label])=>`<button data-vote="${id}" title="${id==='redo'?'Improve this concept':id==='replace'?'Try a different concept':'Keep this design'}">${label}</button>`).join('')}
     </div>
     <div class="fc-response">
      <button id="fcFeedback" aria-haspopup="dialog">
       <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 2h14q1 0 1 2v9q0 1-1 1H9l-5 4v-4H3q-1 0-1-1V4q0-2 1-2Z"/><path d="M5 6h10M5 10h6"/></svg>
       <span id="fcNoteLabel">Add feedback</span>
      </button>
      <span id="fcStatus" role="status"></span>
     </div>
     <div class="fc-pair">
      <label><input type="checkbox" id="fcPair"> Preview together</label>
      <select id="fcMatch"></select>
     </div>
     <div class="fc-home-actions">
      <button id="fcVisit" class="primary" aria-haspopup="dialog">Preview in treehouse</button>
      <button id="fcApply">Display in treehouse</button>
     </div>
     <div class="fc-current"><small id="fcCurrent"></small> <button id="fcClear">Clear display</button></div>
    </article>
    <div class="fc-catalog">
     <div class="fc-tools">
      <input id="fcFind" type="search" placeholder="Search by name, detail or #" aria-label="Search by name, detail or number">
      <select id="fcCollection" aria-label="Filter by series"></select>
      <select id="fcFilter" aria-label="Filter designs by review or prize status"></select>
     </div>
     <div class="line fc-count"><small id="fcCount"></small><button id="fcAll">Clear filters</button></div>
     <div id="fcGrid" aria-label="Catalog"></div>
    </div>
   </div>
   <dialog id="fcHome" aria-labelledby="fcRoomTitle">
    <div class="fc-home-head">
     <div><div id="fcRoomInfo" class="kicker"></div><h2 id="fcRoomTitle"></h2></div>
     <button id="fcDone" class="primary" autofocus>Done</button>
    </div>
    <div class="fc-room-frame">
     <canvas width="1344" height="840" role="img" id="fcRoom"></canvas>
     <button id="fcRoomPrev" aria-label="Previous item in treehouse">‹</button>
     <button id="fcRoomNext" aria-label="Next item in treehouse">›</button>
    </div>
    <div class="fc-home-foot">
     <div role="group" aria-label="Try a spot" id="fcSpots">
      <button aria-pressed="true">Display spot</button><button aria-pressed="false">Center</button><button aria-pressed="false">By the bed</button>
     </div>
     <button id="fcZoom" aria-pressed="false">Close-up</button>
    </div>
    <small>Preview only. Display in treehouse saves the piece in its usual spot.</small>
   </dialog>
   <dialog id="fcDialog" aria-labelledby="fcNoteTitle">
    <div class="fc-subject">
     <canvas id="fcSnapshot" width="180" height="180" aria-hidden="true"></canvas>
     <div><div class="kicker" id="fcNoteNumber"></div><h2 id="fcNoteTitle"></h2></div>
    </div>
    <div class="fc-review" role="group" aria-label="Vote">
     ${choices.map(([id,label])=>`<button data-choice="${id}">${label}</button>`).join('')}
    </div>
    <p id="fcMeaning"></p>
    <label for="fcNote">Feedback</label>
    <textarea id="fcNote" rows="5" autofocus placeholder="What would you keep or change?"></textarea>
    <div class="fc-actions">
     <button id="fcCancelNote">Cancel</button>
     <button id="fcSaveNote" class="primary">Save feedback</button>
    </div>
   </dialog>
  </div>`
  const grid=get('fcGrid'),hero=get('fcFigure'),status=get('fcStatus'),match=get('fcMatch')
  const find=get('fcFind'),filter=get('fcFilter'),series=get('fcCollection'),panel=get('fcShop')
  let studio,room
  try{studio=collectionStudio(hero)}catch{panel.textContent='3D preview unavailable. Reopen Furniture & Collectibles to try again.';return}
  const dialog=get('fcDialog'),note=get('fcNote'),feedback=get('fcFeedback')
  const options=[...dialog.querySelectorAll('[data-choice]')]
  const buttons=[...panel.querySelectorAll('[data-vote]')]
  const tabs=[...panel.querySelectorAll('[data-category]')]
  const cache=new Map(),queue=new Set()
  let frame=0,visible=[],closed=false
  const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting&&target.isConnected)queue.add(target)
    else queue.delete(target)
   }
   if(!closed&&queue.size&&!frame)frame=requestAnimationFrame(thumbs)
  },{root:grid,rootMargin:'160px'})
  dispose3=()=>{
   if(closed)return
   leaveRoom()
   closed=true;observer.disconnect();cancelAnimationFrame(frame);queue.clear();cache.clear();studio.close()
   dispose3=()=>{}
  }
  const item=i=>catalog[i].items[states[i].index]
  const nameKey=(i,it)=>(i?'furniture:':'toy:')+it.id
  const state=()=>states[tab]
  const pairing=()=>({furniture:item(1).id,toy:includeToy&&(!tab||together)?item(0).id:''})
  function thumbs(){
   frame=0
   let budget=3
   for(const out of queue){
    queue.delete(out);observer.unobserve(out)
    if(!out.isConnected)continue
    const i=Number(out.dataset.cat),it=catalog[i].items[Number(out.dataset.idx)]
    studio.thumbnail(catalog[i].make(THREE,it),out)
    cache.set(nameKey(i,it),out)
    if(!--budget)break
   }
   if(queue.size)frame=requestAnimationFrame(thumbs)
  }
  const entry=it=>reviews.collectionReview?.record?.[nameKey(tab,it)]
  function decision(it){
   const row=entry(it)
   if(!row)return 'new'
   if(row.name!==it.name||row.edition!==(it.edition||1))return 'revised'
   return row.vote||'new'
  }
  // A vote is a request for a future revision. It never removes a model
  // from the room, consumes a prize, or clears an artist's written notes.
  function vote(value){
   if(!visible.length)return
   const it=item(tab)
   saveReview(decision(it)===value?'':value,entry(it)?.note||'')
  }
  function saveReview(value,text){
   const it=item(tab),id=nameKey(tab,it)
   const updated=new Date(Math.max(Date.now(),(Date.parse(reviews.updated)||0)+1)).toISOString()
   const record={...reviews.collectionReview?.record}
   if(!value&&!text)delete record[id]
   else record[id]={name:it.name,number:state().index+1,edition:it.edition||1,vote:value,note:text,version:labBuild,updated}
   reviews.collectionReview={...reviews.collectionReview,type:'laces-collection-v1',record,updated}
   reviews.updated=updated
   let local=false
   try{localStorage.setItem(reviewKey,JSON.stringify(reviews));local=true}catch{}
   const result=ok=>{status.textContent=ok?'Saved in Object Reviews.json':local?'Saved in app only. Check Object Reviews.json.':'Could not save this review.'}
   window.reviewSaved=(time,ok)=>{if(time===updated)result(ok)}
   if(state().filter&&visible.length>1){
    const i=visible.indexOf(state().index)
    if(!matchesReview(it))state().index=visible[(i+1)%visible.length]
   }
   if(state().filter)populate()
   else{mark();showVote()}
   status.textContent='Saving…'
   try{send({reviews})}catch{result(false)}
  }
  let selectedVote=''
  function setChoice(value){
   selectedVote=value
   for(const opt of options)opt.setAttribute('aria-pressed',opt.dataset.choice===value)
   get('fcMeaning').textContent=({
    like:'Keep this design.',
    redo:'Improve this design and keep its original idea.',
    replace:'Request a different design for this spot. The current one stays until it’s replaced.'
   })[value]||'You can leave a note without voting.'
  }
  for(const opt of options)opt.onclick=()=>setChoice(opt.dataset.choice===selectedVote?'':opt.dataset.choice)
  feedback.onclick=()=>{
   if(!visible.length)return
   const it=item(tab),row=entry(it)
   get('fcNoteNumber').textContent=sections[tab]+' · '+number(state().index)
   get('fcNoteTitle').textContent=it.name
   const ctx=get('fcSnapshot').getContext('2d')
   ctx.clearRect(0,0,180,180)
   ctx.drawImage(hero,0,0,180,180)
   note.value=row?.note||''
   setChoice(decision(it)==='revised'?'':row?.vote||'')
   dialog.showModal()
   note.focus()
   note.setSelectionRange(note.value.length,note.value.length)
  }
  get('fcCancelNote').onclick=()=>dialog.close()
  get('fcSaveNote').onclick=()=>{
   dialog.close()
   saveReview(selectedVote,note.value.trim())
  }
  dialog.onkeydown=e=>{
   e.stopPropagation()
   if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();get('fcSaveNote').click()}
  }
  function showVote(){
   feedback.disabled=!visible.length
   get('fcNoteLabel').textContent=entry(item(tab))?.note?'Edit feedback':'Add feedback'
   const list=catalog[tab].items
   const count=tab?list.filter(it=>['like','redo','replace'].includes(decision(it))).length:won.size
   get('fcProgress').innerHTML=`<b>${count} / ${list.length}</b> ${tab?'reviewed':'won at Prize Claw'}`
   for(const b of buttons){
    b.disabled=!visible.length
    b.setAttribute('aria-pressed',decision(item(tab))===b.dataset.vote)
   }
  }
  function mark(){
   for(const b of grid.querySelectorAll('button')){
    const index=Number(b.dataset.idx),it=catalog[tab].items[index],vote=decision(it)
    b.setAttribute('aria-pressed',index===state().index)
    const sign=b.querySelector('em')
    sign.dataset.choice=vote
    sign.textContent=vote==='revised'?'✦':choices.find(v=>v[0]===vote)?.[2]||''
    const badge=vote==='revised'?'Revised':choices.find(v=>v[0]===vote)?.[1]
    const noted=!!entry(it)?.note
    b.classList.toggle('fc-noted',noted)
    b.setAttribute('aria-label',[number(index),it.name,badge,noted?'Feedback':'',!tab&&won.has(it.id)?'Won':''].filter(Boolean).join(' · '))
   }
  }
  function current(){
   const {toy,furniture}=pairing()
   const same=saved?.toy===toy&&saved?.furniture===furniture
   get('fcVisit').disabled=!visible.length
   get('fcApply').disabled=same||!visible.length
   get('fcApply').textContent=same?'On display in treehouse':'Display in treehouse'
   get('fcClear').hidden=!saved
   const stand=ScribbleFurniture.items.find(t=>t.id===saved?.furniture)
   const figure=ScribbleToys.items.find(t=>t.id===saved?.toy)
   get('fcCurrent').textContent=stand?'On display · '+(figure?figure.name+' on ':'')+stand.name:'Choose a pairing to display at home.'
  }
  function preview(){
   const it=item(tab),i=state().index
   get('fcName').textContent=it.name
   get('fcSeries').textContent=it.series
   get('fcNumber').textContent=number(i)
   get('fcDetail').textContent=it.detail
   get('fcPrev').disabled=get('fcNext').disabled=visible.length<2
   const pair=pairing()
   hero.setAttribute('aria-label',it.name+' · Drag to rotate')
   studio.show(together?ScribbleCollection.stand(THREE,pair):catalog[tab].make(THREE,it))
   get('fcPair').checked=together
   match.value=tab?(includeToy?item(0).id:''):pair.furniture
   status.textContent=!visible.length?'No selection matches the current filters.':saveError
   current();showVote();mark()
   if(room)showRoom()
  }
  function choose(index){
   if(!tab)includeToy=true
   state().index=index
   preview()
   grid.querySelector('button[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  function skip(delta){
   if(!visible.length)return
   const i=visible.indexOf(state().index)
   choose(visible[i<0?0:(i+delta+visible.length)%visible.length])
  }
  const home=get('fcHome'),spots=[...get('fcSpots').children],zoom=get('fcZoom')
  function showRoom(){
   const pair=pairing(),title=(pair.toy?item(0).name+' on ':'')+item(1).name
   get('fcRoomTitle').textContent=title
   get('fcRoomInfo').textContent='Treehouse preview · '+number(state().index)
   get('fcRoom').setAttribute('aria-label',title+' in the treehouse')
   get('fcRoomNext').disabled=get('fcRoomPrev').disabled=visible.length<2
   room.show(pair)
  }
  function leaveRoom(){
   if(!room)return
   room.close();room=null
  }
  get('fcVisit').onclick=()=>{
   if(!visible.length||room)return
   try{
    room=studio.room(get('fcRoom'))
    zoom.setAttribute('aria-pressed',false)
    spots.forEach((b,i)=>b.setAttribute('aria-pressed',i===0))
    showRoom();home.showModal()
   }catch(error){
    leaveRoom()
    status.textContent='Could not open the treehouse. Try reopening the collection.'
    console.error(error)
   }
  }
  spots.forEach((b,i)=>b.onclick=()=>{
   spots.forEach(spot=>spot.setAttribute('aria-pressed',spot===b))
   room.place(i)
  })
  zoom.onclick=()=>{
   const on=zoom.getAttribute('aria-pressed')!=='true'
   zoom.setAttribute('aria-pressed',on);room.zoom(on)
  }
  get('fcRoomNext').onclick=()=>skip(1)
  get('fcRoomPrev').onclick=()=>skip(-1)
  get('fcDone').onclick=()=>home.close()
  home.onclose=leaveRoom
  home.onkeydown=e=>{
   e.stopPropagation()
   if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    e.preventDefault();skip(e.key==='ArrowRight'?1:-1)
   }
  }
  function matchesReview(it){
   const f=state().filter
   if(f==='feedback')return !!entry(it)?.note
   if(f==='won'||f==='missing')return won.has(it.id)===(f==='won')
   return !f||decision(it)===f
  }
  function populate(){
   const s=state(),query=s.query.toLowerCase().trim(),n=query.replace(/^#/,'')
   observer.disconnect();queue.clear();grid.replaceChildren();visible=[]
   const fragment=document.createDocumentFragment()
   catalog[tab].items.forEach((it,i)=>{
    if(s.series&&it.series!==s.series)return
    if(query&&!(it.name+' '+it.series+' '+it.detail).toLowerCase().includes(query)&&!(n&&Number(n)===i+1))return
    if(!matchesReview(it))return
    visible.push(i)
    const b=document.createElement('button')
    b.dataset.idx=i
    const found=!tab&&won.has(it.id)
    b.innerHTML=`<span>${number(i)}${found?' · Won':''}</span><em></em><strong>${esc(it.name)}</strong>`
    let out=cache.get(nameKey(tab,it))
    if(!out){
     out=document.createElement('canvas')
     out.width=out.height=210;out.dataset.cat=tab;out.dataset.idx=i
     observer.observe(out)
    }
    b.insertBefore(out,b.lastChild)
    b.onclick=()=>choose(i)
    fragment.append(b)
   })
   if(!visible.length){
    const empty=document.createElement('p')
    empty.textContent=s.filter==='won'&&!won.size?'Win your first figure at Prize Claw in the arcade.':'No matches. Try another name or filter.'
    fragment.append(empty)
   }else if(!visible.includes(s.index))s.index=visible[0]
   grid.append(fragment)
   get('fcCount').textContent=visible.length+' of '+catalog[tab].items.length+' '+sections[tab].toLowerCase()
   get('fcAll').hidden=!(s.filter||s.query||s.series)
   preview()
   grid.scrollTop=0
   const active=grid.querySelector('[aria-pressed=true]')
   if(active)grid.scrollTop=Math.max(0,active.offsetTop-grid.clientHeight/2)
  }
  function mode(i){
   tab=i
   if(!tab)includeToy=true
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===tab))
   const other=1-tab
   match.replaceChildren()
   if(tab)match.add(new Option('No figure',''))
   for(const it of catalog[other].items)match.add(new Option(it.name,it.id))
   match.setAttribute('aria-label',tab?'Figure on top':'Furniture underneath')
   match.title=tab?'Choose a figure to display on top':'Choose furniture for this figure'
   series.replaceChildren(new Option('All series',''))
   for(const name of new Set(catalog[i].items.map(it=>it.series)))series.add(new Option(name,name))
   filter.replaceChildren(new Option('All designs',''))
   for(const [value,label] of [['new','Unreviewed'],['revised','Revised'],['like','Liked'],['redo','Redo'],['replace','Delete and create new'],['feedback','With feedback'],...(!tab?[['won','Won at claw'],['missing','Still to win']]:[])])filter.add(new Option(label,value))
   const s=state()
   find.value=s.query;series.value=s.series;filter.value=s.filter
   populate()
  }
  tabs.forEach((b,i)=>b.onclick=()=>mode(i))
  buttons.forEach(b=>b.onclick=()=>vote(b.dataset.vote))
  find.oninput=()=>{state().query=find.value;populate()}
  series.onchange=()=>{state().series=series.value;populate()}
  filter.onchange=()=>{state().filter=filter.value;populate()}
  get('fcAll').onclick=()=>{Object.assign(state(),{series:'',filter:'',query:''});mode(tab)}
  get('fcPrev').onclick=()=>skip(-1)
  get('fcNext').onclick=()=>skip(1)
  get('fcLeft').onclick=()=>studio.turn(-Math.PI/4)
  get('fcRight').onclick=()=>studio.turn(Math.PI/4)
  get('fcReset').onclick=studio.reset
  get('fcPair').onchange=e=>{together=e.target.checked;preview()}
  match.onchange=()=>{
   const i=1-tab
   if(tab)includeToy=!!match.value
   if(match.value)Object.assign(states[i],{index:catalog[i].items.findIndex(it=>it.id===match.value),query:'',series:'',filter:''})
   together=true;preview()
  }
  function display(value){
   try{ScribbleCollection.apply(value);saved=value;current();status.textContent=value?'Ready for your next Playtest.':'Display cleared.'}
   catch{status.textContent='Could not save the treehouse display.'}
  }
  get('fcApply').onclick=()=>{const pair=pairing();display(pair);if(!tab&&!together){together=true;preview()}}
  get('fcClear').onclick=()=>display(null)
  panel.onkeydown=e=>{
   if(dialog.open||home.open||e.target.matches('input, select, textarea')||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();skip(e.key==='ArrowRight'?1:-1)}
   if(e.key.toLowerCase()==='l'&&!e.repeat)vote('like')
  }
  mode(tab)
 }
})()
