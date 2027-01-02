// Exercise the editor half of the native two-window bridge with disposable data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||__dirname+'/editor.js','utf8')
function extract(start,end){
 const i=code.indexOf(start),j=code.indexOf(end,i)
 assert(i>=0&&j>i,start)
 return code.slice(i,j)
}
const scenes=vm.runInNewContext(extract('const playTabs=', 'function playCard(')+
 "\nplayTabs.find(tab=>tab.title==='Scenes').groups.flatMap(([,rows])=>rows.map(([id])=>id))",
 {rigBatches:[['Test · Ink']]})
assert.deepEqual([...scenes],['scene','treehouse','hardware','playground','bodega','tricks','cinema','arcade','soda209','water','example'])
const item=x=>({artId:'bench',layer:'Props',x})
const messages=[],writes=[]
const c=vm.createContext({project:{world:{P1:item(1),P2:item(2)}},page:'Home',testing:false,locked:false,
 structuredClone,validateWorld(){},checkpoint(){},remember(){},showSceneState(){},validPlacementSize:()=>true,
 key:'test',localStorage:{setItem:(k,v)=>writes.push(JSON.parse(v))},send:m=>messages.push(m)})
c.window=c
c.playWindowOpen=true
c.playWorldBaseline=structuredClone(c.project)
vm.runInContext(extract('window.savePlayEdits=','function change(')+
 '\n'+extract('async function playtest(mode,point,focus,readerPreview,study){','// The initial routes')+
 '\n'+extract('window.labPage=(name,placed=false)=>{'," root.querySelector('dialog.openingDemo")+ '}',c)
c.labPage('Playtest')
c.playtest('scene')
assert.deepEqual(messages.map(m=>m.focusPlaytest),[true,true])
const edit=(id,x)=>({id,after:item(x)})
c.project.world.P2=item(20)
assert(c.savePlayEdits([edit('P1',3)]))
assert(c.savePlayEdits([edit('P1',4)]))
assert.equal(c.project.world.P2.x,20)
assert(!c.savePlayEdits([edit('P1',5),edit('P2',6)]))
assert.match(c.editFailure,/changed in Studio/)
assert.equal(c.project.world.P1.x,4)
assert.equal(writes.length,2)
c.project.placementScales={bench:2}
assert(!c.savePlayEdits([{model:'bench',scale:3}]))
assert.equal(writes.length,2)
console.log('Playtest window · both repeat launch paths, concurrent saves, conflicting edits and scale protection passed')
