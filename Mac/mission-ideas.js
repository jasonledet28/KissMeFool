// The notebook stays on this Mac, separate from scene backups and playtest rewards.
const missionIdeas=(()=>{
 const key='scribble.mission-ideas.v1'
 let book,unsaved=false,deliveries=false
 const initial=()=>({selected:0,themes:[{name:'Construction',notes:'',complete:false,tasks:[
  {title:'Repair potholes',reward:'X',steps:[]},
  {title:'Repair a broken sewer line',reward:'',steps:['Dig a hole with the excavator','Clean off the pipe','Patch the pipe']}
 ]}]})
 const text=x=>typeof x==='string'
 function read(){
  const raw=localStorage.getItem(key)
  if(raw===null)return initial()
  const data=JSON.parse(raw)
  if(!Array.isArray(data?.themes)||!data.themes.every(t=>text(t.name)&&text(t.notes)&&typeof t.complete==='boolean'&&
     Array.isArray(t.tasks)&&t.tasks.every(a=>text(a.title)&&text(a.reward)&&Array.isArray(a.steps)&&a.steps.every(text))))throw Error('Invalid notebook')
  if(!Number.isInteger(data.selected)||!data.themes[data.selected])data.selected=0
  return data
 }
 function status(){
  const badge=get('savedWorld')
  if(badge){
   badge.textContent=!book?'Check storage':unsaved?'Ideas not saved':'Saved locally'
   badge.classList.toggle('mi-warning',!book||unsaved)
  }
  const retry=get('miRetry')
  if(retry)retry.hidden=!unsaved
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(book));unsaved=false}
  catch{unsaved=true}
  status()
 }
 const title=t=>t.name.trim()||'Untitled theme'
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
 const remove=(type,label)=>`<button class="mi-remove" data-mi="remove-${type}" title="Remove ${type}" aria-label="Remove ${label}">${icon(type==='step'?'close':'bin')}</button>`
 function themes(complete){
  const rows=book.themes.map((t,i)=>t.complete!==complete?'':`
   <button data-mi="pick" data-index="${i}" aria-pressed="${i===book.selected}">
    <span>${complete?icon('check'):''}<b>${esc(title(t))}</b></span><small>${count(t.tasks.length,'task')}</small>
   </button>`).join('')
  if(!rows&&complete)return ''
  return `<div class="mi-group"><div class="kicker">${complete?'Completed':'Active'}</div>${rows||'<p>No active themes</p>'}</div>`
 }
 function controls(type,label,index,length){
  const move=dir=>`<button data-mi="${type}-${dir}" title="Move ${type} ${dir}" aria-label="Move ${label} ${dir}"${index===(dir==='up'?0:length-1)?' disabled':''}>${icon(dir)}</button>`
  const caption=type==='task'?'<span class="mi-move-label">Move task</span>':''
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
  if(!t)return `<div class="card mi-empty"><h2>Start a mission idea</h2><button class="primary" data-mi="new-theme">${icon('plus')}New theme</button></div>`
  return `<div class="mi-detail">
   <div class="card mi-summary">
    <div class="line">
     <div class="kicker">${t.complete?'Completed theme':'Theme'}</div>
     <div class="mi-actions">
      <button data-mi="complete">${t.complete?icon('undo')+'Reopen theme':icon('check')+'Complete theme'}</button>
      ${remove('theme','theme')}
     </div>
    </div>
    <label class="mi-title"><input data-idea="name" aria-label="Theme name" value="${esc(t.name)}" placeholder="Name this theme">${icon('edit')}</label>
    <textarea data-idea="notes" rows="1" aria-label="Theme notes" placeholder="Jot down an idea for this theme…">${esc(t.notes)}</textarea>
   </div>
   <div class="line mi-heading"><h2>Tasks <span>${t.tasks.length}</span></h2><button data-mi="add-task" class="primary">${icon('plus')}Add task</button></div>
   ${t.tasks.map(task).join('')}
  </div>`
 }
 function fit(el){
  el.style.height='auto'
  el.style.height=el.scrollHeight+2+'px'
 }
 function render(){
  const pane=get('miPanel'),t=book.themes[book.selected]
  pane.innerHTML=`<div id="miRetry" role="alert" hidden>Changes are only in memory. <button data-mi="retry">Try saving again</button></div>
   <div class="layout mi-layout">${detail(t)}
    <aside class="card mi-list">
     <div class="line"><h2>Themes</h2><button data-mi="new-theme">${icon('plus')}New theme</button></div>
     ${themes(false)}${themes(true)}
    </aside>
   </div>`
  status()
  pane.querySelectorAll('textarea').forEach(fit)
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
  if(op==='ideas'||op==='deliveries'){
   deliveries=op==='deliveries'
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
  else if(op==='pick'&&get('miPanel').getBoundingClientRect().top<0)get('miPanel').scrollIntoView({block:'start'})
 }
 function open(a){
  area.innerHTML=banner()+`<div id="miPanelWrap">
   <div class="mi-mode">
    <div role="group" aria-label="Mission tools">
     <button data-mi="ideas" aria-pressed="${!deliveries}">Mission ideas</button>
     <button data-mi="deliveries" aria-pressed="${deliveries}">Character missions</button>
    </div>
    ${deliveries?'':'<small>Ideas are for planning only and stay out of Playtest.</small>'}
   </div>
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
  taskDragging(wrap)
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
  })
  observer.observe(pane)
 }
 return {open,get deliveries(){return deliveries},set deliveries(v){deliveries=v},get unsaved(){return unsaved}}
})()
