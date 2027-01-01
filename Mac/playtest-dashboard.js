// Local counters only. Callers supply fixed game labels, never player text,
// device identifiers, coordinates or error messages. No individual play log.
;(()=>{
'use strict'
const key='laces.playtest.v1'
const devices=['iPhone','iPad','iPhone simulator','iPad simulator','Mac','Apple TV']
const milestones={shoes:'Discover the shoes',tutorial:'Finish the tutorial',treehouse:'Reach the treehouse'}
const actions=['start','complete','retry','abandon']
const diagnostics=['crashes','warnings','terminations']
const empty=()=>({plays:0,activeMs:0,wire:0,steps:{},missions:{},blocks:{},buildings:{},activities:{},devices:{}})
const validName=s=>typeof s==='string'&&s.length<=80&&s.trim()&&!(s in Object.prototype)&&
 !/[@<>:\u0000-\u001f]|\d{7}|[a-f\d]{8}-[a-f\d]{4}-/i.test(s)
const number=n=>Number.isFinite(n)&&n>=0?Math.min(n,Number.MAX_SAFE_INTEGER):0
const count=n=>Math.floor(number(n))
const add=(obj,k,n=1)=>{obj[k]=number(obj[k]||0)+n}
const fields=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,number(obj?.[k])]))
function restore(data){
 const a=empty()
 Object.assign(a,fields(data,['plays','activeMs','wire']))
 // Whitelist fields even when reading a damaged or older local store.
 function rows(source,cap,read,allowed=validName){
  return Object.fromEntries(Object.entries(source||{}).slice(0,cap).filter(([k])=>allowed(k)).map(([k,v])=>[k,read(v)]))
 }
 a.steps=rows(data?.steps,3,v=>fields(v,['count','ms']),k=>Object.hasOwn(milestones,k))
 a.blocks=rows(data?.blocks,256,count)
 a.buildings=rows(data?.buildings,512,count)
 a.activities=rows(data?.activities,128,v=>fields(v,['starts','replays']))
 a.missions=rows(data?.missions,128,v=>({...fields(v,actions),points:rows(v?.points,64,count)}))
 a.devices=rows(data?.devices,devices.length,v=>fields(v,['loads','loadMs','frames','frameMs','drops','worstMs',
  ...diagnostics.filter(k=>Number.isFinite(v?.[k]))]),k=>devices.includes(k))
 return a
}
function createModel(storage,clock,delay,cancel){
 let all=empty(),current=empty(),available=true,pending=null,dirty=false
 let device='Mac',started=false,loaded=false,paused=false,mark=0,lastBlock='',catalog=[]
 const both=fn=>{fn(current);fn(all)}
 try{all=restore(JSON.parse(storage.getItem(key)))}catch{available=false}
 function tick(){
  const now=clock()
  if(loaded&&!paused&&now>mark){
   both(a=>add(a,'activeMs',now-mark))
   dirty=true
  }
  mark=now
 }
 function flush(){
  if(pending!==null){cancel(pending);pending=null}
  tick()
  if(!dirty)return
  try{storage.setItem(key,JSON.stringify(all));available=true;dirty=false}catch{available=false}
 }
 function schedule(){
  dirty=true
  if(pending===null)pending=delay(flush,5000)
 }
 function startCounters(wire){
  both(a=>{
   a.plays++
   if(wire)a.wire++
   for(const name of catalog)a.blocks[name]??=0
  })
  schedule()
 }
 function pause(flag){
  tick();paused=flag
  if(flag)flush()
  else if(started&&!current.plays)startCounters(false)
 }
 function clear(){
  if(pending!==null){cancel(pending);pending=null}
  try{storage.removeItem(key);available=true}catch{available=false;return false}
  all=empty();current=empty();dirty=false;lastBlock='';mark=clock()
  // Resume with a partial play, without inventing an opening attempt.
  return true
 }
 function record(type,data={}){
  if(!data||typeof data!=='object')return
  if(type==='end'){
   flush();started=loaded=false;return
  }
  if(type==='start'){
   if(started)flush()
   started=true;loaded=false;lastBlock=''
   device=devices.includes(data.device)?data.device:'Mac'
   catalog=Array.isArray(data.blocks)?data.blocks.filter(validName).slice(0,256):[]
   current=empty()
   startCounters(data.onboarding)
   return
  }
  if(type==='diagnostics'){
   const platform=data.device??device
   if(!devices.includes(platform))return
   // Native reports can arrive late. Never attribute a historical crash
   // or warning to the play that happened to receive the report.
   for(const k of diagnostics)if(Number.isFinite(data[k])&&data[k]>=0){
    add(all.devices[platform]??={},k,count(data[k]))
   }
   dirty=true;flush()
   return
  }
  const {name,step,action,point}=data
  // pagehide can follow visibilitychange. Accept the final explicit stop,
  // without treating a temporary background transition as abandonment.
  if(!started||paused&&type!=='load'&&!(type==='mission'&&action==='abandon'))return
  const onDevice=fn=>both(a=>fn(a.devices[device]??={}))
  function room(group,limit){return Object.hasOwn(group,name)||Object.keys(group).length<limit}
  if(type==='load'){
   if(loaded||!Number.isFinite(data.ms)||data.ms<0)return
   loaded=true;mark=clock()
   onDevice(d=>{add(d,'loads');add(d,'loadMs',data.ms)})
  }else if(type==='frames'){
   if(!loaded||!count(data.count)||!number(data.ms))return
   onDevice(d=>{
    add(d,'frames',count(data.count));add(d,'frameMs',data.ms)
    add(d,'drops',Math.min(count(data.count),count(data.drops)))
    d.worstMs=Math.max(d.worstMs||0,number(data.worstMs))
   })
  }else if(type==='onboarding'){
   if(!loaded||!current.wire||!Object.hasOwn(milestones,step)||current.steps[step])return
   tick()
   both(a=>{
    const item=a.steps[step]??={}
    add(item,'count');add(item,'ms',current.activeMs)
   })
  }else if(!validName(name))return
  else if(type==='block'&&room(all.blocks,256)){
   if(name===lastBlock)return
   lastBlock=name
   both(a=>add(a.blocks,name))
  }else if(type==='building'&&room(all.buildings,512)){
   both(a=>add(a.buildings,name))
  }else if(type==='mission'&&actions.includes(action)&&room(all.missions,128)){
   both(a=>{
    const item=a.missions[name]??={points:{}}
    add(item,action)
    if(action==='retry')add(item,'start')
    if(action==='abandon'&&validName(point)&&(item.points[point]||Object.keys(item.points).length<64))add(item.points,point)
   })
  }else if(type==='activity'&&room(all.activities,128)){
   const replay=!!current.activities[name]
   both(a=>{
    const item=a.activities[name]??={}
    add(item,'starts')
    if(replay)add(item,'replays')
   })
  }else return
  schedule()
 }
 return {record,pause,flush,clear,read(session=false){
  tick()
  return {data:session?current:all,available}
 }}
}
if(typeof module!=='undefined'&&module.exports){module.exports={createModel,key};return}

const model=createModel({
 getItem:k=>localStorage.getItem(k),
 setItem:(k,v)=>localStorage.setItem(k,v),
 removeItem:k=>localStorage.removeItem(k)
},()=>performance.now(),(fn,ms)=>setTimeout(fn,ms),id=>clearTimeout(id))
const sections=['Onboarding','Missions','Exploration','Engagement','Performance']
let dialog,body,nav,scope,notice,chosen=0,session=false,shown=false
const duration=ms=>{
 if(!Number.isFinite(ms))return '—'
 if(ms<60000)return (ms/1000).toFixed(1)+' s'
 const seconds=Math.round(ms/1000)
 return Math.floor(seconds/60)+'m '+seconds%60+'s'
}
const ranked=(items,value=x=>x)=>Object.entries(items).sort((a,b)=>value(b[1])-value(a[1])||a[0].localeCompare(b[0]))
function element(parent,tag,text){
 const el=document.createElement(tag)
 if(text!==undefined)el.textContent=text
 parent.append(el)
 return el
}
function button(parent,text,fn){
 const b=element(parent,'button',text)
 b.type='button';b.onclick=fn
 return b
}
function table(title,columns,rows,emptyText){
 element(body,'h3',title)
 if(!rows.length){element(body,'p',emptyText);return}
 const t=element(body,'table')
 t.setAttribute('aria-label',title)
 const header=element(element(t,'thead'),'tr')
 for(const label of columns)element(header,'th',label).scope='col'
 const tbody=element(t,'tbody')
 for(const row of rows){
  const tr=element(tbody,'tr')
  element(tr,'th',row[0]).scope='row'
  for(const value of row.slice(1))element(tr,'td',value??'—')
 }
}
function render(){
 const {data:a,available}=model.read(session)
 body.replaceChildren()
 notice.textContent=available?'Local only':'Storage unavailable'
 for(const bar of [nav,scope])Array.from(bar.children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===(bar===nav?chosen:Number(session))))
 })
 const summary=element(body,'div')
 summary.className='summary'
 for(const [label,value] of [['Plays',a.plays],['Active time',duration(a.activeMs)],['Average play',duration(a.activeMs/a.plays)]]){
  const item=element(summary,'div')
  element(item,'span',label)
  element(item,'strong',value)
 }
 if(chosen===0){
  table('From the hanging shoes',['Milestone','Reached','Avg. time'],
   Object.entries(milestones).map(([id,label])=>{
    const s=a.steps[id]
    return [label,(s?.count||0)+' / '+a.wire,s?duration(s.ms/s.count):'—']
   }))
  element(body,'p','Time from first frame to first discovery in each opening play. Background and dashboard time are excluded.')
 }else if(chosen===1){
  const rows=ranked(a.missions,m=>m.start||0)
  table('Mission attempts',['Mission','Starts','Done','Retries','Left'],
   rows.map(([name,m])=>[name,m.start||0,m.complete||0,m.retry||0,m.abandon||0]),'Start a mission to see results.')
  element(body,'p','Starts include retries. Left counts attempts stopped before completion.')
  table('Where players stopped',['Mission','At','Times'],
   rows.flatMap(([name,m])=>ranked(m.points).map(([point,n])=>[name,point,n])).sort((x,y)=>y[2]-x[2]),
   'No stopping points recorded.')
 }else if(chosen===2){
  const blocks=ranked(a.blocks)
  const visited=blocks.filter(([,n])=>n)
  table('Blocks visited · '+visited.length+' of '+blocks.length,['Block','Visits'],visited,'No blocks visited yet.')
  table('Buildings entered',['Building','Entries'],ranked(a.buildings),'No entries yet.')
  element(body,'h3','Undiscovered blocks')
  element(body,'p',blocks.filter(([,n])=>!n).map(([name])=>name).join(' · ')||
    (blocks.length?'Every listed block was visited.':'No block list available.'))
 }else if(chosen===3){
  table('Most played',['Activity','Plays','Replays'],
   ranked(a.activities,v=>v.starts).map(([name,item])=>[name,item.starts,item.replays||0]),'Try an activity to see results.')
  element(body,'p','Replays count repeat starts of an activity during the same play. Time excludes the background and this dashboard.')
 }else{
  const rows=Object.entries(a.devices)
  table('Loading and frames',['Device','Avg. load','FPS','Slow','Worst'],
   rows.map(([name,d])=>[name,d.loads?duration(d.loadMs/d.loads):'—',d.frameMs?(1000*d.frames/d.frameMs).toFixed(1):'—',
    d.frames?d.drops:undefined,d.frames?Math.round(d.worstMs)+' ms':'—']),'Waiting for the first game frame.')
  element(body,'p','Slow counts frame intervals of 50 ms or longer. FPS uses total frame time.')
  if(session)element(body,'p','Choose All plays for device diagnostics. Crash reports can arrive later.')
  else{
   table('Device diagnostics',['Device','Crashes','Memory warnings','WebKit restarts'],
    rows.map(([name,d])=>[name,d.crashes,d.warnings,d.terminations]),'No diagnostics received.')
   element(body,'p','A dash means no report received. iOS crash reports can arrive later. WebKit restarts are counted separately.')
  }
 }
 const footer=element(body,'footer')
 const status=element(footer,'span',available?'Totals stay on this device.':'Totals may be lost when you leave.')
 status.setAttribute('role','status')
 button(footer,'Clear data',()=>{
  footer.replaceChildren(status)
  status.textContent='Clear all local playtest totals and debug marks?'
  button(footer,'Cancel',()=>{render();body.querySelector('footer button').focus()}).focus()
  button(footer,'Clear all',()=>{
   if(!model.clear()){status.textContent='Could not clear local data.';return}
   window.dispatchEvent(new Event('laces-clear-playtest'))
   render()
   body.querySelector('footer span').textContent='Cleared. Counting resumes when you return to play.'
   body.querySelector('footer button').focus()
  })
  footer.scrollIntoView({block:'nearest'})
 })
 body.scrollTop=0
}
function mount(){
 element(document.head,'style',`
 #playtestDashboard{
  --safe-x:max(46px,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));
  --safe-y:max(46px,env(safe-area-inset-bottom,0px),env(safe-area-inset-top,0px));
  position:fixed;inset:0;margin:auto;padding:0;box-sizing:border-box;overflow:hidden;
  width:min(880px,100vw - 2 * var(--safe-x));height:min(690px,var(--screen-height,100vh) - 2 * var(--safe-y));
  max-width:none;max-height:none;border:2px solid #28251e;border-radius:19px;
  background:#fffbef;color:#28251e;font:15px/1.35 Nunito,system-ui,sans-serif;
  font-variant-numeric:tabular-nums;touch-action:pan-y
 }
 #playtestDashboard[open]{display:flex;flex-direction:column}
 #playtestDashboard::backdrop{background:#201e1a87}
 #playtestDashboard header,#playtestDashboard nav,#playtestDashboard footer,
 #playtestDashboard header div{display:flex;align-items:center;gap:6px}
 #playtestDashboard header{background:#272820;color:#fff9e9;padding:8px 16px}
 #playtestDashboard h2{font-size:22px;margin:0}
 #playtestDashboard header span{font-size:13px;color:#e6d9ae;margin-left:6px}
 #playtestDashboard button{
  font:inherit;font-weight:bold;min-height:44px;background:transparent;border:0;
  border-radius:10px;padding:0 12px;color:inherit;touch-action:manipulation;cursor:pointer
 }
 #playtestDashboard button:focus-visible,#playtestDashboard main:focus-visible{outline:3px solid #3c90ed;outline-offset:-3px}
 #playtestDashboard header div{margin-left:auto}
 #playtestDashboard header button[aria-pressed=true]{background:#ffd459;color:#272820}
 #playtestDashboard header button:last-child:not([aria-pressed]){width:44px;height:44px;padding:0}
 #playtestDashboard nav{padding:5px 10px;border-bottom:1px solid #cdc6aa}
 #playtestDashboard nav button{flex:1}
 #playtestDashboard nav button[aria-pressed=true]{color:#fff;background:#245644}
 #playtestDashboard main{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:16px 24px}
 #playtestDashboard .summary{display:grid;grid-template-columns:repeat(3,1fr);background:#f5edda;border-radius:12px;padding:12px}
 #playtestDashboard .summary div{padding:0 12px;border-left:1px solid #cec5a9}
 #playtestDashboard .summary div:first-child{border:0}
 #playtestDashboard .summary strong{display:block;font-size:24px}
 #playtestDashboard h3{font-size:18px;margin:18px 0 6px}
 #playtestDashboard table{width:100%;border-collapse:collapse;color:inherit;font:inherit}
 #playtestDashboard th,#playtestDashboard td{padding:7px 6px;overflow-wrap:anywhere;text-align:right;border-bottom:1px solid #ded6bc}
 #playtestDashboard th:first-child{text-align:left}
 #playtestDashboard thead{background:#f5edda}
 #playtestDashboard p{margin:8px 0;color:#524d43}
 #playtestDashboard footer{margin-top:22px;border-top:1px solid #cec5a9;padding-top:10px;flex-wrap:wrap}
 #playtestDashboard footer span{flex:1;min-width:140px}
 #playtestDashboard footer button{border:1px solid #534936}
 #playtestDashboard footer button:last-child{color:#922e23}
 @media(max-height:480px),(max-width:760px){
  #playtestDashboard{font-size:14px}
  #playtestDashboard header{padding:3px 10px}
  #playtestDashboard h2{font-size:18px}
  #playtestDashboard header span{display:none}
  #playtestDashboard nav{padding:2px 4px;gap:1px}
  #playtestDashboard nav button{font-size:13px;padding:0 3px}
  #playtestDashboard main{padding:9px 12px}
  #playtestDashboard .summary{padding:6px}
  #playtestDashboard .summary strong{font-size:18px}
  #playtestDashboard h3{font-size:16px;margin-top:10px}
  #playtestDashboard th,#playtestDashboard td{padding:5px 3px}
 }
 `)
 dialog=element(document.body,'dialog')
 dialog.id='playtestDashboard';dialog.setAttribute('aria-labelledby','playtestTitle')
 const header=element(dialog,'header')
 element(header,'h2','Playtest').id='playtestTitle'
 notice=element(header,'span')
 scope=element(header,'div')
 for(const label of ['All plays','This play'])button(scope,label,()=>{session=label==='This play';render()})
 const dismiss=button(header,'×',close)
 dismiss.setAttribute('aria-label','Close playtest dashboard')
 const icon=document.querySelector('#mapClose .gameCloseArt')
 if(icon)dismiss.replaceChildren(icon.cloneNode(true))
 nav=element(dialog,'nav')
 nav.setAttribute('aria-label','Playtest measures')
 sections.forEach((title,i)=>button(nav,title,()=>{chosen=i;render()}))
 body=element(dialog,'main');body.tabIndex=0
 for(const event of ['keydown','keyup','pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','wheel','click']){
  dialog.addEventListener(event,e=>e.stopPropagation())
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('close',()=>{if(!dialog.open)close()})
}
function open(){
 if(shown)return
 if(!dialog)mount()
 model.pause(true)
 try{render();dialog.showModal();shown=true}
 catch(error){model.pause(document.hidden);throw error}
}
function close(){
 if(!shown)return
 shown=false
 if(dialog.open)dialog.close()
 model.pause(document.hidden)
 window.dispatchEvent(new Event('playtest-closed'))
}
if(document.hidden)model.pause(true)
document.addEventListener('visibilitychange',()=>model.pause(document.hidden||shown))
window.addEventListener('pagehide',()=>model.pause(true))
window.addEventListener('pageshow',()=>model.pause(document.hidden||shown))
window.playtestDashboard={record:model.record,open,close,isOpen:()=>shown}
})()
