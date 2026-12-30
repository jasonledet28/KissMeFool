// Use a disposable selection and a delayed reference store. No clipboard,
// saved votes, native round queue or project files are touched.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const script=src('asset-review.js'),rounds=src('asset-rounds.js')
if(process.argv[2]){
 const read=name=>fs.readFileSync(path.join(process.argv[2],name),'utf8')
 const editor=read('editor.js')
 assert(editor.includes(script)&&editor.includes(rounds)&&editor.includes('asset-review.css'))
 assert.equal(read('asset-review.css'),src('asset-review.css'))
}
const dom={},listeners={},root={querySelector(){return null}},references=new Map()
const rows=[{id:'lamp',name:'Lamp',group:'Lighting'},{id:'paint',name:'Paint',group:'Ground details'}]
const state={id:'lamp'}
async function jpg(id,jpeg){
 if(jpeg)references.set(id,jpeg)
 return references.get(id)
}
const get=id=>dom[id],tile=id=>tiles.find(b=>b.dataset.do==='catalog-pick:'+id)
const calls=[]
class Node {
 constructor(dataset={}){this.dataset=dataset;this.children=[];this.value=''}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 get lastElementChild(){return this.children.at(-1)}
 querySelector(q){
  if(q==='.ar-mark')return this.mark
  if(q==='[data-vote=Like]')return this.children.find(b=>b.dataset.vote==='Like')
  if(q==='button[aria-pressed=true]')return tile(state.id)
 }
 set innerHTML(html){
  for(const [,id] of html.matchAll(/id="(ar\w+)"/g))dom[id]=new Node()
  for(const [,vote] of html.matchAll(/data-vote="(\w+)"/g))get('arVotes').append(new Node({vote}))
 }
 click(){if(!this.disabled)this.onclick?.()}
 setAttribute(key,value){this[key]=String(value)}
 removeAttribute(key){delete this[key]}
 getContext(){return {fillRect(){},drawImage(){}}}
 toDataURL(type){assert.equal(type,'image/jpeg');assert.equal(this.width,1800);return 'data:image/jpeg;base64,AAAA'}
 scrollIntoView(){}
 matches(){return this===get('arNote')}
 focus(){root.activeElement=this}
}
const tiles=rows.map(r=>Object.assign(new Node({do:'catalog-pick:'+r.id,name:r.name}),{mark:new Node()}))
dom.shelfGrid={querySelectorAll:()=>tiles,querySelector:()=>tile(state.id)}
dom.shelfDetail=new Node()
const ctx=vm.createContext({
 window:{addEventListener(k,fn){listeners[k]=fn},removeEventListener(k){delete listeners[k]}},
 document:{createElement:()=>new Node()},root,get,esc:v=>v,
 page:'Asset Library',browsing:()=>state,assetAvailable:()=>true,catalogRows:rows,catalogArt:()=>'',
 catalogAction(op,id){assert.equal(op,'catalog-pick');state.id=id;show()},
 Image:class{async decode(){this.naturalWidth=3600;this.naturalHeight=2400}},
 crypto:require('node:crypto'),URL:{createObjectURL:()=>'blob:test',revokeObjectURL(){}},
 note:message=>calls.push(message)
})
const bridge={
 reviews:{items:{}},reviewStatus:()=>'',reviewKey:'test',labBuild:'test',
 localStorage:{getItem(){return null},setItem(){}},rigReview:{jpg},setTimeout,clearTimeout,
 send:p=>{
  if(p.reviews)ctx.window.reviewSaved(p.reviews.updated,true)
  if(p.assetRound==='load')ctx.window.assetRoundState({rounds:[]})
 }
}
Object.assign(ctx,bridge)
const ui=vm.runInContext(rounds+'\n'+script+'\nassetReviewUI',ctx)
function show(){ui.show(rows.find(r=>r.id===state.id),'')}
function press(key,extra={}){listeners.keydown({key,preventDefault(){},...extra})}
async function test(){
 const api=vm.runInContext('assetReviews',ctx)
 ui.bind();show()
 const input=get('arNote')
 input.focus();input.value='lower the glass';input.oninput({target:input})
 press('l');press('ArrowRight')
 assert.equal(state.id,'lamp');assert.equal(api.get('lamp').vote,'Revise')
 assert.equal(input.value,'lower the glass')
 root.activeElement=null
 press('L');press('L',{repeat:true})
 assert.equal(api.get('lamp').vote,'Like');assert.equal(tile('lamp').mark.textContent,'✓')
 press('l');assert.equal(api.get('lamp').vote,'')
 const png={type:'image/png'}
 let pasted=false
 listeners.paste({clipboardData:{items:[{kind:'file',type:png.type,getAsFile:()=>png}]},preventDefault(){pasted=true}})
 assert(pasted&&get('arSubmit').disabled&&api.busy)
 press('ArrowRight')
 assert.equal(state.id,'paint')
 await new Promise(setImmediate)
 assert(!get('arSubmit').disabled)
 assert(references.has(api.get('lamp').reference));assert(!api.get('paint').reference)
 get('arFile').onchange({target:{files:[png]}})
 await new Promise(setImmediate)
 assert(references.has(api.get('paint').reference))
 assert(get('arSubmit').disabled&&get('arNotice').textContent.includes('Paint'))
 assert.notEqual(api.get('paint').reference,api.get('lamp').reference)
 get('arImage').lastElementChild.click()
 assert(!api.get('paint').reference)
 get('arPrev').click()
 assert.equal(get('arNote').value,'lower the glass')
 assert.equal(get('arImage').dataset.ref,api.get('lamp').reference)
 const record=structuredClone(bridge.reviews.assetReview.record)
 ctx.window.assetRoundState({rounds:[{record,changes:record}]})
 assert.equal(get('arNote').value,'');assert.equal(get('arImage').children.length,0)
 assert.deepEqual(calls,[])
 ctx.dispose3();assert.deepEqual(listeners,{})
 console.log('Asset feedback · keyboard focus, draft restoration, paste, file choice, delayed image ownership, removal and cleanup passed')
}
test().catch(error=>{console.error(error);process.exitCode=1})
