// Exercise the actual plan handlers with disposable local data.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm')
const src=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
const plan=src('game-plan-opening.js')+'\n'+src('game-plan.js')
if(process.argv[2]){
 const packaged=n=>fs.readFileSync(path.join(process.argv[2],n),'utf8')
 assert(packaged('editor.js').includes(plan))
 assert.equal(packaged('game-plan.css'),src('game-plan.css'))
 assert(packaged('navigation.js').includes("'Game Plan'"))
}
const dialogue=src('dialogue-shared.js').replace('/*DIALOGUE_BOOK*/null',src('dialogue.json'))
const key='scribble.game-plan.v1'
let raw=null,full=false
const localStorage={getItem(k){assert.equal(k,key);return raw},setItem(k,v){assert.equal(k,key);if(full)throw Error();raw=v}}
const area={},nodes={},get=k=>nodes[k]??={classList:{toggle(){}}}
const project={name:'Laces'},plays=[]
const boot=()=>vm.runInNewContext(dialogue+'\n'+plan+'\ngamePlan',{localStorage,area,get,project,esc:String,labBuild:'test',window:{scrollTo(){}},page:'Game Plan',playtest:m=>plays.push(m),note(){},btn(){return ''}})
const click=dataset=>get('gamePlan').onclick({target:{closest:()=>({dataset})}})
const act=plan=>click({plan})
const input=(dataset,value)=>get('gamePlan').oninput({target:{dataset,value}})
const verify=()=>get('gpBuild').onchange({target:{value:'Verified'}})
const saved=()=>JSON.parse(raw).cards
let gp=boot()
gp.draw()
assert.match(area.innerHTML,/0 \/ 8 approved/)
assert.equal(raw,null)
for(const step of ['wire','deal','stomp','hunt','bloom','repair','home','scooter']){
 click({step});act('play')
 if(step==='repair'){
  const book=JSON.parse(src('dialogue.json'))
  for(const key of ['pass','toss','nestSigh','nestAsk','follow']){
   assert(area.innerHTML.includes('data-script="'+key+'"'))
   assert(area.innerHTML.includes(book[key].cards[0].text))
  }
 }
 if(step==='hunt'){
  assert.match(area.innerHTML,/data-script="nestReturn"/)
  assert(area.innerHTML.includes(JSON.parse(src('dialogue.json')).nestReturn.cards[0].text))
 }
}
assert.deepEqual(plays,['wire','wire','wire','activity:wire.collect','activity:bloom1','activity:wire.bring','activity:wire.follow','activity:wire.gift'])
click({step:'deal'});act('approve');verify()
assert.equal(saved().deal.state,'Approved')
assert.equal(saved().deal.build,'Not assessed')
input({note:'observation'},'Observed drop');verify()
assert.equal(saved().deal.build,'Verified')
gp=boot();gp.draw();assert.match(area.innerHTML,/1 \/ 8 approved/)
project.dialogue={wire:JSON.parse(src('dialogue.json')).wire.cards}
project.dialogue.wire[0].text='Edited'
gp.draw()
assert.match(area.innerHTML,/Retest needed/)
assert.match(area.innerHTML,/changed since approval/)
act('edit');input({edit:'reward'},'New reward');act('finish');act('approve')
assert.equal(saved().deal.edits.reward,'New reward')
assert.match(area.innerHTML,/Retest needed/)
click({step:'bloom'});act('later')
assert.equal(saved().bloom.state,'Later')
full=true;input({note:'notes'},'still here');assert(gp.unsaved)
full=false;act('retry');assert(!gp.unsaved);assert(raw.includes('still here'))
raw='{broken';boot().draw();assert.match(area.innerHTML,/left untouched/);assert.equal(raw,'{broken')
console.log('Game Plan · starts, decisions, persistence, dialogue drift, verification and recovery passed')
