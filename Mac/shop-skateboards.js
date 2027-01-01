// A draft lives in this fitting room. Only Equip changes the player's ride.
const boardShop=(()=>{
 const {decks,grips,paint,wheels,colors,normalize,edition}=skateDesigns
 const key='scribble.rideStyles',section=document.querySelector('section'),footer=document.querySelector('footer')
 const ink='#28242a'
 const elem=(tag,name='',text='')=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  if(text)el.textContent=text
  return el
 }
 function button(title,fn){
  const el=elem('button')
  el.setAttribute('aria-label',title);el.onclick=fn
  return el
 }
 const preview=elem('article','lacePreview'),catalog=elem('div','boardCatalog')
 const hero=elem('canvas'),labels=elem('nav','boardLabels'),swatches=elem('nav','wheels')
 const tools=elem('div','boardTools'),tabs=elem('nav'),search=elem('input'),count=elem('small')
 const grid=elem('div','laceGrid'),apply=button('Equip skateboard',equip),status=elem('p')
 hero.width=760;hero.height=620;hero.setAttribute('role','img')
 search.type='search';search.placeholder='Search by name or #';search.setAttribute('aria-label','Find a design')
 status.setAttribute('role','status');status.hidden=true
 apply.className='equipBoard'
 swatches.setAttribute('aria-label','Wheel color');tabs.setAttribute('aria-label','Edit skateboard')
 let active=false,face=0,draft,current,shown=[]
 const entries=[{id:'deck',name:'Decks',title:'Deck',items:decks,index:0},{id:'grip',name:'Grip tape',title:'Grip tape',items:grips,index:2}]
 const choices=[
  ['like','Like it','✓','Keep this design.'],
  ['redo','Revise','↻','Improve the artwork while keeping this concept.'],
  ['replace','Request replacement','×','Replace this design with a different concept.']
 ]
 const filter=elem('select'),review=elem('div','boardReview'),subject=elem('strong'),decisions=elem('nav'),result=elem('span')
 filter.setAttribute('aria-label','Filter designs by review')
 for(const [value,label] of [['','All designs'],['revised','Revised'],['new','Unrated'],['like','Liked'],['redo','Revise'],['replace','Replacement requested'],['feedback','With feedback']])filter.add(new Option(label,value))
 filter.value=''
 filter.onchange=()=>populate(true)
 result.setAttribute('role','status')
 const votes=choices.map(([value,label,,description])=>{
  const el=button(label,()=>vote(value))
  el.textContent=label;el.title=description
  el.setAttribute('data-vote',value)
  decisions.append(el)
  return el
 })
 const actions=elem('div','boardActions'),note=elem('textarea'),attach=elem('input')
 function action(label,run){
  const b=button(label,run);b.textContent=label;actions.append(b);return b
 }
 const progress=elem('small','boardProgress')
 const next=action('Next unrated →',()=>step(1,true))
 const notes=action('Notes',()=>send('notes')),report=action('Report',()=>send('report'))
 const cancel=action('Cancel queue',()=>send('cancel')),submit=action('Submit round',()=>send('submit'))
 submit.className='boardSubmit'
 note.rows=2;note.placeholder='What would you keep or change?';note.setAttribute('aria-label','Feedback')
 note.oninput=()=>edit('note',note.value)
 const image=elem('img'),images=elem('div','boardImages')
 image.alt='Feedback reference';image.hidden=true
 let fileTarget,reference
 const addImage=button('Attach image',()=>{fileTarget=target();attach.click()})
 addImage.textContent='＋ Image'
 const remove=button('Remove image',()=>send('remove'))
 remove.textContent='Remove image';remove.hidden=true
 attach.type='file';attach.accept='image/*';attach.hidden=true
 attach.onchange=()=>{if(attach.files[0])send('attach',{file:attach.files[0]},fileTarget);attach.value=''}
 images.append(addImage,elem('small','','or paste with ⌘V'),attach,image,remove)
 review.append(subject,decisions,result,progress,note,images,actions)
 const wheelsName=elem('b')
 swatches.append(wheelsName)
 const wheelButtons=wheels.map((name,i)=>{
  const el=button(name+' wheels',()=>choose(1,i))
  const chip=elem('em');chip.setAttribute("style","background:"+colors[i])
  el.title=name;el.append(chip);swatches.append(el)
  return el
 })
 for(const [i,part] of entries.entries()){
  part.query='';part.filter=''
  part.tab=button(part.name,()=>switchTo(i));part.tab.textContent=part.name
  part.label=button('Edit '+part.title,()=>switchTo(i));part.caption=elem('strong')
  part.label.append(elem('small','',part.title.toUpperCase()),part.caption)
  tabs.append(part.tab);labels.append(part.label)
 }
 tools.append(tabs,search,filter,count);catalog.append(tools,review,grid)
 preview.append(elem('small','','GNARLY SKATES'),elem('h2','','Your board'),hero,labels,swatches,apply,status)
 search.oninput=()=>{entries[face].query=search.value;populate(false)}

 // The shop in Scribble Studio writes through the editor. A standalone
 // preview has its own private record, separate from the equipped ride.
 const embedded=window.parent&&window.parent!==window,reviewKey='scribble.skateboard-reviews.v1'
 let record={},ready=false,serial=0
 function decision(part,i){
  const item=record[part.id+':'+(i+1)]
  if(item?.revised||item&&(item.edition??1)<edition(part.id,i))return 'revised'
  return item?.name===part.items[i]?item.vote||'':''
 }
 function reviewPanel(){
  const part=entries[face],i=draft[part.index],value=decision(part,i)
  subject.textContent=part.title+' #'+(i+1)+' · '+part.items[i]+(value==='revised'?' · Revised':'')
  decisions.setAttribute('aria-label','Review '+subject.textContent)
  const row=target(),data=record[row.id]||{}
  const rated=part.items.filter((_,n)=>['like','redo','replace'].includes(decision(part,n))).length
  progress.textContent=rated+' / '+part.items.length+' rated'
  next.disabled=!ready||rated===part.items.length
  note.disabled=!ready
  if(note.value!==(data.note||''))note.value=data.note||''
  notes.hidden=images.hidden=submit.hidden=!embedded
  if(!embedded||!ready)cancel.hidden=report.hidden=true
  if(!ready)submit.disabled=notes.disabled=true
  else notes.disabled=false
  addImage.disabled=remove.disabled=!ready||!!data.busy
  addImage.textContent=data.busy?'Saving…':data.reference?'Change image':'＋ Image'
  remove.hidden=!data.reference
  if(reference!==data.reference){
   reference=data.reference;image.hidden=true
   if(reference)send('preview')
  }
  votes.forEach((el,j)=>{
   el.disabled=!ready
   el.setAttribute('aria-pressed',value===choices[j][0])
  })
 }
 function refreshReview(){
  if(!filter.value){
   for(const card of shown)mark(card)
   reviewPanel()
   return
  }
  const y=grid.scrollTop
  populate(false);grid.scrollTop=y
 }
 function mark({i,el,badge}){
  const part=entries[face],value=decision(part,i),choice=value==='revised'
   ?['revised','Revised','✦','New artwork ready for review.']
   :choices.find(row=>row[0]===value)
  const row=record[part.id+':'+(i+1)]
  badge.hidden=!choice&&!row?.note&&!row?.reference
  badge.setAttribute('data-vote',value)
  badge.textContent=choice?.[2]||'•'
  el.title=choice?.[3]||''
  el.setAttribute('aria-label',part.title+' '+(i+1)+' · '+part.items[i]+(choice?' · '+choice[1]:''))
 }
 function target(){
  const part=entries[face],i=draft[part.index]
  return {id:part.id+':'+(i+1),name:part.items[i],edition:edition(part.id,i)}
 }
 function send(action,extra={},row=target()){
  if(!embedded)return
  window.parent.postMessage({boardReview2:action,serial:action==='preview'?serial:++serial,...row,...extra},'*')
 }
 function vote(choice){
  edit('vote',decision(entries[face],draft[entries[face].index])===choice?'':choice)
 }
 function edit(field,value){
  if(!ready)return
  const row=target(),old=record[row.id],item={...old,...row,[field]:value,revised:false}
  const next={...record}
  if(item.vote||item.note||item.reference)next[row.id]=item
  else delete next[row.id]
  if(embedded){
   send(field,{[field]:value},row);result.textContent='Saving…'
  }else{
   try{localStorage.setItem(reviewKey,JSON.stringify(next));result.textContent='Saved in this browser.'}
   catch{result.textContent='Couldn’t save this review.';return}
  }
  record=next
  if(field==='vote')refreshReview()
  else{for(const card of shown)if(card.i===draft[entries[face].index])mark(card);reviewPanel()}
 }
 function step(delta,unrated=false){
  const part=entries[face],id=part.index
  const list=unrated?part.items.map((_,i)=>i):shown.map(r=>r.i)
  let start=list.indexOf(draft[id])
  if(start<0&&delta<0)start=0
  for(let j=1;j<=list.length;j++){
   const i=list[(start+j*delta+list.length)%list.length]
   if(unrated&&!['','revised'].includes(decision(part,i)))continue
   if(!shown.some(r=>r.i===i)){search.value=part.query=filter.value=part.filter='';populate(false)}
   choose(id,i);shown.find(r=>r.i===i)?.el.scrollIntoView?.({block:'nearest'})
   return
  }
 }
 function showEntry(id){
  const [type,n]=id.split(':'),i=entries.findIndex(e=>e.id===type)
  if(i<0||!entries[i].items[n-1])return
  if(!active)document.getElementById('skateboards').click()
  switchTo(i);filter.value=search.value=entries[i].query=entries[i].filter=''
  choose(entries[i].index,n-1);populate(true)
  note.focus()
 }
 section.addEventListener?.('keydown',e=>{
  if(!active||!ready||e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  if(e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='n')step(1,true)
  if(k==='l'||k==='r')vote(k==='l'?'like':'redo')
 })
 if(embedded)window.addEventListener('paste',e=>{
  if(!active||!ready)return
  const file=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'))
  if(file){e.preventDefault();send('attach',{file})}
 })
 if(embedded)window.addEventListener('message',event=>{
  const msg=event.data
  if(event.source!==window.parent||!msg?.boardReview2)return
  if(msg.focus&&!active)document.getElementById('skateboards').click()
  if(msg.select)return showEntry(msg.select)
  if(msg.image){
   if(reference===msg.ref){image.src=msg.image;image.hidden=false}
   return
  }
  if(msg.error){result.textContent=msg.error;return}
  if(msg.serial<serial||!msg.record)return
  const initial=!ready
  record=msg.record;ready=true
  const state=msg.state
  result.textContent=[state.save,state.notice].filter(Boolean).join(' · ')
  submit.textContent=state.submitLabel;submit.disabled=state.disabled
  report.hidden=!state.report;cancel.hidden=!state.queued
  if(active){
   if(initial)refreshReview()
   else{for(const card of shown)mark(card);reviewPanel()}
  }
 })
 function loadReviews(){
  if(embedded){
   result.textContent='Loading reviews…'
   send('load')
   window.setTimeout?.(()=>{if(!ready)result.textContent='Reopen Scribble Studio to enable skateboard reviews.'},3500)
  }else try{
   const data=JSON.parse(localStorage.getItem(reviewKey)??'{}')
   if(!data||typeof data!=='object'||Array.isArray(data))throw Error()
   record=data;ready=true
  }catch{result.textContent='Couldn’t load saved reviews.'}
 }
 // Draw the same portrait artwork as the game, with grip bolts and the
 // underside's two trucks in their actual positions. Swatches show bare art.
 function draw(ctx,i,under,wheel){
  const colored=(fill,w=0)=>{
   ctx.fillStyle=fill;ctx.fill()
   if(w){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke()}
  }
  const rect=(x,y,w,h,r,fill,line=0)=>{
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);colored(fill,line)
  }
  ctx.save();ctx.lineJoin=ctx.lineCap='round'
  rect(-13.4,.3,26.8,100.4,13.4,'#d89150',1.1)
  ctx.beginPath();ctx.roundRect(-13,0,26,100,13)
  ctx.save();ctx.clip();paint(ctx,i,under);ctx.restore()
  ctx.beginPath();ctx.roundRect(-13,0,26,100,13)
  ctx.lineWidth=.7;ctx.strokeStyle=ink;ctx.stroke()
  if(wheel!==undefined)for(const y of [21,79]){
   if(under){
    rect(-4,y-4,8,8,1,'#8a9996',.6)
    rect(-10,y-1.5,20,3,1,'#c4d0bf',.7)
    rect(-2,y-2,4,4,2,'#646969',.65)
    for(const x of [-10,10]){
     rect(x-2.65,y-4.7,5.3,9.4,1.6,colors[wheel],.85)
     rect(x-1.75,y-3.5,.9,6,.4,'#fff3d58c')
    }
   }else for(const x of [-5,5])for(const dy of [-2.6,2.6]){
    ctx.beginPath();ctx.arc(x,y+dy,.83,0,2*Math.PI);colored('#e6e1c7',.42)
   }
  }
  ctx.restore()
 }
 function update(){
  const [deck,wheel,grip]=draft
  const g=hero.getContext('2d')
  g.clearRect(0,0,hero.width,hero.height)
  hero.setAttribute('aria-label',decks[deck]+' deck, '+grips[grip]+' grip tape, '+wheels[wheel]+' wheels')
  for(const [i,part] of entries.entries()){
   const index=draft[part.index]
   g.save();g.translate(i?565:195,310);g.scale(5.82,5.82);g.rotate(i?.103:-.103);g.translate(0,-50)
   draw(g,index,i===0,wheel);g.restore()
   part.caption.textContent=part.items[index]
   for(const el of [part.label,part.tab])el.setAttribute('aria-pressed',i===face)
   part.label.setAttribute('aria-label','Edit '+part.title+' · '+part.items[index])
  }
  wheelsName.textContent=wheels[wheel]+' wheels'
  wheelButtons.forEach((el,j)=>el.setAttribute('aria-pressed',j===wheel))
  for(const {el,i} of shown)el.setAttribute('aria-pressed',i===draft[entries[face].index])
  reviewPanel()
  apply.disabled=!!current&&draft.every((v,i)=>current[i]===v)
  apply.textContent=apply.disabled?'✓ Equipped':'Equip skateboard'
  apply.setAttribute('aria-label',apply.textContent)
 }
 function choose(index,value){
  draft[index]=value;status.hidden=true;update()
 }
 // Only render swatches close to the visible part of each rack.
 const waiting=new WeakMap()
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(items=>{
  for(const {target,isIntersecting} of items)if(isIntersecting){
   waiting.get(target)?.();waiting.delete(target);observer.unobserve(target)
  }
 },{root:grid,rootMargin:'220px'})
 function populate(locate){
  observer?.disconnect()
  const {items,index,query}=entries[face],needle=query.trim().toLowerCase().replace(/^#/,'')
  shown=[]
  let selected
  for(const [i,name] of items.entries()){
   if(needle&&!name.toLowerCase().includes(needle)&&String(i+1)!==needle)continue
   const value=decision(entries[face],i)
   if(filter.value==='feedback'){
    const row=record[entries[face].id+':'+(i+1)]
    if(!row?.note&&!row?.reference)continue
   }else if(filter.value&&filter.value!==(value||'new'))continue
   const el=button(name,()=>choose(index,i))
   const art=elem('canvas')
   art.width=124;art.height=416
   const render=()=>{
    const g=art.getContext('2d')
    g.scale(4,4);g.translate(15.5,1.5);draw(g,i,index===0)
   }
   if(observer){waiting.set(art,render);observer.observe(art)}else render()
   const badge=elem('span','reviewMark')
   badge.setAttribute('aria-hidden','true')
   el.append(elem('small','',String(i+1)),art,elem('strong','',name),badge)
   const card={el,i,badge}
   mark(card);shown.push(card)
   if(i===draft[index])selected=el
  }
  count.textContent=shown.length+' / '+items.length
  grid.replaceChildren(...shown.map(item=>item.el))
  if(!shown.length)grid.append(elem('p','','No matches. Try another filter or search.'))
  grid.scrollTop=locate&&selected?Math.max(0,selected.offsetTop-(grid.clientHeight-selected.offsetHeight)/2):0
  update()
 }
 function switchTo(i){
  entries[face].filter=filter.value
  face=i;search.value=entries[i].query;filter.value=entries[i].filter;populate(true)
 }
 function read(){
  const json=localStorage.getItem(key)
  const styles=json==null?{}:JSON.parse(json)
  if(!styles||typeof styles!=='object'||Array.isArray(styles))throw Error('Invalid ride styles')
  return styles
 }
 function equip(){
  try{
   const styles=read()
   styles.skate=draft
   localStorage.setItem(key,JSON.stringify(styles))
   current=draft.slice();update();status.hidden=true
  }catch{
   status.hidden=false;status.textContent='Couldn’t save this board. Your preview is still here.'
  }
 }
 function sync(){
  const previous=current
  try{current=normalize(read().skate)}catch{current=null}
  const next=current||normalize()
  draft=next.map((v,i)=>!draft||draft[i]===previous?.[i]?v:draft[i])
 }
 window.addEventListener('storage',e=>{
  if(e.key!==key)return
  sync();if(active)update()
 })
 return {
  show(){
   active=true;sync();loadReviews()
   section.classList.add('skateFitting');section.replaceChildren(preview,catalog)
   footer.textContent='← → Browse · L Like · R Revise · N Next unrated · Equip skateboard changes your ride.'
   switchTo(face)
  },
  hide(){
   active=false;observer?.disconnect();section.classList.remove('skateFitting')
  }
 }
})()
