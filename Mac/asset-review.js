// Review the selection in the existing library. Walk the rendered tiles in
// their actual category order, even with a search or group filter applied.
function createReviewUI(assetReviews,development=false){
 const by=id=>get('ar'+id),attaching=new Set()
 const votes=[['Keep','Keep current'],['Like','Like it'],['Revise','Revise']]
 let study=null
 const active=()=>page===(development?'Character Development':study?(study.page||'3D Object Study'):'Asset Library')&&!!by('Note')
 const tiles=()=>Array.from(get('shelfGrid').querySelectorAll('button[data-do^="catalog-pick:"]'))
 const idOf=b=>b.dataset.do.slice('catalog-pick:'.length)
 const selected=()=>study?.row.id??browsing().id
 const current=()=>study?.row??catalogRows.find(r=>r.id===selected())
 function select(id){
  if(!development&&id.startsWith('effect-')&&typeof openEffectNote==='function'&&openEffectNote(id))return
  if(study)return study.select(id)
  if(page!=='Asset Library'||!assetAvailable(id))return
  const b=tiles().find(b=>idOf(b)===id)
  if(b)catalogAction('catalog-pick',id)
  else{
   // A link from Notes may refer to a different category.
   if(typeof focusAsset==='function')focusAsset(id)
   else Object.assign(browsing(),{group:'All',q:'',id})
   draw()
  }
  get('shelfGrid').querySelector('button[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function step(delta){
  if(study)return study.step(delta)
  const list=tiles(),i=list.findIndex(b=>idOf(b)===selected())
  if(i<0||list.length<2)return
  select(idOf(list[(i+delta+list.length)%list.length]))
  by(delta<0?'Prev':'Next').focus({preventScroll:true})
 }
 function remaining(){
  // The live 3D study supplies its own queue. The shelf follows visible
  // category and search order, including after removing a tile.
  const list=tiles().map(idOf),i=list.indexOf(selected())+1
  return [...list.slice(i),...list.slice(0,i)].filter(id=>!assetReviews.get(id).vote)
 }
 function nextUnrated(){
  const [id]=remaining()
  if(id&&id!==selected()){
   select(id)
   by('Remaining').focus({preventScroll:true})
  }
 }
 function mark(b){
  const {vote,note,reference}=assetReviews.get(idOf(b))||{}
  const signal=b.querySelector('.ar-mark')
  signal.dataset.vote=vote||''
  signal.textContent=({Like:'✓',Revise:'↺',Keep:'−'})[vote]||(note||reference?'•':'')
  signal.title=votes.find(([v])=>v===vote)?.[1]||'Feedback'
  if(signal.textContent)b.setAttribute('aria-label',b.dataset.name+' · '+signal.title)
  else b.removeAttribute('aria-label')
 }
 function tools(){
  return `<div class="ar-tools">
    <button id="arInbox">Notes</button><button class="primary" id="arSubmit" disabled>Submit round</button>
   </div>
   <div id="arSave" role="status"></div><div id="arNotice" role="status"></div>
   <button id="arCancelQueue" hidden>Cancel queue</button>
   <button id="arReport" hidden>Open ${development?'Character Development':'Asset'} Rounds</button>`
 }
 function roundUI(){
  const s=assetReviews.state()
  by('Submit').textContent=s.submitLabel||'Submit round'
  by('Submit').disabled=!!s.disabled||!!attaching.size
  by('Inbox').textContent=s.notesLabel||'Notes'
  by('Save').textContent=s.save||'Notes save automatically'
  by('Notice').textContent=s.notice||''
  by('CancelQueue').hidden=!s.queued
  by('Report').hidden=!s.report
 }
 function thumbnail(container,id){
  const b=document.createElement('button')
  b.textContent='Loading image…';b.className='ar-thumb';b.disabled=true
  container.append(b)
  assetReviews.jpg(id).then(src=>{
   const img=new Image()
   img.src=src;img.alt='Enlarge feedback image'
   b.replaceChildren(img);b.disabled=false
   b.onclick=()=>{
    const dialog=by('ImageDialog')
    dialog.querySelector('img').src=src
    dialog.showModal()
   }
  }).catch(()=>b.textContent='Image unavailable')
 }
 function attachment(row,reference){
  const busy=attaching.has(row.id),box=by('Image')
  by('Choose').disabled=busy
  by('Choose').textContent=busy?'Saving image…':reference?'Replace image':'＋ Image'
  if(box.dataset.ref!==(reference||'')){
   box.replaceChildren()
   box.dataset.ref=reference||''
   if(reference){
    thumbnail(box,reference)
    const remove=document.createElement('button')
    remove.textContent='Remove image'
    remove.onclick=()=>edit(row,{reference:undefined})
    box.append(remove)
   }
  }
  if(reference)box.lastElementChild.disabled=busy
 }
 // Freeze the row before decoding. Switching tiles while WebKit encodes or
 // stores a reference must never attach the picture to another object.
 async function attach(row,file){
  if(!row||!file||attaching.has(row.id))return
  attaching.add(row.id);assetReviews.attaching(row.id,true);refresh(row.id)
  const view=study?.view?.()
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
   const id=crypto.randomUUID()
   await assetReviews.jpg(id,image)
   edit(row,{reference:id},view)
  }catch{note('Could not attach the image to '+row.name+'. Try a smaller PNG or JPEG.')}
  finally{
   URL.revokeObjectURL(url)
   attaching.delete(row.id);assetReviews.attaching(row.id,false);refresh(row.id)
  }
 }
 function previous(id){
  const history=assetReviews.history(id),box=by('Previous')
  const key=JSON.stringify(history)
  if(box.dataset.history===key)return
  box.dataset.history=key;box.replaceChildren()
  if(!history.length)return
  const details=document.createElement('details')
  details.innerHTML='<summary>Previous feedback · '+history.length+'</summary>'
  for(const row of history){
   const entry=document.createElement('div'),sub=document.createElement('small'),body=document.createElement('p')
   sub.textContent=[row.label||row.build,row.vote].filter(Boolean).join(' · ')
   body.textContent=row.note||''
   entry.append(sub,body)
   if(row.reference)thumbnail(entry,row.reference)
   details.append(entry)
  }
  box.append(details)
 }
 function refresh(id){
  if(!active())return
  roundUI()
  if(study)study.refresh()
  else{
   if(!id)tiles().forEach(mark)
   else{
    const tile=tiles().find(b=>idOf(b)===id)
    if(tile)mark(tile)
   }
   const list=remaining()
   by('Remaining').textContent=list.length?'Next unrated · '+list.length:'All rated'
   by('Remaining').disabled=!list.length||list[0]===selected()
  }
  if(id&&id!==selected())return
  const row=current(),value=assetReviews.get(row.id)||{}
  by('Hint').hidden=!assetReviews.needsNote(row.id)
  for(const b of by('Votes').children)b.setAttribute('aria-pressed',b.dataset.vote===value.vote)
  // Updating a vote or receiving a save acknowledgement must not move the
  // caret. A successful submission clears only the draft that was sent.
  if(by('Note').value!==(value.note||''))by('Note').value=value.note||''
  attachment(row,value.reference)
  previous(row.id)
 }
 function edit(row,patch,view=study?.row.id===row.id?study.view?.():null){
  assetReviews.edit(row,view?{...patch,view}:patch)
  refresh(row.id)
 }
 function show(row,actions){
  const panel=get('shelfDetail'),list=tiles()
  panel.innerHTML=`<div class="ar-head">
    <div class="kicker">${esc(row.group)}</div>
    <div class="ar-nav">
     <button id="arPrev" aria-label="Previous asset" aria-keyshortcuts="ArrowLeft" title="Previous asset (←)">←</button>
     <span>${list.findIndex(b=>idOf(b)===row.id)+1} / ${list.length}</span>
     <button id="arNext" aria-label="Next asset" aria-keyshortcuts="ArrowRight" title="Next asset (→)">→</button>
    </div>
   </div>
   <button id="arRemaining" title="Next unrated asset in this search and category"></button>
   <div class="shelfHero">${catalogArt(row)}</div>
   <h2>${esc(row.name)}</h2>
   ${controls()}
   <div class="stack">${actions}</div>`
  panel.scrollTop=0
  by('Next').disabled=by('Prev').disabled=list.length<2
  by('Next').onclick=()=>step(1);by('Prev').onclick=()=>step(-1)
  by('Remaining').onclick=nextUnrated
  connect(row)
 }
 function controls(){
  return `   <div class="ar-notes">
    <div id="arVotes" role="group" aria-label="Review this ${development?'character profile':'asset'}">${votes.map(([vote,label])=>'<button data-vote="'+vote+'">'+label+'</button>').join('')}</div>
    <div id="arPrevious"></div>
    <label for="arNote">New feedback</label>
    <div id="arHint" role="status" hidden>Add a note to include this revision in a round.</div>
    <textarea id="arNote" aria-describedby="arHint" placeholder="What would you change?" rows="4"></textarea>
    <div id="arImage"></div>
    <div class="ar-attach"><button id="arChoose">＋ Image</button><span>or paste with ⌘V</span><input type="file" id="arFile" hidden accept="image/png,image/jpeg,image/webp"></div>
    ${tools()}
   </div>
   <dialog id="arImageDialog" aria-label="Feedback image"><div class="line"><h2>Feedback image</h2><button id="arClose">Close</button></div><img alt="Feedback reference"></dialog>`
 }
 function connect(row){
  by('Inbox').onclick=()=>assetReviews.inbox(select)
  by('Submit').onclick=()=>assetReviews.submit()
  by('Report').onclick=()=>assetReviews.report()
  by('CancelQueue').onclick=()=>assetReviews.cancel()
  by('Close').onclick=()=>by('ImageDialog').close()
  by('Note').setAttribute('aria-label',row.name+' feedback')
  by('Note').oninput=e=>edit(row,{note:e.target.value})
  by('Choose').onclick=()=>by('File').click()
  by('File').onchange=e=>{attach(row,e.target.files[0]);e.target.value=''}
  for(const b of by('Votes').children){
   const vote=b.dataset.vote
   if(vote==='Like'){b.title='Like it (L)';b.setAttribute('aria-keyshortcuts','L')}
   b.onclick=()=>{
    const next=assetReviews.get(row.id)?.vote===vote?'':vote
    edit(row,{vote:next})
    if(next==='Revise'&&!by('Note').value.trim()){
     by('Hint').hidden=false
     by('Note').focus()
    }
   }
  }
  refresh(row.id)
 }
 const guarded=e=>!active()||e.defaultPrevented||root.querySelector('dialog[open]')
 function keyboard(e){
  if(guarded(e)||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||
   root.activeElement?.isContentEditable||root.activeElement?.matches('input,textarea,select'))return
  if(e.key==='l'||e.key==='L'||(!e.key&&e.code==='KeyL')){
   e.preventDefault()
   if(!e.repeat)by('Votes').querySelector('[data-vote=Like]').click()
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
  }
 }
 function paste(e){
  if(guarded(e)||root.activeElement?.matches('input,select'))return
  const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'))||
   Array.from(e.clipboardData?.items||[]).find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile()
  if(file){e.preventDefault();attach(current(),file)}
 }
 function listen(){
  assetReviews.load()
  window.addEventListener('keydown',keyboard)
  window.addEventListener('paste',paste)
  return ()=>{
   window.removeEventListener('keydown',keyboard)
   window.removeEventListener('paste',paste)
  }
 }
 function bind(){
  tiles().forEach(mark)
  const stop=listen()
  dispose3=()=>{stop();dispose3=()=>{}}
 }
 function bindStudy(context){
  study=context
  get(context.panel||(development?'devFeedback':'studyFeedback')).innerHTML=controls()
  const stop=listen()
  connect(context.row)
  return ()=>{stop();study=null}
 }
 return {show,bind,bindStudy,refresh,select}
}
const assetReviewUI=createReviewUI(assetReviews)
