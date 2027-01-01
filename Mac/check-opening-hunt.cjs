// Run against the packaged playtest. Optional stdin argument "-" accepts a copy
// of a saved dialogue dictionary. Never reads or writes the player's storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const game=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
for(const m of game.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(m[1])
function slice(a,b){
 const start=game.indexOf(a),end=game.indexOf(b,start+1)
 assert(start>=0&&end>start,a)
 return game.slice(start,end)
}
const logic=vm.runInNewContext(slice('const dialogueBook=','const pigeonAtlas=')+
 '\n;({dialogueCards,upgradeGumLesson,upgradeTreehouseWelcome,upgradeOpening})')
const scene={dialogue:process.argv[3]==='-'?JSON.parse(fs.readFileSync(0,'utf8')):{}}
function upgrade(){
 logic.upgradeGumLesson(scene)
 logic.upgradeTreehouseWelcome(scene)
 logic.upgradeOpening(scene)
}
upgrade()
const cards=k=>logic.dialogueCards(k,scene.dialogue)
assert.equal(cards('wire').at(-1).label,'Deal!')
assert.equal(cards('hunt').length,2)
const lesson=['walk','jump','hunt'].flatMap(cards)
assert.deepEqual(lesson.map(c=>c.text),[
 'My nest is falling apart! I need some gum to patch it up.',
 'See that gum? Walk over to it…',
 'Now jump on the gum!',
 'Perfect! Bring me nine more. I’ll be at the nest!',
 'Maybe now I can sit in my nest without falling through.'
])
assert.deepEqual(lesson.map(c=>c.button),['next','wait','wait','next','check'])
assert.match(cards('tree')[0].text,/fixed my place/i)
assert(!scene.dialogue.coins)
for(const id of ['walk','jump'])assert.equal(cards(id).at(-1).button,'wait')
for(const [id,archived] of Object.entries({...scene.openingArchive,...scene.nestLessonArchive})){
 const custom=structuredClone(archived)
 custom[0].text+='!'
 const other={dialogue:{[id]:custom}}
 logic.upgradeOpening(other)
 assert.equal(other.dialogue[id],custom)
}
const before=JSON.stringify(scene)
upgrade()
assert.equal(JSON.stringify(scene),before)
const spots=vm.runInNewContext(slice('const SPOTS=[','const trailIds=')+';SPOTS',
 {W:{x:-74},laneZ:4,oppositeZ:-4,AVE:[-109.4,-19.7,70],SW_OFF_A:5.675,PARK_X0:92.85})
assert.equal(new Set(spots.map(s=>s[2])).size,18)
const sorted=spots.slice().sort((a,b)=>a[0]-b[0])
for(const route of [sorted.filter(s=>s[1]>0),sorted.filter(s=>s[1]<0),sorted.filter((_,i)=>i%2)]){
 assert.equal(route.length,9)
 let returns=0
 const I={stage:'gum',got:[],first:true,gum:sorted.map(([x,z,i])=>({x,z,i,m:{parent:true}}))}
 const P={}
 vm.runInNewContext('let launchGum=null,missPulse=null;'+slice('const takeoffRadius=.45','function gumFrame(dt)'),
 {I,P,N_GUM:10,gumN:()=>1+I.got.length,save(){},collectGum(){},clearMounds(){},markNestCircle(){returns++}})
 for(const [x,z,id] of route){
   Object.assign(P,{x,z})
   I.startGumJump()
   I.landOnGum()
   assert.equal(I.got.at(-1),id)
 }
 assert.equal(returns,1)
 assert.equal(I.gum.length,9)
}
for(const stage of ['none','home','tips','invite']){
 const ST={stage},seen=[]
 const sim={ST,INTRO:{dialogue:scene.dialogue},save(){},ui:()=>({play(id,done){seen.push(id);done()}}),inHome:()=>true}
 ST.welcomeBird=()=>{}
 vm.runInNewContext(slice('let welcoming=false;','let homeT=0;')+';homeScene()',sim)
 assert.equal(ST.stage,'invited')
 assert.deepEqual(seen,['none','home'].includes(stage)?['home','giftInvite']:['giftInvite'])
}
console.log('Opening passed. Script syntax, saved lines, both sidewalks, mixed route, single return and welcome resumes.',Object.keys(scene.openingArchive||{}))
