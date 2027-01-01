// Run against the packaged player. Test saved-scene migrations and the guided approach.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const game=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
function part(a,b){
 const i=game.indexOf(a),j=game.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return game.slice(i,j)
}
const {dialogueBook,upgradeOpening}=vm.runInNewContext(part('const dialogueBook=','const pigeonAtlas=')+';({dialogueBook,upgradeOpening})')
const saved={openingArchive:{},dialogue:{jump:[{speaker:'Pigeon',button:'wait',hint:'',text:'Now jump on it!'}]}}
upgradeOpening(saved)
assert.equal(saved.dialogue.jump[0].text,'Now jump on the gum!')
assert.equal(saved.dialogue.jump[0].hint,'')
assert.equal(saved.dealArchive.jump[0].text,'Now jump on it!')
assert.equal(dialogueBook.wire.cards.at(-1).label,'Deal!')
const other={dialogue:{jump:[{...saved.dialogue.jump[0],text:'My own jump'}],wire:structuredClone(dialogueBook.wire.cards)}}
other.dialogue.wire[0].text='My own greeting'
const before=JSON.stringify(other)
upgradeOpening(other)
assert.equal(JSON.stringify(other),before)
for(const hz of [20,30,60,120])for(const jumpAt of [2.05,1.3,.42,0]){
 const I={firstGum:{x:0,z:0},mark:{visible:true}},P={x:0,z:4.1,grounded:true},inp={J:false}
 const context={I,P,inp,G:{},B:{},JUMP_V:Math.sqrt(2*6.9*.8),GRAVITY:6.9,attentionArrow:()=>I.mark,play:(k,done,values,onWait)=>onWait()}
 vm.runInNewContext(part('function task(id,done,fn)','// Save the pickup immediately')+';controls()',context)
 const dt=1/hz
 while(!I.task.done())P.z-=1.65*dt
 assert(P.z>1.95&&I.allow.F)
 I.task.fn()
 assert(I.allow.F&&I.allow.J)
 for(let i=0;i<hz*3&&P.z>jumpAt;i++)P.z-=I.lessonStride(1.65*dt,dt)
 if(!jumpAt)assert(Math.abs(P.z-.12)<1e-6)
 inp.J=true
 const first=I.lessonStride(jumpAt?1.65*dt:0,dt)
 if(jumpAt)assert(first>0)
 P.z-=first
 P.grounded=inp.J=false
 for(let i=1;i<Math.floor(.94*hz);i++)P.z-=I.lessonStride(0,dt)
 assert(P.z>=.119&&P.z<.45)
}
console.log('Pigeon · saved hint, custom edits, moving cue, carried jump and end stop passed at 20–120 Hz')
