// Simulate an editor switch and overlapping writes without touching a local rig.
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('Character Parts.html','utf8')
const src=html.slice(html.indexOf('function rememberPart('),html.indexOf("addEventListener('pagehide'"))
const actionRules=html.slice(html.indexOf('const rigActions='),html.indexOf('// Change the center of rotation'))
function menu(){
 const options=new Map()
 return {value:'Walk',options,querySelector(s){return options.get(s.split('"')[1])},
  insertBefore(option){options.set(option.value,option);option.remove=()=>options.delete(option.value)}}
}
const fields={expression:menu(),motion:menu(),saveState:{}}
const queue=[]
const db={transaction(){
 const tx={objectStore:()=>({put(s,key){assert.equal(key,'last');tx.snapshot=structuredClone(s)}})}
 queue.push(tx)
 return tx
}}
const state={cast:{Alien:{front:[],side:[{id:'shoulder_left',x:222}]},Bea:{front:[]}},name:'Alien',view:'side',lastPose:'Base'}
const boot=Function('S','db','$',`
 let sel,working,timer
 const character=()=>S.cast[S.name],action=()=>$('expression').value
 ${actionRules}
 class Option{constructor(text,value){this.value=value}}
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
 // Switching from Animate must change the visible pose without replacing the rig.
 const catalog=fs.readFileSync('Mac/catalog.js','utf8')
 const animation=fs.readFileSync('Animation-Lab.html','utf8')
 const mode=Function('library',`
  const window={},C={},catalogState={people:{}},castIndex={},castAliases={},isOriginal=()=>false
  let rest,setupPose,mode,shared,guide,compareOriginal
  ${actionRules}
  const partActions=rigActions
  ${animation.split('<script>')[1].split('\n')[0]}
  ${animation.match(/const rigClips=.*/)[0]}
  function action(act,pose){C.act=act;rest=!!pose;setupPose=pose}
  ${catalog.slice(catalog.indexOf('function animationTarget('),catalog.indexOf('window.characterRecipe='))}
  return {C,openAnimation,context:window.rigModeContext,viewKeys,partActions}
 `)(tx.snapshot)
 mode.openAnimation('Alien')
 assert.deepEqual(mode.context(),{name:'Alien',view:'side',pose:'Wave'})
 for(const view of mode.viewKeys)for(const pose of ['Base',...mode.partActions]){
  mode.openAnimation('Alien',{view,pose})
  assert.deepEqual(mode.context(),{name:'Alien',view,pose:pose==='Float'?'Walk':pose})
 }
 for(const name of ['Ghost · Ink','Ghost Mouse · Ink']){
  tx.snapshot.cast[name]={front:[]}
  mode.openAnimation(name,{view:'front',pose:'Float'})
  assert.deepEqual(mode.context(),{name,view:'front',pose:'Float'})
  editor.restorePart(name,mode.context())
  for(const field of [fields.motion,fields.expression]){
   assert(field.options.has('Float'))
   assert.equal(field.value,'Float')
  }
  editor.restorePart('Alien',{pose:'Float'})
  for(const field of [fields.motion,fields.expression]){
   assert(!field.options.has('Float'))
   assert.equal(field.value,'Walk')
  }
 }
 mode.openAnimation('Alien')
 mode.C.dir=0
 editor.restorePart('Alien',mode.context())
 assert.deepEqual(editor.current(),['Alien','front','Wave','shoulder_left'])
 assert.equal(tx.snapshot.cast.Alien.side[0].x,233)
 editor.save()
 const aborted=editor.flush()
 queue.shift().onabort()
 assert.equal(await aborted,false)
 assert.match(fields.saveState.textContent,/failed/)
 console.log('Parts save, delayed writes, failed writes and per-character resume passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
