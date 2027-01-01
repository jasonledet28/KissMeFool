// Exercise the UI Guide clock without relying on the browser's frame rate.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const design=read('design.js').replace('/*BUTTONS*/',read('game-buttons.js')).replace('/*DRAWING*/',read('surfaces.js'))
if(process.argv[2]){
 const html=fs.readFileSync(process.argv[2],'utf8')
 assert(html.includes(design),'Stale speech settings or clock')
}
let now=0,serial=0
const pending=new Map()
function schedule(fn,delay){
 pending.set(++serial,{at:now+delay,fn})
 return serial
}
function advance(ms){
 const end=now+ms
 while(pending.size){
  const [id,{at,fn}]=[...pending].sort((a,b)=>a[1].at-b[1].at)[0]
  if(at>end)break
  pending.delete(id);now=at;fn()
 }
 now=end
}
const doc={createElement:()=>({style:{}})}
const guide=Function('document','setTimeout','clearTimeout',design+';return labDesign')(doc,schedule,id=>pending.delete(id))
const line={replaceChildren(...letters){this.letters=letters}}
const visible=()=>line.letters.filter(l=>l.style.visibility!=='hidden').map(l=>l.textContent).join('')
const buttons=[{style:{}},{style:{}}]
const ready=on=>buttons.forEach(b=>{
 assert.equal(b.disabled,!on)
 assert.equal(b.style.visibility,on?'':'hidden')
})
assert.equal(guide.typeDelay,75)
let spoken=0
guide.typeSpeech(line,'A,é👟!',{buttons,onLetter(){spoken++}})
for(const expected of ['A','A,','A,é','A,é👟','A,é👟!']){
 assert.equal(visible(),expected)
 ready(false)
 if(spoken<5)advance(75)
}
advance(249);ready(false);advance(1);ready(true)
const street=guide.typeSpeech(line,'Wanna play?',{buttons,lead:260,onLetter(){spoken++}})
advance(259);assert.equal(visible(),'');ready(false)
advance(1);assert.equal(visible(),'W')
street.finish();assert.equal(visible(),'Wanna play?');assert.equal(spoken,6)
advance(125);street.finish();advance(124);ready(false)
street.cancel()
const reply=guide.typeSpeech(line,'OK',{buttons,delay:40})
advance(1);ready(false);advance(38);assert.equal(visible(),'O')
advance(1);assert.equal(visible(),'OK')
advance(249);ready(false);advance(1);ready(true)
reply.cancel()
let count=0
guide.typeSpeech(line,'Go',{onFinish(){count++}})
advance(75);assert.equal(count,1);assert.equal(pending.size,0)
console.log('Speech passed: 75 ms letters, punctuation, emoji, 250 ms action delay, simultaneous choices, skip, replacement, custom timing and automatic finish.')
