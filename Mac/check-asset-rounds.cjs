// Exercise the feedback API with an isolated store. Never send a real task.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const code=fs.readFileSync(__dirname+'/asset-rounds.js','utf8')
const reviews={items:{bench:{notes:'Natural wood',status:'keep'}},rigReview:{record:{test:{vote:'Like'}}}}
const map=new Map(),out=[],waiting=new Set(),removed=new Set()
const env=vm.createContext({reviews,window:{},labBuild:'test',reviewKey:'scratch',rigReview:{jpg(){}},
 reviewStatus:id=>reviews.items[id]?.status||'new',assetAvailable:id=>!removed.has(id),
 crypto:require('node:crypto'),localStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},
 setTimeout(fn){waiting.add(fn);return fn},clearTimeout(fn){waiting.delete(fn)},
 send(d){out.push(structuredClone(d))},assetReviewUI:{refresh(){}}})
const api=vm.runInContext(code+'\nassetReviews',env)
const respond=(rounds=[],busy=false)=>env.window.assetRoundState({rounds,busy})
const row={id:'bench',name:'Bench',group:'Street furniture'},b={...row,id:'b',name:'Bike'}
function edit(patch,r=row,ok=true){
 api.edit(r,patch);const {updated}=out.at(-1).reviews
 assert(api.state().disabled)
 env.window.reviewSaved(updated,ok)
}
api.load();assert.equal(out.at(-1).assetRound,'load');respond()
assert.equal(api.get(row.id).vote,'Keep')
assert.equal(api.history(row.id)[0].note,'Natural wood')
edit({vote:'Like'});assert(api.state().disabled)
edit({note:'tilt'});assert.equal(api.get(row.id).vote,'Revise')
edit({note:''});assert.equal(api.get(row.id).vote,'Like')
edit({reference:'photo'});assert(api.state().disabled)
edit({note:'move left'})
api.attaching('bench',true);assert(api.state().disabled)
api.attaching('bench',false);assert(!api.state().disabled)
api.submit();const first=out.at(-1)
assert.equal(first.assetRound,'submit');assert.equal(first.record.bench.reference,'photo')
const one={id:'first',record:first.record,changes:first.record}
respond([one],true)
assert(!api.get(row.id).note);assert.equal(api.history(row.id)[0].reference,'photo')
edit({note:'move left'})
assert.notEqual(api.get(row.id).draftId,first.record.bench.draftId)
api.submit();assert(api.state().queued)
edit({note:'move right'});assert(!api.state().queued)
respond([one]);edit({note:'hold'},b);removed.add('b')
respond([one],true);api.submit();assert(api.state().queued)
respond([one])
assert.equal(out.at(-1).assetRound,'submit');assert.equal(out.at(-1).skip[0],'b')
const second={id:'second',record:{bench:out.at(-1).record.bench},changes:{bench:out.at(-1).record.bench}}
edit({note:'newer'});respond([one,second])
assert.equal(api.get('bench').note,'newer')
edit({note:'newer'},row,false);assert(api.state().disabled)
assert.equal(reviews.items.bench.notes,'Natural wood')
assert.equal(reviews.rigReview.record.test.vote,'Like')
assert.equal(JSON.parse(map.get('scratch')).assetReview.record.b.note,'hold')
assert.equal(waiting.size,0)
if(process.argv[2])assert(fs.readFileSync(process.argv[2]+'/editor.js','utf8').includes(code))
console.log('Asset rounds · legacy feedback, save failure, image gate, repeated drafts, queue, removed items and in-flight edits passed')
