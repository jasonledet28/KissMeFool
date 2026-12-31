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
const article={},rail={},panel={querySelectorAll:()=>buttons,querySelector:name=>name==='nav'?rail:article}
const image={},requests=[]
const castIndex={'Crown Goose · Ink':{castId:'b0'},'Coffee Cop · Ink':{castId:'cop'},'Mrs. Bloom · Ink':{castId:'bloom'},'Graffiti Kid · Ink':{castId:'artist'}}
const revision='Graffiti Kid · Cast revision'
let hasRevision=true
const viewsFor=part=>part!==revision||hasRevision
const placementRig=vm.runInNewContext(editor.slice(editor.indexOf('function placementRig('),editor.indexOf('function packLiveRig('))+'\nplacementRig',{viewsFor,rigActionsFor:()=>['Rest']})
const rigReview={portrait:async part=>{requests.push(part);return 'stand'}}
const get=id=>id==='developmentPortrait'?image:id==='development'?panel:id==='developmentStyle'?{}:null
const feature=vm.runInNewContext(editor.slice(start,editor.indexOf('\n})()',start)+5)+'\ncharacterDevelopment',
 {area,get,castIndex,placementRig,viewsFor,rigReview,receivedRigLibrary:true,esc:s=>s,window:{scrollTo(){}}})
feature.open()
for(const p of profiles){
 rail.onclick({target:buttons.find(b=>b.dataset.profile===p.id)})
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
const messages=[],shadow={querySelectorAll:()=>[]}
const win={webkit:{messageHandlers:{studio:{postMessage:m=>messages.push(m)}}},flushPartsForUpdate:async()=>false,publishCast(){}}
vm.runInNewContext(nav,{location:{pathname:'/Character%20Parts.html'},document:{createElement:()=>({attachShadow:()=>shadow}),body:{prepend(){},style:{}}},window:win,msg(){}})
const name='Character Development'
assert.equal(shadow.innerHTML.split('>'+name+'</button>').length,2)
assert.match(shadow.innerHTML,/STORY & FX.*Character Development.*Dialogue/)
;(async()=>{
 await win.navigateLab(name)
 assert.equal(messages.length,0)
 win.flushPartsForUpdate=async()=>true
 await win.navigateLab(name)
 assert.equal(messages[0].page,name)
 console.log('Character Development · '+profiles.length+' packaged profiles and safe Parts navigation passed')
})().catch(e=>{console.error(e);process.exitCode=1})
