// Run from project root after building. Check the paths before rasterisation,
// since the same hand will produce different PNGs at different wrist angles.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const first=file=>read(file).split('<script>')[1].split('</script>')[0]
const {rig,defaults,residents,shoe,E,P,black,white,palmPath,palmFolds,gripPath,gripFolds,studyArt,partFamily}=Function(
 first('Animation-Lab.html')+'\n'+read('Mac/study-art.js')+'\n'+read('Mac/residents.js')+
 ';return {rig,defaults,residents,shoe,E,P,black,white,palmPath,palmFolds,gripPath,gripFolds,studyArt,partFamily}')()
const shapes=s=>s.replace(/<\/?g\b[^>]*>/g,'').replace(/stroke-width="[^"]*"/g,'')
const shoes=new Set([0,1,2,3,4].map(v=>shapes(shoe(v,1))))
// The neighborhood bike atlas splits the near leg from the far leg.
for(let dir=0;dir<8;dir++)for(let f=0;f<24;f++){
 const ride={...defaults,resident:10,who:residents.template(10),dir,act:'Bicycle',worldRide:true,splitPedal:true}
 const {parts,feet,nearLeg}=rig(ride,f/24)
 const view=Math.min(dir,8-dir)
 assert.equal(nearLeg.includes('#7998a1'),view>0&&view<4)
 for(const foot of feet){
  const leg=parts.find(l=>l.id==='leg_'+foot.name)
  const shoe=parts.find(l=>l.id==='shoe_'+foot.name)
  assert.equal(foot.lock,'pedal')
  assert.equal(shoe.parent,leg.id)
  assert.equal(shoe.x,foot.ax)
  assert.equal(shoe.y,foot.ay)
  assert(parts.indexOf(shoe)<parts.indexOf(leg))
  assert(leg.art.includes('#7998a1')&&leg.art.includes('M-14 -7Q0 -6 14 -7'))
 }
}
const approvedHands={
 mice:[P(palmPath+'Z',1.7,black),P(gripPath,1.6,black)].map(shapes),
 people:[P(palmPath,3.4,white)+P(palmFolds,2),P(gripPath,3.6,white)+P(gripFolds,2)].map(shapes)
}
// Scripted residents and the rope demo bypass layered playback.
for(const resident of [undefined,...residents.names.map((_,i)=>i).slice(33)]){
 for(let dir=0;dir<8;dir++){
  const pose=rig({...defaults,who:3,resident,dir,act:'Rest'},0,false,true)
  const tail=pose.parts.find(l=>l.id==='tail'),body=pose.parts.find(l=>l.id==='body')
  assert.equal(tail.parent,'body')
  assert.equal((tail.x-body.x)*pose.side,[-5,-14,-19,-12,0,12,19,14][dir],'scripted mouse '+dir)
  assert.equal(pose.parts.indexOf(tail)>pose.parts.indexOf(body),dir>=3&&dir<=5)
 }
}
const groups=new Set()
let poses=0,count=0
for(const [resident,name] of residents.names.entries()){
 const who=residents.template(resident),family=partFamily(who,resident)
 groups.add(family)
 assert.equal(family==='mice',resident>=33,name)
 const handsForGroup=family==='mice'?approvedHands.mice:approvedHands.people
 for(let dir=0;dir<8;dir++)for(const act of ['Rest','Walk','Talk','Bicycle','Scooter','Wave','Run','Skateboard']){
  const {parts}=rig({...defaults,who,resident,dir,act},.3,false,act==='Rest')
  poses++
  const label=[name,dir,act].join(' ')
  if(name==='Doctor'||name==='Nurse'){
   const doctor=name==='Doctor',layer=parts.find(a=>a.id===(doctor?'body':'hat'))
   const cross=P('M-2 -7H2V-2H7V2H2V7H-2V2H-7V-2H-2Z',1.4,doctor?'#fff':'#d96970')
   assert.equal(shapes(layer.art).includes(shapes(cross)),!doctor||dir<3||dir>5,label+' uniform cross')
  }
  const hands=parts.filter(a=>a.kind==='hand'),feet=parts.filter(a=>a.kind==='foot')
  assert.equal(feet.length,2,label)
  assert.equal(hands.length,[1,4].includes(who)?0:2,label)
  for(const a of feet)assert(resident>=33?shapes(a.art)===shapes(E(3,-6,14,7)):shoes.has(shapes(a.art)),label+' '+a.id)
  for(const a of hands){
   const j=a.id==='hand_right'?1:-1,v=Math.min(dir,8-dir)
   const gripping=act==='Bicycle'||act==='Scooter'
   assert.equal(shapes(a.art),handsForGroup[+gripping],label+' '+a.id)
   const wrist=Number([...a.art.matchAll(/scale\(([-.0-9]+)/g)][1][1])
   assert.equal(Math.sign(wrist)*(gripping?-1:1),v===2?1:v>2?j:-j,label+' thumb '+a.id)
   if(gripping){
    const bike=act==='Bicycle',angle=v*Math.PI/4
    const scale=bike?2*(who>=5?[.76,.72,.74,.76,.76][who-5]:who===3?.56:who===2?.76:who===1?.86:1):who===3?.96:1.65
    const width=((bike?20:29)*Math.sin(angle)+j*15*Math.abs(Math.cos(angle)))*scale
    const height=(bike?-74:-85)*scale
    assert(Math.hypot(a.x-width,a.y-height)<.01,label+' bar '+a.id+' got '+a.x+','+a.y+' expected '+width+','+height)
   }
  }
  count+=hands.length+feet.length
 }
}
assert.deepEqual(groups,new Set(['mice','people','characters']))
for(let i=0;i<10;i++)for(let n=1;n<=5;n++)assert(!/undefined|NaN/.test(studyArt(i,n)))
const {rigAsset:resolveArt,stock,templates,retiredParts,originalParts,castIndex,poseLayers,writePose,validRig,artworkKeys,upgradeParts,refreshLocalCast,castChoices,distinctDrawings,priorFaces,priorArms,previousInkViews}=Function(first('Character Parts.html')+'\n'+read('Mac/ink-library.js')+
 ';return {rigAsset,stock,templates,retiredParts,originalParts,castIndex,poseLayers,writePose,validRig,artworkKeys,upgradeParts,refreshLocalCast,castChoices,distinctDrawings,priorFaces,priorArms,previousInkViews}')()
const used=new Set(Object.values(templates).flatMap(views=>Object.values(views).flat().map(l=>l.k)))
// Profile crops are reached through the editable Stand override.
for(const key of [...used]){
 const fit=stock[key].profileFit
 if(!fit)continue
 assert.equal(stock[fit.k].kind,stock[key].kind)
 assert(fit.w>0&&fit.h>0&&Number.isFinite(fit.x+fit.y+fit.px+fit.py))
 used.add(fit.k)
}
// Retained assembled keys are still the source of older saved projects.
for(const item of [...used].map(k=>stock[k]).concat(Object.values(retiredParts)))
 for(const pieces of [...Object.values(item.pieces||{}),...Object.values(item.neckwearKit?.pieces||{})])
  for(const part of pieces)used.add(part.k)
for(const k of [...used])for(const child of Object.values(stock[k].safetyKit||{})){
 assert.equal(stock[child].kind,'accessory')
 used.add(child)
}
assert.deepEqual(used,new Set(Object.keys(stock).filter(k=>!stock[k].eyeStyle||used.has(k))))
for(const k of used)assert(!stock[k].retired&&!retiredParts[k])
// Pre-208 layer sizes differ. Migrate untouched poses, preserve edited ones.
const previousHandData=require('./ink-hands-207.json')
const priorCast=structuredClone({...templates,...previousInkViews[3]})
for(const [name,views] of Object.entries(previousHandData.changes)){
 for(const [view,changes] of Object.entries(views)){
  for(const [id,k,px,py,w,h] of changes){
   assert.equal(retiredParts[k].url,previousHandData.stock[k].url)
   Object.assign(priorCast[name][view].find(l=>l.id===id),{k,px,py,w,h})
  }
 }
}
const edited=structuredClone(priorCast['Basketball Mouse · Ink'])
const wrist=edited.front.find(l=>l.id==='hand_right')
wrist.x+=3
const keep={cast:{'Basketball Mouse · Ink':edited},custom:{},mouseNoseVersion:1}
upgradeParts(keep)
assert(keep.cast['Basketball Mouse · Ink'].front.includes(wrist))
upgradeParts({cast:priorCast,custom:{},mouseNoseVersion:1})
assert.deepEqual(priorCast,templates)
const state={cast:structuredClone(originalParts),custom:{},name:'Curly Boy'}
upgradeParts(state)
assert.deepEqual(new Set(Object.keys(state.cast)),new Set(Object.keys(templates)))
const custom=structuredClone(originalParts),name=Object.keys(custom)[0],layer=Object.values(custom[name])[0][0]
layer.x+=1
upgradeParts({cast:custom,custom:{},name})
assert(Object.values(custom[name]).flat().includes(layer)&&!!(stock[layer.k]||retiredParts[layer.k]))
console.log(poses,'poses,',count,'hand/foot layers,',used.size,'active drawings. Stock migration and custom edit passed.')

const athlete='Athlete Mouse · Ink'
assert(castChoices(state).includes(athlete))
assert(castChoices(state).includes('Basketball Mouse · Ink'))
state.cast[athlete].front[0].x+=1
assert(castChoices(state).includes(athlete))
const items=Object.entries(stock)
assert.equal(distinctDrawings(items,'In use',{}).length,new Set(items.map(([,a])=>a.master)).size)
const shown=distinctDrawings(items,'New Ink',{})
const hidden=items.filter(a=>!shown.includes(a))
assert(hidden.every(([,a])=>['foot','hand'].includes(a.kind)))
const withCustom=new Set(distinctDrawings(items,'All art',Object.fromEntries(hidden)))
assert(hidden.every(entry=>withCustom.has(entry)))
console.log(hidden.length,'redundant picker thumbnails collapsed. Edited mouse kept.')

// The character picker, editor and Animation Lab must agree on the current roster.
const roster=require('./cast-review.json').filter(c=>!c.aliasOf&&c.kind!=='reader')
const labels={mountain:'Mountain',b0:'Crown Goose'}
const expected=roster.map(c=>(labels[c.id]||c.name)+' · Ink')
assert.deepEqual(new Set(castChoices(state)),new Set(expected))
for(const [i,c] of roster.entries()){
 assert.equal(castIndex[expected[i]].castId,c.id)
 assert(fs.existsSync(__dirname+'/Cast/'+c.id+'.png'))
}
const oldViews=structuredClone(previousInkViews[4])
for(const [name,views] of Object.entries(oldViews))for(const ls of Object.values(views))
 assert(ls.every(l=>stock[l.k]||retiredParts[l.k]),name+' missing an earlier drawing')
const jo='Jo · Ink'
oldViews[jo].front.forEach((l,i,ls)=>l.order={Talk:ls.length-i-1})
const order=Object.fromEntries(oldViews[jo].front.map(l=>[l.id,l.order.Talk]))
upgradeParts({cast:oldViews,custom:{},mouseNoseVersion:1})
assert.deepEqual(oldViews[jo].front.filter(l=>Object.hasOwn(order,l.id)).sort((a,b)=>a.order.Talk-b.order.Talk).map(l=>l.id),Object.keys(order).reverse())
for(const l of oldViews[jo].front){
 assert(Number.isInteger(l.order.Talk))
 delete l.order
}
for(const [name,views] of Object.entries(previousInkViews[4]))for(const view of Object.keys(views))
 assert.deepEqual(oldViews[name][view],templates[name][view])
assert(templates[jo].front.findIndex(l=>l.id==='hand_right')>templates[jo].front.findIndex(l=>l.id==='body'))
console.log('Cast Review links, 548 migration, pose order and Jo hip hand passed.')
const updated=previousInkViews[3]
let layersChecked=0,speaking=0
for(const name of expected){
 const views=templates[name]
 assert.deepEqual(Object.keys(views),['front','¾ R','side','Rear R','back','Rear L','Left','¾ L'])
 for(const [view,ls] of Object.entries(views)){
  const byId=new Map(ls.map(l=>[l.id,l]))
  assert.equal(byId.size,ls.length,name)
  for(const l of ls){
   const visited=new Set()
   for(let p=l;p;p=byId.get(p.parent)){
    assert(!visited.has(p)&&(!p.parent||byId.has(p.parent)),name+' '+view+' '+l.id)
    visited.add(p)
   }
   const a=stock[l.k]
   assert(a&&[l.x,l.y,l.w,l.h,l.px,l.py].every(Number.isFinite),name)
   if(a.talk)assert([a.talk.dx,a.talk.dy,a.talk.w,a.talk.h].every(Number.isFinite)&&a.talk.url.startsWith('data:image/png;base64,'))
   layersChecked++
  }
  if(castIndex[name].castId==='r62'){
   assert(!ls.some(l=>l.kind==='hand'||l.kind==='arm'||l.kind==='head'))
   assert(!ls.some(l=>l.id==='nose'&&stock[l.k].talk))
  }
  if(name==='Alien · Ink')assert(byId.has('saucer')&&byId.has('rim')&&ls.every(l=>l.hover))
 }
 if(views.front.some(l=>stock[l.k].talk))speaking++
}
const alien='Alien · Ink',old=structuredClone(updated[alien])
old.front[0].x+=2
const saved=structuredClone(old.front)
upgradeParts({cast:{[alien]:old},custom:{},mouseNoseVersion:1})
assert.deepEqual(old.front,saved)
assert.deepEqual(old.back,templates[alien].back)
assert(saved.every(l=>stock[l.k]||retiredParts[l.k]))
const nativeSave={cast:{[alien]:structuredClone(updated[alien])},custom:{},mouseNoseVersion:1}
nativeSave.cast[alien].front=nativeSave.cast[alien].front.map(l=>Object.fromEntries(Object.entries(l).reverse()))
nativeSave.cast[alien].back[0].x+=3
const before=structuredClone(nativeSave.cast[alien].back)
upgradeParts(nativeSave)
assert.deepEqual(nativeSave.cast[alien].front,templates[alien].front)
refreshLocalCast(nativeSave)
assert.deepEqual(nativeSave.cast[alien].back,templates[alien].back)
assert.deepEqual(nativeSave.cast['Alien · Previous rig'].back,before)
nativeSave.cast[alien].front[0].x+=2
refreshLocalCast(nativeSave)
assert.notDeepEqual(nativeSave.cast[alien].front,templates[alien].front)
const saucer={cast:{[alien]:structuredClone(templates[alien]),'Alien · Previous rig':{}},localRigVersion:550}
const facePart=id=>saucer.cast[alien].front.find(l=>l.id===id)
facePart('head').x-=3
facePart('head').poses={Rest:{k:'pose-1c224ac0a4fdad8a246dfb4e',w:137.7392026578073}}
for(const id of ['eye_left','eye_right','mouth'])facePart(id).poses={Rest:{hide:true},Walk:{hide:false}}
const originalSaucer=structuredClone(saucer.cast[alien])
assert.deepEqual(refreshLocalCast(saucer),['Alien · Previous rig 2'])
assert.deepEqual(saucer.cast['Alien · Previous rig 2'],originalSaucer)
assert.equal(facePart('head').poses,undefined)
assert.equal(facePart('head').x,237)
for(const id of ['eye_left','eye_right','mouth'])assert.deepEqual(facePart(id).poses,{Walk:{hide:false}})
assert.deepEqual(refreshLocalCast(saucer),[])
console.log('Local startup, archived edits and repeated refresh passed.')
console.log(expected.length,'characters,',layersChecked,'layers,',speaking,'with alternate speaking drawings. Custom Alien preserved.')

// Check both Illustrator artboards and the shared renderer at a non-native size.
const win={}
Function('window',read('Mac/part-vectors.js'))(win)
// Reopen the combined 596 drawings in each angle. Owl's mirrored angles
// share body art, but its left and right ear registrations are different.
{
 const {views:prior}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/features-598.json.gz')))
 const {heads,birds}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/heads-596.json.gz')))
 const eyewear=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/eyewear-597.json.gz')))
 const names=require('./part-names.cjs'),cast={}
 const saved={cast,custom:{},masters:{},mouseNoseVersion:1}
 const attached=l=>['hat','ear','glasses'].includes(l.kind)||l.id==='headwear'
 let edits=0,mice=0,hats=0
 for(const [name,views] of Object.entries(heads)){
  const mouse=name.endsWith(' Mouse · Ink'),hat=!!names[name.split(' ·')[0]][2]
  if(mouse)mice++
  if(hat)hats++
  cast[name]={}
  assert.equal(Object.keys(views).length,8)
  for(const [view,old] of Object.entries(views)){
   const ls=templates[name][view],label=name+' '+view
   const profile=view==='side'||view==='Left'
   // Dee already had profile headphones.
   cast[name][view]=structuredClone((prior[name]?.[view]||ls).filter(l=>!attached(l)||(profile&&l.id==='headwear')).map(l=>l.id===old.id?old:eyewear.eyes[name]?.[view]?.find(p=>p.id===l.id)??l))
   assert.equal(ls.some(l=>l.id==='hat'),hat,label)
   if(mouse)assert.equal(ls.filter(l=>l.kind==='ear').length,profile?1:2,label)
   const parent=ls.find(l=>l.id===old.id)
   for(const l of ls.filter(attached)){
    assert.equal(l.parent,parent.id,label+' '+l.id)
    assert(win.partVectors[l.k]&&stock[l.k].master!==stock[parent.k].master,label+' '+l.id)
    const copy=structuredClone(ls),walk=poseLayers(copy,'Walk')
    const part=walk.find(part=>part.id===l.id)
    part.hide=true
    part.r+=14
    writePose(copy,'Walk',walk)
    assert.deepEqual(poseLayers(copy,'Walk'),walk,label)
    assert.deepEqual(poseLayers(copy,'Talk'),poseLayers(ls,'Talk'),label)
    assert(validRig(copy),label)
    edits++
   }
  }
 }
 assert.equal(mice,30)
 assert.equal(hats,41) // Kit was already split in 595.
 upgradeParts(saved)
 upgradeParts(saved)
 for(const [name,views] of Object.entries(cast))assert.deepEqual(views,templates[name],name)
 const archived={cast:structuredClone(birds),custom:{},masters:{}}
 upgradeParts(archived)
 for(const [name,views] of Object.entries(archived.cast))assert.deepEqual(views,templates[name],name)
 console.log(Object.keys(heads).length,'head splits and',edits,'independent hat, ear and glasses edits passed.')
}
// The 597 eyewear split keeps independently placed ears, hats, mouth and
// eye joints. An eye blink may change the pupil, never the rim or bridge.
{
 const {views:features}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/features-598.json.gz')))
 const {heads,eyes,prior}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/eyewear-597.json.gz')))
 const project={cast:{},custom:{},masters:{}}
 const wearers=Object.keys(templates).filter(n=>templates[n].front.some(l=>l.kind==='glasses'))
 assert.equal(wearers.length,14)
 for(const name of wearers){
  const old=project.cast[name]=structuredClone(features[name]||templates[name])
  for(const [view,ls] of Object.entries(old)){
   const frame=ls.find(l=>l.id==='glasses')
   assert.equal(!!frame,!['back','Rear R','Rear L'].includes(view),name+' '+view)
   if(!frame)continue
   const pupils=ls.filter(l=>l.kind==='eyes')
   assert.equal(pupils.length,['side','Left'].includes(view)?1:2,name+' '+view)
   assert(pupils.every(p=>p.parent===frame.parent&&p.k!==frame.k))
   assert(win.partVectors[frame.k]&&stock[frame.k].master)
   if(heads[name]||eyes[name])old[view]=ls.filter(l=>l!==frame).map(l=>{
    if(heads[name]&&l.id==='head')return heads[name][view]
    return eyes[name]?.[view]?.find(p=>p.id===l.id)??l
   })
  }
 }
 upgradeParts(project)
 upgradeParts(project)
 for(const name of wearers)assert.deepEqual(project.cast[name],templates[name],name)
 const legacy={cast:structuredClone(prior),custom:{},masters:{}}
 upgradeParts(legacy)
 for(const name in prior)assert.deepEqual(legacy.cast[name],templates[name],name)
 console.log('Glasses, independent pupils and legacy bird registrations passed.')
}
// Kit's former single drawing must reopen as two independent, editable
// assets without changing the rest of the rig or re-adding a removed hat.
{
 const {heads,art}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/kit-594.json.gz')))
 const {views}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/features-598.json.gz')))
 const name='Kit · Ink',kit=templates[name],copy=structuredClone(views[name])
 for(const [view,ls] of Object.entries(copy)){
  const i=ls.findIndex(l=>l.id==='head'),head=ls[i],hat=ls[i+1]
  assert.equal(hat.id,'hat')
  for(const dict of [win.partVectors,win.partTalkVectors]){
   assert(!dict[head.k].includes('#457775')&&dict[hat.k].includes('#457775'))
  }
  assert(!stock[heads[view].k]&&retiredParts[heads[view].k])
  ls.splice(i,2,heads[view])
 }
 const saved={cast:{[name]:structuredClone(copy),duplicate:copy},custom:{},masters:{}}
 const old=copy.front.find(l=>l.id==='head')
 old.poses={Walk:{x:old.x+7,r:18},Talk:{k:'private'}}
 saved.custom.private={...art[old.k],name:'Private face'}
 copy.front.forEach((l,i)=>l.order={Walk:copy.front.length-1-i})
 upgradeParts(saved)
 assert.deepEqual(saved.cast[name],kit)
 const hat=copy.front.find(l=>l.id==='hat'),face=copy.front.find(l=>l.id==='head')
 assert.equal(hat.poses.Walk.x,hat.x+7)
 assert.equal(face.poses.Walk.r,18)
 const hair=copy.front.find(l=>l.id==='hair')
 assert.equal(hair.order.Walk,face.order.Walk+1)
 assert.equal(hat.order.Walk,face.order.Walk+kit.front.findIndex(l=>l.id==='hat')-kit.front.findIndex(l=>l.id==='head'))
 assert(hat.poses.Talk.hide&&face.poses.Talk.k==='private')
 assert(validRig(copy.front))
 copy.front.splice(copy.front.indexOf(hat),1)
 const edited=structuredClone(copy)
 upgradeParts(saved)
 assert.deepEqual(copy,edited)
 const prior=art[old.k]
 for(const item of [prior,prior.talk])assert(win.rigMasters[item.master])
 saved.masters[prior.master]={urls:{[old.k]:'edited'}}
 saved.cast.private={front:[old]}
 upgradeParts(saved)
 assert.deepEqual(saved.cast.private.front,[old])
 assert.equal(resolveArt(saved,old.k).url,'edited')
}
// Rebuild Bear's previous head on a disposable copy. The arms, visible
// eye and mouth have their own saved settings before and after the split.
{
 const name='Bear · Ink',bear=templates[name]
 const {heads}=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/bear-595.json.gz')))
 const extra=['ear_left','ear_right','patch_strap','patch','muzzle','nose']
 const previous={}
 for(const [view,ls] of Object.entries(bear)){
  const rear=['Rear R','back','Rear L'].includes(view)
  const part=id=>ls.find(l=>l.id===id)
  const ids=['ear_left','ear_right','head',...(rear?[]:['eyes']),'patch_strap','patch',...(rear?[]:['muzzle','nose','mouth'])]
  assert.deepEqual(ls.slice(-ids.length).map(l=>l.id),ids)
  assert.equal(!!part('patch').hide,rear)
  assert(!part('patch_strap').hide)
  for(const id of ids)if(id!=='head')assert.equal(part(id).parent,'head')
  for(const [dict,frame] of [[win.partVectors,'base'],[win.partTalkVectors,'talk']]){
   const keys=ids.map(id=>part(id).k)
   assert.equal(new Set(keys.map(k=>win.rigFits[frame][k].id)).size,keys.length)
   assert.deepEqual(ids.filter(id=>dict[part(id).k].includes('#ffca43')),['patch'])
   assert.equal(dict[part('head').k].match(/<ellipse /g).length,1)
  }
  previous[view]=structuredClone(ls.filter(l=>!extra.includes(l.id)).map(l=>l.id==='head'?heads[view]:l))
 }
 const saved={cast:{[name]:structuredClone(previous),duplicate:previous},custom:{}}
 const shoulder=previous.side.find(l=>l.id==='shoulder_left')
 shoulder.poses={Wave:{r:-49.3,scaleX:2.08}}
 const old=previous.front.find(l=>l.id==='head')
 old.poses={Walk:{x:old.x+5},Talk:{k:'replacement'}}
 saved.custom.replacement={...retiredParts[old.k],name:'Replacement'}
 for(const [i,l] of previous.front.entries())l.order={Wave:previous.front.length-i-1}
 upgradeParts(saved)
 assert.deepEqual(saved.cast[name],bear)
 assert.deepEqual(previous.side.find(l=>l.id===shoulder.id).poses,shoulder.poses)
 const face=previous.front.find(l=>l.id==='head')
 for(const id of extra){
  const l=previous.front.find(l=>l.id===id)
  assert.equal(l.poses.Walk.x,l.x+5)
  assert(l.poses.Talk.hide)
  assert.equal(l.order.Wave<face.order.Wave,id.startsWith('ear_'))
 }
 const walk=poseLayers(previous.front,'Walk')
 walk.find(l=>l.id==='patch').r=12
 writePose(previous.front,'Walk',walk)
 upgradeParts(saved)
 assert.deepEqual(poseLayers(previous.front,'Walk'),walk)
 assert.equal(poseLayers(previous.front,'Wave').find(l=>l.id==='patch').r,0)
 assert(validRig(previous.front))
 console.log('Bear head, ears, strap, patch, muzzle, nose, mouth and saved overrides passed.')
}
// A shared style label alone is insufficient. Exercise the actual asset lookup
// used by Character Parts, the character catalog and animation previews.
for(const [k,a] of Object.entries(stock)){
 for(const [frame,item] of [['base',a],['talk',a.talk]])if(item){
  const id=item.master
  assert.equal(win.rigFits[frame][k].id,id)
  assert.equal(win.rigMasters[id].frame,frame)
 }
}
// Exercise the actual shared-edit lookup, including saved layer overrides.
// Each raster is a registration of one editable master, not another drawing.
{
 const project={cast:templates,custom:{},masters:{}}
 const editCode=read('Mac/part-art.js')
 const api=Function('window','S',first('Character Parts.html')+'\n'+read('Mac/ink-library.js')+'\n'+
  editCode.slice(editCode.indexOf('function masterId('),editCode.indexOf('function placement('))+
  ';return {masterId,masterUsers,registered}')(win,project)
 const users=new Set(),registered=new Set(),merged=new Set()
 for(const [frame,fits] of Object.entries(win.rigFits)){
  const talk=frame==='talk'
  for(const [key,{id}] of Object.entries(fits)){
   const drawing=stock[key]||retiredParts[key]
   const item=talk?drawing.talk:drawing
   assert.equal(api.masterId(key,talk),id)
   assert(api.registered(id,frame,key))
   const prev=item.previousMaster
   if(prev){
    assert(api.registered(prev,frame,key))
    assert(win.legacyMasters[prev]&&!win.rigMasters[prev])
    project.masters[prev]={urls:{[key]:'saved'}}
    assert.equal(api.masterId(key,talk),prev)
    const saved=resolveArt(project,key)
    assert.equal((talk?saved.talk:saved).url,'saved')
    delete project.masters[prev]
    merged.add(id)
   }
   ;(project.masters[id]??={urls:{}}).urls[key]='test-'+id
  }
 }
 for(const [name,views] of Object.entries(project.cast))for(const ls of Object.values(views)){
  for(const key of artworkKeys(ls)){
   const a=stock[key]
   assert(a?.master,name+' missing stock master '+key)
   const result=resolveArt(project,key)
   assert.equal(result.url,'test-'+a.master)
   if(a.talk)assert.equal(result.talk.url,'test-'+a.talk.master)
   users.add(name);registered.add(key)
  }
 }
 const hand=templates['Mushroom · Ink'].front.find(l=>l.kind==='hand')
 const linked=api.masterUsers(stock[hand.k].master,false)
 assert(linked.includes('Mushroom · Ink')&&linked.length>=32)
 assert(merged.size>0)
 console.log(users.size+' stock rigs, '+registered.size+' fitted keys, '+merged.size+' consolidated masters. Mushroom hand links '+linked.length+' characters.')
}

function frontMouth(name){return templates[name+' · Ink'].front.find(l=>l.id==='mouth').k}
for(const group of [['Bea','Kit','Dee','Spritz','Inspector','Graffiti Kid','Curator'],['Gus','Ollie'],['Sal','Fry Guys']]){
 const keys=group.map(frontMouth),id=stock[keys[0]].master
 assert(keys.every(k=>stock[k].master===id))
 const urls=Object.fromEntries(keys.map(k=>[k,'updated-'+k]))
 const state={masters:{[id]:{urls}},custom:{}}
 for(const k of keys){
  assert.equal(resolveArt(state,k).url,urls[k])
  assert.equal(resolveArt(state,k).talk,stock[k].talk)
 }
 state.custom[keys[0]]={url:'private'}
 assert.equal(resolveArt(state,keys[0]).url,'private')
 assert.equal(resolveArt(state,keys[1]).url,urls[keys[1]])
}
console.log(Object.keys(win.rigMasters).length,'masters. Shared edits, private artwork and separate speech checked.')
const partsPage=read('Character Parts.html')
const frame=Function(partsPage.slice(partsPage.indexOf('function usesBaseArt('),partsPage.indexOf('function jointForAction('))+
 partsPage.slice(partsPage.indexOf('function frameDrawing('),partsPage.indexOf('function render('))+';return frameDrawing')()
{
 const rig=structuredClone(templates[alien]),before=structuredClone(rig)
 const view=poseLayers(rig.side,'Walk'),sleeve=view.find(l=>l.id==='shoulder_right')
 const box=frame(sleeve,stock[sleeve.k],null)
 sleeve.scaleX=2
 sleeve.scaleY=.75
 writePose(rig.side,'Walk',view)
 const saved=JSON.parse(JSON.stringify(rig))
 const resized=poseLayers(saved.side,'Walk').find(l=>l.id===sleeve.id)
 const b=frame(resized,stock[resized.k],null)
 assert.deepEqual([b.x,b.y,b.w,b.h],[box.x*2,box.y*.75,box.w*2,box.h*.75])
 assert.deepEqual(saved.front,before.front)
 assert.deepEqual(poseLayers(saved.side,'Rest'),poseLayers(before.side,'Rest'))
 sleeve.scaleX=sleeve.scaleY=1
 writePose(rig.side,'Walk',view)
 assert.deepEqual(rig,before)
}
function checkVector(svg,item){
 const png=Buffer.from(item.url.split(',')[1],'base64')
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20)
 assert(svg.includes('viewBox="0 0 '+w+' '+h+'"')&&!svg.includes('<image'),item.name)
}
for(const [k,a] of Object.entries(stock)){
 checkVector(win.partVectors[k],a)
 if(a.talk){
  const t=a.talk
  checkVector(win.partTalkVectors[k],t)
  for(const flip of [false,true]){
   const l={w:2*t.baseW,h:2*t.baseH,px:.2,py:.4,flip}
   const box=frame(l,a,null,true)
   assert.equal(box.w,t.w*2)
   assert.equal(box.h,t.h*2)
   assert.equal(box.x,-(flip?.8:.2)*l.w+2*t.dx)
   assert.equal(box.y,-.4*l.h+2*t.dy)
  }
 }
}
const unused=Function('S',partsPage.slice(partsPage.indexOf('function unusedImports()'),partsPage.indexOf("$('cleanup').onclick"))+';return unusedImports()')
assert.deepEqual(unused({custom:{spare:{},used:{}},cast:{A:{front:[]},B:{back:[{hide:true,k:'used'}]}}}),['spare'])
console.log('SVG artboards, mirrored Talk scaling and unused import selection passed.')
const drawOrder=Function(partsPage.slice(partsPage.indexOf('function matrixList('),partsPage.indexOf('function render('))+';return drawOrder')()
const front=[{id:'arm',order:{Talk:1}},{id:'body',order:{Talk:0}}]
assert.deepEqual(drawOrder(front,'Talk').map(l=>l.id),['body','arm'])
for(const action of ['Rest','Walk','Idle','Run','Wave','Hop','Float']){
 assert.deepEqual(drawOrder(front,action).map(l=>l.id),['arm','body'])
}
assert.equal(front[0].id,'arm')
console.log('Pose order is independent and preserves the rig hierarchy.')

// Pose edits must survive the same JSON round trip used by the native bridge.
const baseRig=structuredClone(templates[alien].front),stand=poseLayers(baseRig,'Rest')
const palm=stand.find(l=>l.id==='hand_right'),joint=palm.id
palm.x+=12;palm.px=.42;palm.r=17;palm.k='stand-palm'
stand.push({...palm,id:'prop',parent:joint,k:'stand-prop',poseOnly:'Rest'})
writePose(baseRig,'Rest',stand)
const restored=JSON.parse(JSON.stringify(baseRig))
assert(validRig(restored))
assert.deepEqual(poseLayers(restored,'Rest'),stand)
assert.deepEqual(poseLayers(restored,'Walk'),poseLayers(templates[alien].front,'Base'))
assert(artworkKeys(restored).includes('stand-palm'))
restored.find(l=>l.id===joint).y+=4
assert.equal(poseLayers(restored,'Rest').find(l=>l.id===joint).y,palm.y+4)
restored.find(l=>l.id===joint).poses.Rest.parent='prop'
assert(!validRig(restored))
console.log('Pose-local drawings, position, pivots, inheritance, props and parent validation passed.')

const split=structuredClone(priorFaces)
const move=split[jo].front.find(l=>l.id==='head')
move.x+=6
move.poses={Talk:{x:move.x+2}}
upgradeParts({cast:split,custom:{},mouseNoseVersion:1})
for(const id of ['eye_left','eye_right','mouth','shorts']){
 const l=split[jo].front.find(p=>p.id===id)
 assert(l&&stock[l.k])
 if(id!=='shorts'){
  assert.equal(l.parent,'head')
  assert.equal(l.x,templates[jo].front.find(p=>p.id===id).x+6)
  assert.equal(l.poses.Talk.x,l.x+2)
 }
}
for(const [name,views] of Object.entries(priorFaces))for(const view of Object.keys(views)){
 if(name!==jo||view!=='front')assert.deepEqual(split[name][view],templates[name][view])
 for(const l of templates[name][view])if(l.id.startsWith('shoulder_'))assert.equal(l.parent,l.id.replace('shoulder','arm'))
}
const arms=items.filter(([,a])=>a.kind==='arm')
const uniqueArms=distinctDrawings(arms,'Matching',{})
assert.equal(uniqueArms.length,new Set(arms.map(([,a])=>a.partStyle)).size)
for(const talk of [false,true]){
 const styles=distinctDrawings(items,'All art',{},talk)
 const id=a=>a.kind+'|'+(talk&&a.talkStyle||a.partStyle)
 assert(items.every(([,a])=>a.partStyle))
 assert.equal(styles.length,new Set(items.map(([,a])=>id(a))).size)
 const master=a=>(talk&&a.talk?.master)||a.master
 assert.equal(styles.length,new Set(items.map(([,a])=>master(a))).size)
 const sleeves=styles.filter(([,a])=>a.kind==='shoulder').map(([,a])=>id(a))
 assert(sleeves.includes('shoulder|Open sleeve · teal seam'))
 assert(sleeves.includes('shoulder|Rounded sleeve · cream'))
 const mouth=styles.filter(([,a])=>a.kind==='mouth').map(([,a])=>id(a))
 if(!talk)for(const label of ['Straight mouth','Smile mouth','Frown','Single tooth'])assert(mouth.some(name=>name.startsWith('mouth|'+label)))
 assert.equal(distinctDrawings(items,'Custom',{},talk).length,items.length)
}
console.log('Stock splits, face offsets and sleeve joints passed.',uniqueArms.length,'distinct resting arm drawings.')

const oldArms=structuredClone(priorArms)
upgradeParts({cast:oldArms,custom:{},mouseNoseVersion:1})
let armsChecked=0,poseCount=0
for(const name of expected)for(const [view,ls] of Object.entries(templates[name])){
 if(priorArms[name]?.[view])assert.deepEqual(oldArms[name][view],ls,name+' '+view)
 for(const upper of ls.filter(l=>l.kind==='arm')){
  const lower=ls.find(l=>l.id==='fore'+upper.id)
  assert(lower&&lower.parent===upper.id&&lower.kind==='forearm',name+' '+view+' '+upper.id)
  const palm=ls.find(l=>l.id===upper.id.replace('arm_','hand_'))
  if(palm)assert.equal(palm.parent,lower.id,name+' '+view)
  armsChecked++
 }
 for(const action of ['Rest','Idle','Walk','Run','Float','Hop','Wave','Talk']){
  const pose=poseLayers(ls,action)
  assert(validRig(pose))
  for(const part of pose){
   const item=stock[part.k]
   const rect=frame(part,item,null,action==='Talk')
   assert([rect.x,rect.y,rect.w,rect.h].every(Number.isFinite))
  }
  poseCount++
 }
}
console.log(armsChecked,'articulated arms and',poseCount,'view/action combinations passed.')
// Talk shifts a joint inside its crop. Reopening it must not double that offset.
const gestureBase=structuredClone(templates[jo].front)
const gesturePose=poseLayers(gestureBase,'Talk')
const elbow=gesturePose.find(l=>l.kind==='forearm'&&l.talkPivot)
assert(elbow)
const orig=gestureBase.find(l=>l.id===elbow.id)
const box=frame(orig,stock[orig.k],null,true),moved=frame(elbow,stock[elbow.k],null,true)
assert(Math.abs(elbow.x+moved.x-orig.x-box.x)<1e-6)
assert(Math.abs(elbow.y+moved.y-orig.y-box.y)<1e-6)
elbow.r+=20
writePose(gestureBase,'Talk',gesturePose)
assert.deepEqual(orig.poses.Talk,{r:20})
assert.deepEqual(poseLayers(JSON.parse(JSON.stringify(gestureBase)),'Talk'),gesturePose)
assert.equal(poseLayers(gestureBase,'Walk').find(l=>l.id===elbow.id).r,0)
console.log('Talk elbow registration, rotation and save round trip passed.')

// Exercise the same per-view migration used by both the editor and catalog.
const {priorEyes,splitSavedEyes}=Function(first('Character Parts.html')+'\n'+read('Mac/ink-library.js')+';return {priorEyes,splitSavedEyes}')()
const palette=items.filter(([,a])=>a.eyeStyle)
assert.equal(palette.length,8)
const legacyEyes={cast:{},custom:{}}
for(const [n,views] of Object.entries(priorEyes))for(const [v,layer] of Object.entries(views)){
 assert(!stock[layer.k]&&retiredParts[layer.k],n+' pair must leave the picker')
 ;(legacyEyes.cast[n]??={})[v]=[structuredClone(layer)]
}
splitSavedEyes(legacyEyes)
for(const [n,views] of Object.entries(legacyEyes.cast))for(const [v,eyes] of Object.entries(views)){
 assert.deepEqual(eyes,templates[n][v].filter(l=>l.kind==='eyes'),n+' '+v)
 assert.deepEqual(eyes.map(l=>l.id).sort(),['eye_left','eye_right'])
}
const pair=structuredClone(priorEyes[jo].front)
pair.x+=3
pair.poses={Walk:{y:pair.y+4},Talk:{hide:true}}
const sample={cast:{copy:{front:[pair]}},custom:{}}
splitSavedEyes(sample)
splitSavedEyes(sample)
const parts=sample.cast.copy.front
assert.equal(parts.length,2)
for(const l of parts){
 assert.equal(l.x,templates[jo].front.find(t=>t.id===l.id).x+3)
 assert.equal(l.poses.Walk.y,l.y+4)
 assert(l.poses.Talk.hide)
}
const link={checked:false}
const controls=Function('layers','$',partsPage.slice(partsPage.indexOf('function child('),partsPage.indexOf('// Trace is a workspace'))+partsPage.slice(partsPage.indexOf('function otherEye('),partsPage.indexOf('function pivot('))+';return {move}')(()=>parts,()=>link)
const lastX=parts[1].x
controls.move(parts[0],2,0)
assert.equal(parts[1].x,lastX)
link.checked=true
controls.move(parts[0],-1,0)
assert.equal(parts[1].x,lastX-1)
console.log('Shared single-eye palette, saved offsets and independent/linked edits passed.')
