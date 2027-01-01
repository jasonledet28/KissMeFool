// The selection and preview clock are editor state. Only changed scripts go in the scene.
const dialogueStudio=(()=>{
 let id='wire',index=0,filter='',timer,libraryY=0
 const book=dialogueBook
 const examples={count:3,limit:90,penalty:3,time:'1:24',reason:'Time ran out.',address:'82 Carroll Street',tip:3}
 const cards=()=>dialogueCards(id,project.dialogue)
 const title=()=>book[id].title
 const number=i=>String(i+1).padStart(2,'0')
 const changed=k=>!!project.dialogue?.[k]
 const stop=()=>clearTimeout(timer)
 function edit(){
  project.dialogue??={}
  if(!changed(id))project.dialogue[id]=structuredClone(book[id].cards)
  return project.dialogue[id]
 }
 function directory(){
  const result=[],archive=[],q=filter.trim().toLowerCase()
  let group
  for(const [key,s] of Object.entries(book)){
   // The archived drill is reference material, not a playable scene.
   const retired=['bed','sleep','back','look','nest','first'].includes(key)
   const saved=retired?project.dialogue?.[key]:project.nestLessonArchive?.[key]??project.dealArchive?.[key]??project.openingArchive?.[key]??project.gumLessonArchive?.[key]??project.treehouseWelcomeArchive?.[key]
   if(validDialogue(key,saved)){
    const lines=saved.map(c=>c.text).join('\n')
    if(!q||(s.title+' '+lines).toLowerCase().includes(q))
     archive.push(`<p><b>${esc(s.title)}</b><br>${esc(lines).replaceAll('\n','<br>')}</p>`)
   }
   if(retired)continue
   const list=dialogueCards(key,project.dialogue)
   if(q&&![s.title,s.group,...list.flatMap(c=>[c.text,c.speaker,c.hint])].join(' ').toLowerCase().includes(q))continue
   if(group!==s.group){group=s.group;result.push('<h3>'+esc(group)+'</h3>')}
   result.push(`<button data-script="${key}" class="${key===id?'active':''}"><span>${esc(s.title)}</span><small>${changed(key)?'• ':''}${list.length}</small></button>`)
  }
  if(archive.length)result.push(`<details><summary>Archived dialogue</summary>${archive.join('')}</details>`)
  return result.join('')||'<p>No matching dialogue</p>'
 }
 function glyph(key){
  if(key==='none')return '<span class=dlGlyph aria-hidden=true>∅</span>'
  const paths=pigeonInk[key]
  if(paths)return '<svg class=dlGlyph aria-hidden=true viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">'+paths.map(([d,f,w=6.5,s='#241f1a'])=>
   '<path d="'+d+'" fill="'+(f||'none')+'" stroke="'+s+'" stroke-width="'+w+'"/>').join('')+'</svg>'
  const [x,y,w,h]=pigeonAtlas.parts['k_em_'+key].uv
  return '<svg class=dlGlyph aria-hidden=true viewBox="0 0 '+w+' '+h+'"><svg width="'+w+'" height="'+h+'" overflow="hidden"><image x="-'+x+'" y="-'+y+'" width="270" height="130" href="'+pigeonSheet+'"/></svg></svg>'
 }
 function picker(r){
  if(!r.icon)return ''
  const option=(key,label,art)=>'<button type=button data-reaction="'+key+'" aria-pressed="'+(r.choice===key)+'" aria-label="'+label+'" title="'+label+'">'+art+'</button>'
  return '<div class=dlReactionTitle>Pigeon icon <strong>'+reactionNames[r.icon]+' · '+(r.choice==='auto'?'Default':'Selected')+'</strong></div>'+
   '<div class=dlIcons>'+option('auto','Default · '+reactionNames[r.auto],'Default '+glyph(r.auto))+
   Object.entries(reactionNames).map(([k,label])=>option(k,label,k==='none'?label:glyph(k))).join('')+'</div>'
 }
 function badge(r){
  return r.icon?'<span class=dlBadge title="'+reactionNames[r.icon]+'">'+glyph(r.icon)+reactionNames[r.icon]+'</span>':''
 }
 function updateIcons(){
  const list=cards()
  get('dlPicker').innerHTML=picker(cardReaction(id,list,index))
  for(const row of get('dlStack').querySelectorAll('.dlRow'))row.querySelector('.dlRowIcon').innerHTML=badge(cardReaction(id,list,+row.dataset.index))
 }
 function cardHTML(c,i,list){
  const locked=c.button==='wait',active=i===index
  const end=list.length-1-(list.at(-1).button==='wait'?1:0)
  const choice=id==='gumHelp'&&i===list.length-1
  const label=choice?'✓ / ×':locked?'Gameplay action':dialogueLabel(c)||dialogueButtons.find(([v])=>v===c.button)[1]
  if(!active)return `<button class=dlRow data-index="${i}"><small>${number(i)}</small><span><b>${esc(c.speaker||book[id].cards[0].speaker)}</b>${esc(c.text||'…')}</span><small><span class=dlRowIcon>${badge(cardReaction(id,list,i))}</span>${esc(label)}</small></button>`
  const op=(act,text,disabled=false)=>`<button data-edit="${act}" ${act==='up'||act==='down'?'aria-label="Move card '+act+'"':''} ${disabled?'disabled':''}>${text}</button>`
  return `<article class=dlActive>
  <div class=line><b>Card ${number(i)}</b><div>${locked?'<small>Required action</small>':op('up','↑',!i)+op('down','↓',i===end)+op('copy','Duplicate')+op('delete','Delete',list.length===1)}</div></div>
  <label>Speaker<input data-dl=speaker maxlength=32 value="${esc(c.speaker)}" placeholder="${esc(book[id].cards[0].speaker)}"></label>
  <label>Dialogue<textarea data-dl=text rows=3 maxlength=240 placeholder="Write a line…">${esc(c.text)}</textarea></label>
  <div id=dlPicker>${picker(cardReaction(id,list,i))}</div>
  <button class=dlSplit data-edit=split>Split at cursor</button>
  ${choice?'<small>✓ Follow Pigeon　 × Keep exploring</small>':locked?`<label>Control hint<input data-dl=hint maxlength=140 value="${esc(c.hint)}"></label><small>No button · waits for the player</small>`:
   `<div class=dlFields><label>Button<select data-dl=button>${options(dialogueButtons,c.button)}</select></label>
   ${c.button==='custom'?`<label>Button text<input data-dl=label maxlength=18 placeholder="Continue" value="${esc(c.label||'')}"></label>`:c.button==='auto'?`<label>Seconds after typing<select data-dl=seconds>${options([.5,1,1.5,2,3,4,5,8,10,15].map(n=>[String(n),n+' s']),String(c.seconds))}</select></label>`:''}</div>`}
  </article>`
 }
 function sequence(){
  const s=book[id],list=cards()
  const tags=[...new Set(s.cards.flatMap(c=>c.text.match(/\{\w+\}/g)||[]))]
  if(['count','countMid','countLast'].includes(id)&&!tags.includes('{count}'))tags.push('{count}')
  index=Math.min(index,list.length-1)
  return `<div class=dlHead><div class=kicker>${esc(s.group)}　/　${list.length} cards</div><h2>${esc(title())}</h2>
   ${tags.length?'<p>Live values　'+tags.map(esc).join('　')+'</p>':''}</div>
   <div id=dlStack>${list.map(cardHTML).join('')}</div>
   <button class=dlAdd data-edit=add>＋ Add card ${list[index].button==='wait'?'before action':'below'}</button>
   ${s.event?`<div class=dlEvent><b>Game event · locked</b>${esc(s.event)}</div>`:''}`
 }
 function preview(animate=false){
  stop()
  const el=get('dlPreview')
  if(!el)return
  const list=cards(),c=list[index],wait=c.button==='wait',auto=c.button==='auto'
  const text=dialogueText(c.text.trim()||'…',{...examples,count:id==='countLast'?9:id==='countMid'?6:examples.count})
  const choice=id==='gumHelp'&&index===list.length-1
  const label=dialogueLabel(c)
  el.innerHTML=`<style>#dlNo{display:grid;place-items:center;flex:none;border:0;border-radius:50%;background:#f5efe0;padding:8px}#dlNo svg{width:24px;height:24px}${nudgeStyle}</style>
  <div class="line dlHead"><h2>Preview</h2><small>${index+1} / ${list.length}</small></div>
  ${badge(cardReaction(id,list,index))}
  <div class=dlStage><div class=dlCloud><svg aria-hidden="true"><path/></svg>
    <div><b>${esc(c.speaker.trim()||book[id].cards[0].speaker)}</b><span id=dlWords></span><span id=dlRest></span>${c.hint?'<small>'+esc(c.hint)+'</small>':''}</div>
    ${wait||auto?'':`<button id=dlNext aria-label="${choice?'Yes':esc(label||(c.button==='check'?'Done':'Next'))}">${label?esc(label):c.button==='check'?checkIcon:nextIcon}</button>`}${choice?`<button id=dlNo aria-label="No thanks"><svg viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>`:''}</div></div>
  <p id=dlStatus>${wait?'Waiting for the player to act':auto?'Automatic · '+c.seconds+' s after typing':id==='gumHelp'&&index===list.length-1?'In play, accept the guide or decline to keep exploring.':index===list.length-1?'Last card · finishes this sequence':'Press the bubble button to advance'}</p>
  <div class=dlTools><button data-edit=replay>▶ From start</button><button data-edit=read>Replay card</button></div>
  <hr><button data-edit=reset ${changed(id)?'':'disabled'}>Reset sequence</button>
  <p>Reset restores the original dialogue and icons for this sequence.</p>`
  const words=get('dlWords'),rest=get('dlRest'),cloud=el.querySelector('.dlCloud')
  const bank=reviews.appearance||{}
  const sizes=labDesign.read('introBox',bank)
  const action=choice?'acceptChoice':label?'wordChoice':c.button==='check'?'bubble':'introBox'
  const style=(id,target)=>labDesign.buttonCSS(id,labDesign.read(id,bank),target)
  el.querySelector('style').textContent+=style(action,'#dlNext')+style('declineChoice','#dlNo')
  cloud.querySelector('b').style.fontSize=sizes.nameSize+'px'
  words.style.fontSize=rest.style.fontSize=sizes.size+'px'
  const ends=typeof Intl.Segmenter==='function'
   ?Array.from(new Intl.Segmenter().segment(text),s=>s.index+s.segment.length)
   :Array.from({length:text.length},(_,i)=>i+1)
  let n=animate?1:ends.length
  function advance(){
   stop()
   if(index+1<list.length){index++;refresh(true)}
   else if(choice){finishChoice('Follow Pigeon')}
   else{get('dlStatus').textContent='Sequence complete';if(get('dlNext'))get('dlNext').disabled=true}
  }
  function type(){
   const end=ends[n-1]??text.length
   words.textContent=text.slice(0,end);rest.textContent=text.slice(end)
   if(n<ends.length)timer=setTimeout(()=>{n++;type()},sizes.typeDelay)
   else if(auto&&animate)timer=setTimeout(advance,c.seconds*1000)
  }
  type();observer.disconnect();observer.observe(cloud)
  function finishChoice(message){
   stop();n=ends.length;type()
   get('dlStatus').textContent=message
   get('dlNext').disabled=get('dlNo').disabled=true
  }
  if(choice)get('dlNo').onclick=()=>finishChoice('Keep exploring')
  if(get('dlNext'))get('dlNext').onclick=()=>{
   if(n<ends.length){stop();n=ends.length;type()}else advance()
  }
  if(auto&&!animate)get('dlStatus').textContent+=' · Replay to test'
 }
 const observer=new ResizeObserver(entries=>{
  for(const {target:t} of entries)if(t.isConnected){
   const w=t.offsetWidth,h=t.offsetHeight
   t.querySelector('svg').setAttribute('viewBox','0 0 '+w+' '+h)
   t.querySelector('path').setAttribute('d',bubbleD(w,h,true,false))
  }
 })
 function refresh(animate=false){
  const main=get('dlMain')
  main.innerHTML=sequence()
  preview(animate)
  const a=main.querySelector('article')
  if(a.offsetTop<main.scrollTop||a.offsetTop+a.offsetHeight>main.scrollTop+main.clientHeight)main.scrollTop=Math.max(0,a.offsetTop-12)
 }
 function updateList(){
  const nav=get('dlList'),y=nav.scrollTop
  nav.innerHTML=directory();nav.scrollTop=y
 }
 function command(op){
  if(op==='replay'){index=0;refresh(true);return}
  if(op==='read'){preview(true);return}
  if(op==='reset'&&!confirm('Restore the original cards for “'+title()+'”?'))return
  let split
  if(op==='split'){
   const field=get('dlMain').querySelector('textarea')
   split=[field.value.slice(0,field.selectionStart).trim(),field.value.slice(field.selectionStart).trim()]
   if(split.some(part=>!part)){field.focus();note('Place the cursor between two parts of the line.');return}
  }
  checkpoint()
  const list=edit(),c=list[index]
  if(op==='reset'){delete project.dialogue[id];index=0}
  else if(op==='split'){
   list.splice(index,0,{speaker:c.speaker,text:split[0],button:'next',icon:c.icon})
   c.text=split[1];delete c.icon
   index++
  }
  else if(op==='delete')list.splice(index,1)
  else if(op==='up'||op==='down'){
   const to=index+(op==='up'?-1:1)
   list.splice(to,0,...list.splice(index,1));index=to
  }else{
   if(c.button!=='wait')index++
   list.splice(index,0,op==='copy'?{...c}:{speaker:c.speaker,text:'',button:'next'})
  }
  save();updateList();refresh()
  if(op==='add'||op==='split'){const t=get('dlMain').querySelector('textarea');t.focus();t.scrollIntoView({block:'nearest'})}
 }
 function drawPage(){
  area.innerHTML=banner()+`<div class=dlLayout id=dlStudio>
  <aside><input type=search id=dlSearch placeholder="Search dialogue" aria-label="Search dialogue" value="${esc(filter)}"><nav id=dlList>${directory()}</nav>
  <button data-edit=people>Placed characters (${project.actors.length})</button></aside>
  <div class=dlCenter><div class="line dlTools"><b>Sequence</b><div>${btn('Undo','undo')} ${btn('Redo','redo')}</div></div><div id=dlMain></div></div>
  <aside id=dlPreview></aside></div>`
  const studio=get('dlStudio'),nav=get('dlList')
  nav.scrollTop=libraryY;nav.onscroll=()=>libraryY=nav.scrollTop
  get('dlSearch').oninput=e=>{filter=e.target.value;nav.innerHTML=directory();nav.scrollTop=0}
  studio.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return
   const {script,index:i,edit:op}=b.dataset
   if(b.dataset.reaction){
    checkpoint()
    const c=edit()[index],key=b.dataset.reaction
    if(key==='auto')delete c.icon
    else c.icon=key
    save();updateList();updateIcons();preview()
    get('dlPicker').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
    return
   }
   if(script){id=script;index=0;updateList();get('dlMain').scrollTop=0;refresh()}
   else if(i!==undefined){index=+i;refresh()}
   else if(op==='people'){placed=true;draw()}
   else if(op)command(op)
  }
  studio.addEventListener('focusin',e=>{if(e.target.dataset.dl)checkpoint()})
  studio.oninput=e=>{
   const el=e.target,k=el.dataset.dl;if(!k)return
   stop()
   const c=edit()[index]
   c[k]=k==='seconds'?+el.value:el.value
   if(k==='button'){if(c.button==='custom')c.label??='';if(c.button==='auto')c.seconds??=2}
   save();updateList()
   if(k==='button')refresh();else {updateIcons();preview()}
  }
  refresh()
 }
 let placed=false
 return {
  stop(){stop();observer.disconnect()},
  glyph,
  selectScript(key){id=key;index=0;filter=''},
  enter(fromWorld){placed=fromWorld},
  draw(a){
   if(!placed){drawPage();return}
   area.innerHTML=banner()+'<button id=dlBack>‹ Story dialogue</button><br><br>'+story(a)
   get('dlBack').onclick=()=>{placed=false;draw()}
  }
 }
})()
