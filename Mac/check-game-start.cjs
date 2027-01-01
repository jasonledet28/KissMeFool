// Exercise the actual bridge and decode queue without touching the player save.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const runtime=read('Mac/runtime.js'),motion=read('Mac/live-motion.js'),editor=read('Mac/editor.js')
function cut(src,start,end){
 const i=src.indexOf(start),j=src.indexOf(end,i+1)
 assert(i>=0&&j>i)
 return src.slice(i,j)
}
// A checkpoint or quick start changes the cast, never the default shoes.
const launch=Function('window','data',cut(runtime," const opening=data.mode==='wire'",' window.gameSound.configure(data)'))
const game={makeOpeningCast:()=>({sync(active){assert.equal(active,false)}})}
for(const [data,story] of [
 [{mode:'wire'},true],[{mode:'scene',activity:'wire.collect'},true],
 [{mode:'scene',activity:'bloom1.cross'},true],[{mode:'scene',activity:'rat1'},false],
 [{mode:'scene',streetPreview:true},false],[{mode:'scene',lineup:{}},false],
 ...['scene','tricks','water','cinema','arcade','soda209','example'].map(mode=>[{mode},false])
]){
 launch(game,data)
 assert.equal(game.openingCast?.includeCast,story,JSON.stringify(data))
}
game.studySync=()=>{}
launch(game,{mode:'wire'})
assert.equal(game.openingCast,null)
let active=0,peak=0,count=0
class FakeImage{
 async decode(){
  count++;peak=Math.max(peak,++active)
  await new Promise(r=>setImmediate(r))
  active--
  if(this.src==='broken')throw Error('bad drawing')
 }
}
const bridge={webkit:{messageHandlers:{studio:{postMessage(body){assert.equal(typeof body.play.liveRigs,'string');bridge.play=body.play}}}}}
const begin=Function('window','Image',cut(editor,'const send=body=>','\n}')+'\n}\n'+
 cut(motion,'async function loadLiveImages','// A single, reusable')+
 'return async input=>{send(input);const data=window.play;'+
 cut(runtime," if(typeof data.liveRigs==='string')",' startResidents(data,liveImages)')+'return liveImages}')(
 bridge,FakeImage)
const rig=name=>({stock:Object.fromEntries(Array.from({length:70},(_,i)=>[i,{url:name+i}])),custom:{mouth:{url:'shared',talk:{url:'speaking'}}}})
async function test(){
 const liveRigs={M:rig('M'),G:rig('G'),A:rig('A'),B:rig('B')}
 const input={play:{liveRigs,actors:[{part:'A'}],mode:'wire',neighborhoodCast:{ghost:'G',mountain:'M'}}}
 const images=await begin(input)
 assert.equal(input.play.liveRigs,liveRigs)
 assert.equal(count,212)
 assert.equal(peak,12)
 assert(images.ready('G')&&images.ready('M')&&images.ready('A'))
 assert(!images.has('B0')&&images.has('speaking'))
 assert(!images.ready('B')&&!images.ready('B'))
 for(let i=0;i<10&&!images.ready('B');i++)await new Promise(r=>setImmediate(r))
 assert(images.ready('B')&&images.has('B69'))
 assert.equal(count,282)
 input.play.mode='scene'
 const scene=await begin(input)
 assert.equal(scene.size,72)
 const model={views:{front:[{k:'face'}]},stock:{face:{url:'front',talk:{url:'voice'}},back:{url:'rear'}},custom:{}}
 bridge.openingCast={roles:{B:'r1'},modelParts:['B','B']}
 const warmed=await begin({play:{actors:[],liveRigs:{B:model}}})
 assert(warmed.modelReady('B')&&warmed.has('front')&&warmed.has('voice')&&!warmed.has('rear'))
 model.stock.face.url='edited'
 const edited=await begin({play:{actors:[],liveRigs:{B:model}}})
 assert(edited.has('edited')&&!edited.has('front')&&warmed.has('front'))
 delete bridge.openingCast
 input.play.liveRigs.A.custom.mouth.url='broken'
 await assert.rejects(begin(input),/bad drawing/)
 console.log('Game startup passed • opening actors, deferred art, decode limit, shared drawings, launch isolation and failures')
}
test().catch(e=>{console.error(e);process.exitCode=1})
