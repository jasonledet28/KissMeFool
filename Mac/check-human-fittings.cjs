// Static wardrobe checks. Run with node Mac/check-human-fittings.cjs in Laces.
// The separate motion check covers animation playback and transition matrices.
const assert=require('node:assert/strict'), fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const window={}
Function('window',read('Mac/human-fittings.js'))(window)
const {choices,build}=window.humanFittings
const {stock,templates,rigViewKeys,validRig,artworkKeys,separateView,separateAccessories}=Function(
 read('Character Parts.html').split('<script>')[1].split('</script>')[0]+'\n'+read('Mac/ink-library.js')+
 ';return {stock,templates,rigViewKeys,validRig,artworkKeys,separateView,separateAccessories}'
)()
const roles=new Set(Object.values(stock).map(a=>a.kind))
const source='Bea · Ink',original=structuredClone(templates[source])
const blank={cast:{},custom:{}},project={cast:{[source]:structuredClone(original)},custom:{}}
const base=project.cast[source].front
const part=(ls,id)=>ls.find(l=>l.id===id)
part(base,'hand_left').poses={Wave:{x:124.6}}
part(base,'eye_right').x+=1.75
const saved=structuredClone(project)
const names=key=>Object.keys(choices[key])
const pick=(key,i)=>names(key)[i%names(key).length]
let count=0
for(const hair of names('hair'))for(const hat of names('hat'))for(const outfit of names('outfit'))for(const glasses of names('glasses')){
 const look={hair,hat,outfit,glasses}
 for(const key of ['nose','eyes','mouth','earrings'])look[key]=pick(key,count)
 const sample=count++%2?project:blank
 const {views,custom}=build(look,sample,templates)
 assert.deepEqual(Object.keys(views),rigViewKeys)
 const used=new Set()
 for(const [i,key] of rigViewKeys.entries()){
  const ls=views[key],get=id=>part(ls,id),reference=sample.cast[source]?.[key]||original[key]
  const depth=Math.min(i,8-i),profile=depth===2,face=depth<3
  assert.equal(get('body').motionSource,source)
  assert(validRig(ls),JSON.stringify({key,look}))
  assert.equal(new Set(ls.map(l=>l.id)).size,ls.length)
  for(const l of ls){
   assert([l.x,l.y,l.w,l.h,l.px,l.py,l.scale,l.r].every(Number.isFinite),l.id)
   assert(l.w>0&&l.h>0&&l.scale>0,l.id)
   if(['arm','hand','forearm','foot','leg','head'].includes(l.kind))assert.deepEqual(l,part(reference,l.id))
   if(['hair','hat','eyes','glasses','mouth','nose','ear'].includes(l.kind))assert.equal(l.parent,'head')
   if(l.kind==='eyes')assert.equal(l.x,part(reference,l.id).x)
   if(l.kind==='ear'){
    assert.notEqual(l.k,part(reference,l.id).k)
    const jewel=get(l.id.replace('ear_','earring_'))
    if(look.earrings==='none')assert(!jewel)
    else assert.equal(jewel.parent,l.id)
   }
  }
  for(const id of ['hair','hat'])assert.equal(!!get(id),look[id]!=='none')
  for(const id of ['glasses','nose','mouth'])assert.equal(!!get(id),face&&look[id]!=='none')
  assert.equal(ls.filter(l=>l.kind==='eyes').length,face?(profile?1:2):0)
  for(const k of artworkKeys(ls)){assert(stock[k]||custom[k],k); used.add(k)}
 }
 for(const [k,art] of Object.entries(custom)){
  assert(used.has(k)&&roles.has(art.kind))
  assert.match(k,/^[a-z0-9-]+$/i)
  assert.match(art.url,/^data:image\/png;base64,iVBOR/)
  assert.match(art.svg,/^<svg /)
 }
}
assert.deepEqual(saved,project)
assert.deepEqual(original,templates[source])
const look={nose:'turned',earrings:'star'}
const first=build(look,project,templates)
const reused=build(look,{...project,custom:first.custom},templates)
assert.deepEqual(first.views,reused.views)
assert.deepEqual(reused.custom,{})
const key=part(first.views.front,'nose').k
const edited={...first.custom,[key]:{...first.custom[key],svg:'edited'}}
const copy=build(look,{...project,custom:edited},templates)
assert.notEqual(part(copy.views.front,'nose').k,key)
assert.equal(edited[key].svg,'edited')
console.log('Creator passed '+count+' wardrobe combinations across eight views, including saved adjustments, missing base, shared artwork and custom key collisions.')

// A Creator re-edit operates on yesterday's rig plus any manual work in Parts.
Function('window','separateView',read('Mac/creator-model.js'))(window,separateView)
const model=window.creatorModel,data=model.initial()
Object.assign(data.choices,{hat:'Bea',earrings:'star'})
data.fits={hat:{all:{x:2,y:-3,scale:105,r:10}},ear_left:{all:{x:2}},
 eye_left:{all:{x:4,r:7},'¾ R':{scaleX:113}},glasses:{all:{r:-3}}}
const create=model.session(null,project,templates)
const raw=part(base,'hat')
raw.poses={Wave:{y:raw.y+3}}
const made=create(data)
const cap=part(made.views.front,'hat')
assert.equal(cap.poses.Wave.y-cap.y,3)
assert.equal(part(made.views.side,'eyes').r,part(original.side,'eyes').r+7)
assert.equal(part(made.views.Left,'eyes').r,part(original.Left,'eyes').r)
assert.equal(part(made.views['¾ R'],'eye_left').scaleX,1.13)
assert.equal(part(made.views.front,'eye_right').x,part(base,'eye_right').x)
assert.equal(part(made.views.front,'earring_left').x,part(made.views.front,'ear_left').x-7)
const local=part(made.views.back,'hand_right')
local.poses={Wave:{y:188,x:304}};local.order={Wave:16}
const reopen=model.session(made.views,project,templates)
assert.deepEqual(reopen(data).views,made.views)
data.choices.hat='Graffiti Kid'
const changed=reopen(data).views
assert.equal(part(changed.front,'hat').poses?.Wave,undefined)
assert.equal(part(changed.front,'hat').r,10)
assert.deepEqual(part(changed.back,'hand_right'),local)
assert.equal(model.design(changed).choices.hat,'Graffiti Kid')
assert.equal(model.design(made.views).choices.hat,'Bea')
console.log('Creator fit, profile eye, jewelry, Wave registration and editable round trip passed.')
// F894. The same saved Bea supplies pivots for every Creator wardrobe.
const modular=structuredClone(saved)
separateAccessories(modular)
const untouched=structuredClone(modular),make=model.session(null,modular,templates)
for(const hat of names('hat'))for(const outfit of names('outfit')){
 const recipe=model.initial()
 Object.assign(recipe.choices,{hat,outfit})
 const rig=make(recipe)
 for(const [view,ls] of Object.entries(rig.views)){
  const front=['front','¾ R','¾ L'].includes(view)
  assert.equal(!!part(ls,'satchel_strap'),outfit==='Bea')
  assert.equal(!!part(ls,'postal_patch'),hat==='Bea'&&front)
  assert.equal(!!part(ls,'tie'),['Inspector','Sal','Fry Guys'].includes(outfit)&&front)
  assert.equal(!!part(ls,'smiley_print'),outfit==='Ollie'&&front)
  assert.equal(!!part(ls,'shirt_stripes'),outfit==='Kit')
  assert(validRig(ls))
 }
}
const mail=model.initial()
Object.assign(mail.choices,{hat:'Bea',outfit:'Bea'})
const starting=make(mail)
const later=structuredClone(mail)
later.fits.hat={all:{x:6,y:-2}}
const revised=model.session(starting.views,modular,templates)(later)
for(const id of ['hat','postal_patch']){
 const a=part(starting.views.front,id),b=part(revised.views.front,id)
 assert.equal(b.x-a.x,6)
 assert.equal(b.y-a.y,-2)
}
const plain=model.session(revised.views,modular,templates)(model.initial())
assert(!plain.views.front.some(l=>['postal_patch','satchel_strap','satchel'].includes(l.id)))
assert.deepEqual(modular,untouched)
console.log('30 modular wardrobe combinations passed in eight directions. Saved bag and cap patch stay with the correct garments.')
