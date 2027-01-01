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
 const [subject,actions,result,progress,note,images,commands]=review.children,[like,redo,replace]=actions.children
 const show=value=>{filter.value=value;filter.onchange()}
 const find=term=>{search.value=term;search.oninput()}
 return {kit:vm.runInContext('skateDesigns',scope),el,storage,labels,hero,swatches,equip,status,grid,tabs,find,count,subject,result,like,redo,replace,show,progress,note,images,commands}
}
const first=shop(),preserved={bike:[2,3],scooter:[1,1],skate:[2,1],more:{color:'original'}}
first.storage.set(key,JSON.stringify(preserved))
const {kit,el,hero,storage,labels,swatches,equip,grid,tabs,find,count}=open()
for(const [items,total] of [[kit.decks,200],[kit.grips,100]]){
 assert.equal(items.length,total)
 assert.equal(new Set(items.map(n=>n.toLowerCase().trim())).size,total)
}
// Legacy saves point to the first three deck slots. These use deck ink too.
assert.deepEqual([...kit.decks], [...vm.runInContext('deckPrints.names',first.scope)])
assert.deepEqual([...kit.grips.slice(0,3)],['Crown','Blue wave','Pink web'])
assert.deepEqual([...kit.normalize([1,3])],[1,3,1])
assert.deepEqual([...kit.normalize([200,-1,435])],[0,0,0])
assert.equal(equip.disabled,true)
assert.match(hero.attrs['aria-label'],/Pink web deck, Pink web grip tape, Cream wheels/)
assert.equal(grid.children.length,200)
for(const card of grid.children)card.click()
assert.equal(grid.children[199].attrs['aria-pressed'],'true')
find('#200');assert.equal(grid.children.length,1)
find(kit.decks[17]);assert(grid.children.some(b=>b.attrs['aria-label'].endsWith(kit.decks[17])))
find('missing design !');assert.equal(count.textContent,'0 / 200')
find('');labels.children[1].click()
assert.equal(tabs.children[1].attrs['aria-pressed'],'true')
assert.equal(grid.children.length,100)
for(const card of grid.children)card.click()
grid.children[87].click();swatches.children[3].click()
assert.deepEqual(JSON.parse(storage.get(key)),preserved,'Preview must not change rides')
assert.equal(equip.disabled,false)
equip.click()
assert.deepEqual(JSON.parse(storage.get(key)),{...preserved,skate:[199,2,87]})
assert.equal(equip.disabled,true)
el('hats').click();el('skateboards').click()
assert.equal(grid.children[87].attrs['aria-pressed'],'true')
const restored=open()
assert.equal(restored.grid.children[199].attrs['aria-pressed'],'true')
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
let submitted
const lab={rigReview:{jpg(){}},setTimeout,clearTimeout,crypto:require('node:crypto'),page:'Accessories Shop',labBuild:'check',reviews:structuredClone(existing),reviewKey:'mock-review',skateDesigns:kit,
 area:{querySelector:()=>({contentWindow:child})},window:{addEventListener:(type,fn)=>{editor=fn}},
 localStorage:{setItem:(k,v)=>storage.set(k,v)},send:({reviews,boardRound,record,skip})=>{
  if(boardRound){
   if(boardRound==='submit')submitted={record,skip}
   send(()=>lab.window.boardRoundState({rounds:[],busy:false}))
   return
  }
  const time=reviews.updated
  if(ok)disk=structuredClone(reviews)
  send(()=>lab.window.reviewSaved(time,ok))
 }}
const moduleText=file=>process.argv[2]?src:fs.readFileSync(path.join(__dirname,file+'.js'),'utf8')
const rounds=moduleText('asset-rounds'),adapter=moduleText('collection-shop')
vm.runInNewContext(rounds.slice(rounds.indexOf('function createReviewRounds('),rounds.indexOf('const assetReviews='))+
 adapter.slice(adapter.indexOf('const shopReviews='),adapter.indexOf('const openCollectionShop=')),lab)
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
const data={boardReview2:'vote',id:'deck:1',name:kit.decks[0],edition:kit.edition('deck',0),vote:'like'}
editor({source:{},data});editor({source:child,data:{...data,name:'wrong'}});flush()
assert.equal(disk.skateboardReview.record['deck:1'],undefined)
ok=false;reopened.like.click();flush()
assert.match(reopened.result.textContent,/Saved in app only/)
assert.equal(disk.skateboardReview.record['deck:1'],undefined)
assert.equal(JSON.parse(storage.get('mock-review')).skateboardReview.record['deck:1'].vote,'like')
assert.equal(storage.get(key),'invalid')
// Review state follows a particular edition, including a replacement in the same slot.
ok=true
Object.assign(lab.reviews.skateboardReview.record,{
 'deck:6':{name:'Hot Dog Run',vote:'redo'},'deck:15':{name:'Vampire',vote:'replace'}
})
const revised=host()
revised.show('revised');assert.equal(revised.count.textContent,'2 / 200')
revised.grid.children[0].click();assert.equal(revised.redo.attrs['aria-pressed'],'false')
revised.redo.click();flush();assert.equal(revised.count.textContent,'1 / 200')
revised.grid.children[0].click();revised.like.click();flush()
assert.equal(disk.skateboardReview.record['deck:15'].edition,2)
assert.equal(disk.skateboardReview.record['deck:6'].vote,'redo')
const latest=host()
latest.show('revised');assert.equal(latest.count.textContent,'0 / 200')
latest.show('redo');assert.equal(latest.count.textContent,'1 / 200')
latest.tabs.children[1].click();assert.equal(latest.count.textContent,'100 / 100')
latest.tabs.children[0].click();assert.equal(latest.count.textContent,'1 / 200')
latest.show('');latest.grid.children[199].click();latest.like.click();flush()
assert.equal(disk.skateboardReview.record['deck:200'].name,kit.decks[199])
Object.assign(lab.reviews.skateboardReview.record,{'deck:24':{name:'Big Slice',vote:'redo',edition:2},'deck:7':{name:'Goldfish Taxi',vote:'replace',edition:2}})
const third=host()
third.show('revised');assert.equal(third.count.textContent,'2 / 200')
third.grid.children[1].click();third.like.click();flush()
assert.equal(disk.skateboardReview.record['deck:24'].edition,3)
assert.equal(disk.skateboardReview.record['deck:7'].name,'Goldfish Taxi')
// A new subject and a new drawing of an old subject must both appear exactly once.
Object.assign(lab.reviews.skateboardReview.record,{
 'deck:7':{name:kit.decks[6],vote:'like',edition:3},
 'deck:52':{name:'City Key',vote:'replace',edition:3},
 'deck:23':{name:'Hot Sauce',vote:'redo',edition:3}
})
const fourth=host()
fourth.show('revised');assert.equal(fourth.count.textContent,'2 / 200')
fourth.grid.children[1].click();fourth.like.click();flush()
assert.equal(fourth.count.textContent,'1 / 200')
assert.equal(disk.skateboardReview.record['deck:52'].edition,5)
assert.equal(disk.skateboardReview.record['deck:52'].name,'Crosswalk')
assert.equal(disk.skateboardReview.record['deck:23'].edition,3)
fourth.note.value='Keep this silhouette.';fourth.note.oninput();flush()
assert.equal(disk.skateboardReview.record['deck:52'].note,'Keep this silhouette.')
assert(disk.skateboardReview.record['deck:52'].draftId)
fourth.commands.children[0].click();flush()
assert.equal(fourth.note.value,'')
assert(!submitted)
fourth.commands.children[4].click();flush()
assert(submitted&&submitted.record['deck:52'].note==='Keep this silhouette.')
assert(!submitted.skip.includes('deck:52')&&submitted.skip.includes('deck:7'))
assert.equal(storage.get(key),'invalid')
console.log('Skateboard reviews • Like, Redo, Replace, clear, filters, separate faces, native bridge, fallback and preservation passed.')
console.log('Accessories • 200 decks, 100 grips, 4 wheel colors, search, old saves, equip, restore, other rides and save failures passed.')
