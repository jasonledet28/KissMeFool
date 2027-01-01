// node Mac/check-rig-feedback.cjs
// Exercise the production event handlers against an in-memory editor and Mac
// bridge. No project files, saved reviews, or Codex processes are touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto')
const source=fs.readFileSync('Mac/rig-review.js','utf8')
const parts=fs.readFileSync('Character Parts.html','utf8')
const {rigActions,rigActionsFor,poseForRig,viewKeys}=Function(parts.slice(parts.indexOf('const rigViewKeys='),parts.indexOf('// Change the center of rotation'))+
 'return {rigActions,rigActionsFor,poseForRig,viewKeys:rigViewKeys}')()
const clone=o=>JSON.parse(JSON.stringify(o))
const castReview={record:{r27:{note:'original cast note',vote:'Like'}},type:'laces-cast-v1'}
const initial=()=>({schema:1,items:{x:{status:'checked'}},rules:'test',castReview:clone(castReview)})
const pause=()=>new Promise(r=>setImmediate(r))
const options=(a,v)=>a.map(([k,n])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+n+'</option>').join('')
const castIndex={'Broccoli · Ink':{label:'Broccoli',castId:'r27'},'Graffiti Kid · Ink':{label:'Graffiti Kid',castId:'artist'},'Mountain · Ink':{label:'Mountain Guy',castId:'mountain'},'Crown Goose · Ink':{label:'Crown Goose',castId:'goose',family:'birds'},'Teacher Mouse · Ink':{label:'Teacher Mouse',castId:'mouse',family:'mice'}}
castIndex['Ghost · Ink']={label:'Ghost',castId:'ghost'}
castIndex['Ghost Mouse · Ink']={label:'Ghost Mouse',castId:'r62',family:'mice'}
class El{
 constructor(tag){
  this.tag=tag;this.children=[];this.value='';this.dataset={};this.disabled=this.open=this.hidden=false;this.text=''
  const classes=new Set()
  this.classList={toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)}
 }
 append(...els){this.children.push(...els)}
 prepend(...els){this.children.unshift(...els)}
 setAttribute(k,v){this[k]=v}
 replaceChildren(...els){this.children=els;this.text=''}
 set textContent(v){this.replaceChildren();this.text=String(v)}
 get textContent(){return this.text+this.children.map(c=>c.textContent).join('')}
 set innerHTML(v){this.replaceChildren();this._html=v;this.value=v.match(/value="([^"]+)" selected/)?.[1]||''}
 click(){if(!this.disabled)this.onclick?.({target:this})}
 focus(){this.focused=true}
 showModal(){this.open=true}
 close(){this.open=false}
 getContext(){return {canvas:this,clearRect(){},fillRect(){},drawImage(){}}}
 toDataURL(){return 'data:image/jpeg;base64,/9j/2Q=='}
 querySelectorAll(s){return this.all().filter(i=>i.dataset.key)}
 all(){return [this,...this.children.flatMap(c=>c.all())]}
 cloneNode(){return new El(this.tag)}
}
class Img extends El{
 constructor(){super('img');this.naturalWidth=160;this.naturalHeight=120}
 decode(){return Promise.resolve()}
}
function app({animation=false,rigTuning,disk=initial(),prefs={},rounds=[],images={},legacy=false,delayed=false,waitingForParts=false,library={}}={}){
 let api,animate,timer=0,held=[],saved=true,events={},sent=[],timers=new Map()
 const painted=[];const window={rigTuning,matchMedia:()=>({matches:false}),characterPose:(c,t)=>{painted.push({c,t});return {sampled:{mats:{paths:new Map()}}}},addEventListener:(e,f)=>events[e]=f,removeEventListener:e=>delete events[e]}
 const area=new El('div'),els={}
 Object.defineProperty(area,'innerHTML',{set(v){
   for(const [,id] of v.matchAll(/id="(rr\w+)"/g))els[id]=new El(id)
   for(const id of ['rrActions','rrModes','rrVotes',...(animation?['rrStories']:[])]){
     const section=v.split('id="'+id+'"')[1].split('</div>')[0]
     for(const [,index,name] of section.matchAll(/<button data-index="(\d+)">([^<]+)<\/button>/g)){
      const b=new El('button');b.dataset.index=index;b.textContent=name;els[id].append(b)
     }
   }
   area.replaceChildren(...Object.values(els))
 }})
 const get=id=>els[id]
 const reviews=clone(disk)
 const localStorage={getItem:k=>prefs[k],setItem:(k,v)=>{prefs[k]=v},removeItem:k=>{delete prefs[k]}}
 const setTimeout=(f,n)=>{timers.set(++timer,{f,n});return timer}
 const clearTimeout=t=>timers.delete(t)
 const wait=n=>{for(const [id,v] of [...timers])if(v.n<=n&&timers.has(id)){v.f();timers.delete(id)}}
 const state=()=>{
   const latest=rounds.at(-1),busy=latest?.status==='running',retry=latest?.status==='failed'
   return {rounds:clone(rounds),references:true,busy,retry,report:!!latest&&!busy,notice:busy?'Running':retry?'Retry':'Ready'}
 }
 const reply=(v=state())=>animation?window.animationRoundState(v):window.rigRoundState(v)
 const send=raw=>{
   const m=clone(raw);assert.deepEqual(raw,m,"non-JSON payload");sent.push(m)
   const respond=fn=>delayed?held.push(fn):queueMicrotask(fn)
   if(m.reviews){
    assert.deepEqual(m.reviews.castReview,castReview)
    assert.deepEqual(m.reviews.items,{x:{status:'checked'}})
    if(saved)disk=clone(m.reviews)
    const ok=saved
    queueMicrotask(()=>window.reviewSaved(m.reviews.updated,ok))
    return
   }
   if(m.castRound==='reference'){
    if(m.image)images[m.id]=m.image
    queueMicrotask(()=>assert(api.reference(m.id,images[m.id]||'')))
    return
   }
   if(m.view)return
   if(animation)assert(m.animationRound)
   else assert.equal(m.rig,true)
   if(legacy)return
   if((animation?m.animationRound:m.castRound)==='submit'){
    assert(!state().busy,'native host refuses overlapping submissions')
    const prior=rounds.at(-1)
    assert.equal(m.base,prior?.id||'')
    assert.deepEqual(m.record,(animation?disk.animationReview:disk.rigReview).record)
    const changes={}
    for(const [key,row] of Object.entries(m.record)){
     const old=prior?.record[key]
     if(row.reference)assert(images[row.reference]&&row.note?.trim())
     if(row.note?.trim()&&(row.note.trim()!==old?.note?.trim()||row.reference&&row.reference!==old?.reference||row.draftId&&row.draftId!==old?.draftId||state().retry&&prior?.changes[key]))changes[key]=row
    }
    assert(Object.keys(changes).length,'attempted empty round')
    rounds.push({id:'id-'+rounds.length,label:'Round '+(rounds.length+1),record:clone(m.record),changes:clone(changes),status:'running'})
   }
   const response=state()
   respond(()=>reply(response))
 }
 const ctx={setTimeout,clearTimeout,window,Image:Img,get,root:{},library,cast:[],castIndex,rigActions,rigActionsFor,poseForRig,viewKeys,reviews,options,esc:String,localStorage,send,reviewKey:'notes',area,receivedRigLibrary:!waitingForParts,labBuild:'test',motions:{},document:{createElement:t=>new El(t)},viewsFor:()=>({front:[]}),artworkKeys:()=>[],motionId:()=>'',clipSeconds:()=>1,factory:()=>({fps:12,speed:100,bounce:100,tilt:100}),requestAnimationFrame:f=>{animate=f;return 1},cancelAnimationFrame(){animate=null},originalLikes:{},sameStride:()=>false,courtClip:()=>false,actionBlendMs:170,orbitCycles:()=>2,crypto,URL:{createObjectURL(){return 'blob:test'},revokeObjectURL(){}}}
 ctx.castStories=JSON.parse(fs.readFileSync('Mac/character-performances.json','utf8'))
 const notices=[]
 ctx.note=message=>notices.push(message)
 ctx.packLiveRig=()=>({})
 ctx.openFittings=(_,canvas)=>({
  load:async()=>()=>{},dispose(){},
  draw(act,t,angle){painted.push({act,t,angle});return canvas}
 })
 api=Function(...Object.keys(ctx),source+`;return {...${animation?'animationReview':'rigReview'},receiveParts(next){
  library=next;receivedRigLibrary=true;rigReview.receiveKids();rigReview.refresh()
 }}`)(...Object.values(ctx))
 const el=k=>els['rr'+k]
 const change=(k,v)=>{const e=el(k);e.value=v;(e.oninput||e.onchange)({target:e})}
 const press=(k,i)=>i===undefined?el(k).click():el(k).children[i].click()
 function keydown(patch={},focus=null){
  ctx.root.activeElement=focus&&{matches:selector=>selector.split(',').includes(focus),isContentEditable:focus==='editable'}
  const event={key:'l',code:'KeyL',preventDefault(){this.consumed=true},...patch}
  events.keydown?.(event)
  ctx.root.activeElement=null
  return !!event.consumed
 }
 const paste=()=>events.paste({clipboardData:{files:[{type:'image/png'}]},preventDefault(){}})
 return {painted,notices,tick:t=>animate(t),api,el,change,press,paste,keydown,sent,get disk(){return disk},prefs,images,rounds,reviews,wait,
   hold:b=>delayed=b,deliver:()=>held.splice(0).forEach(f=>f()),setSave:b=>saved=b,
   finish:ok=>{rounds.at(-1).status=ok?'finished':'failed';reply()},
   reload:()=>app({disk,prefs,rounds,images,rigTuning}),open:async()=>{api.open();await pause()}}
}

async function check(){
 {
  const prefs={'scribble.rig-review.v1':JSON.stringify({id:'kids09-lottie',group:'Neighborhood kids',act:'Wave',dir:2})}
  const r=app({waitingForParts:true,prefs})
  await r.open()
  const cast={Lottie:{},'Lottie · Study 2':{},'Cass · Kids 09':{}}
  const kids09={Lottie:'Lottie · Study 2',Cass:'Cass · Kids 09'}
  r.api.receiveParts({cast,kids09});await pause()
  assert.equal(r.el('Group').value,'Neighborhood kids')
  assert.equal(r.painted.at(-1).c.part,kids09.Lottie)
  assert(!r.api.supports('Lottie'))
  assert(r.api.supports(kids09.Cass))
  assert(!r.el('Lineup').hidden)
  r.change('Note','Check glasses');await pause()
  assert.equal(r.reviews.rigReview.record['kids09-lottie|Wave|side'].note,'Check glasses')
  r.api.receiveParts({cast:{Renamed:{}},kids09:{Lottie:'Renamed'}});await pause()
  assert.equal(r.painted.at(-1).c.part,'Renamed')
  assert.equal(r.el('Note').value,'Check glasses')
  assert(!r.api.supports(kids09.Cass))
  r.api.receiveParts({cast:{}});await pause()
  assert.equal(r.el('Group').value,'All')
  assert(!r.api.supports('Renamed'))
  console.log('pass: neighborhood rig list, name collision, saved selection, notes, rename and project switch')
 }
 {
  const key='scribble.rig-review.v1',clip='r27|Run|side'
  const values={speed:68,bounce:90,tilt:145}
  const prefs={[key]:JSON.stringify({id:'r27',act:'Run',dir:2,previews:{[clip]:values}})}
  const rigTuning=(part,act,dir)=>part==='Broccoli · Ink'&&act==='Run'&&dir===2?values:undefined
  const review=app({prefs,rigTuning})
  await review.open()
  assert.equal(+review.el('Tunespeed').value,68)
  review.change('Tunebounce',12)
  assert.deepEqual(JSON.parse(prefs[key]).previews[clip],{bounce:12})
  const again=review.reload()
  await again.open()
  assert.equal(+again.el('Tunebounce').value,12)
  again.press('ResetTune')
  for(const [k,v] of Object.entries(values))assert.equal(+again.el('Tune'+k).value,v)
  assert.deepEqual(values,{speed:68,bounce:90,tilt:145})
  assert.deepEqual(again.disk,initial())
  // Two rates diverge before the turn. The full-size canvas keeps the
  // prior stride on the turn and uses the incoming heading's rate after.
  const run=app({rigTuning,prefs:{[key]:JSON.stringify({id:'r27',act:'Run',dir:2})}})
  await run.open()
  run.tick(10);run.tick(90);run.tick(170);run.tick(250)
  const frame=()=>+run.el('Scrub').value
  const before=frame()
  run.press('Views',0);await pause()
  assert.equal(frame(),before)
  assert.equal(+run.el('Tunespeed').value,100)
  run.tick(300);run.tick(380);run.tick(460)
  assert(frame()>before)
 }
 {
  const key='scribble.rig-review.v1'
  const preview=app({prefs:{[key]:JSON.stringify({id:'r27',act:'Run',dir:7})}})
  await preview.open()
  assert.equal(preview.el('Tune').hidden,false)
  preview.change('Scrub',3)
  for(const [field,value] of Object.entries({speed:66,bounce:0,tilt:141})){
   preview.change('Tune'+field,value)
   for(const {c,t} of preview.painted.slice(-2)){
    assert.equal(c.dir,7)
    assert.equal(c[field],value)
    assert.equal(t,.25)
   }
  }
  const again=preview.reload()
  await again.open()
  assert.equal(again.painted.at(-1).c.bounce,0)
  again.press('Views',1);await pause()
  assert(!again.el('Tune').hidden)
  assert.equal(+again.el('Tunetilt').value,100)
  assert.equal(again.painted.at(-1).c.tilt,141)
  again.press('Views',7);await pause()
  again.press('ResetTune')
  for(const k of ['speed','bounce','tilt'])assert.equal(again.painted.at(-1).c[k],100)
  assert.deepEqual(again.disk,initial())
 }
 const ghostTest=app({prefs:{'scribble.rig-review.v1':JSON.stringify({id:'r27',act:'Float',layout:'All poses'})}})
 await ghostTest.open()
 const control=k=>ghostTest.el(k),float=()=>control('Actions').children[4]
 assert.equal(control('Context').textContent,'Walk · Right')
 assert(float().hidden)
 assert.equal(control('Stage').children.length,7)
 for(const id of ['ghost','r62']){
  ghostTest.change('Who',id);await pause()
  assert(!float().hidden)
  assert.equal(control('Stage').children.length,8)
  float().click();await pause()
  assert.equal(control('Context').textContent,'Float · Right')
  ghostTest.change('Who','r27');await pause()
  assert.equal(control('Context').textContent,'Walk · Right')
  assert(float().hidden)
  assert.equal(control('Stage').children.length,7)
 }
 console.log('pass: Float only for Ghost and Ghost Mouse across switches, restored preferences and All poses')
 const r=app(),{el,press,change,rounds}=r
 await r.open()
 assert.equal(el('Name').textContent,'Broccoli')
 assert.equal(el('Context').textContent,'Run · Right')
 assert(el('Submit').disabled)
 press('Votes',1)
 await pause()
 assert(el('Submit').disabled)
 change('Who','artist')
 await pause()
 press('Actions',6);await pause()
 press('Views',6);await pause()
 change('Scrub',2)
 change('Note','Move the wrist');change('Note','Move the wrist up')
 assert(el('Submit').disabled);await pause()
 const key='artist|Wave|Left',entry=r.disk.rigReview.record[key]
 assert(entry);assert.equal(entry.id,'artist');assert.equal(entry.frame,3);assert.equal(entry.fps,12)
 assert.equal(entry.note,'Move the wrist up')
 assert(!el('Submit').disabled)
 press('Views',2);await pause()
 assert.equal(el('Note').value,'')
 change('Note','Other hand')
 await pause()
 assert.equal(r.disk.rigReview.record['artist|Wave|side'].note,'Other hand')
 press('Next');await pause()
 assert.equal(el('Note').value,'')
 press('Inbox');assert(el('Dialog').open)
 const btn=el('DialogBody').all().find(n=>n.tag==='button'&&n.textContent.includes('Graffiti Kid · Wave · Left'))
 assert(btn);btn.click();await pause()
 assert(!el('Dialog').open)
 assert.equal(el('Frame').textContent,'3 / 12')
 assert.equal(el('Note').value,'Move the wrist up')
 console.log('pass: independent character, pose, view, 1-based pin, inbox jump, votes and save')
 r.paste();press('Next');await pause()
 const ref=r.disk.rigReview.record[key].reference
 assert(ref&&r.images[ref])
 assert.equal(el('Image').children.length,0)
 press('Prev');await pause()
 assert(el('Image').all().some(n=>n.tag==='img'))
 press('Submit');press('Submit');await pause()
 assert.equal(rounds.length,1)
 assert.equal(Object.keys(rounds[0].changes).length,2)
 assert.equal(rounds[0].changes[key].reference,ref)
 assert.equal(el('Note').value,'')
 assert(el('Previous').textContent.includes('Move the wrist up'))
 assert(el('Previous').all().some(n=>n.tag==='img'))
 assert(el('Submit').disabled)
 r.finish(false)
 assert(!el('Submit').disabled&&el('Submit').textContent.includes('Retry'))
 press('Submit');await pause()
 assert.equal(rounds.length,2)
 assert.deepEqual(rounds[0].changes,rounds[1].changes)
 r.finish(true);assert(el('Submit').disabled&&!el('Report').hidden)
 press('Report');await pause()
 assert(r.sent.at(-1).castRound==='report')
 console.log('pass: paste across character switch, shared reference retrieval, submission lockout, prior note, failure retry and report')
 change('Note','Move the wrist up')
 await pause()
 assert.notEqual(r.disk.rigReview.record[key].draftId,entry.draftId)
 press('Submit');await pause();r.finish(true)
 assert.equal(rounds.length,3)
 assert.deepEqual(Object.keys(rounds[2].changes),[key])
 assert(!rounds[2].changes[key].reference)
 assert(rounds[0].changes[key].reference)
 const re=r.reload()
 await re.open()
 assert.equal(re.el('Note').value,'')
 assert(re.el('Previous').textContent.includes('Move the wrist up'))
 assert(re.el('Submit').disabled)
 console.log('pass: fresh draftId for intentional repeat, older image stays in older note, app reopen')
 r.paste();await pause()
 assert(el('Submit').disabled&&el('Notice').textContent.includes('Describe'))
 change('Note','See uploaded image');await pause()
 assert(!el('Submit').disabled)
 const oldRef=r.disk.rigReview.record[key].reference
 r.paste();await pause()
 assert.notEqual(r.disk.rigReview.record[key].reference,oldRef)
 el('Image').children.at(-1).click();await pause()
 assert(!r.disk.rigReview.record[key].reference)
 assert.equal(r.disk.rigReview.record[key].note,'See uploaded image')
 r.setSave(false);change('Note','Retry disk save');await pause()
 assert(el('Submit').disabled&&el('Save').textContent.includes('app only'))
 r.setSave(true);press('Inbox')
 el('DialogBody').all().find(n=>n.tag==='button'&&n.textContent==='Retry save').click();await pause()
 assert(!el('Submit').disabled)
 assert.equal(r.disk.rigReview.record[key].note,'Retry disk save')
 console.log('pass: image needs context, replace and remove image, disk failure disables submission and recovers')
 const old=app({legacy:true})
 await old.open();old.change('Note','Local draft');await pause();old.wait(4500)
 assert(old.el('Notice').textContent.includes('Reopen')&&old.el('Submit').disabled)
 assert.equal(old.disk.rigReview.record['r27|Run|side'].note,'Local draft')
 console.log('pass: old native host timeout and local save')
}

async function pins(){
 const disk=initial()
 const key='mountain|Run|side',row={id:'mountain',name:'Mountain Guy',part:'Mountain · Ink',view:'side',pose:'Run',note:'Cloud height',draftId:'existing',frame:4,fps:12,lap:1}
 disk.rigReview={type:'laces-rig-v1',record:{[key]:row}}
 const r=app({disk}),{el,change,press}=r
 await r.open()
 change('Who','mountain');await pause()
 assert.equal(r.painted.at(-1).t,0)
 press('Pin',0)
 assert.equal(el('Frame').textContent,'4 / 12')
 assert.equal(r.painted.at(-1).t,1.25)
 change('Who','artist');await pause();press('Inbox')
 el('DialogBody').all().find(i=>i.tag==='button'&&i.textContent.includes('Mountain Guy')).click()
 await pause();assert.equal(r.painted.at(-1).t,1.25)
 assert.equal(el('Frame').textContent,'4 / 12')
 r.paste();await pause()
 const ref=r.disk.rigReview.record[key].reference
 assert(ref)
 r.hold(true)
 press('Submit')
 el('Image').children.at(-1).click();await pause()
 assert.equal(Object.hasOwn(r.disk.rigReview.record[key],'reference'),false)
 r.deliver();await pause()
 r.finish(true);assert(!el('Submit').disabled)
 assert(el('Previous').textContent.includes('Cloud height'))
 assert.equal(el('Note').value,'Cloud height')
 r.hold(false);press('Submit');await pause()
 assert.equal(r.rounds.length,2);r.finish(true)
 assert(!r.rounds[1].changes[key].reference)
 assert.notEqual(r.rounds[0].changes[key].draftId,r.rounds[1].changes[key].draftId)
 change('Note','Cloud height');await pause();press('Pin',1);await pause()
 assert(!Object.hasOwn(r.disk.rigReview.record[key],'frame'))
 assert(!Object.hasOwn(r.disk.rigReview.record[key],'lap'))
 press('Submit');await pause();r.finish(true)
 assert.equal(r.rounds.length,3)
 assert.equal(r.disk.rigReview.record[key].vote,'Revise')
 press('Votes',2) // Clear the vote before testing an image-only draft.
 r.paste();await pause();assert(el('Submit').disabled)
 el('Image').children.at(-1).click();await pause()
 assert.equal(Object.hasOwn(r.disk.rigReview.record,key),false)
 change('Note','Cloud height');await pause();press('Submit');await pause();r.finish(true)
 assert.equal(r.rounds.length,4)
 console.log('pass: pinned orbit lap on direct seek and inbox jump, remove during delayed submit, submit same note on new draft, unpin, remove image-only draft, re-edit')
}

async function versioncheck(){
 const r=app({library:{cast:{'Graffiti Kid · Cast revision':{}}}}),{el,press,change}=r
 await r.open();change('Who','artist');await pause()
 assert.equal(el('Version').hidden,false)
 assert.equal(el('Version').value,'new')
 assert.equal(r.painted.at(-1).c.part,'Graffiti Kid · Cast revision')
 change('Note','Check the can'); await pause()
 change('Version','saved');await pause()
 assert.equal(el('Note').value,'')
 assert.equal(r.painted.at(-1).c.part,'Graffiti Kid · Ink')
 // The Characters grid and detail share a live Stand, even with the older
 // version open in review. Browsing must not retarget or edit the draft.
 const before=clone(r.prefs)
 for(const part of ['Broccoli · Ink','Graffiti Kid · Cast revision']){
  const n=r.painted.length
  await Promise.all([r.api.portrait(part),r.api.portrait(part)])
  assert.equal(r.painted.length,n+1)
  const {c,t}=r.painted.at(-1)
  assert.deepEqual([c.part,c.dir,c.act,t],[part,0,'Rest',null])
 }
 r.api.clearPortraits()
 await r.api.portrait('Broccoli · Ink')
 assert.equal(r.painted.at(-1).c.part,'Broccoli · Ink')
 assert.equal(el('Version').value,'saved')
 assert.deepEqual(r.prefs,before)
 change('Note','Keep my hand');await pause()
 change('Version','new');await pause()
 assert.equal(el('Note').value,'Check the can')
 assert.deepEqual(Object.keys(r.reviews.rigReview.record).sort(),['artist-revision|Run|side','artist|Run|side'])
 press('Edit')
 assert.equal(JSON.parse(r.sent.at(-1).character.slice(4)).name,'Graffiti Kid · Cast revision')
 console.log('pass: separate drafts and Edit in Parts for revised and original rigs')
}

async function reviewFilter(){
 const r=app(),{el,change,press}=r
 await r.open()
 assert.match(el('Group')._html,/In review · 0/)
 assert(el('Queue').hidden)
 change('Who','mountain');await pause()
 change('Note','Old round');await pause()
 press('Submit');await pause();r.finish(true)
 press('Votes',1) // Accept the previous round's automatic Revise.
 change('Who','r27');await pause()
 change('Scrub',5);change('Note','Right landing');await pause()
 press('Views',0);await pause()
 change('Note','Front swing');await pause()
 press('Submit');await pause();r.finish(true)
 change('Who','artist');await pause()
 assert.match(el('Group')._html,/In review · 1/)
 change('Group','In review');await pause()
 assert.equal(el('Who').value,'r27')
 assert.equal(el('Count').textContent,'1 / 1')
 assert(el('Prev').disabled&&el('Next').disabled)
 assert(!el('Queue').hidden)
 assert.match(el('Clip')._html,/1\/2 · Run · Front/)
 assert(!el('Who')._html.includes('Mountain'))
 assert.equal(el('Previous').textContent.includes('Front swing'),true)
 press('Earlier');await pause()
 assert.equal(el('Context').textContent,'Run · Right')
 assert.equal(el('Frame').textContent,'6 / 12')
 press('Later');await pause()
 assert.equal(el('Context').textContent,'Run · Front')
 change('Clip','r27|Run|side');await pause()
 assert(el('Previous').textContent.includes('Right landing'))
 const next=r.reload();await next.open()
 assert.equal(next.el('Group').value,'In review')
 assert.equal(next.el('Clip').value,'r27|Run|side')
 assert(next.el('Submit').disabled)
 const delayed=app({prefs:clone(r.prefs),rounds:r.rounds,delayed:true})
 await delayed.open();delayed.deliver();await pause()
 assert.equal(delayed.el('Group').value,'In review')
 assert.equal(delayed.el('Clip').value,'r27|Run|side')
 press('Views',4);await pause()
 assert.match(el('Clip')._html,/2 to review/)
 press('Later');await pause()
 assert.equal(el('Clip').value,'r27|Run|front')
 press('Votes',1)
 assert(!el('Clip')._html.includes('Run · Front'))
 assert(el('Views').children[0].classList.contains('liked'),'Accepted view keeps its check after leaving the queue')
 change('Group','Story');await pause()
 press('Votes',2)
 assert.match(el('Group')._html,/In review · 2/)
 change('Group','In review');await pause()
 press('Next');await pause()
 assert.equal(el('Who').value,'r27')
 change('Note','Draft still here');await pause()
 press('Prev');await pause()
 assert.equal(el('Who').value,'artist')
 press('Votes',1);await pause()
 assert.equal(el('Group').value,'All')
 change('Group','In review');await pause()
 assert.equal(el('Who').value,'r27')
 assert.equal(el('Note').value,'Draft still here')
 change('Note','');await pause();press('Votes',0)
 assert.equal(el('Group').value,'All')
 assert.match(el('Group')._html,/In review · 0/)
 assert(el('Queue').hidden)
 assert.equal(r.rounds.length,2)
 console.log('pass: In review filters latest changes, drafts and Revise, preserves pins, wraps, resumes and clears on approval')
}

async function likeShortcut(){
 const r=app(),{el,keydown,change,press}=r
 await r.open()
 const button=el('Votes').children[1],key='r27|Run|side'
 assert.equal(button['aria-keyshortcuts'],'L')
 for(const focus of ['input','textarea','select','editable'])assert(!keydown({},focus))
 for(const focus of ['button','summary','a','[role=button]'])assert(!keydown({key:' ',code:'Space'},focus))
 assert(!keydown({key:' ',code:'Space',composedPath:()=>[{matches:s=>s.includes('button')}]}))
 for(const flag of ['ctrlKey','altKey','metaKey','isComposing','defaultPrevented'])assert(!keydown({[flag]:true}))
 el('Dialog').showModal()
 assert(!keydown())
 el('Dialog').close()
 assert.deepEqual(r.disk,initial())
 assert(keydown())
 assert(keydown({repeat:true}))
 await pause()
 assert.equal(button['aria-pressed'],'true')
 assert.equal(r.disk.rigReview.record[key].vote,'Like')
 assert.equal(r.sent.filter(m=>m.reviews).length,1)
 assert(keydown({key:'L'}))
 assert(!r.disk.rigReview.record[key])
 change('Scrub',3)
 change('Note','Left sleeve')
 const before=clone(r.disk.rigReview.record[key])
 assert.equal(before.vote,'Revise')
 assert(!keydown({},'textarea'))
 assert(keydown())
 await pause()
 // An explicit vote supersedes the automatic Revise on the first keystroke.
 delete before.voteBeforeNote
 assert.deepEqual(r.disk.rigReview.record,{[key]:{...before,vote:'Like'}})
 press('Views',0);await pause()
 assert.equal(button['aria-pressed'],'false')
 assert.equal(r.rounds.length,0)
 r.api.leave()
 assert(!keydown())
 console.log('pass: L toggles the selected Like once, preserves pinned notes and ignores editing, dialogs and modifiers')
}
async function thumbnailVotes(){
 const r=app(),{el,press,change}=r
 await r.open()
 function marker(tile,liked,dot){
  assert.equal(tile.classList.contains('liked'),liked,tile.dataset.key+' check')
  assert.equal(tile.classList.contains('marked'),dot,tile.dataset.key+' dot')
  assert.equal(tile['aria-label'],tile.textContent+(liked?' · Liked':''))
 }
 const right=()=>el('Views').children[2]
 marker(right(),false,false)
 press('Votes',1)
 marker(right(),true,false)
 marker(el('Views').children[0],false,false)
 change('Scrub',1)
 change('Note','  ')
 marker(right(),true,false)
 change('Scrub',3)
 change('Note','  L')
 const selected=i=>el('Votes').children[i]['aria-pressed']==='true'
 const current=()=>r.disk.rigReview.record['r27|Run|side']
 assert(selected(2)&&!selected(1))
 assert.equal(current().vote,'Revise')
 assert.equal(current().frame,4)
 const id=current().draftId
 marker(right(),false,true)
 const resume=r.reload();await resume.open()
 assert.equal(resume.el('Votes').children[2]['aria-pressed'],'true')
 assert.equal(resume.el('Note').value,'  L')
 assert.equal(resume.el('Pin').children[0].textContent,'Frame 4')
 assert.equal(resume.rounds.length,0)
 resume.change('Note','')
 assert.equal(resume.el('Votes').children[1]['aria-pressed'],'true')
 assert.equal(resume.el('Submit').disabled,true)
 press('Votes',1)
 change('Note','Look here')
 assert(selected(1))
 assert.equal(current().draftId,id)
 marker(right(),true,false)
 press('Votes',1)
 marker(right(),false,true)
 change('Note','')
 marker(right(),false,false)
 press('Votes',1)
 press('Modes',1);await pause()
 marker(el('Stage').children[2],true,false)
 press('Modes',2);await pause()
 for(const cell of el('Stage').children)marker(cell,cell.dataset.key==='r27|Run|side',false)
 press('Modes',3);await pause()
 marker(right(),true,false)
 press('Views',0);await pause()
 const reopened=r.reload();await reopened.open()
 marker(reopened.el('Views').children[2],true,false)
 marker(reopened.el('Views').children[0],false,false)
 console.log('pass: Like check replaces the dot only on the voted thumbnail across layouts, vote changes and reload')
}

async function loadReviewParts(){
 const part='Graffiti Kid · Cast revision'
 const changes={}
 for(const view of ['side','Rear R','back','Rear L']){
  const key='artist-revision|Hop|'+view
  changes[key]={part,id:'artist',name:'Graffiti Kid',pose:'Hop',view,vote:view==='side'?'Revise':'',note:'Check grip',draftId:key}
 }
 const record={...changes,'r27|Talk|side':{part:'Broccoli · Ink',id:'r27',name:'Broccoli',pose:'Talk',view:'side',vote:'Revise'}}
 const rounds=[{id:'new',label:'New',status:'finished',record,changes}]
 const disk={...initial(),rigReview:{record}}
 for(const delayed of [false,true]){
  const prefs={'scribble.rig-review.v1':JSON.stringify({id:'artist',group:'In review',dir:4,act:'Hop'})}
  const r=app({disk,rounds,prefs,delayed,waitingForParts:true}),{el}=r
  await r.open()
  assert.equal(el('Clip').value,'artist-revision|Hop|back')
  r.api.receiveParts({cast:{[part]:{}}})
  if(delayed)r.deliver()
  await pause()
  assert.equal(el('Group').value,'In review')
  assert.match(el('Group')._html,/In review · 2/)
  assert.equal(el('Who').value,'artist')
  assert.equal(el('Clip').value,'artist-revision|Hop|back')
  assert.match(el('Clip')._html,/3\/4 · Hop · Back · Cast/)
  assert.equal(r.painted.at(-1).c.part,part)
  assert.deepEqual(r.reviews.rigReview.record,record)
  assert(!r.sent.some(m=>m.reviews||m.castRound==='submit'))
  // An actual removal must still retire these clips from the filter.
  r.api.receiveParts({cast:{}})
  await pause()
  assert.match(el('Group')._html,/In review · 1/)
  assert.equal(el('Who').value,'artist')
  assert(el('Queue').hidden)
 }
 // Typing while Parts loads must not put this note on the original rig.
 const prefs={'scribble.rig-review.v1':JSON.stringify({id:'artist',group:'In review',dir:2,act:'Hop'})}
 const draft=app({disk:clone(disk),rounds,prefs,waitingForParts:true})
 await draft.open()
 draft.change('Note','Watch the wrist')
 draft.api.receiveParts({cast:{[part]:{}}})
 await pause()
 assert.equal(draft.el('Note').value,'Watch the wrist')
 assert.equal(draft.reviews.rigReview.record['artist-revision|Hop|side'].note,'Watch the wrist')
 assert(!draft.reviews.rigReview.record['artist|Hop|side'])
 console.log('pass: saved revisions, selected Hop angle and review list survive either native load order')
}

async function previewSettings(){
 const prefs={'scribble.rig-review.v1':JSON.stringify({id:'r27',act:'Run',dir:7,runPreview:{bounce:21,speed:71,tilt:90}})}
 const library={cast:{'Graffiti Kid · Cast revision':{}}}
 const r=app({prefs,library}),{change,press,el}=r
 await r.open()
 const slider=k=>+el('Tune'+k).value
 assert.equal(slider('bounce'),21)
 change('Who','artist');await pause()
 assert.equal(slider('speed'),100)
 press('Modes',1);await pause() // All views
 change('Tunespeed',50)
 r.tick(100);r.tick(180);r.tick(260)
 const times=new Map(r.painted.map(({c,t})=>[c.dir,t]))
 assert.equal(times.get(7),0)
 for(const [i,t] of times)if(i!==7)assert.equal(t,1/12)
 change('Scrub',6)
 change('Tunebounce',0);change('Valuetilt','119')
 assert.equal(slider('tilt'),119)
 assert.equal(r.painted.at(-1).t,.5)
 assert.equal(r.painted.at(-1).c.bounce,0)
 press('Stage',1);await pause()
 assert.equal(slider('bounce'),100)
 change('Tunebounce',16)
 press('Stage',7);await pause()
 assert.equal(slider('bounce'),0)
 press('Modes',2);await pause() // All poses
 assert.equal(slider('tilt'),119)
 press('Actions',2);await pause()
 assert.equal(slider('tilt'),100)
 change('Tunetilt',65)
 press('Modes',3);await pause() // Compare
 assert.equal(slider('tilt'),65)
 change('Version','saved');await pause()
 assert.equal(slider('tilt'),100)
 change('Version','new');await pause()
 assert.equal(slider('tilt'),65)
 press('ResetTune')
 assert.equal(slider('tilt'),100)
 press('Actions',0);await pause()
 assert(el('Tune').hidden)
 press('Actions',3);await pause()
 assert.equal(slider('tilt'),119)
 change('Who','ghost');await pause()
 press('Actions',4);await pause()
 assert(!el('Tune').hidden)
 change('Tunetilt',122)
 const a=app({prefs,library});await a.open()
 assert.equal(+a.el('Tunetilt').value,122)
 a.change('Who','r27');await pause()
 a.press('Actions',3);await pause()
 assert.equal(+a.el('Tunebounce').value,21)
 assert.deepEqual(r.disk,initial())
 assert.equal(r.sent.filter(m=>m.reviews||m.castRound==='submit').length,0)
 // Each tile keeps its own time when pausing to tune and switching focus.
 const grid=app({prefs:{'scribble.rig-review.v1':JSON.stringify({id:'r27',act:'Wave',dir:2,layout:'All poses',previews:{'r27|Wave|side':{speed:50},'r27|Run|side':{speed:150}}})}})
 await grid.open()
 for(const t of [100,175,250,325,400,475,550,600])grid.tick(t)
 const timesOf=()=>new Map(grid.painted.filter(f=>f.c.dir===2).map(({c,t})=>[c.act,t]))
 const held=timesOf()
 assert.equal(held.get('Run'),.75)
 assert.equal(held.get('Wave'),.25)
 grid.press('Play')
 grid.change('Tunebounce',20)
 assert.deepEqual(timesOf(),held)
 grid.press('Stage',3);await pause()
 assert.equal(grid.el('Frame').textContent,'10 / 12')
 assert.deepEqual(timesOf(),held)
 console.log('pass: per-clip sliders, prior Broccoli settings, preview speeds, pinned frames, all layouts, revision isolation, Ghost Float and reset')
}

async function applyToAllPoses(){
 const key='scribble.rig-review.v1',scope='artist-revision|Walk|'
 const before={
  [scope+'front']:{speed:33},[scope+'side']:{speed:121,bounce:0},
  'artist|Walk|side':{speed:42},'artist-revision|Run|back':{tilt:73},'r27|Walk|front':{speed:94}
 }
 const library={cast:{'Graffiti Kid · Cast revision':{}}}
 const rigTuning=(part,act,dir)=>part==='Graffiti Kid · Cast revision'&&act==='Walk'&&dir===2?{tilt:145}:undefined
 const settings={id:'artist',act:'Walk',dir:2,speed:.5,reviewedMotion:true,previews:before}
 const expected={...before}
 for(const view of viewKeys)expected[scope+view]={speed:121,bounce:0,tilt:145}
 for(const layout of ['Solo','All views','All poses','Compare']){
  const prefs={[key]:JSON.stringify({...settings,layout})}
  const saved=()=>JSON.parse(prefs[key])
  const r=app({prefs,library,rigTuning}),{press,change,el}=r
  await r.open()
  change('Scrub',6)
  const frame=el('Frame').textContent
  r.painted.length=0
  press('ApplyTune')
  assert.deepEqual(saved().previews,expected)
  assert.equal(saved().speed,.5)
  assert.equal(el('Frame').textContent,frame)
  assert.equal(el('Applied').hidden,false)
  assert.equal(new Set(r.painted.map(({c})=>c.dir)).size,8)
  for(const {c,t} of r.painted){
   assert.equal(c.act,'Walk')
   assert.deepEqual([c.speed,c.bounce,c.tilt,t],[121,0,145,.5])
  }
  press(layout==='All views'?'Stage':'Views',0);await pause()
  press('UndoTune')
  assert.deepEqual(saved().previews,before)
  assert.equal(+el('Tunespeed').value,33)
  assert.equal(el('Applied').hidden,true)
  press(layout==='All views'?'Stage':'Views',2);await pause()
  press('ApplyTune')
  const reopened=app({prefs,library,rigTuning})
  await reopened.open()
  assert.deepEqual(saved().previews,expected)
  reopened.change('Tunebounce',87)
  assert.equal(saved().previews[scope+'front'].bounce,0)
  reopened.press('ResetTune')
  assert.equal(saved().previews[scope+'side'],undefined)
  assert.equal(saved().previews[scope+'back'].bounce,0)
  assert.deepEqual(r.disk,initial())
  assert(!r.sent.some(m=>m.reviews||m.castRound==='submit'))
 }
 const prefs={[key]:JSON.stringify(settings)}
 const r=app({prefs,library,rigTuning})
 await r.open()
 const snapshot=prefs[key]
 Object.defineProperty(prefs,key,{get:()=>snapshot,set(){throw Error('Storage full')}})
 r.press('ApplyTune')
 assert.equal(r.el('Applied').hidden,true)
 assert.match(r.notices.at(-1),/Could not save/)
 r.press('Views',0);await pause()
 assert.equal(+r.el('Tunespeed').value,33)
 console.log('pass: apply and undo all eight directions, partial settings, rig isolation, redraw, reopen, per-view reset and save failure')
}

async function followUp(){
 const make=async()=>{
  const r=app()
  await r.open()
  r.change('Note','First round');await pause()
  r.press('Submit');await pause()
  for(const view of [7,4,6,3]){
   r.press('Views',view);await pause()
   r.change('Note','New note '+view);await pause()
  }
  assert.equal(r.rounds.length,1)
  assert.equal(r.el('Submit').textContent,'Queue round · 4')
  assert(!r.el('Submit').disabled)
  return r
 }
 const a=await make()
 a.finish(true);await pause()
 assert.equal(a.rounds.length,1,'never send without a click')
 assert.equal(a.el('Submit').textContent,'Submit round · 4')
 const r=await make()
 r.press('Submit');r.press('Submit')
 assert.equal(r.rounds.length,1)
 assert.equal(r.el('Submit').textContent,'Queued · 4')
 assert(!r.el('CancelQueue').hidden)
 r.press('CancelQueue')
 assert(!r.el('Submit').disabled)
 r.press('Submit')
 r.api.leave()
 const again=r.reload()
 await again.open()
 assert.equal(again.el('Submit').textContent,'Queued · 4')
 again.api.leave()
 again.finish(true);await pause()
 assert.equal(again.rounds.length,2)
 assert.equal(Object.keys(again.rounds[1].changes).length,4)
 assert.equal(again.rounds[1].status,'running')
 again.finish(true)
 const finished=again.reload()
 await finished.open()
 assert(finished.el('Submit').disabled)
 assert.equal(finished.rounds.length,2)
 const edited=await make()
 edited.press('Submit')
 edited.change('Note','Still typing');await pause()
 assert(!edited.el('Submit').disabled)
 assert.match(edited.el('Notice').textContent,/changed/)
 edited.finish(true);await pause()
 assert.equal(edited.rounds.length,1)
 assert.equal(edited.el('Note').value,'Still typing')
 const voted=await make()
 voted.press('Submit')
 voted.press('Views',2);await pause()
 voted.press('Votes',1)
 voted.finish(true);await pause()
 assert.equal(voted.rounds.length,2,'wait for an unrelated vote to finish saving')
 assert.equal(Object.keys(voted.rounds[1].changes).length,4)
 const failed=await make()
 failed.press('Submit')
 failed.finish(false);await pause()
 assert.equal(failed.rounds.length,1)
 assert.equal(failed.el('Submit').textContent,'Retry round · 5')
 assert.equal(failed.el('Note').value,'New note 3')
 const bad=await make()
 bad.setSave(false)
 bad.change('Note','Wait for disk');await pause()
 assert(bad.el('Submit').disabled)
 bad.finish(true)
 assert.equal(bad.rounds.length,1)
 console.log('pass: queue four saved drafts, cancel, reload, leave, send once on success, edit, save failure and retry')
}

async function animationFeedback(){
 // Keep the review workflow together. Guard pending Parts edits.
 const sent=[],shadow={querySelectorAll:()=>[]},window={publishCast(){},flushPartsForUpdate:async()=>false,
  webkit:{messageHandlers:{studio:{postMessage:m=>sent.push(m)}}}}
 require('node:vm').runInNewContext(fs.readFileSync('Mac/navigation.js','utf8'),{
  window,location:{pathname:'/Character%20Parts.html'},msg(){},
  document:{body:{prepend(){},style:{}},createElement:()=>({attachShadow:()=>shadow})}
 })
 const rail=[...shadow.innerHTML.matchAll(/<\/svg>([^<]+)<\/button>/g)].map(m=>m[1])
 assert.match(shadow.innerHTML,/<small>CREATE<\/small>.*>Characters<\/button>.*>Asset Library<\/button>/)
 assert.match(shadow.innerHTML,/<small>REVIEW<\/small>.*>Animation Review<\/button>.*>Feedback Inbox<\/button>.*<small>STORY<\/small>/)
 assert(!rail.some(name=>['Rig Review','Cast Review','Hands & Feet'].includes(name)))
 await window.navigateLab('Animation Review')
 assert.equal(sent.length,0)
 window.flushPartsForUpdate=async()=>true
 await window.navigateLab('Animation Review')
 assert.equal(sent[0].page,'Animation Review')

 // Deliberately use the exact same clip key in both reviewers.
 const clip='mountain|Walk|side',part='Mountain · Ink'
 const prefs={'scribble.animation-review.v1':JSON.stringify({id:'mountain',act:'Walk',dir:2})}
 const rig=app({prefs})
 await rig.open()
 rig.change('Who','mountain');await pause()
 rig.press('Actions',rigActions.indexOf('Walk'));await pause()
 rig.change('Note','Saved 2D note');await pause()
 rig.api.leave()
 const saved=clone(rig.disk.rigReview),settings=prefs['scribble.rig-review.v1']
 assert.equal(saved.record[clip].note,'Saved 2D note')
 const a=app({animation:true,disk:rig.disk,prefs})
 a.api.select(part)
 await a.open()
 assert.equal(a.el('Name').textContent,'Mountain Guy')
 assert.equal(a.el('Context').textContent,'Walk · Right')
 assert.equal(a.el('Note').value,'')
 a.change('Group','Opening cast');await pause()
 assert.equal(a.el('Remaining').textContent,'Next unrated · 24')
 a.press('Votes',2);await pause()
 assert(a.el('Note').focused&&!a.el('Hint').hidden)
 assert(a.el('Submit').disabled)
 assert.equal(a.el('Remaining').textContent,'Next unrated · 23')
 a.press('Remaining');await pause()
 assert.equal(a.el('Context').textContent,'Walk · Rear R')
 a.press('Views',2);await pause()
 a.press('Votes',2);await pause()
 assert.equal(a.el('Loading').textContent,'')
 assert(a.painted.some(frame=>frame.act==='Walk'&&frame.angle===Math.PI/2))
 a.change('Scrub',2)
 a.change('Note','3D foot should land here');await pause()
 const entry=a.disk.animationReview.record[clip]
 assert.equal(entry.vote,'Revise')
 assert(a.el('Hint').hidden)
 assert.equal(entry.frame,3)
 a.paste();await pause()
 assert(a.images[a.disk.animationReview.record[clip].reference])
 a.press('Views',0);await pause()
 assert.equal(a.el('Note').value,'')
 assert(a.keydown());await pause()
 assert.equal(a.disk.animationReview.record['mountain|Walk|front'].vote,'Like')
 a.press('Views',2);await pause()
 assert.equal(a.el('Note').value,'3D foot should land here')
 a.press('Submit');await pause()
 assert.equal(a.sent.filter(m=>m.animationRound==='submit').length,1)
 assert(!a.sent.some(m=>m.rig||m.castRound==='submit'))
 assert.equal(a.rounds[0].changes[clip].note,entry.note)
 assert(a.images[a.rounds[0].changes[clip].reference])
 assert.equal(a.el('Note').value,'')
 assert(a.el('Previous').textContent.includes(entry.note))
 a.api.leave()
 assert.deepEqual(a.disk.rigReview,saved)
 assert.equal(prefs['scribble.rig-review.v1'],settings)
 const again=app({disk:a.disk,prefs})
 await again.open()
 assert.equal(again.el('Note').value,'Saved 2D note')
 again.api.leave()
 console.log('pass: Animation Review navigation, Parts save guard, pinned feedback, Like, submit, 2D notes and preferences isolated')
}

async function characterPerformances(){
 const a=app({animation:true}),sheet=JSON.parse(fs.readFileSync('Mac/character-performances.json','utf8'))
 await a.open()
 a.change('Who','mountain');await pause()
 assert.deepEqual(a.el('Stories').children.map(b=>b.textContent),sheet.mountain.map(c=>c[0]))
 a.press('Stories',1);await pause()
 assert(a.el('Tune').hidden)
 assert(a.el('Edit').hidden)
 assert.equal(a.el('StoryHint').textContent,sheet.mountain[1][1])
 assert(a.painted.some(frame=>frame.act==='Story2'))
 a.press('Modes',2);await pause()
 assert.equal(a.el('Stage').children.length,5)
 a.change('Who','ghost');await pause()
 assert.equal(a.el('StoryHint').textContent,sheet.ghost[1][1])
 a.press('Actions',rigActions.indexOf('Walk'));await pause()
 assert(!a.el('Edit').hidden)
 assert(!a.el('Tune').hidden)
 assert.equal(a.el('Stage').children.length,rigActionsFor('Ghost · Ink').filter(a=>!['Hop','Wave'].includes(a)).length)
 a.api.leave()
 console.log('pass: five named performances, changing cast, classic poses and tuning isolation')
}
check().then(followUp).then(pins).then(versioncheck).then(reviewFilter).then(likeShortcut).then(thumbnailVotes).then(loadReviewParts).then(previewSettings).then(applyToAllPoses).then(animationFeedback).then(characterPerformances).catch(err=>{console.error(err);process.exitCode=1})
