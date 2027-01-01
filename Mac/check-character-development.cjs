// Run against the packaged Mac resources after building.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const file=name=>fs.readFileSync(path.join(process.argv[2],name),'utf8')
const profiles=require('./character-profiles.json')
const editor=file('editor.js'),nav=file('navigation.js')
assert(editor.includes("if(page==='Character Development')"))
assert(file('character-development.css').includes('#development'))
const start=editor.indexOf('const characterDevelopment=(()=>{')
assert(start>=0)
const area={},buttons=profiles.map(p=>({dataset:{profile:p.id},setAttribute(k,v){this[k]=v}}))
const article={},rail={querySelector:()=>buttons.find(b=>b['aria-pressed'])},panel={querySelectorAll:()=>buttons,querySelector:name=>name==='nav'?rail:article}
const image={},requests=[]
const castIndex=JSON.parse(editor.match(/^const castIndex=(.*);$/m)[1])
const expectedParts={mountain:'Mountain · Ink',ghost:'Ghost · Ink',b0:'Crown Goose · Ink',cop:'Coffee Cop · Ink',bloom:'Mrs. Bloom · Ink',artist:'Graffiti Kid · Ink'}
assert.equal(new Set(profiles.map(p=>p.id)).size,profiles.length,'Duplicate profile')
for(const [id,part] of Object.entries(expectedParts)){
 assert.equal(castIndex[part]?.castId,id)
 assert(profiles.some(p=>p.id===id),'Missing profile '+id)
}
const ids=Object.values(castIndex).map(p=>p.castId).filter(Boolean)
assert.deepEqual(profiles.map(p=>p.id).sort(),[...new Set(ids)].sort(),'One profile per cast identity')
const revision='Graffiti Kid · Cast revision'
let hasRevision=true
const viewsFor=part=>part!==revision||hasRevision
const placementRig=vm.runInNewContext(editor.slice(editor.indexOf('function placementRig('),editor.indexOf('function packLiveRig('))+'\nplacementRig',{viewsFor,rigActionsFor:()=>['Rest']})
const rigReview={portrait:async part=>{requests.push(part);return 'stand'}}
let cleared=false
const controls={devFeedback:{replaceChildren(){cleared=true}}},prefs=new Map()
const localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}
const get=id=>id==='developmentPortrait'?image:id==='development'?panel:(controls[id]??={value:''})
let bound
const createReviewRounds=()=>({get:()=>({})})
const createReviewUI=()=>({bindStudy(context){bound=context;return ()=>{bound=null}}})
const feature=vm.runInNewContext(editor.slice(start,editor.indexOf('\n})()',start)+5)+'\ncharacterDevelopment',
 {area,get,localStorage,createReviewRounds,createReviewUI,dispose3:()=>{},castIndex,placementRig,viewsFor,rigReview,receivedRigLibrary:true,esc:s=>s,window:{scrollTo(){}}})
feature.open()
for(const p of profiles){
 const button=buttons.find(b=>b.dataset.profile===p.id)
 assert(area.innerHTML.includes('data-profile="'+p.id+'">'+p.name+'</button>'))
 const before=requests.length
 rail.onclick({target:button})
 assert.equal(bound.row.id,p.id)
 assert.equal(bound.row.name,p.name)
 assert.equal(requests.length,before+1,p.name+' portrait missing')
 assert.equal(button['aria-pressed'],true)
 assert.equal(requests.at(-1),p.id==='artist'?revision:Object.keys(castIndex).find(key=>castIndex[key].castId===p.id))
 if(p.id==='artist'){
  hasRevision=false
  feature.portrait()
  assert.equal(requests.at(-1),'Graffiti Kid · Ink')
  hasRevision=true
 }
 assert.equal(buttons.filter(b=>b['aria-pressed']).length,1)
 for(const text of [p.name,p.status,p.summary,p.title,...p.story,...p.traits,...p.relationships,...p.gestures,...p.lines.map(l=>l.text),p.moment]){
  assert(text&&article.innerHTML.includes(text),p.name+' missing '+text)
 }
}
const search=get('devSearch'),group=get('devGroup')
search.value='brothers';search.oninput()
assert.deepEqual(buttons.filter(b=>!b.hidden).map(b=>b.dataset.profile),['hoops','pip','nico','ace'])
assert.equal(get('devRemaining').textContent,'Next unrated · 4')
get('devRemaining').onclick()
assert.equal(bound.row.id,'pip')
assert.equal(search.value,'brothers')
search.value='gHost';search.oninput()
assert.equal(bound.row.id,'ghost')
get('devNext').onclick()
assert.equal(bound.row.id,'r62')
get('devPrev').onclick()
assert.equal(bound.row.id,'ghost')
search.value='zzz000';search.oninput()
assert(cleared&&get('devContent').hidden&&get('devNext').disabled)
assert(get('devRemaining').disabled)
search.value='';group.value='Birds';group.onchange()
assert.equal(bound.row.id,'capbird')
bound.step(-1)
assert.equal(bound.row.id,'b19')
bound.select('mountain')
assert.equal(group.value,'')
assert.equal(bound.row.id,'mountain')
get('devRemaining').onclick()
assert.equal(bound.row.id,'ghost')
feature.open()
assert.equal(bound.row.id,'ghost')
const messages=[],shadow={querySelectorAll:()=>[]}
const win={webkit:{messageHandlers:{studio:{postMessage:m=>messages.push(m)}}},flushPartsForUpdate:async()=>false,publishCast(){}}
vm.runInNewContext(nav,{location:{pathname:'/Character%20Parts.html'},document:{createElement:()=>({attachShadow:()=>shadow}),body:{prepend(){},style:{}}},window:win,msg(){}})
const name='Character Development'
assert.equal(shadow.innerHTML.split('>'+name+'</button>').length,2)
assert.match(shadow.innerHTML,/<small>STORY<\/small>.*Character Development.*Dialogue.*<small>DESIGN<\/small>/)
;(async()=>{
 await win.navigateLab(name)
 assert.equal(messages.length,0)
 win.flushPartsForUpdate=async()=>true
 await win.navigateLab(name)
 assert.equal(messages[0].page,name)
 console.log('Character Development · '+profiles.length+' packaged profiles and safe Parts navigation passed')
})().catch(e=>{console.error(e);process.exitCode=1})
