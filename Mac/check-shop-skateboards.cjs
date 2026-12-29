// Run the real Accessories page, without a browser save or native canvas bindings.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const shop=require('./check-shop-laces.cjs'),key='scribble.rideStyles'
function open(blocked=false,overrides){
 const {scope,el,storage}=shop(blocked,overrides)
 scope.Path2D=class{
  constructor(...args){if(args.length&&!args[0])throw Error('Missing deck path or letter')}
  ellipse(){}
 }
 el('skateboards').click()
 const [preview,catalog]=el('section').children
 const [, ,hero,labels,swatches,equip,status]=preview.children
 const [tools,review,grid]=catalog.children,[tabs,search,filter,count]=tools.children
 const [subject,actions,result]=review.children,[like,redo,replace]=actions.children
 const show=value=>{filter.value=value;filter.onchange()}
 const find=term=>{search.value=term;search.oninput()}
 return {kit:vm.runInContext('skateDesigns',scope),el,storage,labels,hero,swatches,equip,status,grid,tabs,find,count,subject,result,like,redo,replace,show}
}
const first=shop(),preserved={bike:[2,3],scooter:[1,1],skate:[2,1],more:{color:'original'}}
first.storage.set(key,JSON.stringify(preserved))
const {kit,el,hero,storage,labels,swatches,equip,grid,tabs,find,count}=open()
for(const items of [kit.decks,kit.grips]){
 assert.equal(items.length,100)
 assert.equal(new Set(items.map(n=>n.toLowerCase().trim())).size,100)
}
// Legacy saves point to the first three deck slots. These use deck ink too.
assert.deepEqual([...kit.decks], [...vm.runInContext('deckPrints.names',first.scope)])
assert.deepEqual([...kit.grips.slice(0,3)],['Crown','Blue wave','Pink web'])
assert.deepEqual([...kit.normalize([1,3])],[1,3,1])
assert.deepEqual([...kit.normalize([100,-1,435])],[0,0,0])
assert.equal(equip.disabled,true)
assert.match(hero.attrs['aria-label'],/Pink web deck, Pink web grip tape, Cream wheels/)
assert.equal(grid.children.length,100)
for(const card of grid.children)card.click()
assert.equal(grid.children[99].attrs['aria-pressed'],'true')
find('#100');assert.equal(grid.children.length,1)
find(kit.decks[17]);assert(grid.children.some(b=>b.attrs['aria-label'].endsWith(kit.decks[17])))
find('missing design !');assert.equal(count.textContent,'0 / 100')
find('');labels.children[1].click()
assert.equal(tabs.children[1].attrs['aria-pressed'],'true')
assert.equal(grid.children.length,100)
for(const card of grid.children)card.click()
grid.children[87].click();swatches.children[3].click()
assert.deepEqual(JSON.parse(storage.get(key)),preserved,'Preview must not change rides')
assert.equal(equip.disabled,false)
equip.click()
assert.deepEqual(JSON.parse(storage.get(key)),{...preserved,skate:[99,2,87]})
assert.equal(equip.disabled,true)
el('hats').click();el('skateboards').click()
assert.equal(grid.children[87].attrs['aria-pressed'],'true')
const restored=open()
assert.equal(restored.grid.children[99].attrs['aria-pressed'],'true')
restored.tabs.children[1].click()
assert.equal(restored.grid.children[87].attrs['aria-pressed'],'true')
assert.equal(restored.swatches.children[3].attrs['aria-pressed'],'true')
const unavailable=open(true);unavailable.grid.children[3].click();unavailable.equip.click()
assert.equal(unavailable.status.hidden,false)
assert.equal(unavailable.equip.disabled,false)
storage.set(key,'invalid')
const malformed=open();malformed.grid.children[4].click();malformed.equip.click()
assert.equal(malformed.status.hidden,false);assert.equal(storage.get(key),'invalid')
// Browser fallback, independent faces, search, review filters and clearing a vote.
const mark=(app,i)=>app.grid.children[i].children[3]
const test=open()
assert.equal(mark(test,0).hidden,true,'Selecting a face is not an approval')
test.like.click()
assert.equal(mark(test,0).textContent,'✓')
test.tabs.children[1].click()
assert.equal(mark(test,0).hidden,true)
test.redo.click()
assert.equal(mark(test,0).attrs['data-vote'],'redo')
test.grid.children[99].click();test.replace.click()
test.show('replace');assert.equal(test.count.textContent,'1 / 100')
test.find('#1');assert.equal(test.count.textContent,'0 / 100')
test.find('#100');assert.equal(test.count.textContent,'1 / 100')
test.replace.click();assert.equal(test.count.textContent,'0 / 100')
test.find('');test.show('new');assert.equal(test.count.textContent,'99 / 100')
const again=open()
assert.equal(mark(again,0).textContent,'✓')
again.tabs.children[1].click();assert.equal(again.redo.attrs['aria-pressed'],'true')
again.show('redo');assert.equal(again.count.textContent,'1 / 100')
assert.equal(storage.get(key),'invalid')
assert.equal(unavailable.like.disabled,true)

// Exercise the editor's main-frame save path in memory without touching a Mac review file.
const src=fs.readFileSync(path.join(process.argv[2]?path.dirname(process.argv[2]):__dirname,'editor.js'),'utf8')
const start=src.indexOf('// Only the active shop can review a print.')
assert(start>=0)
const existing={schema:1,items:{tree:{status:'keep'}},rules:'preserve',castReview:{a:1},rigReview:{b:2},appearance:{c:3}}
const study=process.argv[2]?src:fs.readFileSync(path.join(__dirname,'object-study.js'),'utf8')
const loader=study.slice(study.indexOf('const validReviews='),study.indexOf('const reviewStatus='))
for(const getItem of [()=>'{bad',()=>{throw Error('Storage blocked')},()=>null]){
 const current=vm.runInNewContext(loader+'\nreviews',
  {window:{scribbleReviews:existing},localStorage:{getItem},reviewKey:'mock-review',startingRules:''})
 assert.equal(current,existing,'Missing review file after cache failure')
}
const events=[],send=fn=>events.push(fn),flush=()=>{while(events.length)events.shift()()}
const child={postMessage:data=>send(()=>receive({source:parent,data}))}
const parent={postMessage:data=>send(()=>editor({source:child,data}))}
let editor,receive,disk,ok=true
const lab={page:'Accessories Shop',labBuild:'check',reviews:structuredClone(existing),reviewKey:'mock-review',skateDesigns:kit,
 area:{querySelector:()=>({contentWindow:child})},window:{addEventListener:(type,fn)=>{editor=fn}},
 localStorage:{setItem:(k,v)=>storage.set(k,v)},send:({reviews})=>{
  const time=reviews.updated
  if(ok)disk=structuredClone(reviews)
  send(()=>lab.window.reviewSaved(time,ok))
 }}
vm.runInNewContext(src.slice(start,src.indexOf('window.labPage=',start)),lab)
const host=()=>{const app=open(false,{parent,addEventListener:(type,fn)=>{if(type==='message')receive=fn}});flush();return app}
const frame=host()
assert.equal(mark(frame,0).hidden,true,'Use editor data instead of browser votes')
frame.like.click();frame.tabs.children[1].click();frame.grid.children[99].click();frame.redo.click()
flush()
assert.equal(disk.skateboardReview.record['deck:1'].vote,'like')
assert.equal(disk.skateboardReview.record['grip:100'].name,kit.grips[99])
assert.equal(disk.skateboardReview.record['grip:100'].vote,'redo')
assert.equal(frame.result.textContent,'Saved in Object Reviews.json')
for(const [id,value] of Object.entries(existing))assert.deepEqual(disk[id],value)
const reopened=host()
assert.equal(mark(reopened,0).textContent,'✓')
reopened.replace.click();flush();assert.equal(disk.skateboardReview.record['deck:1'].vote,'replace')
reopened.replace.click();flush();assert.equal(disk.skateboardReview.record['deck:1'],undefined)
const data={boardReview:'vote',face:'deck',number:1,name:'Crown',vote:'like'}
editor({source:{},data});editor({source:child,data:{...data,name:'wrong'}});flush()
assert.equal(disk.skateboardReview.record['deck:1'],undefined)
ok=false;reopened.like.click();flush()
assert.match(reopened.result.textContent,/Saved in app only/)
assert.equal(disk.skateboardReview.record['deck:1'],undefined)
assert.equal(JSON.parse(storage.get('mock-review')).skateboardReview.record['deck:1'].vote,'like')
assert.equal(storage.get(key),'invalid')
console.log('Skateboard reviews • Like, Redo, Replace, clear, filters, separate faces, native bridge, fallback and preservation passed.')
console.log('Accessories • 100 decks, 100 grips, 4 wheel colors, search, old saves, equip, restore, other rides and save failures passed.')
