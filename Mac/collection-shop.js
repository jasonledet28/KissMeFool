// Furniture and figures use one turntable and the same meshes as Playtest.
// Draw the visible thumbnails a few at a time. Never create a context per card.
function collectionStudio(canvas){
 const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(660,660,false)
 const target=new T.Vector3(),bounds=new T.Box3(),center=new T.Vector3()
 const homeYaw=-.24,homePitch=.22
 let model,yaw=homeYaw,pitch=homePitch
 function release(mesh){
  scene.remove(mesh)
  mesh.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 function paint(mesh,out,angle,tilt,small=false,furniture=false){
  bounds.setFromObject(mesh)
  bounds.getCenter(center)
  target.set(center.x,center.y,center.z)
  camera.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(5).add(target)
  camera.lookAt(target)
  const extents=bounds.getSize(new T.Vector3())
  let span=Math.max(extents.x,extents.y,extents.z)*(small&&!furniture?.63:.66)
  if(!small||furniture){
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
 const reset=()=>{yaw=homeYaw;pitch=homePitch;draw()}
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
  thumbnail(mesh,out,furniture){
   model.visible=false;scene.add(mesh)
   try{paint(mesh,out,furniture?homeYaw:-.25,homePitch,true,furniture)}
   finally{release(mesh);model.visible=true}
  },
  room(out){return treehousePreview(T,renderer,out)},
  close(){if(model)release(model);renderer.dispose();renderer.forceContextLoss()}
 }
}

// Resolve the host's own design IDs. Neither a shop frame nor a draft
// can replace the editor's review document or change an equipped item.
const shopReviews=(()=>{
 const stores={},uploads=new Set()
 let boardFrame,serial=0,collectionUI,pendingBoard
 function profiles(shop){
  if(shop==='board')return ['deck','grip'].flatMap((face,k)=>
   (k?skateDesigns.grips:skateDesigns.decks).map((name,i)=>({
    id:face+':'+(i+1),name,group:k?'Grip tape':'Deck',number:i+1,edition:skateDesigns.edition(face,i)
   })))
  return [ScribbleToys,ScribbleFurniture].flatMap((catalog,k)=>catalog.items.map((it,i)=>({
   id:(k?'furniture:':'toy:')+it.id,name:it.name,group:k?'Furniture':'Collectibles',number:i+1,edition:it.edition||1
  })))
 }
 function store(shop){
  if(!stores[shop]){
   const list=profiles(shop),rows=new Map(list.map(r=>[r.id,r]))
   const rounds=createReviewRounds({shop,profiles:list,refresh:()=>refresh(shop)})
   stores[shop]={rows,rounds}
  }
  return stores[shop]
 }
 function reply(data){
  if(page==='Accessories Shop'&&boardFrame&&boardFrame===area.querySelector('iframe')?.contentWindow)
   boardFrame.postMessage({boardReview2:'state',serial,...data},'*')
 }
 function refresh(shop){
  if(shop==='collection')return collectionUI?.refresh()
  if(!boardFrame||page!=='Accessories Shop')return
  const {rounds,rows}=store('board'),record={}
  for(const [id,row] of rows){
   const value=rounds.get(id)
   if(value.revised||value.vote||value.note||value.reference||uploads.has(id))
    record[id]={name:row.name,edition:row.edition,...value,busy:uploads.has(id)}
  }
  reply({record,state:rounds.state()})
 }
 function openItem(shop,id){
  if(shop==='collection'){
   // The inbox can link to either collection. Re-enter the Asset Library
   // only when its category changes, leaving both filter sets independent.
   if(!id||page!=='Asset Library')return
   const target=store(shop).rows.get(id)
   if(!target)return
   if(catalogState.objects.section!==target.group){
    catalogState.objects.section=target.group
    draw()
   }
   return collectionUI?.select(id)
  }
  if(page!=='Accessories Shop')return
  const frame=area.querySelector('iframe')?.contentWindow
  if(!frame)return
  if(frame===boardFrame)reply({focus:true,select:id})
  else pendingBoard={frame,id}
 }
 function inbox(shop){
  const {rounds}=store(shop)
  rounds.load()
  if(shop==='board')openItem('board')
  rounds.inbox(id=>openItem(shop,id))
 }
 async function attach(shop,row,file){
  if(!file||!file.type?.startsWith('image/')||uploads.has(row.id))return
  const {rounds}=store(shop)
  uploads.add(row.id);rounds.attaching(row.id,true);refresh(shop)
  const url=URL.createObjectURL(file)
  try{
   const img=new Image();img.src=url;await img.decode()
   const canvas=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
   canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
   let image=canvas.toDataURL('image/jpeg',.91)
   if(image.length>4000000)image=canvas.toDataURL('image/jpeg',.72)
   if(image.length>4000000)throw Error()
   const reference=crypto.randomUUID()
   await rounds.jpg(reference,image)
   rounds.edit(row,{reference})
  }catch{note('Could not attach an image to '+row.name+'. Try a smaller image.')}
  finally{URL.revokeObjectURL(url);uploads.delete(row.id);rounds.attaching(row.id,false);refresh(shop)}
 }
 window.addEventListener('message',event=>{
  const msg=event.data,action=msg?.boardReview2
  if(!action||page!=='Accessories Shop'||!event.source||event.source!==area.querySelector('iframe')?.contentWindow)return
  if(action==='ready'){
   boardFrame=event.source;serial=0
   if(pendingBoard?.frame===boardFrame)reply({focus:true,select:pendingBoard.id})
   pendingBoard=null
   return
  }
  const {rounds,rows}=store('board')
  if(action==='load'){
   boardFrame=event.source;serial=msg.serial;rounds.load();refresh('board');return
  }
  if(boardFrame!==event.source)return
  serial=msg.serial
  if(action==='notes')return inbox('board')
  if(['submit','cancel','report'].includes(action))return rounds[action]()
  const row=rows.get(msg.id)
  if(!row||row.name!==msg.name||row.edition!==msg.edition)return reply({error:'Design changed. Reopen the shop.'})
  if(action==='preview'){
   const ref=rounds.get(row.id).reference
   if(ref)rounds.jpg(ref).then(image=>reply({ref,image})).catch(()=>reply({error:'Image unavailable.'}))
   return
  }
  if(action==='attach')return attach('board',row,msg.file)
  if(action==='remove')rounds.edit(row,{reference:undefined})
  else if(action==='vote'&&['like','redo','replace',''].includes(msg.vote))rounds.edit(row,{vote:msg.vote})
  else if(action==='note'&&typeof msg.note==='string')rounds.edit(row,{note:msg.note})
  else return reply({error:'Check the selected design.'})
  refresh('board')
 })
 window.openShopNotes=inbox
 window.openShopItem=openItem
 window.shopReviewState=shop=>{
  const rounds=stores[shop]?.rounds
  return rounds?{...rounds.state(),busy:rounds.busy}:{busy:false}
 }
 return {store,inbox,uploads,attach,bind(ui){collectionUI=ui}}
})()

const openCollectionShop=(()=>{
 const catalog=[ScribbleToys,ScribbleFurniture]
 const choices=[['like','Like it','✓'],['redo','Revise','↻'],['replace','Request replacement','×']]
 const sections=['Collectibles','Furniture']
 const number=i=>'#'+String(i+1).padStart(3,'0')
 const states=catalog.map(()=>({index:0,query:'',series:'',filter:''}))
 let tab=0,together=false,includeToy=true,started=false
 return function(){
  tab=sections.indexOf(catalogState.objects.section)
  if(page!=='Asset Library'||tab<0)return
  let saved=null,won=new Set(),saveError=''
  try{saved=ScribbleCollection.read()}catch{saveError='Could not load your treehouse display.'}
  try{won=new Set(ScribbleCollection.wins())}catch{saveError='Could not read claw prizes.'}
  if(!started&&saved){
   for(let i=0;i<2;i++)states[i].index=Math.max(0,catalog[i].items.findIndex(t=>t.id===(i?saved.furniture:saved.toy)))
   includeToy=!!saved.toy
  }
  started=true
  const arrow='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 2 9l5 5M2 9h12a6 6 0 0 1 0 12h-2"/></svg>'
  area.innerHTML=banner()+assetCategoryBar()+`<div class="fc-shop" id="fcShop">
   <div class="fc-body">
    <div class="fc-catalog">
     <div class="fc-tools">
      <input id="fcFind" type="search" placeholder="Search by name, detail or #" aria-label="Search by name, detail or number">
      <select id="fcCollection" aria-label="Filter by series"></select>
      <select id="fcFilter" aria-label="Filter designs by review or prize status"></select>
     </div>
     <div class="line fc-count"><small id="fcCount"></small><span id="fcProgress" class="fc-won"></span><button id="fcAll">Clear filters</button></div>
     <div id="fcGrid" aria-label="Catalog"></div>
    </div>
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
     <div class="fc-feedback">
      <label for="fcNote">Feedback</label>
      <textarea id="fcNote" rows="2" placeholder="What would you keep or change?"></textarea>
      <div class="fc-actions">
       <button id="fcAttach">＋ Image</button><input type="file" id="fcFile" accept="image/*" hidden>
       <span id="fcPaste">or paste with ⌘V</span>
       <img hidden alt="Feedback reference" id="fcReference"><button id="fcRemove" hidden>Remove image</button>
       <button id="fcUnrated">Next unrated →</button>
      </div>
      <div class="fc-actions">
       <button id="fcInbox">Notes</button><button id="fcReport">Report</button><button id="fcCancel">Cancel queue</button>
       <button id="fcSubmit" class="primary">Submit round</button>
      </div>
      <div id="fcSaved" role="status"></div>
     </div>
     <div id="fcStatus" role="status"></div>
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
  </div>`
  const grid=get('fcGrid'),hero=get('fcFigure'),status=get('fcStatus'),match=get('fcMatch')
  const find=get('fcFind'),filter=get('fcFilter'),series=get('fcCollection'),panel=get('fcShop')
  let studio,room
  try{studio=collectionStudio(hero)}catch{panel.textContent='3D preview unavailable. Reopen this category in the Asset Library to try again.';return}
  const buttons=[...panel.querySelectorAll('[data-vote]')]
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
   window.removeEventListener('paste',paste);shopReviews.bind(null)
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
    studio.thumbnail(catalog[i].make(THREE,it),out,i===1)
    cache.set(nameKey(i,it),out)
    if(!--budget)break
   }
   if(queue.size)frame=requestAnimationFrame(thumbs)
  }
  const entry=it=>reviews.collectionReview?.record?.[nameKey(tab,it)]
  function decision(it){
   const row=entry(it)
   if(!row)return 'new'
   if(row.name!==it.name||(row.edition||1)!==(it.edition||1))return 'revised'
   return row.vote||'new'
  }
  const {rows,rounds}=shopReviews.store('collection')
  const row=()=>rows.get(nameKey(tab,item(tab)))
  function edit(patch){
   if(!visible.length)return
   rounds.edit(row(),patch)
   if('vote' in patch&&state().filter)populate()
   else{showVote();mark()}
  }
  function vote(value){
   edit({vote:decision(item(tab))===value?'':value})
  }
  const text=get('fcNote'),ref=get('fcReference'),file=get('fcFile')
  text.oninput=()=>edit({note:text.value})
  let fileRow
  get('fcAttach').onclick=()=>{fileRow=row();file.click()}
  file.onchange=()=>{shopReviews.attach('collection',fileRow,file.files[0]);file.value=''}
  get('fcRemove').onclick=()=>edit({reference:undefined})
  function paste(event){
   if(closed||!visible.length||home.open||area.querySelector('dialog[open]'))return
   const image=[...event.clipboardData.files].find(f=>f.type.startsWith('image/'))
   if(image){event.preventDefault();shopReviews.attach('collection',row(),image)}
  }
  window.addEventListener('paste',paste)
  get('fcSubmit').onclick=()=>rounds.submit()
  get('fcReport').onclick=()=>rounds.report()
  get('fcCancel').onclick=()=>rounds.cancel()
  get('fcInbox').onclick=()=>shopReviews.inbox('collection')
  function openRow(id){
   const target=rows.get(id)
   if(!target)return
   const i=sections.indexOf(target.group)
   if(i!==tab)return
   Object.assign(states[i],{index:target.number-1,series:'',filter:'',query:''})
   mode(i)
  }
  function unrated(){
   const list=catalog[tab].items
   for(let k=1;k<=list.length;k++){
    const i=(state().index+k)%list.length
    if(!['new','revised'].includes(decision(list[i])))continue
    if(visible.includes(i))choose(i)
    else openRow(nameKey(tab,list[i]))
    return
   }
  }
  get('fcUnrated').onclick=unrated
  function showVote(){
   const id=row().id,value=rounds.get(id),s=rounds.state(),upload=shopReviews.uploads.has(id)
   if(text.dataset.subject!==id||text.value!==(value.note||'')){
    text.value=value.note||''
    text.dataset.subject=id
   }
   text.disabled=!visible.length
   get('fcAttach').disabled=!visible.length||upload
   get('fcAttach').textContent=upload?'Saving image…':value.reference?'Change image':'＋ Image'
   get('fcRemove').hidden=!value.reference
   get('fcRemove').disabled=!visible.length||upload
   get('fcPaste').hidden=!!value.reference
   if(ref.dataset.id!==(value.reference||'')){
    ref.dataset.id=value.reference||'';ref.hidden=true
    if(value.reference)rounds.jpg(value.reference).then(src=>{
     if(ref.dataset.id===value.reference){ref.src=src;ref.hidden=false}
    }).catch(()=>{if(ref.dataset.id===value.reference)status.textContent='Image unavailable.'})
   }
   get('fcSubmit').disabled=s.disabled
   get('fcSubmit').textContent=s.submitLabel
   get('fcReport').hidden=!s.report
   get('fcCancel').hidden=!s.queued
   get('fcSaved').textContent=[s.save,s.notice].filter(Boolean).join(' · ')
   const list=catalog[tab].items,count=list.filter(it=>['like','redo','replace'].includes(decision(it))).length
   get('fcUnrated').disabled=count===list.length
   get('fcProgress').innerHTML='<b>'+count+' / '+list.length+'</b> rated'+(tab?'':' · '+won.size+' won at Prize Claw')
   for(const b of buttons){
    b.disabled=!visible.length
    b.setAttribute('aria-pressed',decision(item(tab))===b.dataset.vote)
   }
  }
  shopReviews.bind({refresh(){if(!closed){showVote();mark()}},select:openRow})
  function mark(){
   for(const b of grid.querySelectorAll('button')){
    const index=Number(b.dataset.idx),it=catalog[tab].items[index],vote=decision(it)
    b.setAttribute('aria-pressed',index===state().index)
    const sign=b.querySelector('em')
    sign.dataset.choice=vote
    sign.textContent=vote==='revised'?'✦':choices.find(v=>v[0]===vote)?.[2]||''
    const badge=vote==='revised'?'Revised':choices.find(v=>v[0]===vote)?.[1]
    const noted=!!(entry(it)?.note||entry(it)?.reference||entry(it)?.previous?.length)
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
   if(f==='feedback')return !!(entry(it)?.note||entry(it)?.reference||entry(it)?.previous?.length)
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
   const other=1-tab
   match.replaceChildren()
   if(tab)match.add(new Option('No figure',''))
   for(const it of catalog[other].items)match.add(new Option(it.name,it.id))
   match.setAttribute('aria-label',tab?'Figure on top':'Furniture underneath')
   match.title=tab?'Choose a figure to display on top':'Choose furniture for this figure'
   series.replaceChildren(new Option('All series',''))
   for(const name of new Set(catalog[i].items.map(it=>it.series)))series.add(new Option(name,name))
   filter.replaceChildren(new Option('All designs',''))
   for(const [value,label] of [['new','Unrated'],['revised','Revised'],['like','Liked'],['redo','Revise'],['replace','Request replacement'],['feedback','With feedback'],...(!tab?[['won','Won at claw'],['missing','Still to win']]:[])])filter.add(new Option(label,value))
   const s=state()
   find.value=s.query;series.value=s.series;filter.value=s.filter
   populate()
  }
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
   try{ScribbleCollection.apply(value);saved=value;current();status.textContent=ScribbleCollection.readFurniture()?'Single display updated. Decorate controls your current room.':value?'Ready for your next Playtest.':'Display cleared.'}
   catch{status.textContent='Could not save the treehouse display.'}
  }
  get('fcApply').onclick=()=>{const pair=pairing();display(pair);if(!tab&&!together){together=true;preview()}}
  get('fcClear').onclick=()=>display(null)
  panel.onkeydown=e=>{
   if(home.open||e.target.matches('input, select, textarea')||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();skip(e.key==='ArrowRight'?1:-1)}
   if(e.repeat)return
   const k=e.key.toLowerCase()
   if(k==='n')unrated()
   if(k==='l'||k==='r')vote(k==='l'?'like':'redo')
  }
  mode(tab);rounds.load()
 }
})()
