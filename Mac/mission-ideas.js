// The notebook stays on this Mac, separate from scene backups and playtest rewards.
const missionIdeas=(()=>{
 const key='scribble.mission-ideas.v1'
 let book,unsaved=false,deliveries=false
 const sections={
  opening:['FTUE','Opening','First-time player experience. Teach movement, introduce Pigeon and guide the player from the wire to their first scooter ride.'],
  stories:['Story Missions','Story','Follow a major storyline across chapters. Keep each story in order while letting players switch between stories.'],
  short:['Character Stories','Story','Give a character a small story arc. Link several tasks so each encounter changes what happens next.'],
  side:['Side Stories','Story','Help a neighbor with one self-contained request. The player can finish it without advancing the main story.'],
  careers:['Jobs & Careers','Career','Learn a trade through a series of jobs. Start with a basic skill, then take on more responsibility and earn new tools or privileges.'],
  mini:['Mini Tasks','Category','Group quick activities by what the player does. Use these when a clear goal and a result are enough.'],
  ideas:['Mission Ideas','Theme','Sketch a theme, its tasks and possible rewards. Use Move to when you know where the whole theme belongs.']
 }
 const categoryNotes={
  Cleanup:'Remove gum or tags and leave the street visibly cleaner.',
  Find:'Follow a clue to a specific object, such as a missing tooth or a message in a bottle.',
  Collectables:'Build a collection over several outings. Track what the player has found and what is missing.',
  Customization:'Change how the shoes or their wearer look. Give the player a choice they can revisit.',
  Rideables:'Find a ride, get on and try a new way to travel around the neighborhood.',
  Subway:'Explore stations, ride the train and discover what is underground.',
  'Physical Activity':'Practice a movement skill or beat a personal target for laps, jumps or tricks.',
  Jobs:'Take on a shift or a service for someone else, from delivering food to walking a dog.',
  Sports:'Play a match with rules, a score and an opponent.',
  'Scavenger Hunt':'Search several places for a set of targets. Show how many are left.',
  Art:'Visit art spaces and try a creative activity outside the main Artist storyline.',
  Goals:'Work toward a longer-term milestone, such as saving for the treehouse fridge.',
  'Rainy day':'Look for opportunities during or just after rain, from rescuing worms to spotting a rainbow.',
  'Lost and found':'Match a lost item to its owner. The task ends when the player brings it back.'
 }
 let notebook
 const chapter=(title,steps=[],reward='')=>({title,steps,reward})
 const theme=(name,tasks,notes='')=>({name,tasks,notes,complete:false})
 // Copy the picker once. Subsequent builds must never reset edited or removed chapters.
 function templates(section){
  if(section==='careers')return []
  if(section==='opening')return [theme('Shoes on the wire',[
   chapter('Meet Pigeon',['Come down from the wire','Learn to move and jump']),
   chapter('Collect gum',['Stomp the first piece of gum (1/10)','Collect nine more pieces']),
   chapter('Bring gum to Pigeon',['Return to the nest','Help Pigeon repair the nest']),
   chapter('Follow Pigeon to the treehouse',['Climb the ladder','Meet Pigeon inside and learn about coins'],'Treehouse'),
   chapter('Pigeon gives you a scooter',['Step outside for the gift','Start exploring the neighborhood'],'Scooter')
  ],'Mrs. Bloom can appear during the gum hunt. Her story is optional.')]
  if(section==='side')return [
   theme('Mabel’s Lost Crown',[chapter('Find the paper crown',['Talk to Mabel','Search the park grass east of the playground','Bring the crown back to Mabel'],'Birthday ribbon')],'Mabel lost her crown on the way to a party.'),
   theme('Kale for Pepper',[chapter('Deliver the kale',['Pick up Pepper’s order from Brock','Look for Pepper near the stoop','Hand Pepper the bag of kale'],'Paw sticker')]),
   theme('Halo’s Five Wishes',[chapter('Collect five dandelions',['Talk to Halo','Pick five dandelions along 8th Avenue between Garfield Place and 1st Street','Bring the flowers back to Halo'],'Wish seed')]),
   theme('Bolt’s Sign Walk',[chapter('Follow the route slip',['Get the route slip from Bolt','Visit Garfield Place at 8th Avenue','Visit Montgomery Place at 8th Avenue','Find the 8th Avenue sign before 1st Street','Return to Bolt'],'Street-name card')],'Bolt reads each sign aloud. Visit the three signs in order.'),
   theme('Stella’s Sunday Set',[chapter('Help Stella find her note',['Talk to Stella','Find the pitch pipe in the park or the songbook by the cemetery gate','Bring either item to Stella'],'Star sticker or folded song sheet')],'The pitch pipe earns a star sticker. The songbook earns a folded song sheet.')
  ]
  if(section==='mini')return [
   ['Cleanup','Gum Cleanup','Tag Cleanup'],
   ['Find','Missing Tooth','Message in a Bottle'],
   ['Collectables','Shoe Decorations','Graffiti Photos'],
   ['Customization','Different Shoes','Fun Socks','Bedsheet Ghost'],
   ['Rideables','Scooter','Bike','Skateboard','Wagon'],
   ['Subway','Explore the Subway'],
   ['Physical Activity','Track Mile','Marathon Training','Jump Rope Goal','Skatepark','Skate lessons','Tree slalom'],
   ['Jobs','Food Deliveries','Parking Meters','Crossing Guard','Keep Pigeons Away','Run an Airbnb','Dog Walker'],
   ['Sports','Soccer'],
   ['Scavenger Hunt','Butterfly Chalk','Missing Pets'],
   ['Art','Museum Square'],
   ['Goals','Mini fridge for the treehouse'],
   ['Rainy day','Puddle jumper','Worm helper','Snail spotter','Rainbow'],
   ['Lost and found','Find a lost item','Return it to the owner']
  ].map(([name,...titles])=>theme(name,titles.map(title=>chapter(title)),categoryNotes[name]))
  const tab=playTabs.find(tab=>tab.title===(section==='stories'?'Stories':'Character Stories'))
  const groups=tab.groups.filter(([,rows])=>rows[0]?.[0]!=='wire').map(([name,rows])=>
   theme(name,rows.map(([id,title,description])=>chapter(title,playSteps[id]?.map(([,step])=>step)??[description]))))
  if(section==='short'){
   groups.find(t=>t.name==='Mrs. Bloom')?.tasks.push(chapter('City run with Mrs. Bloom',['Meet again after the track run','Finish the city route together'],'Lucky Laces'))
   groups.push(theme('In your shoes',[
    chapter('Sal · Dressed for the job',['Deliver two hot pies on 7th Avenue']),
    chapter('Jo · Nothing but net',['Make two jump shots at the park court']),
    chapter('Bea · Special delivery',['Get past the dogs on 1st Street']),
    chapter('Kit · Before the lights',['Race home on Montgomery Place']),
    chapter('Dee · Sidewalk shuffle',['Land six beats in the park']),
    chapter('Ghost · Forget-me-nots',['Keep a promise at Green-Wood'])
   ],'Each neighbor has a separate story.'))
  }
  return groups
 }
 function sectionBook(id){
  if(id==='ideas')return notebook
  notebook.sections??={}
  return notebook.sections[id]??={selected:0,themes:templates(id)}
 }
 function selectSection(id){
  notebook.section=id
  book=sectionBook(id)
 }
 const initial=()=>({selected:0,themes:[{name:'Construction',notes:'',complete:false,tasks:[
  {title:'Repair potholes',reward:'X',steps:[]},
  {title:'Repair a broken sewer line',reward:'',steps:['Dig a hole with the excavator','Clean off the pipe','Patch the pipe']}
 ]}]})
 const text=x=>typeof x==='string'
 // The section itself records the migration, even after every career is moved or deleted.
 function organizeCareers(root){
  if(root.sections?.careers)return false
  const selected=root.themes[root.selected]
  const names=new Set(['construction','firefighter','interior designer'])
  const careers=[],ideas=[]
  for(const t of root.themes){
   const destination=names.has(t.name.trim().toLowerCase())?careers:ideas
   destination.push(t)
  }
  root.sections??={}
  root.sections.careers={themes:careers,selected:Math.max(0,careers.indexOf(selected))}
  root.themes=ideas
  root.selected=Math.max(0,ideas.indexOf(selected))
  if((root.section??'ideas')==='ideas'&&careers.includes(selected))root.section='careers'
  return careers.length>0
 }
 function read(){
  const raw=localStorage.getItem(key)
  const root=raw===null?initial():JSON.parse(raw)
  if(root.section!=null&&(!text(root.section)||!Object.hasOwn(sections,root.section)))throw Error('Unknown section')
  if(root.sections!=null&&(Array.isArray(root.sections)||typeof root.sections!=='object'))throw Error('Invalid sections')
  for(const data of [root,...Object.values(root.sections??{})]){
   if(!Array.isArray(data?.themes)||!data.themes.every(t=>text(t.name)&&text(t.notes)&&typeof t.complete==='boolean'&&
     Array.isArray(t.tasks)&&t.tasks.every(a=>text(a.title)&&text(a.reward)&&Array.isArray(a.steps)&&a.steps.every(text))))throw Error('Invalid notebook')
   if(!Number.isInteger(data.selected)||!data.themes[data.selected])data.selected=0
  }
  const moved=organizeCareers(root)
  notebook=root
  selectSection(root.section??'ideas')
  if(moved&&raw!==null)save()
  return book
 }
 function status(){
  const badge=get('savedWorld')
  if(badge){
   badge.textContent=!book?'Check storage':unsaved?'Plans not saved':'Plans saved locally'
   badge.classList.toggle('mi-warning',!book||unsaved)
  }
  const retry=get('miRetry')
  if(retry)retry.hidden=!unsaved
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(notebook));unsaved=false}
  catch{unsaved=true}
  status()
 }
 const noun=()=>sections[notebook.section][1].toLowerCase()
 const plural=()=>({story:'Stories',category:'Categories',opening:'Openings',theme:'Themes',career:'Careers'})[noun()]
 const rowName=()=>notebook.section==='stories'?'chapter':'task'
 const title=t=>t.name.trim()||'Untitled '+noun()
 const count=(n,word)=>n+' '+word+(n===1?'':'s')
 const icons={
  up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
  plus:'M12 5v14M5 12h14',check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18L18 6',
  bin:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  edit:'M5 15L16 4q1-1 2 0l2 2q1 1 0 2L9 19l-5 1Z M14 6l4 4',
  undo:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
  star:'M12 2l3 6.4 7 .9-5 5 1.2 7-6.2-3.2-6.2 3.2 1.2-7-5-5 7-.9Z'
 }
 const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="${k==='star'?'#ffd361':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
 const remove=(type,label)=>`<button class="mi-remove" data-mi="remove-${type}" title="Remove ${type==='theme'?noun():type}" aria-label="Remove ${label}">${icon(type==='step'?'close':'bin')}</button>`
 function themes(complete){
  const rows=book.themes.map((t,i)=>t.complete!==complete?'':`
   <button data-mi="pick" data-index="${i}" aria-pressed="${i===book.selected}">
    <span>${complete?icon('check'):''}<b>${esc(title(t))}</b></span><small>${count(t.tasks.length,rowName())}</small>
   </button>`).join('')
  if(!rows&&complete)return ''
  return `<div class="mi-group"><div class="kicker">${complete?'Completed':'Active'}</div>${rows||'<p>No active '+plural().toLowerCase()+'</p>'}</div>`
 }
 function controls(type,label,index,length){
  const move=dir=>`<button data-mi="${type}-${dir}" title="Move ${type} ${dir}" aria-label="Move ${label} ${dir}"${index===(dir==='up'?0:length-1)?' disabled':''}>${icon(dir)}</button>`
  const caption=type==='task'?`<span class="mi-move-label">Move ${rowName()}</span>`:''
  return `<div class="mi-controls">${length>1?`<div class="mi-order">${caption}${move('up')}${move('down')}</div>`:''}${remove(type,label)}</div>`
 }
 function task(a,i,tasks){
  const n=i+1
  return `<article class="mi-task" data-task="${i}" aria-label="Task ${n}">
   <div class="mi-task-top">
    <span class="mi-handle"${tasks.length>1?` draggable="true" title="Drag to move task ${n} with its reward and steps"`:''}><span class="mi-number">${n}</span></span>
    <textarea rows="1" data-idea="task" placeholder="What needs doing?" aria-label="Task ${n} name">${esc(a.title)}</textarea>
    <label class="mi-reward">${icon('star')}Reward<input data-idea="reward" aria-label="Task ${n} reward" placeholder="Add reward" value="${esc(a.reward)}"></label>
    ${controls('task','task '+n,i,tasks.length)}
   </div>
   <div class="mi-steps">
    ${a.steps.map((s,j)=>`<div class="mi-step" data-step="${j}">
     <span>${j+1}.</span><textarea rows="1" data-idea="step" placeholder="Describe this step" aria-label="Task ${n}, step ${j+1}">${esc(s)}</textarea>
     ${controls('step','step '+(j+1)+' of task '+n,j,a.steps.length)}
    </div>`).join('')}
    <button data-mi="add-step" class="mi-add-step">${icon('plus')}Add step</button>
   </div>
  </article>`
 }
 function detail(t){
  const unit=sections[notebook.section][1]
  if(!t)return `<div class="card mi-empty"><h2>Start a new ${noun()}</h2><button class="primary" data-mi="new-theme">${icon('plus')}New ${noun()}</button></div>`
  return `<div class="mi-detail">
   <div class="card mi-summary">
    <div class="line">
     <div class="mi-location"><span class="kicker">${t.complete?'Completed ':''}${unit}</span>
      <select aria-label="Move this ${unit.toLowerCase()} to another section" id="miMove"><option value="">Move to…</option>${Object.entries(sections).filter(([id])=>id!==notebook.section).map(([id,[name]])=>`<option value="${id}">${esc(name)}</option>`).join('')}</select></div>
     <div class="mi-actions">
      <button data-mi="complete">${t.complete?icon('undo')+'Reopen '+noun():icon('check')+'Complete '+noun()}</button>
      ${remove('theme',noun())}
     </div>
    </div>
    <label class="mi-title"><input data-idea="name" aria-label="${unit} name" value="${esc(t.name)}" placeholder="Name this ${noun()}">${icon('edit')}</label>
    <textarea data-idea="notes" rows="1" aria-label="${unit} notes" placeholder="Jot down an idea for this ${noun()}…">${esc(t.notes)}</textarea>
   </div>
   <div class="line mi-heading"><h2>${rowName()==='chapter'?'Chapters':'Tasks'} <span>${t.tasks.length}</span></h2><button data-mi="add-task" class="primary">${icon('plus')}Add ${rowName()}</button></div>
   ${t.tasks.map(task).join('')}
  </div>`
 }
 function fit(el){
  el.style.height='auto'
  el.style.height=el.scrollHeight+2+'px'
 }
 function render(){
  const pane=get('miPanel'),t=book.themes[book.selected]
  const [,,hint]=sections[notebook.section]
  pane.innerHTML=`<div class="mi-sections" role="group" aria-label="Mission sections">
    ${Object.entries(sections).map(([id,[name]])=>`<button data-mi="section" data-section="${id}" aria-pressed="${id===notebook.section}">${esc(name)}</button>`).join('')}
   </div><p class="mi-hint">${hint}</p>
   <div id="miRetry" role="alert" hidden>Changes are only in memory. <button data-mi="retry">Try saving again</button></div>
   <div class="layout mi-layout">${detail(t)}
    <aside class="card mi-list">
     <div class="line"><h2>${plural()}</h2><button data-mi="new-theme">${icon('plus')}New ${noun()}</button></div>
     ${themes(false)}${themes(true)}
    </aside>
   </div>`
  status()
  pane.querySelectorAll('textarea').forEach(fit)
  revealSelection(pane)
 }
 // Keep a late category visible without scrolling the entire editor.
 function revealSelection(pane){
  const list=pane.querySelector('.mi-list')
  const row=pane.querySelector('[data-mi=pick][aria-pressed=true]')
  if(!row?.getBoundingClientRect)return
  const frame=list.getBoundingClientRect(),item=row.getBoundingClientRect()
  if(item.top<frame.top||item.bottom>frame.bottom)
   list.scrollTop+=item.top-frame.top+(item.height-frame.height)/2
 }
 function edit(e){
  const el=e.target,field=el.dataset.idea
  if(!field)return
  const t=book.themes[book.selected],a=t.tasks[el.closest('[data-task]')?.dataset.task]
  if(field==='name'){
   t.name=el.value
   get('miPanel').querySelector('[data-mi=pick][aria-pressed=true] b').textContent=title(t)
  }else if(field==='notes')t.notes=el.value
  else if(field==='task')a.title=el.value
  else if(field==='reward')a.reward=el.value
  else if(field==='step')a.steps[el.closest('[data-step]').dataset.step]=el.value
  if(el.tagName==='TEXTAREA')fit(el)
  save()
 }
 function move(list,from,to,taskIndex){
  if(from===to||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<list.length))return
  // The task object owns its reward and ordered steps. Only move it as a unit.
  const [item]=list.splice(from,1)
  list.splice(to,0,item)
  save()
  render()
  const step=taskIndex!==undefined
  const row=step?`[data-task="${taskIndex}"] [data-step="${to}"]`:`[data-task="${to}"]`
  const dir=to===0||to>from&&to<list.length-1?'down':'up'
  get('miPanel').querySelector(`${row} [data-mi="${step?'step':'task'}-${dir}"]`).focus()
 }
 function taskDragging(wrap){
  let source,target
  function highlight(card){
   if(target===card)return
   target?.classList.remove('mi-before','mi-after')
   target=card
   if(card&&card!==source)card.classList.add(+card.dataset.task<+source.dataset.task?'mi-before':'mi-after')
  }
  function clear(){
   highlight(null)
   source?.classList.remove('mi-dragging')
   source=null
  }
  wrap.ondragstart=e=>{
   const handle=e.target.closest('.mi-handle[draggable=true]')
   if(!handle)return
   source=handle.closest('[data-task]')
   e.dataTransfer.effectAllowed='move'
   e.dataTransfer.setData('application/x-scribble-task',source.dataset.task)
   e.dataTransfer.setDragImage(source,28,28)
   source.classList.add('mi-dragging')
  }
  // Fast drags can enter the destination just before release.
  wrap.ondragenter=wrap.ondragover=e=>{
   if(!source)return
   e.preventDefault()
   highlight(e.target.closest('[data-task]'))
   e.dataTransfer.dropEffect=target&&target!==source?'move':'none'
  }
  wrap.ondragleave=e=>{
   if(target&&!target.contains(e.relatedTarget))highlight(null)
  }
  wrap.ondrop=e=>{
   if(!source)return
   e.preventDefault()
   const from=Number(source.dataset.task),to=Number(e.target.closest('[data-task]')?.dataset.task)
   clear()
   move(book.themes[book.selected].tasks,from,to)
  }
  wrap.ondragend=clear
 }
 function act(op,el){
  if(op==='ideas'){
   deliveries=false
   draw()
   return
  }
  if(op==='reload'){draw();return}
  if(op==='retry'){save();return}
  const {themes}=book,t=themes[book.selected]
  const i=Number(el.closest('[data-task]')?.dataset.task),j=Number(el.closest('[data-step]')?.dataset.step)
  const a=t?.tasks[i]
  let focus
  switch(op){
   case 'section':selectSection(el.dataset.section);break
   case 'new-theme':
    book.selected=themes.push({name:'',notes:'',complete:false,tasks:[]})-1
    focus='[data-idea=name]'
    break
   case 'pick':book.selected=Number(el.dataset.index);break
   case 'complete':t.complete=!t.complete;break
   case 'remove-theme':
    if((t.name||t.notes||t.tasks.length)&&!confirm('Remove “'+title(t)+'” and all its tasks and steps?'))return
    themes.splice(book.selected,1)
    book.selected=Math.max(0,themes.findIndex(item=>!item.complete))
    break
   case 'add-task':{
    const index=t.tasks.push({title:'',reward:'',steps:[]})-1
    focus=`[data-task="${index}"] [data-idea=task]`
    break
   }
   case 'task-up':case 'task-down':case 'step-up':case 'step-down':{
    const step=op.startsWith('step-'),list=step?a.steps:t.tasks
    const from=step?j:i,to=from+(op.endsWith('-up')?-1:1)
    return move(list,from,to,step?i:undefined)
   }
   case 'remove-task':
    if((a.title||a.reward||a.steps.length)&&!confirm('Remove task '+(i+1)+' and its reward and steps?'))return
    t.tasks.splice(i,1)
    break
   case 'add-step':{
    const index=Number.isInteger(j)?j+1:a.steps.length
    a.steps.splice(index,0,'')
    focus=`[data-task="${i}"] [data-step="${index}"] textarea`
    break
   }
   case 'remove-step':
    if(a.steps[j]&&!confirm('Remove step '+(j+1)+' from task '+(i+1)+'?'))return
    a.steps.splice(j,1)
    break
   default:return
  }
  save()
  render()
  if(focus)get('miPanel').querySelector(focus).focus()
  else if((op==='pick'||op==='section')&&get('miPanel').getBoundingClientRect().top<0)get('miPanel').scrollIntoView({block:'start'})
 }
 let requestedSection
 function open(a){
  area.innerHTML=banner()+`<div id="miPanelWrap">
   ${deliveries?'<div class="line mi-delivery"><button data-mi="ideas">← Back to missions</button><strong>Message delivery</strong></div>':''}
   <div id="miPanel"></div>
  </div>`
  const wrap=get('miPanelWrap'),pane=get('miPanel')
  wrap.onclick=e=>{
   const el=e.target.closest('button[data-mi]')
   if(el)act(el.dataset.mi,el)
  }
  if(deliveries){pane.innerHTML=story(a);return}
  try{book??=read()}catch{
   status()
   pane.innerHTML='<div class="card" role="alert">Could not read saved ideas. Your data has been left alone. <button data-mi="reload">Try again</button></div>'
   return
  }
  if(requestedSection){selectSection(requestedSection);requestedSection=null}
  taskDragging(wrap)
  pane.onchange=e=>{
   const id=e.target.value
   if(e.target.id!=='miMove'||!Object.hasOwn(sections,id)||id===notebook.section)return
   const dest=sectionBook(id)
   const [item]=book.themes.splice(book.selected,1)
   book.selected=Math.max(0,Math.min(book.selected,book.themes.length-1))
   dest.selected=dest.themes.push(item)-1
   selectSection(id)
   save()
   render()
  }
  pane.oninput=edit
  pane.onkeydown=e=>{
   const field=e.target.dataset.idea
   if(!field||field==='notes'||e.key!=='Enter'||e.shiftKey||e.isComposing)return
   e.preventDefault()
   if(!e.repeat)act(field==='name'?'add-task':'add-step',e.target)
  }
  render()
  let width=0
  const observer=new ResizeObserver(()=>{
   if(!pane.isConnected){observer.disconnect();return}
   if(width===pane.clientWidth)return
   width=pane.clientWidth
   pane.querySelectorAll('textarea').forEach(fit)
   revealSelection(pane)
  })
  observer.observe(pane)
 }
 return {open,showOpening(){requestedSection="opening";window.labPage("Missions")},get deliveries(){return deliveries},set deliveries(v){deliveries=v},get unsaved(){return unsaved}}
})()
