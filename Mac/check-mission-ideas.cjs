// node Mac/check-mission-ideas.cjs [path/to/Resources]
// Exercise the editor's actual notebook handlers with temporary storage only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'mission-ideas.js'),'utf8')
if(process.argv[2]){
 const file=n=>fs.readFileSync(path.join(process.argv[2],n),'utf8')
 assert(file('editor.js').includes(src))
 assert.equal(file('mission-ideas.css'),fs.readFileSync(path.join(__dirname,'mission-ideas.css'),'utf8'))
}
const key='scribble.mission-ideas.v1'
let raw=null,full=false,accept=true,focused
const storage={
 getItem(k){assert.equal(k,key);return raw},
 setItem(k,v){assert.equal(k,key);if(full)throw Error('Full');raw=v}
}
const wrap={},pane={querySelectorAll:()=>[],getBoundingClientRect:()=>({top:1}),
 querySelector:s=>({focus(){focused=s}})}
const savedWorld={classList:{toggle(){}}},miRetry={}
const get=k=>({miPanelWrap:wrap,miPanel:pane,savedWorld,miRetry})[k]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const editor=fs.readFileSync(path.join(__dirname,'editor.js'),'utf8')
const picker=editor.slice(editor.indexOf('const playTabs='),editor.indexOf('function playCard('))
const create=Function('area','get','esc','localStorage','confirm','ResizeObserver',`
 const story=a=>'Deliver to '+a.name, banner=()=>'', draw=()=>missionIdeas.open({name:'Ghost'})
 const rigBatches=[]
 ${picker}
 ${src}
 draw()
 return missionIdeas`)
const area={}
const start=()=>create(area,get,esc,storage,()=>accept,class {observe(){}})
const at=(task,step)=>({closest:s=>s==='[data-task]'&&task!=null?{dataset:{task}}:s==='[data-step]'&&step!=null?{dataset:{step}}:null})
const click=(mi,i,j,index)=>wrap.onclick({target:{closest:()=>({dataset:{mi,index},...at(i,j)})}})
const type=(idea,value,i,j)=>pane.oninput({target:{dataset:{idea},value,...at(i,j)}})
const enter=(idea,i,j)=>pane.onkeydown({key:'Enter',preventDefault(){},target:{dataset:{idea},...at(i,j)}})
const current=()=>{const root=JSON.parse(raw),b=root.sections[root.section]??root;return b.themes[b.selected]}
function drag(from,to,cancel=false){
 const card=task=>({dataset:{task:String(task)},classList:{add(){},remove(){}}})
 const source=card(from),dest=card(to)
 const handle={closest:()=>source}
 let prevented=false
 const event={target:{closest:()=>dest},dataTransfer:{setData(){},setDragImage(){}},preventDefault(){prevented=true}}
 wrap.ondragstart({...event,target:{closest:()=>handle}})
 if(from>to)wrap.ondragenter(event)
 else wrap.ondragover(event)
 assert.equal(event.dataTransfer.dropEffect,'move')
 assert(prevented)
 prevented=false
 if(!cancel){
  wrap.ondrop(event)
  assert(prevented)
 }
 wrap.ondragend()
}
let app=start()
assert.match(pane.innerHTML,/Construction/)
assert.match(pane.innerHTML,/Patch the pipe/)
click('new-theme')
type('name','Sewers <test>')
type('notes','Meet at the corner.\nBring a shovel.')
enter('name')
assert.match(focused,/task/)
type('task','Find the leak',0)
type('reward','A "rare" board',0)
enter('reward',0)
type('step','Open cover',0,0)
enter('step',0,0)
type('step','Close cover',0,1)
enter('step',0,0)
type('step','Clean pipe',0,1)
assert.deepEqual(current().tasks[0].steps,['Open cover','Clean pipe','Close cover'])
assert.doesNotMatch(pane.innerHTML,/data-mi="task-up"/)
assert.doesNotMatch(pane.innerHTML,/draggable="true"/)
const sewer=current().tasks[0]
for(const [i,title] of [[1,'Fill hole'],[2,'Paint markings']]){
 click('add-task')
 type('task',title,i)
 type('reward',i+' stars',i)
 click('add-step',i)
 type('step','Start '+title,i,0)
}
const [,fill,paint]=current().tasks
const construction=JSON.parse(raw).sections.careers.themes[0]
const unchanged=raw
assert.equal(pane.innerHTML.match(/draggable="true"/g).length,3)
drag(0,1,true)
assert.equal(raw,unchanged)
drag(1,0)
assert.deepEqual(current().tasks,[fill,sewer,paint])
app=start()
assert.deepEqual(current().tasks,[fill,sewer,paint])
drag(0,2)
assert.deepEqual(current().tasks,[sewer,paint,fill])
drag(2,1)
assert.equal(raw,unchanged)
click('task-up',0)
click('task-down',2)
click('step-up',0,0)
click('step-down',0,2)
assert.equal(raw,unchanged)
click('task-up',2)
assert.equal(focused,'[data-task="1"] [data-mi="task-up"]')
click('task-up',1)
assert.deepEqual(current().tasks,[paint,sewer,fill])
assert.equal(focused,'[data-task="0"] [data-mi="task-down"]')
click('task-down',0)
type('step','Stripe crosswalk',1,0)
click('step-down',0,0)
assert.deepEqual(current().tasks[0].steps,['Clean pipe','Open cover','Close cover'])
click('pick',null,null,0)
assert.deepEqual(current(),construction)
click('pick',null,null,1)
app=start()
assert.deepEqual(current().tasks,[{...sewer,steps:['Clean pipe','Open cover','Close cover']},{...paint,steps:['Stripe crosswalk']},fill])
click('step-up',0,1)
click('remove-task',2)
click('remove-task',1)
assert.deepEqual(current().tasks,[sewer])
click('complete')
app=start()
assert.match(pane.innerHTML,/Sewers &lt;test>/)
assert.match(pane.innerHTML,/Reopen career/)
assert.equal(current().tasks[0].reward,'A "rare" board')
click('complete')
assert(!current().complete)
const before=raw
accept=false
for(const op of ['remove-step','remove-task','remove-theme'])click(op,0,1)
assert.equal(raw,before)
accept=true
click('remove-step',0,1)
assert.deepEqual(current().tasks[0].steps,['Open cover','Close cover'])
click('remove-task',0)
assert.equal(current().tasks.length,0)
click('pick',null,null,0)
assert.equal(current().tasks.length,2)
app.deliveries=true
app.open({name:'Ghost'})
assert.equal(pane.innerHTML,'Deliver to Ghost')
assert.match(area.innerHTML,/Back to missions/)
click('ideas')
assert.match(pane.innerHTML,/Construction/)
full=true
type('notes','Keep this draft')
assert(app.unsaved&&!miRetry.hidden)
full=false
click('retry')
assert(!app.unsaved&&miRetry.hidden)
assert.equal(current().notes,'Keep this draft')
click('remove-theme');click('remove-theme')
start()
assert.deepEqual(JSON.parse(raw).sections.careers.themes,[])
assert.doesNotMatch(pane.innerHTML,/Construction/)
raw='{bad data'
start()
assert.match(pane.innerHTML,/Could not read/)
assert.equal(raw,'{bad data')
console.log('Mission ideas · entry, task and step reordering, rewards, reopen, deletion, delivery isolation and save recovery passed')

const section=id=>wrap.onclick({target:{closest:()=>({dataset:{mi:'section',section:id},...at()})}})
const transfer=value=>pane.onchange({target:{id:'miMove',value}})
const legacy={selected:1,themes:[{...construction,name:'Repairs'},{name:'Home planning',tasks:[sewer],notes:'Keep this',complete:false}]}
raw=JSON.stringify(legacy)
start()
assert.equal(raw,JSON.stringify(legacy))
section('opening')
assert.match(pane.innerHTML,/scooter/)
assert.equal(JSON.parse(raw).sections.opening.themes[0].tasks.length,5)
section('stories')
assert.match(pane.innerHTML,/The Artist/)
click('pick',null,null,1)
assert.match(pane.innerHTML,/Royal Express/)
type('reward','Keep this reward',0)
section('short')
assert.match(pane.innerHTML,/Gum Busters/)
assert.match(pane.innerHTML,/In your shoes/)
section('mini')
assert.match(pane.innerHTML,/Scavenger Hunt/)
assert.match(pane.innerHTML,/Jobs/)
section('ideas')
assert.deepEqual(JSON.parse(raw).themes,legacy.themes)
transfer('stories')
start()
assert.match(pane.innerHTML,/Home planning/)
transfer('ideas')
assert.deepEqual(JSON.parse(raw).themes,legacy.themes)
section('stories')
click('pick',null,null,1)
assert.match(pane.innerHTML,/Keep this reward/)
section('opening')
click('remove-theme')
start()
assert.doesNotMatch(pane.innerHTML,/Shoes on the wire/)
section('ideas')
assert.deepEqual(JSON.parse(raw).themes,legacy.themes)
console.log('Mission planner · legacy data, picker chapters, sections, transfer, deletion and relaunch passed')
section('side')
assert.equal(JSON.parse(raw).sections.side.themes.length,5)
assert.match(pane.innerHTML,/Birthday ribbon/)
click('pick',null,null,4)
type('notes','Either choice')
start()
assert.match(pane.innerHTML,/Either choice/)
section('short')
assert.doesNotMatch(pane.innerHTML,/Stella’s Sunday Set/)
assert.deepEqual(JSON.parse(raw).themes,legacy.themes)
console.log('Side Stories · five designs, saved changes and separation from Character Stories passed')
section('mini')
const categories=JSON.parse(raw).sections.mini.themes
assert.equal(categories.length,14)
assert(categories.every(t=>t.notes.trim().length>0))
type('notes','My own description')
start()
assert.match(pane.innerHTML,/My own description/)
console.log('All 14 task categories have editable descriptions')
const fire={...construction,name:'Firefighter',complete:true}
const design={...legacy.themes[1],name:'Interior Designer'}
const remaining=['Good Deeds','Find the Graffitti Artis'].map(name=>({...legacy.themes[0],name}))
const savedShort={selected:0,themes:[{...design,name:'My character story'}]}
const old={selected:4,themes:[construction,fire,...remaining,design],sections:{short:savedShort}}
raw=JSON.stringify(old)
full=true
app=start()
assert(app.unsaved)
assert.equal(raw,JSON.stringify(old))
full=false
click('retry')
assert.deepEqual(current(),design)
assert.deepEqual(JSON.parse(raw).sections.careers.themes,[construction,fire,design])
assert.deepEqual(JSON.parse(raw).themes,remaining)
assert.match(pane.innerHTML,/Jobs &amp; Careers/)
assert.match(pane.innerHTML,/Character Stories/)
assert.doesNotMatch(area.innerHTML,/mi-mode|Character missions|Mission planner|Back to missions|data-mi="deliveries"/)
assert.equal(pane.innerHTML.match(/data-section="short"/g).length,1)
assert.doesNotMatch(pane.innerHTML,/Short Stories/)
const migrated=raw
start()
assert.equal(raw,migrated)
section('short')
assert.deepEqual(JSON.parse(raw).sections.short,savedShort)
section('careers')
transfer('ideas')
start()
assert.deepEqual(current(),design)
assert.deepEqual(JSON.parse(raw).sections.careers.themes,[construction,fire])
raw=JSON.stringify({...old,selected:3})
start()
assert.deepEqual(current(),remaining[1])
raw=JSON.stringify({...old,section:'short'})
start()
assert.deepEqual(current(),savedShort.themes[0])
console.log('Careers · one-time move, selection, rewards, completion, storage retry and character edits passed')
