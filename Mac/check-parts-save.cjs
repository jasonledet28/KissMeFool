// Simulate an editor switch and overlapping writes without touching a local rig.
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('Character Parts.html','utf8')
const src=html.slice(html.indexOf('function rememberPart('),html.indexOf("addEventListener('pagehide'"))
const fields={expression:{value:'Walk'},motion:{},saveState:{}}
const queue=[]
const db={transaction(){
 const tx={objectStore:()=>({put(s,key){assert.equal(key,'last');tx.snapshot=structuredClone(s)}})}
 queue.push(tx)
 return tx
}}
const state={cast:{Alien:{front:[],side:[{id:'shoulder_left',x:222}]},Bea:{front:[]}},name:'Alien',view:'side',lastPose:'Base'}
const boot=Function('S','db','$',`
 let sel,working,timer
 const character=()=>S.cast[S.name],action=()=>$('expression').value,rigActions=['Walk','Rest','Wave']
 function choose(){sel??='head'}
 ${src}
 return {save,flush,restorePart,select:id=>sel=id,current:()=>[S.name,S.view,action(),sel]}
`)
async function test(){
 const start=s=>boot(s,db,k=>fields[k])
 let editor=start(state)
 editor.restorePart('Alien')
 assert.deepEqual(editor.current(),['Alien','side','Base','head'])
 fields.expression.value='Wave'
 editor.select('shoulder_left')
 editor.save()
 const stale=editor.flush()
 state.cast.Alien.side[0].x=233
 editor.save()
 queue.shift().oncomplete()
 assert.equal(await stale,false)
 assert.equal(fields.saveState.textContent,'Saving…')
 editor.restorePart('Bea')
 fields.expression.value='Rest'
 editor.save()
 const pending=editor.flush(),tx=queue.shift()
 tx.oncomplete()
 assert.equal(await pending,true)
 assert.equal(fields.saveState.textContent,'Saved locally')
 editor=start(tx.snapshot)
 editor.restorePart('Bea')
 editor.restorePart('Alien')
 assert.deepEqual(editor.current(),['Alien','side','Wave','shoulder_left'])
 assert.equal(tx.snapshot.cast.Alien.side[0].x,233)
 editor.save()
 const aborted=editor.flush()
 queue.shift().onabort()
 assert.equal(await aborted,false)
 assert.match(fields.saveState.textContent,/failed/)
 console.log('Parts save, delayed writes, failed writes and per-character resume passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
