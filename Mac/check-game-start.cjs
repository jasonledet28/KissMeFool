// Exercise the actual bridge and decode queue without touching the player save.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const runtime=read('Mac/runtime.js'),motion=read('Mac/live-motion.js'),editor=read('Mac/editor.js')
function cut(src,start,end){
 const i=src.indexOf(start),j=src.indexOf(end,i+1)
 assert(i>=0&&j>i)
 return src.slice(i,j)
}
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
 input.play.liveRigs.A.custom.mouth.url='broken'
 await assert.rejects(begin(input),/bad drawing/)
 console.log('Game startup passed • opening actors, deferred art, decode limit, shared drawings, launch isolation and failures')
}
test().catch(e=>{console.error(e);process.exitCode=1})
