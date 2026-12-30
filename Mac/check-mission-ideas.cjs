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
const create=Function('area','get','esc','localStorage','confirm','ResizeObserver',`
 const story=a=>'Deliver to '+a.name, banner=()=>'', draw=()=>missionIdeas.open({name:'Ghost'})
 ${src}
 draw()
 return missionIdeas`)
const start=()=>create({},get,esc,storage,()=>accept,class {observe(){}})
const at=(task,step)=>({closest:s=>s==='[data-task]'&&task!=null?{dataset:{task}}:s==='[data-step]'&&step!=null?{dataset:{step}}:null})
const click=(mi,i,j,index)=>wrap.onclick({target:{closest:()=>({dataset:{mi,index},...at(i,j)})}})
const type=(idea,value,i,j)=>pane.oninput({target:{dataset:{idea},value,...at(i,j)}})
const enter=(idea,i,j)=>pane.onkeydown({key:'Enter',preventDefault(){},target:{dataset:{idea},...at(i,j)}})
const current=()=>{const b=JSON.parse(raw);return b.themes[b.selected]}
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
click('complete')
app=start()
assert.match(pane.innerHTML,/Sewers &lt;test>/)
assert.match(pane.innerHTML,/Reopen theme/)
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
click('deliveries')
assert.equal(pane.innerHTML,'Deliver to Ghost')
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
assert.deepEqual(JSON.parse(raw).themes,[])
assert.doesNotMatch(pane.innerHTML,/Construction/)
raw='{bad data'
start()
assert.match(pane.innerHTML,/Could not read/)
assert.equal(raw,'{bad data')
console.log('Mission ideas · quick entry, ordered steps, rewards, reopen, deletion, delivery isolation and save recovery passed')
