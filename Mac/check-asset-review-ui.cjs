// Use a disposable selection and a delayed reference store. No clipboard,
// saved votes, native round queue or project files are touched.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const script=src('asset-review.js'),rounds=src('asset-rounds.js')
if(process.argv[2]){
 const read=name=>fs.readFileSync(path.join(process.argv[2],name),'utf8')
 const editor=read('editor.js')
 assert(editor.includes(script)&&editor.includes(rounds)&&editor.includes('asset-review.css'))
 assert.equal(read('asset-review.css'),src('asset-review.css'))
 assert(editor.includes(src('effect-feedback.js')),'Missing Effects feedback controller')
 assert(editor.includes(src('construction-review.js'))&&editor.includes("effectFeedback('Rain'")&&editor.includes('effectFeedback(group,key'),'Missing effect review bindings')
}
const dom={},listeners={},root={querySelector(q){return q==='dialog[open]'?this.dialog:null}},references=new Map()
const rows=[{id:'lamp',name:'Lamp',group:'Lighting'},{id:'paint',name:'Paint',group:'Ground details'}]
const state={id:'lamp'}
async function jpg(id,jpeg){
 if(jpeg)references.set(id,jpeg)
 return references.get(id)
}
const get=id=>dom[id],tile=id=>tiles.find(b=>b.dataset.do==='catalog-pick:'+id)
const calls=[]
class Node {
 constructor(dataset={}){this.dataset=dataset;this.children=[];this.value=''}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 get lastElementChild(){return this.children.at(-1)}
 querySelector(q){
  if(q==='.ar-mark')return this.mark
  if(q==='button')return this.children.find(b=>b instanceof Node)
  if(q==='[data-vote=Like]')return this.children.find(b=>b.dataset.vote==='Like')
  if(q==='button[aria-pressed=true]')return tile(state.id)
 }
 set innerHTML(html){
  if(this.id==='arInboxDialog')this.replaceChildren(new Node())
  for(const [,id] of html.matchAll(/id="(ar\w+)"/g))dom[id]=new Node()
  for(const [,vote] of html.matchAll(/data-vote="(\w+)"/g))get('arVotes').append(new Node({vote}))
 }
 click(){if(!this.disabled)this.onclick?.()}
 setAttribute(key,value){this[key]=String(value)}
 removeAttribute(key){delete this[key]}
 getContext(){return {fillRect(){},drawImage(){}}}
 toDataURL(type){assert.equal(type,'image/jpeg');assert.equal(this.width,1800);return 'data:image/jpeg;base64,AAAA'}
 scrollIntoView(){}
 matches(q){return this===get('arNote')&&q.includes('textarea')}
 focus(){root.activeElement=this}
 showModal(){root.dialog=this}
 close(){root.dialog=null;this.onclose?.()}
 remove(){area.children=area.children.filter(n=>n!==this)}
}
const area=new Node()
const tiles=rows.map(r=>Object.assign(new Node({do:'catalog-pick:'+r.id,name:r.name}),{mark:new Node()}))
dom.shelfGrid={querySelectorAll:()=>tiles,querySelector:()=>tile(state.id)}
dom.shelfDetail=new Node()
const ctx=vm.createContext({
 window:{
  addEventListener(k,fn){assert(!listeners[k]);listeners[k]=fn},
  removeEventListener(k,fn){if(listeners[k]===fn)delete listeners[k]}
 },
 document:{createElement:()=>new Node()},root,get,area,objectItems:()=>rows,esc:v=>v,
 page:'Asset Library',browsing:()=>state,assetAvailable:()=>true,catalogRows:rows,catalogArt:()=>'',
 catalogAction(op,id){assert.equal(op,'catalog-pick');state.id=id;show()},
 Image:class{async decode(){this.naturalWidth=3600;this.naturalHeight=2400}},
 crypto:require('node:crypto'),URL:{createObjectURL:()=>'blob:test',revokeObjectURL(){}},
 note:message=>calls.push(message)
})
const bridge={
 reviews:{items:{}},reviewStatus:()=>'',reviewKey:'test',labBuild:'test',
 localStorage:{getItem(){return null},setItem(){}},rigReview:{jpg},setTimeout,clearTimeout,
 send:p=>{
  if(p.reviews)ctx.window.reviewSaved(p.reviews.updated,true)
  if(p.assetRound==='load')ctx.window.assetRoundState({rounds:[]})
 }
}
Object.assign(ctx,bridge)
const ui=vm.runInContext(rounds+'\n'+script+'\nassetReviewUI',ctx)
function show(){ui.show(rows.find(r=>r.id===state.id),'')}
function press(key,extra={}){listeners.keydown({key,preventDefault(){},...extra})}
function paste(png){
 let pasted=false
 listeners.paste({clipboardData:{items:[{kind:'file',type:png.type,getAsFile:()=>png}]},preventDefault(){pasted=true}})
 return pasted
}
function type(note){
 const input=get('arNote')
 input.focus();input.value=note;input.oninput({target:input})
}
async function effects(api,png){
 const original=JSON.stringify(api.get('lamp'))
 const cueCode=src('effect-list.js')
 const sheet=vm.runInContext("const pigeonRepairPreset={name:'Pigeon’s Nest Repair'};let designEffect='Rain';"+
  cueCode.slice(cueCode.indexOf('const effectGroups='),cueCode.indexOf('function effectList('))+
  src('effect-feedback.js')+'\neffectReviewRows()',ctx)
 assert.equal(new Set(sheet.map(r=>r.id)).size,20)
 for(const id of ['effect-construction-gum','effect-guidance-gumArrow','effect-reactions-heart','effect-rain-rain'])
  assert(sheet.some(r=>r.id===id))
 const [preset,gum]=sheet
 let stop,frame=.49
 const open=(row,page='Effects')=>{
  stop?.();ctx.page=page
  dom.effectFeedback=new Node()
  stop=ui.bindStudy({page,row,panel:'effectFeedback',view:()=>({time:frame,yaw:.3,pitch:.1}),refresh(){},step(){},select(){}})
 }
 open(gum)
 type('Separate the pieces')
 assert.equal(api.get(gum.id).vote,'Revise')
 assert.equal(api.get(gum.id).view.time,.49)
 assert(paste(png))
 frame=2.1;open(preset)
 await new Promise(setImmediate)
 assert.equal(get('arNote').value,'')
 assert.equal(api.get(preset.id).reference,undefined)
 assert(references.has(api.get(gum.id).reference))
 assert.equal(api.get(gum.id).view.time,.49)
 open(gum,'Asset Library')
 assert.equal(get('arNote').value,'Separate the pieces')
 ctx.window.labPage=page=>assert.equal(page,'Effects')
 get('arInbox').click()
 root.dialog.children.find(b=>b.className==='ar-entry'&&b.children[0].textContent.startsWith('Gum toss')).click()
 assert.equal(vm.runInContext('effectReturn.id',ctx),gum.id)
 assert.equal(vm.runInContext('designEffect',ctx),'Construction')
 stop();assert.deepEqual(listeners,{})
 assert.equal(JSON.stringify(api.get('lamp')),original)
 console.log('Effects · 20 unique IDs, votes, frame and image ownership, shared library notes and inbox routing passed')
}
async function study(api,png){
 const {shelfGrid,shelfDetail}=dom
 delete dom.shelfGrid;delete dom.shelfDetail
 ctx.page='3D Object Study'
 let cleanup,refreshes=0,angle=35
 const steps=[],selections=[]
 function open(row){
  cleanup?.()
  assert.deepEqual(listeners,{})
  for(const key of Object.keys(dom))if(key.startsWith('ar'))delete dom[key]
  root.activeElement=null
  dom.studyFeedback=new Node()
  cleanup=ui.bindStudy({
   row,
   view:()=>({angle,elevation:12}),
   step(delta){steps.push(delta);open(rows[(rows.indexOf(row)+delta+rows.length)%rows.length])},
   select(id){selections.push(id);open(rows.find(r=>r.id===id))},
   refresh(){refreshes++}
  })
  assert.equal(typeof cleanup,'function')
  assert.equal(get('arNote')['aria-label'],row.name+' feedback')
  assert.deepEqual(get('arVotes').children.map(b=>b.dataset.vote),['Keep','Like','Revise'])
 }
 open(rows[0])
 assert.equal(get('arNote').value,'lower the glass')
 assert.equal(get('arImage').dataset.ref,api.get('lamp').reference)
 const initial=refreshes
 get('arVotes').children[0].click()
 assert.equal(api.get('lamp').vote,'Keep')
 assert(refreshes>initial)
 press('l')
 assert.equal(api.get('lamp').vote,'Like')
 press('ArrowRight')
 assert.equal(state.id,'lamp','Study navigation must not change the library selection')
 assert.equal(get('arNote').value,'')
 type('soften the edge')
 press('L');press('ArrowLeft')
 assert.equal(api.get('paint').vote,'Revise')
 assert.equal(api.get('paint').view.angle,35)
 assert.equal(get('arVotes').children[2]['aria-pressed'],'true')
 assert.deepEqual(steps,[1])
 angle=56
 assert(paste(png)&&api.busy&&get('arSubmit').disabled)
 angle=90
 root.activeElement=null
 press('ArrowLeft')
 assert.deepEqual(steps,[1,-1])
 await new Promise(setImmediate)
 assert(references.has(api.get('paint').reference))
 assert.equal(api.get('paint').view.angle,56,'Reference uses the view at paste time')
 assert.equal(api.get('lamp').view.angle,35)
 assert.notEqual(api.get('paint').reference,api.get('lamp').reference)
 assert.equal(get('arImage').dataset.ref,api.get('lamp').reference)
 assert.equal(get('arNote').value,'lower the glass')
 get('arInbox').click()
 press('ArrowLeft')
 assert.deepEqual(steps,[1,-1],'Notes dialog owns the keyboard')
 const paint=root.dialog.children.find(b=>b.className==='ar-entry'&&b.children[0].textContent.startsWith('Paint'))
 paint.click()
 assert.deepEqual(selections,['paint'])
 assert.equal(area.children.length,0)
 assert.equal(get('arNote').value,'soften the edge')
 assert.equal(get('arImage').dataset.ref,api.get('paint').reference)
 assert(!get('arSubmit').disabled)
 cleanup()
 assert.deepEqual(listeners,{})
 delete dom.studyFeedback
 Object.assign(dom,{shelfGrid,shelfDetail})
 ctx.page='Asset Library'
 ui.bind();state.id='paint';show()
 assert.equal(get('arNote').value,'soften the edge')
 assert.equal(get('arImage').dataset.ref,api.get('paint').reference)
 assert.equal(tile('paint').mark.textContent,'↺')
}
async function development(png){
 const profiles=require('./character-profiles.json')
 const buttons=profiles.map(p=>new Node({profile:p.id})),rail={querySelector:()=>buttons.find(b=>b['aria-pressed']==='true')},article={},heading={}
 for(const key of ['Group','Search','Prev','Next','Remaining','Index','Empty','Content'])dom['dev'+key]=new Node()
 dom.devGroup.value=dom.devSearch.value=''
 dom.developmentStyle={}
 dom.development={querySelectorAll:()=>buttons,querySelector:q=>q==='nav'?rail:q==='article'?article:heading}
 dom.devFeedback=new Node()
 ctx.page='Character Development'
 ctx.window.scrollTo=()=>{}
 const assets=JSON.stringify(bridge.reviews.assetReview)
 const messages=[]
 ctx.send=m=>{
  if(m.developmentRound==='load')ctx.window.developmentRoundState({rounds:[]})
  else if(m.reviews)bridge.send(m)
  else messages.push(structuredClone(m))
 }
 const dev=vm.runInContext(src('character-development.js').replace('null/*PROFILES*/',JSON.stringify(profiles))+'\ncharacterDevelopment',ctx)
 dev.open()
 const [first,second]=profiles
 root.activeElement=null
 press('l')
 assert.equal(buttons[0].dataset.vote,'Like')
 assert(get('arSubmit').disabled)
 type('Try a shorter introduction')
 assert.equal(buttons[0].dataset.vote,'Revise')
 assert(paste(png))
 rail.onclick({target:buttons[1]})
 await new Promise(setImmediate)
 assert.equal(heading.textContent,second.name)
 assert(!get('arImage').children.length&&!get('arNote').value)
 get('arFile').onchange({target:{files:[png]}})
 await new Promise(setImmediate)
 assert(get('arSubmit').disabled&&get('arNotice').textContent.includes(second.name))
 get('arImage').lastElementChild.click()
 type('More backstory')
 get('arInbox').click()
 root.dialog.children.find(b=>b.className==='ar-entry'&&b.children[0].textContent.startsWith(first.name)).click()
 assert.equal(get('arNote').value,'Try a shorter introduction')
 assert(!get('arSubmit').disabled)
 get('arSubmit').click()
 assert.equal(messages.length,1)
 const {developmentRound,record}=messages[0]
 assert.equal(developmentRound,'submit')
 assert(references.has(record[first.id].reference))
 assert(!record[second.id].reference)
 assert.equal(record[second.id].note,'More backstory')
 ctx.window.developmentRoundState({rounds:[{id:'one',record,changes:record}]})
 assert.equal(get('arNote').value,'')
 assert.equal(get('arPrevious').children.length,1)
 for(const p of profiles.slice(2)){
  rail.onclick({target:buttons.find(b=>b.dataset.profile===p.id)})
  assert.equal(get('arNote').value,'')
  type('For '+p.name)
 }
 for(const p of profiles.slice(2).reverse()){
  rail.onclick({target:buttons.find(b=>b.dataset.profile===p.id)})
  assert.equal(get('arNote').value,'For '+p.name)
 }
 assert.equal(JSON.stringify(bridge.reviews.assetReview),assets)
 ctx.dispose3()
 assert.deepEqual(listeners,{})
 console.log('Character Development · isolated profile votes, images, notes and round history passed')
}
async function test(){
 const api=vm.runInContext('assetReviews',ctx)
 ui.bind();show()
 assert.equal(get('arRemaining').textContent,'Next unrated · 2')
 get('arVotes').children[2].click()
 assert.equal(root.activeElement,get('arNote'))
 assert(!get('arHint').hidden&&get('arSubmit').disabled)
 assert.equal(get('arRemaining').textContent,'Next unrated · 1')
 get('arRemaining').click()
 assert.equal(state.id,'paint')
 assert(get('arRemaining').disabled)
 get('arPrev').click()
 get('arVotes').children[2].click()
 type('lower the glass')
 assert(get('arHint').hidden)
 press('l');press('ArrowRight')
 assert.equal(state.id,'lamp');assert.equal(api.get('lamp').vote,'Revise')
 assert.equal(get('arNote').value,'lower the glass')
 root.activeElement=null
 press('L');press('L',{repeat:true})
 assert.equal(api.get('lamp').vote,'Like');assert.equal(tile('lamp').mark.textContent,'✓')
 press('l');assert.equal(api.get('lamp').vote,'')
 const png={type:'image/png'}
 assert(paste(png)&&get('arSubmit').disabled&&api.busy)
 press('ArrowRight')
 assert.equal(state.id,'paint')
 await new Promise(setImmediate)
 assert(!get('arSubmit').disabled)
 assert(references.has(api.get('lamp').reference));assert(!api.get('paint').reference)
 get('arFile').onchange({target:{files:[png]}})
 await new Promise(setImmediate)
 assert(references.has(api.get('paint').reference))
 assert(get('arSubmit').disabled&&get('arNotice').textContent.includes('Paint'))
 assert.notEqual(api.get('paint').reference,api.get('lamp').reference)
 get('arImage').lastElementChild.click()
 assert(!api.get('paint').reference)
 get('arPrev').click()
 assert.equal(get('arNote').value,'lower the glass')
 assert.equal(get('arImage').dataset.ref,api.get('lamp').reference)
 ctx.dispose3();assert.deepEqual(listeners,{})
 await study(api,png)
 const record=structuredClone(bridge.reviews.assetReview.record)
 ctx.window.assetRoundState({rounds:[{record,changes:record}]})
 assert.equal(get('arNote').value,'');assert.equal(get('arImage').children.length,0)
 assert.equal(get('arPrevious').children.length,1)
 assert.deepEqual(calls,[])
 ctx.dispose3();assert.deepEqual(listeners,{})
 await effects(api,png)
 await development(png)
 console.log('Asset Library and 3D Object Study · shared votes, notes, navigation, paste, file choice, delayed image ownership, removal and cleanup passed')
}
test().catch(error=>{console.error(error);process.exitCode=1})
