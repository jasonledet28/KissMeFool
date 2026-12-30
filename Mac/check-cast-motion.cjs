// Run from the Laces root. Exercise the same pose setup, playback and
// drawing functions as Character Parts on disposable copies of the cast.
const assert=require('node:assert/strict'),read=f=>require('node:fs').readFileSync(f,'utf8')
const html=read('Character Parts.html'),shim=read('Mac/check-ufo-motion.cjs')
const orbitCycles=Function(read('Animation-Lab.html').split('<script>')[1].split('</script>')[0]+';return orbitCycles')()
const Matrix=Function(shim.slice(shim.indexOf('class Matrix{'),shim.indexOf('const part='))+';return Matrix')()
const api=Function('DOMMatrix',[
 html.split('<script>')[1].split('</script>')[0],read('Mac/ink-library.js'),
 html.slice(html.indexOf('function matrixList('),html.indexOf('function render(')),
 `const field={},$=()=>field
 return {templates,stock,separateView,fitCastPass642,fitCastPass655,fitCastPass664,fitCastPass667,fitCastPass669,fitCastPass670,rigBatches,priorArtist,broccoliFit,writePose,freeHand,drawingMatrix,priorFeatures,splitHeadDetails,joinActions,courtPlayer,rigViewKeys,rigActions,validRig,poseLayers,drawOrder,fitCastPass,frameDrawing,flightDrawing,
 frame(ls,config,t,S){
  const {dir,act,part}=config
  field.value=act
  const m=matrixList(t,config,ls,S)
  if(t!=null)classicMotion(m,ls,dir,act,t,config,S,part)
  return m
 }}`
].join('\n'))(Matrix)
const {templates,rigViewKeys,rigActions,poseLayers,fitCastPass}=api
const names=Object.keys(templates)
assert(names.length>=105)
assert.equal(rigViewKeys.length,8)
assert.equal(rigActions.length,8)

// One edited pose must not block another heading or gesture. A manual
// base rig, private drawing, or added pose layer protects the whole view.
const mouse='Basketball Mouse · Ink',views=structuredClone(templates[mouse])
const edits={cast:{[mouse]:views},custom:{}}
views.front[0].poses={Wave:{x:77,r:13}}
views.front[1].order={Run:0}
views.side[0].y+=3
views.back[0].order={Base:3}
views.Left.push({...views.Left[0],id:'extra',poseOnly:'Hop'})
const saved=structuredClone(views)
assert(fitCastPass(edits)>0)
for(const act of ['Run','Wave'])assert.deepEqual(poseLayers(views.front,act),poseLayers(saved.front,act),act+' edit')
for(const key of ['side','back','Left'])assert.deepEqual(views[key],saved[key],key+' manual view')
assert.notDeepEqual(poseLayers(views.front,'Walk'),poseLayers(saved.front,'Walk'))
const local=structuredClone(templates[mouse]),key=local.front[0].k
fitCastPass({cast:{[mouse]:local},custom:{[key]:{...api.stock[key]}}})
assert.deepEqual(local.front,templates[mouse].front,'private artwork')

const S={cast:structuredClone(templates),custom:{}},count=fitCastPass(S)
assert(count>0)
for(const name of ['Mountain','Ghost','Alien','Astronaut','Jo','Pip','Nico','Ace','Sal','Bea','Kit']){
 const part=name+' · Ink'
 const expected=structuredClone(templates[part])
 if(['Sal','Bea','Kit'].includes(name))for(const key of ['side','Left']){
  const sign=key==='side'?1:-1,mouth=expected[key].find(l=>l.id==='mouth')
  mouth.x-=sign*({Sal:12,Bea:14,Kit:10})[name]
  if(name==='Sal'){
   mouth.y--
   const hair=expected[key].find(l=>l.id==='mustache')
   hair.x-=sign*7;hair.y--
  }
 }
 assert.deepEqual(S.cast[part],expected,part+' changed protected rig')
}
// Repair only the stock registrations that actually crowd the headphone
// cup or the glasses. Never re-fit over an artist's pose or private drawing.
{
 const parts=['DJ','Bookworm','Teacher','Scientist','Librarian'].map(s=>s+' Mouse · Ink')
 const before={cast:Object.fromEntries(parts.map(k=>[k,structuredClone(templates[k])])),custom:{}}
 api.fitCastPass642(before)
 const after=structuredClone(before)
 assert.equal(fitCastPass(after),21)
 assert.equal(fitCastPass(after),0)
 for(const part of parts)for(const key of rigViewKeys){
  const ls=after.cast[part][key],original=before.cast[part][key]
  if(JSON.stringify(ls)===JSON.stringify(original))continue
  const by=id=>ls.find(l=>l.id===id)
  if(part===parts[0]){
   assert(Math.abs(by('nose').x-by('head').x)<16)
   assert(Math.abs(by('nose').x-poseLayers(ls,'Talk').find(l=>l.id==='mouth').x)<1)
  }else if(by('eyes'))assert(Math.abs(by('eyes').x-by('glasses').x)<2)
  else for(const id of ['eye_left','eye_right'])assert(Math.abs(by(id).x-by('glasses').x)<=10)
  for(const kind of ['pose','art','order']){
   const view=structuredClone(original),layer=view.find(l=>l.id==='nose')
   const project={cast:{[part]:{[key]:view}},custom:{},castFitVersion:642}
   if(kind==='pose')(layer.poses??={}).Idle={x:layer.x+.01}
   if(kind==='order')(layer.order??={}).Base=13
   if(kind==='art')project.custom[layer.k]={...api.stock[layer.k]}
   const prior=structuredClone(view)
   assert.equal(fitCastPass(project),0)
   assert.deepEqual(project.cast[part][key],prior)
  }
 }
}
// Rear hats have their own drawing. Upgrade only untouched old stacks.
{
 const hat=ls=>ls.find(l=>l.id==='hat')
 for(const label of ['Cap Boy','King Mouse','Student Mouse','Doctor Mouse','Nurse Mouse','Officer Mouse','Firefighter Mouse','Barista Mouse','Skater Mouse','Mail Carrier Mouse','Ranger Mouse']){
  const part=label+' · Ink',views=templates[part]
  const prior={cast:{[part]:structuredClone(views)},custom:{},castFitVersion:649}
  for(const [rear,front] of [[3,1],[4,0],[5,7]]){
   const key=rigViewKeys[rear],old=hat(views[rigViewKeys[front]])
   assert.notEqual(api.stock[old.k].url,api.stock[hat(views[key]).k].url,part+' '+key)
   Object.assign(hat(prior.cast[part][key]),old)
  }
  const clean=structuredClone(prior)
  assert.equal(fitCastPass(clean),3)
  assert.deepEqual(clean.cast[part],views)
  hat(prior.cast[part].back).x+=.1
  prior.custom[hat(prior.cast[part]['Rear R']).k]={url:'private'}
  hat(prior.cast[part]['Rear L']).poses={Wave:{r:2}}
  const copy=structuredClone(prior.cast)
  assert.equal(fitCastPass(prior),0)
  assert.deepEqual(prior.cast,copy)
 }
}

// The speaking crops must clear both sides of the cup or stalk without
// shifting the approved eye position when the mouth opens.
for(const name of ['Broccoli · Ink','Coffee Cop · Ink']){
 const stalk=name.startsWith('Broccoli')
 for(const key of ['side','Left','¾ R','¾ L']){
  const ls=S.cast[name][key],head=ls.find(l=>l.id==='head')
  const features=ls.filter(l=>l.parent==='head'&&['mouth','eyes','mustache'].includes(l.kind))
  assert(features.some(l=>l.kind==='mouth'))
  for(const l of features){
   const a=api.stock[l.k],f=api.frameDrawing(l,a,null,true)
   assert.equal(f.speak,!(stalk&&l.kind==='eyes'))
   const x=l.x+f.x+f.w/2-head.x
   assert(Math.abs(x)+f.w/2<(stalk?22:53),name+' '+key+' '+l.id+' crosses face')
   const closed=api.frameDrawing(l,a,null)
   assert(Math.abs(closed.x+closed.w/2-f.x-f.w/2)<.001,name+' '+key+' '+l.id+' jumps sideways between expressions')
   assert(Math.abs(closed.y+closed.h/2-f.y-f.h/2)<.001,name+' '+key+' '+l.id+' jumps vertically between expressions')
   if(l.kind==='mouth')assert.equal(Math.sign(x),['Left','¾ L'].includes(key)?-1:1)
  }
 }
}
// The ¾ bills must clear the pupils. Toucan's open drawing used
// to shrink to the short shared crop and shift the shut bill sideways.
for(const key of ['¾ R','¾ L']){
 for(const label of ['Glasses Chick','Dot Triangle','Aviator','Toucan']){
  const ls=S.cast[label+' · Ink'][key],bill=ls.find(l=>l.id==='beak')
  for(const eye of ls.filter(l=>l.kind==='eyes'))
   assert(bill.y-bill.h/2>eye.y+eye.h/2,label+' '+key+' touches bill')
 }
 const part='Toucan · Ink',bill=S.cast[part][key].find(l=>l.id==='beak'),a=api.stock[bill.k]
 const closed=api.frameDrawing(bill,a,null),open=api.frameDrawing(bill,a,null,true)
 assert(open.jaw?.open===1&&!open.speak&&open.url===closed.url&&open.w>40&&open.w===closed.w&&open.x===closed.x)
 assert.equal(api.frameDrawing(bill,{...a},null,true).w,a.talk.w,'private open bill stretched')
 const prior={cast:{[part]:structuredClone(templates[part])},custom:{}}
 api.fitCastPass642(prior)
 for(const kind of ['pose','art']){
  const ls=structuredClone(prior.cast[part][key])
  const copy={cast:{[part]:{[key]:ls}},custom:{},castFitVersion:653}
  if(kind==='pose')ls[0].poses={Talk:{x:ls[0].x+.25}}
  else copy.custom[bill.k]={...a}
  const before=structuredClone(ls)
  fitCastPass(copy)
  assert.deepEqual(copy.cast[part][key],before)
  copy.custom={}
  fitCastPass(copy)
  assert.deepEqual(copy.cast[part][key],before,'a reopened view was refitted')
 }
}
// A saved 2.18.662 bird gets the same turn as a new rig. No repeated
// displacement, reordering of edited layers or change to front/back.
{
 const chick='Square Chick · Ink',owl='Owl · Ink'
 const old={cast:{[chick]:structuredClone(templates[chick]),[owl]:structuredClone(templates[owl])},custom:{}}
 const by=(view,id)=>view.find(l=>l.id===id)
 api.fitCastPass655(old)
 for(const [i,key] of rigViewKeys.entries()){
  by(old.cast[chick][key],'tail').x+=[0,17,11,15,0,-15,-11,-17][i]
 }
 const updated=structuredClone(old)
 assert.equal(fitCastPass(updated),20)
 assert.equal(fitCastPass(updated),0)
 for(const part of [chick,owl]){
  assert.deepEqual(updated.cast[part],S.cast[part])
  for(const key of ['front','back'])assert.deepEqual(updated.cast[part][key],old.cast[part][key])
 }
 for(const [i,key] of rigViewKeys.entries()){
  const v=Math.min(i,8-i),side=i>4?-1:1
  if(v===0||v===4)continue
  const ls=updated.cast[owl][key],prior=old.cast[owl][key],body=by(ls,'body')
  if(v===1){
   for(const id of ['eye_left','eye_right','glasses'])assert.equal(by(ls,id).x,by(prior,id).x+8*side)
  }else if(v===2){
   assert.equal(by(ls,'ear_right').x,body.x)
   assert(ls.indexOf(by(ls,'ear_left'))<ls.indexOf(body))
  }else{
   assert((by(ls,'wing_left').x-body.x)*side<0)
   assert((by(ls,'wing_right').x-body.x)*side>0)
   assert(ls.indexOf(by(ls,'wing_left'))<ls.indexOf(body)&&ls.indexOf(body)<ls.indexOf(by(ls,'wing_right')))
  }
 }
 by(old.cast[chick].side,'tail').x++
 by(old.cast[owl].Left,'ear_right').poses={Wave:{x:205}}
 const edits=structuredClone(old.cast)
 assert.equal(fitCastPass(old),17)
 assert.deepEqual(old.cast[chick].side,edits[chick].side)
 assert.deepEqual(old.cast[owl].Left,edits[owl].Left)
}
// F902. The 32 reviewed headings have the same art and depth throughout
// all seven actions. The animated wing angles must still be independent.
let reviewed=0
for(const label of ['Tall Antenna','Owl','Flamingo','Broccoli Top','Dot Triangle','Flower Wing','Bowtie Bird','Fan Crest','Scarf Bird']){
 const part=label+' · Ink'
 const baseline={cast:{[part]:structuredClone(templates[part])},custom:{}}
 api.fitCastPass664(baseline)
 for(const [dir,key] of rigViewKeys.entries()){
  const v=Math.min(dir,8-dir),side=dir>4?-1:1,raw=S.cast[part][key]
  const prior=baseline.cast[part][key]
  const target=v===3||label==='Scarf Bird'||(['Owl','Bowtie Bird'].includes(label)&&[1,2].includes(v))
  if(target){
   reviewed++
   assert.notDeepEqual(raw,prior,part+' '+key)
   assert(raw.every(l=>!l.poseOnly&&!l.poses?.Rest&&!l.order?.Rest))
   for(const l of prior)assert.deepEqual(raw.find(p=>p.id===l.id).poses,l.poses)
  }else assert.deepEqual(raw,prior,part+' '+key)
  const stand=api.drawOrder(poseLayers(raw,'Rest'),'Rest'),by=id=>stand.find(l=>l.id===id)
  const body=by('body'),behind=l=>stand.indexOf(l)<stand.indexOf(body)
  if(v===3){
   assert(behind(by('wing_left'))&&!behind(by('wing_right')))
   assert((by('wing_left').x-body.x)*side<0&&(by('wing_right').x-body.x)*side>0)
  }
  if(label==='Owl'){
   if(v===1||v===3)assert(behind(by(v===1?'ear_right':'ear_left')))
   if(v===2)assert(by('ear_right').r*side<0)
  }
  if(label==='Bowtie Bird'&&v===1)assert.equal(by('wing_left').x,prior.find(l=>l.id==='wing_left').x-side*14)
  if(label==='Bowtie Bird'&&v===2)assert((by('bow_tie').x-body.x)*side>35)
  if(label==='Scarf Bird')assert(by('scarf').scale<1&&by('scarf').parent==='head')
  const sample=act=>{
   const ls=poseLayers(raw,act)
   return {ls,act,dir,mats:api.frame(ls,{part,dir,act},act==='Rest'?null:.25,S)}
  }
  const rest=sample('Rest')
  for(const act of ['Idle','Walk','Run','Hop','Wave','Talk']){
   const moving=sample(act)
   const placement=ls=>ls.map(l=>[l.id,l.k,l.parent,l.x,l.y,l.scale,l.kind==='ear'?l.r:null])
   assert.deepEqual(placement(api.drawOrder(moving.ls,act)),placement(stand),[part,key,act].join(' '))
   for(const [from,to] of [[rest,moving],[moving,rest]])for(const t of [0,.25,.5,.75,1]){
    const {ls,mats}=api.joinActions(from,to,t,S)
    for(const l of ls){
     const m=mats.get(l)
     assert(m&&Number.isFinite(m.a+m.b+m.c+m.d+m.e+m.f)&&Math.abs(m.a*m.d-m.b*m.c)>1e-6,[part,key,act,l.id,t].join(' '))
    }
   }
  }
 }
}
assert.equal(reviewed,32)
// Check the knot against the chest and the scarf at the exposed neck
// seam. Rear views need the band in front of the breast, below the wing.
{
 const bow='Bowtie Bird · Ink',scarf='Scarf Bird · Ink'
 const old={cast:{[bow]:structuredClone(templates[bow]),[scarf]:structuredClone(templates[scarf])},custom:{}}
 api.fitCastPass667(old)
 const saved=structuredClone(old)
 assert.equal(fitCastPass(old),10)
 for(const [dir,key] of rigViewKeys.entries()){
  const v=Math.min(dir,8-dir),ls=old.cast[scarf][key],band=ls.find(l=>l.id==='scarf')
  assert.equal(band.y,v>=3?296.75:v===0?317.75:315.75)
  const previous=saved.cast[scarf][key].find(l=>l.id==='scarf')
  assert.equal(band.x,previous.x-(dir>4?-1:1)*[0,3,6,0,0][v])
  assert.equal(band.scale,.72)
  assert(ls.indexOf(band)>ls.findIndex(l=>l.id==='body'))
  assert(ls.slice(ls.indexOf(band)+1).some(l=>l.id.startsWith('wing_')))
  const profile=old.cast[bow][key]
  if(v===2)assert.equal(profile.find(l=>l.id==='bow_tie').x,dir===2?287.75:192.25)
  else assert.deepEqual(profile,saved.cast[bow][key])
  for(const name of [bow,scarf])assert.deepEqual(old.cast[name][key],S.cast[name][key])
 }
 // An open 668 copy already has the lower band and the profile bow.
 const interim=structuredClone(old)
 interim.castFitVersion=668
 for(const [dir,key] of rigViewKeys.entries()){
  const band=interim.cast[scarf][key].find(l=>l.id==='scarf')
  band.x=saved.cast[scarf][key].find(l=>l.id==='scarf').x
  band.y=Math.min(dir,8-dir)>=3?298.75:315.75
 }
 const privateCopy=structuredClone(interim)
 privateCopy.cast[scarf].back.find(l=>l.id==='scarf').scale=.66
 assert.equal(fitCastPass(privateCopy),7)
 assert.equal(privateCopy.cast[scarf].back.find(l=>l.id==='scarf').scale,.66)
 assert.equal(fitCastPass(interim),8)
 assert.deepEqual(interim.cast,old.cast)
 saved.cast[scarf].front.find(l=>l.id==='scarf').poses={Rest:{y:312}}
 saved.cast[bow].Left.reverse()
 const before=structuredClone(saved.cast)
 assert.equal(fitCastPass(saved),8)
 assert.deepEqual(saved.cast[scarf].front,before[scarf].front)
 assert.deepEqual(saved.cast[bow].Left,before[bow].Left)
 assert.equal(fitCastPass(saved),0)
}
// An existing Stand-only adjustment in 666 must be promoted once. Leave
// another profile with a custom Wave and a private scarf drawing alone.
{
 const part='Owl · Ink',scarf='Scarf Bird · Ink'
 const old={cast:{[part]:structuredClone(templates[part]),[scarf]:structuredClone(templates[scarf])},custom:{}}
 api.fitCastPass664(old)
 for(const key of ['side','Left']){
  const ls=old.cast[part][key],pose=poseLayers(ls,'Rest')
  pose.find(l=>l.id==='ear_right').r=key==='side'?-26:26
  api.writePose(ls,'Rest',pose)
 }
 old.castFitVersion=666
 old.cast[part].Left.find(l=>l.id==='ear_right').poses.Wave={r:7}
 const layer=S.cast[scarf].front.find(l=>l.id==='scarf')
 old.custom[layer.k]={url:'private'}
 const saved=structuredClone(old.cast)
 assert.equal(fitCastPass(old),1)
 assert.deepEqual(old.cast[part].side,S.cast[part].side)
 assert.deepEqual(old.cast[part].Left,saved[part].Left)
 assert.deepEqual(old.cast[scarf],saved[scarf])
 assert.equal(fitCastPass(old),0)
}
// In 670 Stand alone changed the rear wing depth. Check the older Cap Bird
// crop too, including a saved pivot that must keep its registration.
for(const label of ['Crown Goose','Fluff Ball','Flock Cap Bird','Stripe Block','Spike Crest','Cap Bird']){
 const name=label+' · Ink',project={cast:{[name]:structuredClone(templates[name])},custom:{}}
 api.fitCastPass669(project)
 const before=structuredClone(project.cast[name])
 assert.equal(api.fitCastPass670(project),2)
 for(const key of rigViewKeys){
  const ls=project.cast[name][key],side=key==='Rear R'?1:key==='Rear L'?-1:0
  if(!side){assert.deepEqual(ls,before[key]);continue}
  for(const act of ['Base',...rigActions])if(act!=='Rest'){
   const resolved=raw=>api.drawOrder(poseLayers(raw,act),act).map(({order,...l})=>l)
   assert.deepEqual(resolved(ls),resolved(before[key]))
  }
  const pose=api.drawOrder(poseLayers(ls,'Rest'),'Rest'),body=pose.find(l=>l.id==='body')
  const wings=pose.filter(l=>l.kind==='wing'&&!l.hide)
  assert.equal(wings.length,label==='Cap Bird'?1:2)
  assert((wings.at(-1).x-body.x)*side>0&&pose.indexOf(wings.at(-1))>pose.indexOf(body))
  if(wings.length===2)assert((wings[0].x-body.x)*side<0&&pose.indexOf(wings[0])<pose.indexOf(body))
  const edited=structuredClone(before[key]),wing=edited.find(l=>l.id==='wing_left')
  if(label==='Cap Bird')Object.assign(wing,{w:28,h:35,px:(side===1?25.5:2.5)/28,py:2.5/35})
  const copy=()=>({cast:{[name]:{[key]:structuredClone(edited)}},custom:{},castFitVersion:669})
  assert.equal(api.fitCastPass670(copy()),1)
  wing.px+=.01
  const local=copy()
  assert.equal(api.fitCastPass670(local),0)
  assert.deepEqual(local.cast[name][key],edited)
 }
}
// F904. Exercise the whole flock, including birds without individual
// notes. Check the painted depth and the side of the actual wave.
{
 const birds=api.rigBatches.flat().filter(n=>templates[n]?.['Rear R']?.some(l=>l.kind==='wing'))
 assert(birds.length>=21)
 const saved={cast:Object.fromEntries(birds.map(n=>[n,structuredClone(templates[n])])),custom:{}}
 api.fitCastPass669(saved)
 const interim=structuredClone(saved)
 api.fitCastPass670(interim)
 for(const source of [saved,interim]){
  const before=structuredClone(source.cast)
  assert.equal(fitCastPass(source),26+8) // include Aviator's eight hat splits
  for(const name of birds)for(const [dir,key] of rigViewKeys.entries()){
   const ls=source.cast[name][key]
   assert.deepEqual(ls,S.cast[name][key])
   if(dir!==3&&dir!==5){
    if(name==='Aviator · Ink'){
     const rest=api.drawOrder(poseLayers(ls,'Rest'),'Rest').map(l=>l.id)
     assert(rest.includes('flap_left')&&rest.includes('flap_right'))
     assert.equal(rest.indexOf('flap_right')<rest.indexOf('head'),[1,2,6].includes(dir))
     const others=layers=>layers.filter(l=>!['hat','flap_left','flap_right'].includes(l.id))
     assert.deepEqual(others(ls),others(before[name][key]))
    }else assert.deepEqual(ls,before[name][key])
    continue
   }
   const side=dir===3?1:-1
   for(const act of rigActions){
    const layers=poseLayers(ls,act),draw=api.drawOrder(layers,act)
    const body=draw.find(l=>l.id==='body'),wings=draw.filter(l=>l.kind==='wing'&&!l.hide)
    if(name==='Cap Bird · Ink'&&act==='Rest'){
     assert.deepEqual(wings.map(l=>l.id),['wing_right'])
     assert((wings[0].x-body.x)*side>0&&draw.indexOf(wings[0])>draw.indexOf(body))
     continue
    }
    assert.equal(wings.length,2)
    const [far,near]=wings
    assert(draw.indexOf(far)<draw.indexOf(body)&&draw.indexOf(near)>draw.indexOf(body))
    assert((far.x-body.x)*side<0&&(near.x-body.x)*side>0,[name,key,act].join(' '))
    assert(wings.every(l=>l.parent==='body'))
    if(act==='Wave'){
     const m=api.frame(layers,{part:name,dir,act},.42,source)
     const angle=l=>Math.atan2(m.get(l).b,m.get(l).a)
     const turn=l=>Math.abs(Math.sin(angle(l)-angle(body)))
     assert(turn(near)>turn(far)+.2,name+' '+key+' far wing waving')
    }
   }
  }
  assert.equal(fitCastPass(source),0)
 }
 // Reopen a two-wing save. Keep explicit Rest edits and animated overrides.
 {
  const name='Cap Bird · Ink',views=structuredClone(S.cast[name])
  const far=key=>views[key].find(l=>l.id==='wing_left')
  far('Rear L').poses={Wave:{r:17}}
  far('Rear R').poses={Rest:{hide:false,x:199}}
  const local={cast:{[name]:views},custom:{},castFitVersion:671}
  for(const pose of ['Base','Rest']){
   const edited=structuredClone(local)
   edited.cast[name]['Rear L'].find(l=>l.id==='wing_left').order={[pose]:99}
   const saved=structuredClone(edited.cast)
   assert.equal(fitCastPass(edited),0)
   assert.deepEqual(edited.cast,saved)
  }
  const expected=structuredClone(views)
  expected['Rear L'].find(l=>l.id==='wing_left').poses.Rest={hide:true}
  assert.equal(fitCastPass(local),1)
  assert.deepEqual(views,expected)
  far('Rear L').poses.Rest.hide=false
  assert.equal(fitCastPass(local),0)
  assert.equal(far('Rear L').poses.Rest.hide,false)
 }
 // Preserve a private pose on either one-wing rig and a private layer order.
 for(const name of ['Crown Goose · Ink','Cap Bird · Ink','Square Chick · Ink']){
  const local={cast:{[name]:structuredClone(templates[name])},custom:{}}
  api.fitCastPass670(local)
  const views=local.cast[name]
  views['Rear L'].find(l=>l.kind==='wing').poses={Walk:{x:202}}
  views['Rear R'].reverse()
  const prior=structuredClone(views)
  assert.equal(fitCastPass(local),0)
  assert.deepEqual(views,prior)
 }
}
const snapshot=JSON.stringify(S.cast)
assert.equal(fitCastPass(S),0)
assert.equal(JSON.stringify(S.cast)===snapshot,true,'second setup changed the cast')

// Replace only an exact, still-stock Graffiti Kid stack. Check every heading
// twice because early copies used the same art without any pose overrides.
{
 const part='Graffiti Kid · Ink'
 const old=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync(__dirname+'/artist-599.json.gz')))
 for(const source of [old.prior,old.views]){
  const open=()=>({cast:{[part]:structuredClone(source)},custom:{},castFitVersion:599})
  const stock=open()
  fitCastPass(stock)
  assert.deepEqual(stock.cast[part],S.cast[part])
  const alt='Graffiti Kid · Cast revision'
  assert(!Object.hasOwn(stock.cast,alt))
  for(const key of rigViewKeys){
   const ls=stock.cast[part][key]
   const layer=id=>ls.find(l=>l.id===id)
   assert(layer('hood')&&layer('hat').parent==='head'&&layer('prop_left').parent==='hand_left')
   if(key==='front'){
    assert(layer('pocket')&&layer('drawstrings'))
    assert(ls.indexOf(layer('prop_left'))>ls.indexOf(layer('hand_left')))
   }
   for(const change of ['base','Wave','order','art']){
    const local=open(),view=local.cast[part][key],hand=view.find(l=>l.id==='hand_left')
    if(change==='art')local.custom[hand.k]={url:'private'}
    if(change==='base')hand.x+=.001
    if(change==='Wave')(hand.poses??={}).Wave={r:1}
    if(change==='order')(hand.order??={}).Run=90
    const saved=structuredClone(view)
    fitCastPass(local)
    assert.deepEqual(local.cast[part][key],saved,key+' '+change+' overridden')
    assert.deepEqual(local.cast[alt],S.cast[part],key+' missing complete revision')
    local.cast[alt][key][0].x+=1
    const keep=structuredClone(local.cast)
    fitCastPass(local)
    assert.deepEqual(local.cast,keep,'Revision was reset')
   }
  }
 }
 // A raised elbow needs a rotating inner stroke. Resizing the drawing or
 // swapping its SVG must always give the artist back control of the crop.
 const ls=poseLayers(S.cast[part].front,'Wave'),arm=ls.find(l=>l.id==='forearm_right')
 const mats=api.frame(ls,{part,dir:0,act:'Wave'},.5,S)
 const item=api.stock[arm.k],box=api.frameDrawing(arm,item,null)
 const paint=asset=>api.flightDrawing(mats,arm,asset,box,()=>{})
 assert(paint(item))
 assert(!paint({...item,url:'private'}))
 arm.scaleX=.8
 assert(!paint(item))
}

const close=(a,b,msg)=>assert(Math.abs(a-b)<1e-5,msg+' '+a+' vs '+b)
const fields=['a','b','c','d','e','f']
const coords=s=>s.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi).map(Number)
// Flower Face's long cuff must end on the wrist. Its inner join points
// toward the shoulder even as she lowers the arm after an interrupted Wave.
{
 const part='Flower Face · Ink'
 for(const [dir,key] of rigViewKeys.entries()){
  const layers=S.cast[part][key]
  const pose=(act,t)=>{
   const ls=poseLayers(layers,act)
   return {ls,mats:api.frame(ls,{part,dir,act},t,S),act,dir}
  }
  if(dir===2||dir===6){
   assert(!pose('Wave',.5).mats.cornerElbow)
   continue
  }
  const check=({ls,mats})=>{
   const fore=ls.find(l=>l.id===mats.cornerElbow?.id)
   assert(fore,'missing sleeve on '+key)
   const point=l=>mats.get(l).translate(l.x,l.y)
   const shoulder=point(ls.find(l=>l.id===fore.parent))
   const wrist=point(ls.find(l=>l.parent===fore.id&&l.kind==='hand')),e=point(fore)
   const a=api.stock[fore.k],strokes=[]
   assert(api.flightDrawing(mats,fore,a,api.frameDrawing(fore,a,null),
    (m,line,width)=>strokes.push([m.translate(...coords(line).slice(-2)),width])))
   const [[tip,outer],[join,inner]]=strokes
   close(tip.e,wrist.e,'Flower Face cuff X')
   close(tip.f,wrist.f,'Flower Face cuff Y')
   const x=join.e-e.e,y=join.f-e.f
   assert(x*(shoulder.e-e.e)+y*(shoulder.f-e.f)>0,'outward elbow fill')
   assert(inner<outer&&Math.hypot(x,y)+inner/2<Math.hypot(shoulder.e-e.e,shoulder.f-e.f),'elbow fill exceeds sleeve')
  }
  for(let i=0;i<48;i++)check(pose('Wave',i/48))
  const wave=pose('Wave',.5),idle=pose('Idle',0)
  assert(!idle.mats.cornerElbow)
  check(api.joinActions(wave,idle,.25,S))
  for(const field of ['x','r','amp','hide','art']){
   const ls=poseLayers(layers,'Wave'),arm=ls.find(l=>l.id===wave.mats.cornerElbow.id)
   const local={...S,custom:{}}
   if(field==='art')local.custom[arm.k]={...api.stock[arm.k]}
   else arm[field]=field==='hide'?true:field==='amp'?.7:arm[field]+1
   assert(!api.frame(ls,{part,dir,act:'Wave'},.5,local).cornerElbow,'protected sleeve '+field)
  }
 }
}
// Coffee Cop's saved Wave moves the arm as a unit. Keep the bridge
// pointing up the sleeve and the tip registered to the hand all cycle.
for(const [dir,dx,dy] of [[0,2,10],[1,-13,8]]){
 const part='Coffee Cop · Ink',config={part,dir,act:'Wave'}
 const ls=structuredClone(poseLayers(S.cast[part][rigViewKeys[dir]],'Wave'))
 const fore=ls.find(l=>l.id==='forearm_left'),hand=ls.find(l=>l.id==='hand_left'),upper=ls.find(l=>l.id===fore.parent)
 for(const l of [upper,fore,hand]){l.x+=dx;l.y+=dy}
 const item=api.stock[fore.k],box=api.frameDrawing(fore,item,null)
 for(let j=0;j<48;j++){
  const mats=api.frame(ls,config,j/48,S),paths=[]
  assert(api.flightDrawing(mats,fore,item,box,(m,path)=>paths.push([m,path])))
  const [[m,outer],[,inner]]=paths
  const tip=m.translate(...coords(outer).slice(-2)),target=mats.get(hand).translate(hand.x,hand.y)
  close(tip.e,target.e,'Wave wrist X')
  close(tip.f,target.f,'Wave wrist Y')
  const join=m.translate(...coords(inner).slice(-2)),shoulder=mats.get(upper).translate(upper.x,upper.y)
  assert((join.e-m.e)*(shoulder.e-m.e)+(join.f-m.f)*(shoulder.f-m.f)>0,'Wave elbow spur')
 }
 hand.x++
 assert(!api.flightDrawing(api.frame(ls,config,.5,S),fore,item,box,()=>{}),'Independent wrist edit')
}
// Stock legs can bend, but a local scale change or shared replacement
// must go back through the normal art renderer without losing that edit.
for(const part of [mouse,'Rabbit · Ink']){
 const ls=poseLayers(S.cast[part].side,'Run'),leg=ls.find(l=>l.id==='leg_left')
 const config={part,dir:2,act:'Run'}
 const bent=project=>api.frame(ls,config,.25,project).paths.has(leg)
 assert(bent(S),part+' lost its stock knee')
 assert(!bent({custom:{[leg.k]:{...api.stock[leg.k]}}}),part+' private leg replaced')
 leg.scaleX=.82
 assert(!bent(S),part+' resized leg replaced')
}
// The flock carries its toes on the shin drawing. Sample the alpha
// silhouette once per PNG. A rotated rectangular crop overstates contact,
// especially along the long angled toes of Crown Goose.
const soles=new Map()
function sole(l){
 if(soles.has(l.k))return soles.get(l.k)
 const png=Buffer.from(api.stock[l.k].url.split(',')[1],'base64')
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20),data=[]
 assert(png[24]===8&&png[25]===6&&!png[28],'Expected non-interlaced RGBA artwork')
 for(let i=8;i+12<=png.length;){
  const n=png.readUInt32BE(i)
  if(png.toString('ascii',i+4,i+8)==='IDAT')data.push(png.subarray(i+8,i+8+n))
  i+=12+n
 }
 const decoded=require('node:zlib').inflateSync(Buffer.concat(data)),row=new Uint8Array(w),bottom=[]
 for(let y=0;y<h;y++){
  const offset=(w*4+1)*y,filter=decoded[offset]
  let left=0,prior=0
  for(let x=0;x<w;x++){
   const top=row[x],a=Math.abs(top-prior),b=Math.abs(left-prior),c=Math.abs(left+top-prior*2)
   const paeth=a<=b&&a<=c?left:b<=c?top:prior
   // Paeth needs the previous decoded byte, including wraparound.
   row[x]=decoded[offset+x*4+4]+[0,left,top,(left+top)>>1,paeth][filter]
   left=row[x]
   prior=top
   if(left>110)bottom[x]=y
  }
 }
 const edge=[]
 bottom.forEach((y,x)=>edge.push([(x+.5)/w,(y+.5)/h]))
 soles.set(l.k,edge)
 return edge
}
function bottom(m,l){
 const p=m.get(l).translate(l.x,l.y).scale(l.flip?-1:1,1)
 let y=-Infinity
 for(const [u,v] of sole(l))y=Math.max(y,p.f+p.d*(v-l.py)*l.h+p.b*(u-(l.flip?1-l.px:l.px))*l.w)
 return y
}
function closeToFloor(m,rest,foot,label){
 const error=bottom(m,foot)-bottom(rest,foot)
 assert(Math.abs(error)<1,label+' drifting toes '+foot.id+' by '+error)
}
// The spray can sits between the forearm and the back of the hand.
// Its outline should stay covered at the open wrist throughout the grip.
function checkCanGrip(m,ls,t,expected,label){
 assert.equal(m.fist?.id,expected?'hand_left':undefined,label+' outside can grip')
 if(!expected)return
 const hand=ls.find(l=>l.id===m.fist.id),item=api.stock[hand.k],paint=[]
 api.flightDrawing(m,hand,item,api.frameDrawing(hand,item,t),(matrix,path,width,fill)=>paint.push({matrix,width,fill}))
 assert.equal(paint.length,2,label+' wrist fill and grip')
 const [join,grip]=paint
 assert(join.width===0&&join.fill===grip.fill&&grip.width>0,label+' open wrist')
 assert.deepEqual(join.matrix,grip.matrix,label+' wrist registration')
}
// Graffiti Kid's Cast revision shares art with the original, but only
// the revision rolls on its soles. Check both steps, including the far one.
{
 const part='Graffiti Kid · Cast revision',views=S.cast['Graffiti Kid · Ink']
 // Stand is sampled without a clock. Idle also has a still setup.
 for(const [dir,key] of rigViewKeys.entries())for(const act of ['Rest','Idle']){
  const ls=poseLayers(views[key],act),config={part,dir,act},before=structuredClone(ls)
  for(let i=-1;i<(act==='Rest'?0:48);i++){
   const t=i<0?null:i/48,m=api.frame(ls,config,t,S),label=key+' '+act+' '+i
   checkCanGrip(m,ls,t,[2,3,4,5].includes(dir),label)
   assert.equal(m.palmTurn?.id,dir>=6?'hand_right':undefined,label+' free thumb')
   if(act==='Rest'&&[1,4,5].includes(dir)){
    const [a,e,w]=['arm_right','forearm_right','hand_right'].map(id=>{
     const l=ls.find(l=>l.id===id)
     return m.get(l).translate(l.x,l.y)
    })
    assert((dir===1?1:-1)*((e.f-a.f)*(w.e-e.e)-(e.e-a.e)*(w.f-e.f))>0,label+' forward bend')
    if(dir===4)assert(a.e>e.e&&e.e>w.e&&a.f<e.f&&e.f<w.f,label+' free arm hangs down and out')
   }
  }
  assert.deepEqual(ls,before)
  if(act==='Rest'){
   ls.find(l=>l.id==='hand_right').r=9
   ls.find(l=>l.id==='hand_left').r=9
   const edited=api.frame(ls,config,null,S)
   assert(!edited.palmTurn&&!edited.fist,key+' respect custom wrists')
   assert.deepEqual([...edited.values()],[...api.frame(ls,{part,dir,act:'Base'},null,S).values()])
  }
 }
 for(const [dir,key] of rigViewKeys.entries())for(const act of ['Walk','Run']){
  const ls=poseLayers(views[key],act),config={part,dir,act}
  const rest=api.frame(ls,config,null,S),feet=ls.filter(l=>l.kind==='foot')
  const run=act==='Run',n=run?12:24,end=run?4:12
  assert.equal(feet.length,2)
  for(let i=0;i<n;i++){
   const m=api.frame(ls,config,i/n,S),label=part+' '+key+' '+act+' '+(i+1)
   checkCanGrip(m,ls,i/n,[2,3,4,5].includes(dir),label)
   assert.equal(m.palmTurn?.id,(run?[3,6,7]:[3,4,6,7]).includes(dir)?'hand_right':undefined,label+' free thumb')
   const xs=feet.map(l=>m.get(l).translate(l.x,l.y).e)
   if(i%(n/2)===0)assert(Math.abs(xs[0]-xs[1])>20,label+' overlapping ankles')
   for(const foot of feet){
    const left=foot.id==='shoe_left',beat=(i+(left?0:n/2))%n
    const q=m.get(foot),facing=dir%4===0?(left?-1:1)*(dir===4?-1:1):dir>4?-1:1
    const angle=Math.atan2(q.b,q.a)*180/Math.PI*facing
    if(!beat)assert(angle < -5,label+' heel strike')
    if(beat===end/2)assert(Math.abs(angle)<1,label+' support')
    if(beat===end)assert(angle>10,label+' toe push')
    if(beat<=end&&dir%4===2)closeToFloor(m,rest,foot,label)
    assert(!m.treads?.has(foot),label+' added tread')
    if(run&&i%6===5)assert(bottom(rest,foot)-bottom(m,foot)-(m.treads?.get(foot)||0)>3,label+' flight')
   }
  }
  if(run&&dir===2){
   const edited=structuredClone(ls)
   edited.find(l=>l.id==='hand_left').r=9
   assert(!api.frame(edited,config,.5,S).fist,'Right Run respects a custom wrist')
   assert(!api.frame(ls,{...config,part:'Graffiti Kid · Ink'},.5,S).fist,'Preserve the original Right Run')
  }
 }
}
// The free arm is screen-right at Front. Talk has its own wrist pivots.
{
 const part='Graffiti Kid · Cast revision',views=S.cast['Graffiti Kid · Ink']
 for(const [dir,key] of rigViewKeys.entries())for(const act of ['Hop','Talk','Wave']){
  const ls=poseLayers(views[key],act),talk=act==='Talk',wave=act==='Wave'
  const before=structuredClone(ls)
  for(let i=0;i<24;i++){
   const m=api.frame(ls,{part,dir,act},i/24,S),label=key+' '+act+' '+i
   assert.equal(!!m.palmTurn,(talk?[0,1,5,6,7]:wave?[]:[6,7]).includes(dir),label)
   checkCanGrip(m,ls,i/24,wave?dir===2:[2,3,4,5].includes(dir),label)
   const rank=id=>(m.sequence||api.drawOrder(ls,act)).findIndex(l=>l.id===id)
   if(talk&&[4,5].includes(dir)||wave&&dir===2)
    for(const id of ['arm_right','forearm_right','hand_right'])assert(rank(id)<rank('body'),label+' '+id)
   if(talk&&dir===7){
    assert(rank('arm_right')<rank('shoulder_right'),label+' shoulder inside sleeve')
    assert(rank('shoulder_right')<rank('forearm_right')&&rank('forearm_right')<rank('hand_right'),label+' cuff overlap')
   }
   if(wave&&dir===7)assert(rank('forearm_right')<rank('shoulder_right'),label)
  }
  if(act==='Hop'&&dir===2){
   const edited=structuredClone(ls)
   edited.find(l=>l.id==='prop_left').x+=3
   const m=api.frame(edited,{part,dir,act},.5,S)
   assert.equal(m.fist?.id,'hand_left')
   assert(!m.fist.join,'No wrist fill for an independently positioned can')
  }
  assert.deepEqual(ls,before)
 }
}
// F796–F797. Broccoli's neutral setup was fitted on Wave, separately
// per direction. Protect either kind of pre-existing Walk edit.
{
 const part='Broccoli · Ink',views=structuredClone(templates[part])
 const project={cast:{[part]:views},custom:{},castFitVersion:601}
 const get=(ls,id)=>ls.find(l=>l.id===id)
 for(const [dir,key] of rigViewKeys.entries()){
  const ls=views[key],head=get(ls,'head'),shirt=get(ls,'body')
  head.poses={Wave:{x:head.x+dir-.5,scale:.88}}
  const order=ls.filter(l=>l!==head)
  order.splice(order.indexOf(shirt),0,head)
  order.forEach((l,i)=>l.order={Wave:i})
  if(dir===3)for(const l of ls)if(['leg','foot'].includes(l.kind))l.poses={Wave:{x:l.x+1.25}}
 }
 get(views.front,'head').poses.Walk={scale:.97}
 get(views['¾ R'],'head').order.Walk=0
 const before=structuredClone(views)
 fitCastPass(project)
 for(const [dir,key] of rigViewKeys.entries()){
  const ls=views[key]
  if(dir<2){assert.deepEqual(ls,before[key],key+' protected Walk');continue}
  for(const l of ls){
   const src=get(before[key],l.id)
   assert.equal(l.order.Walk,src.order.Wave)
   assert.deepEqual(l.poses?.Walk,src.poses?.Wave)
   if(src.poses?.Wave)assert.notEqual(l.poses.Walk,l.poses.Wave)
  }
  const walk=poseLayers(ls,'Walk'),order=api.drawOrder(walk,'Walk').map(l=>l.id)
  assert(order.indexOf('head')<order.indexOf('body'),key+' stalk above shirt')
  const motion={part,dir,act:'Walk'},rest=api.frame(walk,motion,null,project)
  for(const foot of walk.filter(l=>l.kind==='foot')){
   const leg=get(walk,foot.parent),label=key+' '+foot.id
   for(let frame=0;frame<24;frame++){
    const t=(frame/24+(foot.id==='shoe_left'?0:.5))%1
    const m=api.frame(walk,motion,t,project),q=m.get(foot)
    const ankle=q.translate(foot.x,foot.y),hip=m.get(leg).translate(leg.x,leg.y)
    const line=coords(m.paths.get(leg).line)
    assert.equal(line.length,6,label+' missing knee')
    close(line[0],hip.e,label+' hip x');close(line[1],hip.f,label+' hip y')
    close(line[4],ankle.e,label+' shin x');close(line[5],ankle.f,label+' shin y')
    if(dir===2||dir===6){
     if(frame<=12)closeToFloor(m,rest,foot,label+' support '+frame)
     if(frame===18)assert(bottom(m,foot)<bottom(rest,foot)-3,label+' swing clearance')
     const facing=dir===2?1:-1,angle=Math.atan2(q.b,q.a)*180/Math.PI*facing
     if(frame===3)assert(facing*(line[2]-(hip.e+ankle.e)/2)>1,label+' stiff knee')
     if(frame===0)assert(angle < -8,label+' heel strike')
     if(frame===3||frame===6)assert(Math.abs(angle)<1,label+' down and pass')
     if(frame===9||frame===12)assert(angle>10,label+' toe push')
    }else{
     const strokes=[]
     api.flightDrawing(m,foot,api.stock[foot.k],api.frameDrawing(foot,api.stock[foot.k],t),(_,d)=>strokes.push(d))
     assert.equal(strokes.length,0,label+' tread at '+frame)
     assert(!m.treads?.has(foot))
     if(dir===4){
      const outward=Math.sign(leg.x-240)*(line[2]-(line[0]+line[4])/2)
      assert(outward>=-.001&&outward<3.5,label+' Back Walk knee '+outward)
      if(frame===6||frame===18)assert(outward>0,label+' missing outward bend')
     }
    }
   }
  }
 }
}

// F807–810. Read the leading arm at contact and test each real shoe
// against its unrotated floor line, including both airborne frames.
{
 const part='Broccoli · Ink',views=S.cast[part],walk=poseLayers(views.front,'Walk')
 for(const [t,lead,trail] of [[0,'right','left'],[.5,'left','right']]){
  const motion={part,dir:0,act:'Walk'},m=api.frame(walk,motion,t,S)
  const joint=id=>{
   const l=walk.find(l=>l.id===id)
   return m.get(l).translate(l.x,l.y)
  }
  assert(joint('forearm_'+lead).f<joint('forearm_'+trail).f-2,'Front Walk elbow lead')
  assert(joint('hand_'+lead).f<joint('hand_'+trail).f-5,'Front Walk wrist lead')
  assert.equal(m.sequence.at(-1).id,'hand_'+lead)
  const sorted=walk.map((l,i)=>({...l,order:{Walk:i}}))
  assert(!api.frame(sorted,motion,t,S).sequence,'Respect explicit Walk layer order')
 }
 for(const [dir,key] of rigViewKeys.entries()){
  const ls=poseLayers(views[key],'Run'),motion={part,dir,act:'Run'}
  const rest=api.frame(ls,motion,null,S)
  for(let frame=0;frame<12;frame++){
   const m=api.frame(ls,motion,frame/12,S)
   for(const foot of ls.filter(l=>l.kind==='foot')){
    const beat=(frame+(foot.id==='shoe_left'?0:6))%12,label=key+' Run '+foot.id+' '+frame
    if(frame%6===5)assert(bottom(m,foot)<bottom(rest,foot)-3,label+' missing flight')
    assert(!m.treads?.has(foot),label+' added tread')
    if(dir===4){
     const leg=ls.find(l=>l.id===foot.parent),line=coords(m.paths.get(leg).line)
     const outward=Math.sign(leg.x-240)*(line[2]-(line[0]+line[4])/2)
     assert(outward>=-.001&&outward<6,label+' knee '+outward)
    }
    if(dir!==2&&dir!==6)continue
    const q=m.get(foot),angle=Math.atan2(q.b,q.a)*180/Math.PI*(dir===2?1:-1)
    if(beat<=4)closeToFloor(m,rest,foot,label)
    if(beat===0)assert(angle < -10,label+' heel strike')
    if(beat===1||beat===2)assert(Math.abs(angle)<1,label+' flat support')
    if(beat===4)assert(angle>20,label+' toe push')
    if(beat===6)assert(angle>35,label+' folded ankle')
   }
  }
 }
}

// Preserve the fitted shirt, sleeve, eyes and neutral arm across Parts,
// animation and reload. A private pose or drawing cannot be overwritten.
{
 const part='Broccoli · Ink',layer=(v,id)=>v.find(l=>l.id===id)
 for(const [dir,key] of rigViewKeys.entries()){
  const ref=api.broccoliFit[key],ls=structuredClone(templates[part][key])
  for(const l of ls){
   l.order={Wave:ref.order.indexOf(l.id),Walk:ref.order.indexOf(l.id)}
   if(ref.fit[l.id])l.poses={Wave:{...ref.fit[l.id]},Walk:{...ref.fit[l.id]}}
  }
  const eye=ls.find(l=>l.kind==='eyes')
  if(eye)eye.poses.Wave.x+=1.25
  const raw={cast:{[part]:{[key]:ls}},custom:{},castFitVersion:606}
  for(const change of ['Base','Walk','Talk','order','custom']){
   const local=structuredClone(raw),view=local.cast[part][key],head=layer(view,'head')
   if(change==='Base')head.y++
   if(change==='Walk')head.poses.Walk.scale+=.001
   if(change==='Talk')head.poses.Talk={r:9}
   if(change==='order')head.order.Walk=0
   if(change==='custom')local.custom[head.k]={url:'private'}
   const before=structuredClone(view)
   fitCastPass(local)
   assert.deepEqual(local.cast[part][key],before,key+' changed '+change)
  }
  const prior=poseLayers(ls,'Wave')
  assert.equal(fitCastPass(raw),1)
  assert.equal(fitCastPass(raw),0)
  for(const act of ['Base','Rest','Idle','Walk','Run','Hop','Talk','Wave']){
   const view=poseLayers(ls,act)
   assert.deepEqual(api.drawOrder(view,act).map(l=>l.id),ref.order)
   const talk=act==='Talk'
   for(const [i,l] of view.entries()){
    const o=prior[i],a=api.stock[l.k]
    const f=api.frameDrawing(l,a,null,talk),g=api.frameDrawing(o,a,null)
    if(l.kind==='eyes'&&key!=='front'){
     close(l.x+f.x+f.w/2,o.x+g.x+g.w/2,key+' eye x '+act)
     close(l.y+f.y+f.h/2,o.y+g.y+g.h/2,key+' eye y '+act)
     close(f.x+f.w/2,0,key+' eye pivot '+act)
    }
    if(!['arm','hand','forearm','shoulder'].includes(l.kind))continue
    for(const p of ['x','y','px','py','scale','scaleX','scaleY','r','flip','k'])assert.equal(l[p],o[p],key+' '+act+' '+p)
    assert.equal(f.speak,false,key+' old Talk arm')
   }
   if(!talk&&act!=='Wave')continue
   const arm=api.freeHand(view,dir,part),hand=arm.hand
   const n=talk?36:48
   for(let j=0;j<n;j++){
    const m=api.frame(view,{dir,part,act},j/n,raw)
    const actual=api.drawingMatrix(m,hand).translate(hand.x,hand.y)
    const point=m.get(hand).translate(hand.x,hand.y)
    close(actual.e,point.e,key+' wrist x');close(actual.f,point.f,key+' wrist y')
    if(!talk&&[0,18,47].includes(j))assert.equal(!!m.palmTurn,j===18&&dir!==2&&dir!==3&&dir!==6,key+' thumb '+j)
   }
  }
 }
}
// F811–814. Keep the Run and Hop rhythms distinct. A stock Wave gets a
// continuous elbow, while a resized forearm must keep its own drawing.
{
 const part='Broccoli · Ink',views=S.cast[part]
 for(const [dir,key] of rigViewKeys.entries()){
  const sample=(act,t)=>{
   const ls=poseLayers(views[key],act),m=api.frame(ls,{part,dir,act},t,S)
   const layer=id=>ls.find(l=>l.id===id)
   const pt=id=>{const l=layer(id);return m.get(l).translate(l.x,l.y)}
   return {ls,m,pt,layer}
  }
  for(let i=0;i<12;i++){
   const {m,layer,pt}=sample('Run',i/12)
   const palm=dir===5?'hand_right':dir===6||dir===7?'hand_left':undefined
   assert.equal(m.palmTurn?.id,palm,key+' Run thumb '+(i+1))
   if(palm){
    const l=layer(palm),p=api.drawingMatrix(m,l).translate(l.x,l.y)
    close(p.e,pt(palm).e,key+' wrist x');close(p.f,pt(palm).f,key+' wrist y')
   }
   if(dir===2)assert.equal(m.runCuff,layer('shoulder_right').k,'Right Run far sleeve '+(i+1))
  }
  if(dir===5)assert.equal(sample('Idle',0).m.palmTurn?.id,'hand_right')
  if(dir===2)assert.equal(sample('Talk',.5).m.palmTurn,undefined)
  if(dir===0||dir===4){
   for(const t of [0,.5]){
    const {pt}=sample('Run',t)
    assert((pt('hand_left').f-pt('hand_right').f)*(t?-1:1)>5,key+' Run wrist lead')
   }
  }
  if(dir===4){
   for(const t of [0,.5]){
    const {pt}=sample('Walk',t)
    for(const [id,gap] of [['forearm',2],['hand',5]])
     assert((pt(id+'_left').f-pt(id+'_right').f)*(t?-1:1)>gap,'Back Walk '+id+' lead')
   }
  }
  const start=sample('Hop',0),peak=sample('Hop',.5)
  if(dir===4){
   const span=f=>Math.abs(f.pt('hand_left').e-f.pt('hand_right').e)
   assert(span(peak)>span(start)+5,'Back Hop arms should open')
  }
  if([0,1,2,6,7].includes(dir)){
   const widths=new Set(),states=new Set()
   for(let i=0;i<36;i++){
    const {m,layer}=sample('Talk',i/36),l=layer('mouth'),a=api.stock[l.k]
    if(key==='side'){
     // An outward offset here pushes both lip shapes through the fitted face.
     const fitted=m.get(layer('head')).translate(l.x,l.y),actual=m.get(l).translate(l.x,l.y)
     close(actual.e,fitted.e,'Right Talk mouth x '+(i+1))
     close(actual.f,fitted.f,'Right Talk mouth y '+(i+1))
    }
    api.flightDrawing(m,l,a,api.frameDrawing(l,a,i/36),(q,d,w,fill)=>{
     widths.add(Math.hypot(q.a,q.b).toFixed(6))
     states.add(fill==='none'?'line':'open')
    })
   }
   assert.equal(widths.size,1,key+' Talk width')
   assert.equal(states.size,2,key+' Talk articulation')
   assert(!sample('Idle',0).m.speech,key+' lingering Talk mouth')
  }
  for(const side of ['left','right']){
   const leg=peak.layer('leg_'+side),hand='hand_'+side
   const line=coords(peak.m.paths.get(leg).line)
   if(dir===4)assert((line[2]-(line[0]+line[4])/2)*(leg.x-240)>0,'Back Hop knee')
   if(dir%4){
    const reach=f=>f.pt(hand).e-f.pt('body').e
    assert((reach(peak)-reach(start))*(dir<4?1:-1)>5,key+' Hop arm '+side)
   }
  }
  if([1,2,5].includes(dir)){
   const {ls,m}=sample('Wave',.42),{fore,hand}=api.freeHand(ls,dir,part)
   assert(m.paths.has(fore),key+' Wave elbow')
   if(dir===2)assert(m.get(hand).translate(hand.x,hand.y).e>240,'Right Wave facing')
   fore.scaleX=1.15
   assert(!api.frame(ls,{part,dir,act:'Wave'},.42,S).paths.has(fore),key+' resized forearm')
  }
 }
}
// The cap-shaped hood is a single shared drawing with an editable
// registration per heading. Test an edit, a reload and protected old art.
{
 const name='Graffiti Kid · Cast revision',hoodKeys=new Set()
 for(const [key,pair] of Object.entries(api.priorArtist.hoods)){
  const current=S.cast['Graffiti Kid · Ink'][key],old=structuredClone(pair.concat(current.filter(l=>l.id!=='hood')))
  const local={cast:{[name]:{[key]:old}},custom:{},castFitVersion:606}
  const edited=structuredClone(local)
  edited.cast[name][key][0].poses={Talk:{x:38}}
  assert.equal(fitCastPass(edited),0)
  const own=structuredClone(local)
  own.custom[old[0].k]={url:'private'}
  assert.equal(fitCastPass(own),0)
  assert.equal(fitCastPass(local),1)
  const ls=local.cast[name][key],hood=v=>v.find(l=>l.id==='hood')
  assert.equal(ls.filter(l=>l.id.startsWith('hood')).length,1)
  assert.equal(hood(ls).parent,'body')
  hoodKeys.add(hood(ls).k)
  const wave=poseLayers(ls,'Wave'),order=api.drawOrder(wave,'Wave').map(l=>l.id)
  for(const sleeve of ['shoulder_left','shoulder_right'])assert(order.indexOf(sleeve)<order.indexOf('hood'))
  assert(order.indexOf('hood')<order.indexOf('head'))
  const x=hood(wave).x
  hood(wave).x+=4
  api.writePose(ls,'Wave',wave)
  const reopened=JSON.parse(JSON.stringify(local))
  assert.equal(fitCastPass(reopened),0)
  for(const act of rigActions)assert.equal(hood(poseLayers(reopened.cast[name][key],act)).x,x+(act==='Wave'?4:0))
 }
 assert.equal(hoodKeys.size,1)
}

// The talking crop can double back under the sleeve on one diagonal
// per side. Check the moving wrist, including the matching rear gesture.
{
 const left=['Curly Girl','Windy Hat','Striped Kid','Bear','Astronaut']
 for(const label of [...left,'Star Glasses','Princess','Dog','One Eye','Flower Face','Spritz']){
  const part=label+' · Ink',act='Talk',side=left.includes(label)?'left':'right'
  const dirs=label==='Astronaut'?[5]:side==='left'?[1,5]:[3,7]
  if(['Astronaut','Bear','Striped Kid','Curly Girl','Princess','Flower Face','Spritz'].includes(label))dirs.push(2,6)
  for(const dir of dirs){
   const key=rigViewKeys[dir],ls=poseLayers(S.cast[part][key],act)
   const hand=ls.find(l=>l.id==='hand_'+side),head=ls.find(l=>l.id==='head')
   const reach=(i,project=S)=>{
    const m=api.frame(ls,{part,dir,act},i/36,project)
    const x=l=>m.get(l).translate(l.x,l.y).e
    const sign=dir===2||dir===5||dir===7?1:-1
    return (x(hand)-x(head))*sign
   }
   const id=part+' '+key+' Talk'
   const sideView=dir===2||dir===6
   const clearance=sideView?(label==='Spritz'?64:65):60
   for(let j=0;j<36;j++)assert(reach(j)>clearance,id+' wrist behind head at '+(j+1))
   if(sideView)continue
   // New presentation corrections must yield to explicit edits.
   assert(reach(18,{...S,custom:{[hand.k]:{...api.stock[hand.k]}}})<40,id+' private art')
   hand.order={...hand.order,Talk:0}
   assert(reach(18)<40,id+' manual stacking')
   delete hand.order.Talk
   hand.px+=.03
   assert(reach(18)<40,id+' moved pivot')
  }
 }
}
// Check both peaks of each profile Wave against the character's
// silhouette. The wrist must not collapse into the cheek or mustache.
for(const [name,min] of [['Fry Guys',61],['Star Head',52],['Flower Cloud Girl',52],['Cap Boy',46],['Curly Boy',48]]){
 const part=name+' · Ink',act='Wave'
 for(const dir of [2,6]){
  const key=rigViewKeys[dir],ls=poseLayers(S.cast[part][key],act)
  const {hand}=api.freeHand(ls,dir,part),head=ls.find(l=>l.id==='head')
  for(let j=14;j<34;j++){
   const m=api.frame(ls,{part,dir,act},j/48,S)
   const joint=l=>m.get(l).translate(l.x,l.y),h=joint(hand),a=joint(head)
   assert(Math.hypot(h.e-a.e,h.f-a.f)>min,part+' '+key+' Wave wrist at '+(j+1))
  }
 }
}
// The raised wrist clears the far ear, bob or petals. Keep the prop arm
// behind the same shoulder and leave deliberate Wave changes alone.
for(const [label,clearance] of [['Cowboy',68],['Flower Face',69],['Curator',100],['Ollie',78]]){
 const part=label+' · Ink',act='Wave'
 for(const dir of [3,4,5]){
  const key=rigViewKeys[dir],ls=poseLayers(S.cast[part][key],act)
  const {hand}=api.freeHand(ls,dir,part),head=ls.find(l=>l.id==='head')
  const span=(j,project=S)=>{
   const m=api.frame(ls,{part,dir,act},j/48,project)
   const joint=l=>m.get(l).translate(l.x,l.y),w=joint(hand),h=joint(head)
   return Math.hypot(w.e-h.e,w.f-h.f)
  }
  for(let j=14;j<34;j++)assert(span(j)>clearance,part+' '+key+' wrist tucked into head at '+(j+1))
  const original=span(22,{...S,custom:{[hand.k]:{...api.stock[hand.k]}}})
  assert(span(22)>original+1,part+' '+key+' private Wave')
  hand.px+=.01
  close(span(22),original,part+' '+key+' adjusted wrist')
 }
}
// F663 / F692. Check the perch across the three headings formerly
// missing it, including the stock gesture on the opposite arm.
{
 const part='Windy Hat · Ink'
 for(const dir of [3,4,5]){
  const key=rigViewKeys[dir],raw=S.cast[part][key]
  const ls=poseLayers(raw,'Wave'),bird=ls.find(l=>l.id==='prop')
  assert.equal(bird?.parent,'shoulder_right',key+' missing shoulder parrot')
  assert.equal(api.freeHand(ls,dir,part).side,'left')
  for(let i=0;i<48;i++){
   const m=api.frame(ls,{part,dir,act:'Wave'},i/48,S)
   const a=m.get(bird),b=m.get(ls.find(l=>l.id===bird.parent))
   for(const k of ['a','b','c','d','e','f'])close(a[k],b[k],key+' parrot anchor '+k)
  }
 }
}
// At both peaks of Fish Head's wave, the padded hand drawing should
// stay below the tail. Sweep every frame, including the crest at 21–23.
{
 const part='Fish Head · Ink'
 for(const dir of [1,7]){
  const key=rigViewKeys[dir],ls=poseLayers(S.cast[part][key],'Wave')
  const {hand}=api.freeHand(ls,dir,part),fin=ls.find(l=>l.id==='tail_fin')
  for(let i=0;i<48;i++){
   const m=api.frame(ls,{part,dir,act:'Wave'},i/48,S)
   function ys(l){
    const a=api.drawingMatrix(m,l)
    return [0,1].flatMap(u=>[0,1].map(v=>a.translate(l.x+(u-l.px)*l.w,l.y+(v-l.py)*l.h).f))
   }
   assert(Math.min(...ys(hand))>Math.max(...ys(fin)),key+' palm meets fin at '+(i+1))
  }
 }
}

// Wearable details must follow their registered parts through action changes.
function checkAccessories(part,act,m,by,label){
 if(part==='Dee · Ink'){
  const {cable,cups,x,y}=m.lead
  const a=m.get(cable).translate(x,y),b=m.get(cups).translate(x,y)
  close(a.e,b.e,label+' headphone plug x')
  close(a.f,b.f,label+' headphone plug y')
 }
 if(part==='House Head · Ink'){
  assert(m.plume&&Number.isFinite(m.plume.phase)&&m.plume.sx,label+' missing plume')
 }
 if(part==='Dinosaur · Ink'&&['Walk','Run','Hop'].includes(act)){
  assert.equal(m.denim.length,2,label+' cuffs')
  assert(m.denim.every(l=>m.paths.has(l)),label+' cuff lost its leg')
 }
 if(part==='Star Head · Ink')assert(Number.isFinite(m.starPhase),label+' missing stars')
 const elbow=m.cornerElbow
 if(act==='Wave'&&['Fish Head · Ink','Horned Monster · Ink','High Five · Ink','Dinosaur · Ink','House Head · Ink'].includes(part))
  assert(elbow,label+' missing wave sleeve')
 if(!elbow)return
 const fore=by.get(elbow.id),palm=[...by.values()].find(l=>l.parent===fore.id&&(elbow.puppet?l.id==='pony':l.kind==='hand'))
 const layers=[],item=api.stock[fore.k]
 assert(api.flightDrawing(m,fore,item,api.frameDrawing(fore,item,0,false),(_,d,w)=>layers.push([coords(d),w])),label+' elbow')
 assert.equal(layers.length,2,label+' cuff strokes')
 const [outer,inner]=layers
 assert(outer[1]>inner[1]&&inner[1]>0&&outer[0].length===4&&inner[0].length===8,label+' elbow bridge')
 const a=m.get(fore).translate(fore.x,fore.y),b=m.get(palm).translate(palm.x,palm.y)
 for(const [line] of layers){
  close(line[0],a.e,label+' elbow x')
  close(line[1],a.f,label+' elbow y')
  close(line[2],b.e,label+' wrist x')
  close(line[3],b.f,label+' wrist y')
 }
}

// Check the actual tail crop as well as its pivot. A correct anchor with
// a reflected drawing can still point toward the nose in a rear quarter.
function mouseTail(ls,m,dir,label){
 const tail=ls.find(l=>l.id==='tail'),body=ls.find(l=>l.id==='body')
 assert(tail&&tail.parent===body.id&&!tail.hide,label+' independent tail')
 const hip=m.get(body).translate(body.x,body.y)
 const root=hip.inverse().multiply(m.get(tail).translate(tail.x,tail.y))
 const center=root.translate((.5-tail.px)*tail.w,(.5-tail.py)*tail.h)
 const sign=dir>4?-1:1,v=Math.min(dir,8-dir)
 close(root.e,sign*[-5,-14,-19,-12,0][v],label+' hip projection')
 close(root.f,(label.startsWith('Ghost Mouse')?-20:-8)+[0,0,0,-2,-3][v],label+' tail height')
 if(v!==0&&v!==4)assert(sign*center.e<-25,label+' trailing side')
 assert.equal(root.a*root.d-root.b*root.c<0,v===3,label+' tail reflection')
}
for(const name of names.filter(n=>n.endsWith(' Mouse · Ink'))){
 for(const [dir,k] of rigViewKeys.entries()){
  const ls=poseLayers(S.cast[name][k],'Rest'),cfg={part:name,dir,act:'Rest'}
  const t=ls.find(l=>l.id==='tail'),q={...t,x:t.x+3,r:23}
  const edited=ls.map(l=>l===t?q:l),m=api.frame(edited,cfg,null,S).get(q)
  close(m.translate(q.x,q.y).e,q.x,name+' retained custom tail pivot')
  close(m.a,Math.cos(23*Math.PI/180),name+' retained custom tail angle')
 }
}
let clips=0,frames=0,paths=0,plants=0,birdPlants=0
for(const part of names)for(const [dir,key] of rigViewKeys.entries()){
 const raw=S.cast[part][key],mouse=part.endsWith(' Mouse · Ink'),bird=raw.some(l=>l.kind==='wing')
 assert(raw?.length&&api.validRig(raw),part+' invalid hierarchy '+key)
 for(const act of rigActions){
  const ls=poseLayers(raw,act),before=JSON.stringify(ls),label=[part,key,act].join(' ')
  const by=new Map(ls.map(l=>[l.id,l])),config={part,dir,act}
  assert.equal(by.size,ls.length,label+' duplicate layer')
  // The summit clouds complete one orbit over several steps.
  const cycle=part==='Mountain · Ink'?orbitCycles({who:0,act}):1
  let start,rest
  for(const t of [null,0,.18,.36,.5,.69,.86,cycle]){
   const m=api.frame(ls,config,t,S)
   assert.equal(m.size,ls.length,label+' missing transform')
   if(t==null)rest=m
   if(mouse)mouseTail(ls,m,dir,label)
   if(t!=null&&!['Rest','Float'].includes(act))checkAccessories(part,act,m,by,label)
   if(t===0)start=m
   if(m.sequence){
    assert.equal(new Set(m.sequence).size,m.sequence.length,label+' duplicate drawing')
    assert(m.sequence.every(l=>m.has(l)),label+' unknown drawing')
    if(!m.flight||![2,6].includes(dir))assert.equal(m.sequence.length,ls.length,label+' dropped layer')
   }
   for(const l of ls){
    const q=m.get(l),item=api.stock[l.k]
    assert(item&&q&&Number.isFinite(q.a+q.b+q.c+q.d+q.e+q.f)&&Math.abs(q.a*q.d-q.b*q.c)>1e-6,label+' '+l.id)
    if(t===cycle)for(const k of fields)close(start.get(l)[k],q[k],label+' seam '+l.id)
    const box=api.frameDrawing(l,item,t,t==null&&act==='Talk',m.court)
    assert(Number.isFinite(box.x+box.y+box.w+box.h)&&box.w>0&&box.h>0,label+' crop '+l.id)
    if(act==='Talk'&&item.talk&&!['mouth','wing'].includes(l.kind)&&!l.hover)assert.equal(box.speak,l.baseDrawing!==l.k,label+' flashing '+l.id)
    const limb=m.paths?.get(l)||m.court?.paths.get(l),line=limb?.line||m.legs?.get(l)
    if(limb){
     let strokes=0
     api.flightDrawing(m,l,item,box,(_,d,w)=>{
      assert(w>0&&Number.isFinite(w)&&!/(NaN|Infinity|undefined)/.test(d),label+' invalid stroke '+l.id)
      strokes++
     })
     assert(strokes>0,label+' missing stroke '+l.id)
    }
    if(line){
     assert(/^M/.test(line)&&!/(NaN|Infinity|undefined)/.test(line),label+' invalid path '+l.id)
     if(t===cycle){
      const first=start.paths?.get(l)?.line||start.court?.paths.get(l)?.line||start.legs?.get(l)
      const a=coords(first),b=coords(line)
      assert.equal(a.length,b.length,label+' path seam')
      for(let i=0;i<a.length;i++)close(a[i],b[i],label+' path seam '+l.id)
     }
     paths++
    }
    if(t==null||!['Walk','Run'].includes(act))continue
    if(bird&&l.kind==='leg'){
     const phase=l.beat||(l.id.endsWith('left')?1:-1)
     if((t+(phase<0?.5:0))%1<=(act==='Run'?.36:.55)){
      const foot=by.get(l.id.replace('leg_','shoe_'))||l
      closeToFloor(m,rest,foot,label+' '+t)
      birdPlants++
     }
    }
    if(mouse&&l.kind==='leg')assert(line,label+' missing knee '+l.id)
    if(l.kind==='leg'&&m.paths?.has(l)){
     const shoe=by.get('shoe_'+l.id.split('_')[1]),ankle=m.get(shoe).translate(shoe.x,shoe.y)
     const [x,y]=line.split('L').at(-1).trim().split(/\s+/).map(Number)
     close(x,ankle.e,label+' ankle x')
     close(y,ankle.f,label+' ankle y')
     if(mouse&&(t+(l.id.endsWith('left')?0:.5))%1<=(act==='Run'?.36:.55)){
      close(ankle.f,shoe.y,label+' planted foot')
      plants++
     }
    }
    if((mouse||bird)&&['ear','glasses','hat'].includes(l.kind)&&l.parent){
     const parent=by.get(l.parent)
     const relative=m.get(parent).inverse().multiply(q),rest=start.get(parent).inverse().multiply(start.get(l))
     for(const k of fields)close(relative[k],rest[k],label+' detached '+l.id)
    }
   }
   frames++
  }
  assert.equal(JSON.stringify(ls)===before,true,label+' mutated pose')
  clips++
 }
}
assert.equal(JSON.stringify(S.cast)===snapshot,true,'playback changed saved rigs')
assert(plants&&birdPlants&&paths)
console.log('Cast motion passed '+names.length+' rigs, '+clips+' clips, '+frames+' samples and '+(plants+birdPlants)+' mouse/bird foot contacts.')

// Exercise transitions on the fitted cast. Specialists have their own checks.
// Compare joints in parent space so an elbow can turn without losing its wrist.
let joins=0,knees=0
for(const part of names){
 if(api.courtPlayer(part)>=0||['Mountain · Ink','Ghost · Ink','Alien · Ink'].includes(part))continue
 for(const [dir,key] of rigViewKeys.entries())for(const [a,b] of [['Idle','Wave'],['Walk','Run']]){
  const sample=(act,t)=>{
   const ls=poseLayers(S.cast[part][key],act)
   return {ls,act,dir,mats:api.frame(ls,{part,dir,act},t,S)}
  }
  const from=sample(a,.18),to=sample(b,.51),label=[part,key,a,b].join(' ')
  const at=(frame,id)=>frame.ls.find(l=>l.id===id)
  const joint=(frame,l)=>frame.mats.get(l).translate(l.x,l.y)
  const local=(frame,l)=>frame.mats.get(at(frame,l.parent)).inverse().multiply(joint(frame,l))
  for(const progress of [0,.35,1]){
   const frame=api.joinActions(from,to,progress,S),m=frame.mats
   assert(m.size===to.ls.length&&to.ls.every(l=>m.has(l)),label+' missing target joint')
   if(part.endsWith(' Mouse · Ink'))mouseTail(frame.ls,m,dir,label)
   checkAccessories(part,b,m,new Map(frame.ls.map(l=>[l.id,l])),label)
   const ink=progress===0?from:to
   assert.equal(m.paths.size,ink.mats.paths.size,label+' missing ink')
   for(const l of frame.ls){
    const q=m.get(l),id=label+' '+l.id
    assert(q&&fields.every(k=>Number.isFinite(q[k]))&&Math.abs(q.a*q.d-q.b*q.c)>1e-6,id+' collapsed')
    if(progress!==.35){
     const end=progress===0?from:to,ref=joint(end,at(end,l.id)),now=joint(frame,l)
     for(const k of fields)close(now[k],ref[k],id+' endpoint')
    }else if(l.id==='body'){
     const u=joint(from,at(from,l.id)),v=joint(to,at(to,l.id)),p=joint(frame,l)
     if(Math.hypot(u.e-v.e,u.f-v.f)>.01)
      assert(Math.hypot(p.e-u.e,p.f-u.f)>1e-5&&Math.hypot(p.e-v.e,p.f-v.f)>1e-5,id+' cut instead of transition')
    }else if(l.parent&&!['leg','foot'].includes(l.kind)){
     const old=at(from,l.id),next=at(to,l.id)
     if(old?.parent===l.parent&&next?.parent===l.parent){
      const u=local(from,old),v=local(to,next),p=local(frame,l)
      if(Math.hypot(u.e-v.e,u.f-v.f)<1e-5){
       close(p.e,u.e,id+' loose x')
       close(p.f,u.f,id+' loose y')
      }
     }
    }
    if(!m.paths.has(l))continue
    const line=m.paths.get(l).line,points=coords(line)
    // A fitted Wave keeps the shirt above the two independently drawn
    // segments. Each segment must start and end on its actual moving joints.
    if(m.cuffed&&(l===m.cuffed[0]||l===m.cuffed[1])){
     const i=m.cuffed.indexOf(l),start=joint(frame,l),end=joint(frame,m.cuffed[i+1])
     assert.equal(points.length,4,id+' split arm vector')
     assert(points.every(Number.isFinite)&&!/(NaN|undefined|Infinity)/.test(line),id+' split arm coordinates')
     close(points[0],start.e,id+' start x')
     close(points[1],start.f,id+' start y')
     close(points[2],end.e,id+' end x')
     close(points[3],end.f,id+' end y')
     if(i){
      const join=coords(m.paths.get(l).join),cap=joint(frame,m.cuffed[0])
      assert.equal(join.length,4,id+' seam vector')
      close(join[0],start.e,id+' seam x')
      close(join[1],start.f,id+' seam y')
      const dx=cap.e-start.e,dy=cap.f-start.f,length=Math.hypot(dx,dy)
      close(join[2],start.e+6*dx/length,id+' overlap x')
      close(join[3],start.f+6*dy/length,id+' overlap y')
     }
     continue
    }
    assert(points.length>=6&&points.every(Number.isFinite)&&!/(NaN|undefined|Infinity)/.test(line),id+' broken limb')
    if(l.kind==='forearm'&&m.deckCarry){
     assert.equal(part,'Ollie · Ink')
     assert.equal(l.id,'forearm_right')
     const start=joint(frame,l),grip=joint(frame,at(frame,'hand_right'))
     close(points[0],start.e,id+' deck sleeve x')
     close(points[1],start.f,id+' deck sleeve y')
     close(points[4],grip.e,id+' deck grip x')
     close(points[5],grip.f,id+' deck grip y')
     continue
    }
    if(l.kind==='forearm'){
     assert.equal(l,m.waving[1])
     for(const [i,segment] of m.waving.entries()){
      const p=joint(frame,segment)
      close(points[2*i],p.e,id+' wave x')
      close(points[2*i+1],p.f,id+' wave y')
     }
     continue
    }
    if(progress!==.35){
     const end=progress===0?from:to,ref=coords(end.mats.paths.get(at(end,l.id)).line)
     for(let i=0;i<ref.length;i++)close(points[i],ref[i],id+' knee endpoint')
    }
    const shoe=at(frame,l.id.replace('leg_','shoe_')),ankle=joint(frame,shoe)
    close(points.at(-2),ankle.e,id+' ankle x')
    close(points.at(-1),ankle.f,id+' ankle y')
    knees++
   }
   joins++
  }
 }
}
assert(joins&&knees)
console.log('Cast transitions passed '+joins+' samples and '+knees+' knee paths.')

// A stock 598 head can split, even over a positioned action. A private
// drawing in the same slot must remain whole, with no second set of marks.
{
 const name='Mrs. Bloom · Ink',key='front',id='head'
 const source=api.priorFeatures[name][key]
 const open=()=>({cast:{[name]:{[key]:structuredClone(source)}},custom:{}})
 const get=(project,part)=>project.cast[name][key].find(l=>l.id===part)
 const standard=open()
 api.splitHeadDetails(standard)
 assert.deepEqual(standard.cast[name][key],templates[name][key])
 const personal=open(),privateHead=get(personal,id)
 personal.custom[privateHead.k]={url:'private'}
 api.splitHeadDetails(personal)
 assert.equal(get(personal,id).k,privateHead.k)
 assert(!get(personal,'bun'))
 const adjusted=open()
 get(adjusted,id).poses={Wave:{x:get(adjusted,id).x+14,y:get(adjusted,id).y-2}}
 get(adjusted,id).order={Wave:30}
 api.splitHeadDetails(adjusted)
 for(const part of ['head','bun','hair','flower']){
  const ref=get(standard,part),moved=poseLayers(adjusted.cast[name][key],'Wave').find(l=>l.id===part)
  close(moved.x,ref.x+14,part+' x')
  close(moved.y,ref.y-2,part+' y')
  assert.equal(moved.parent,ref.parent)
 }
 const after=structuredClone(adjusted)
 api.splitHeadDetails(adjusted)
 assert.deepEqual(adjusted,after)
}
console.log('Separate head details followed saved poses and preserved private artwork.')

// Painted wrists, including a reversal before the first transition ends.
// The neutral and speaking crops may have different forearm directions
// even when the hand and elbow are attached to the very same rig.
{
 let seams=0
 for(const who of ['Astronaut','Star Glasses','Bear','Flower Face','Dee','Coffee Cop','King Mouse']){
  const part=who+' · Ink'
  for(const [dir,key] of rigViewKeys.entries()){
   const sample=act=>{
    const ls=poseLayers(S.cast[part][key],act)
    return {ls,act,dir,mats:api.frame(ls,{part,dir,act},.46,S)}
   }
   const talk=sample('Talk')
   for(const act of ['Walk','Wave','Idle','Run','Hop']){
    const target=sample(act)
    const frames=[api.joinActions(talk,target,0,S),api.joinActions(target,talk,.25,S)]
    frames.push(api.joinActions(frames[0],talk,.12,S),api.joinActions(frames[1],target,.35,S))
    assert.equal(api.joinActions(talk,target,1,S),target)
    for(const {ls,mats:m,act:a} of frames){
     if(!m.talkInk)continue
     for(const [child,ink] of m.talkInk){
      const parent=ls.find(l=>l.id===child.parent)
      if(!m.talkInk.has(parent))continue
      const crop=a==='Talk'&&child.kind==='hand'&&!child.talkPivot&&api.stock[child.k].talk
      const x=child.x+(crop?.dx??0),y=child.y+(crop?.dy??0)
      const p=m.talkInk.get(parent).translate(x,y),q=ink.translate(x,y)
      close(p.e,q.e,part+' elbow/wrist x')
      close(p.f,q.f,part+' elbow/wrist y')
      seams++
     }
    }
   }
   if(who==='Astronaut'&&dir===2){
    const walk=sample('Walk'),l=walk.ls.find(l=>l.id==='hand_left')
    const join=project=>api.joinActions(talk,walk,.1,project).mats.talkInk?.has(l)
    assert(join(S))
    assert(!join({...S,custom:{[l.k]:{...api.stock[l.k]}}}),'Private hand')
    l.px+=.1
    assert(!join(S),'Custom wrist pivot')
   }
  }
 }
 assert(seams>500)
 console.log('Checked '+seams+' drawn Talk seams.')
}

// The moving Talk target used to reverse the sign of a half-turn.
{
 const part='Fry Guys · Ink',ls=S.cast[part].front
 const sample=(act,t)=>{
  const view=poseLayers(ls,act)
  return {ls:view,act,dir:0,mats:api.frame(view,{part,dir:0,act},t,S)}
 }
 const wrist=f=>{
  const h=f.ls.find(l=>l.id==='hand_left')
  return f.mats.get(h).translate(h.x,h.y)
 }
 for(const i of [20,21,22,23,24]){
  const from=sample('Wave',i/48)
  let last=wrist(from)
  for(let j=0;j<=6;j++){
   const p=wrist(api.joinActions(from,sample('Talk',Math.floor(j*.22*24/6)/36),j/6,S))
   assert(Math.hypot(p.e-last.e,p.f-last.f)<55,'Fry Guys reversed his elbow on Talk '+i+'/'+j)
   last=p
  }
 }
}

// Profile cuffs must follow the drawn upper arm even when Talk changes
// the elbow pivot. A wider copy of the old diagonal crop misses that pivot.
{
 const actors=['Curly Boy','Cap Boy','Flower Cloud Girl','Rabbit','Curly Girl','Windy Hat','Stoop Cat','Striped Kid',
  'Star Glasses','Robot','Hoodie Kid','Princess','Dog','Mushroom','Astronaut','Star Head','Flower Dress',
  'Skeleton','Cowboy','Bear','One Eye','Fish Head','High Five','Duck']
 for(const name of actors.concat('Alien'))for(const dir of [1,2,3,5,6,7]){
  const quarter=dir%2===1
  if(name==='Alien'&&!quarter)continue
  const part=name+' · Ink',view=S.cast[part][rigViewKeys[dir]]
  for(const act of rigActions.filter(a=>a!=='Float')){
   const ls=poseLayers(view,act)
   const cfg={part,act,dir},label=[part,act,dir].join(' ')
   for(const t of act==='Rest'?[null]:[0,.28,.65,.98]){
    const mats=api.frame(ls,cfg,t,S)
    for(const l of ls.filter(l=>l.kind==='shoulder'&&!l.hide)){
     const cuff=mats.profileCuffs?.get(l)
     if(l.scaleX&&l.scaleX!==1){assert(!cuff,label+' saved sleeve');continue}
     assert(cuff,label+' missing '+l.id)
     const {arm,fore}=cuff
     // Rear L carries Cowboy's puppet on the opposite side. Check
     // both cuffs against the reflected shoulder and elbow pivots.
     const crossed=name==='Cowboy'&&dir===5
     const body=ls.find(l=>l.id==='body'),root=mats.get(body)
     const basis=crossed?root.translate(2*body.x,0).scale(-1,1).multiply(root.inverse()):new Matrix()
     const pivot=l=>basis.multiply(mats.get(l)).translate(l.x,l.y)
     const origin=pivot(arm),end=pivot(fore)
     const lines=[]
     assert(api.flightDrawing(mats,l,api.stock[l.k],{},(...args)=>lines.push(args)))
     const m=lines[0][0],dx=end.e-origin.e,dy=end.f-origin.f
     assert(Math.hypot(m.e-origin.e,m.f-origin.f)<1e-6,label+' pivot')
     const axis=m.inverse().multiply(end)
     // At the cuff, allow up to 3 units for the bend toward the forearm.
     assert(axis.f>0&&Math.abs(axis.e/axis.f)<(quarter?3/27:1e-6),label+' cuff angle')
     if(quarter)assert.equal(cuff.dir,dir,label+' quarter turn')
     assert(Math.hypot(m.a,m.b)>.78*Math.hypot(m.c,m.d),label+' flattened seam')
     const open=quarter&&cuff.side===([1,5].includes(dir)?-1:1)
     const collar=open&&name==='Fish Head'
     assert.equal(lines.length,open?(collar?4:3):2,label+' near and far cuts')
     if(collar)assert.equal(cuff.collar,ls.find(l=>l.id==='body'))
     assert(lines[0][1].endsWith('Z'),label+' always cover the shoulder')
     if(open){
      assert.equal(lines[0][2],0,label+' no inner cap line')
      assert.equal(lines[1][3],'none')
      assert(!lines[1][1].endsWith('Z'))
      assert.equal(Math.sign(m.a*m.d-m.b*m.c),crossed?-cuff.side:cuff.side,label+' mirrored open edge')
     }else assert(lines[0][2]>0,label+' closed cap')
     if(name==='Alien')assert.equal(lines.at(-1)[4],'#457973')
     if(name==='Astronaut')assert.equal(lines.at(-1)[4],'#d3583e')
    }
   }
  }
 }
 // Artist-fitted Waves keep their transform. Close only the gap in
 // the stock sleeve. A replacement image must draw by itself.
 for(const name of ['Alien','Bear','Astronaut'])for(const dir of [1,3,5,7]){
  const part=name+' · Ink',ls=poseLayers(S.cast[part][rigViewKeys[dir]],'Wave')
  const l=ls.find(a=>a.id===(dir<4?'shoulder_left':'shoulder_right'))
  const cfg={part,dir,act:'Wave'},lines=[]
  l.r+=7
  const m=api.frame(ls,cfg,.45,S)
  assert(m.profileCuffs?.get(l)?.waveSeam,part+' open Wave edge '+dir)
  assert(!api.flightDrawing(m,l,api.stock[l.k],{},(...args)=>lines.push(args)))
  assert.equal(lines.length,2)
  assert(!api.frame(ls,cfg,.45,{...S,custom:{[l.k]:{...api.stock[l.k]}}}).profileCuffs?.has(l))
 }
 for(const name of ['Planet Head','Rain Cloud'])for(const dir of [2,6]){
  const part=name+' · Ink',view=S.cast[part][rigViewKeys[dir]]
  for(const act of rigActions.filter(a=>a!=='Float')){
   const ls=poseLayers(view,act),cfg={part,dir,act},t=act==='Rest'?null:.32
   const shoulder=ls.find(l=>l.id===(dir===2?'shoulder_left':'shoulder_right'))
   const mats=api.frame(ls,cfg,t,S),lines=[]
   assert(mats.profileCuffs?.get(shoulder)?.sewn,part+' '+act+' fitted long sleeve')
   assert.equal(!!api.flightDrawing(mats,shoulder,api.stock[shoulder.k],{},(...args)=>lines.push(args)),name==='Rain Cloud')
   assert.equal(lines.length,2)
   shoulder.r+=4
   assert(!api.frame(ls,cfg,t,S).profileCuffs?.has(shoulder),part+' edited sleeve')
  }
 }
 for(const dir of [1,2,3,5,6,7]){
  const part='Cap Boy · Ink',ls=poseLayers(S.cast[part][rigViewKeys[dir]],'Rest'),cfg={part,dir,act:'Rest'}
  const l=ls.find(a=>a.id==='shoulder_left')
  assert(!api.frame(ls,cfg,null,{...S,custom:{[l.k]:{...api.stock[l.k]}}}).profileCuffs?.has(l))
  l.x+=1
  assert(!api.frame(ls,cfg,null,S).profileCuffs?.has(l))
 }
 // A turn or gesture can interrupt a Wave with the opposite Talk arm.
 const gesture=(part,dir,act,t)=>{
  const ls=poseLayers(S.cast[part][rigViewKeys[dir]],act)
  return {ls,act,dir,mats:api.frame(ls,{part,dir,act},t,S)}
 }
 for(const part of ['Astronaut · Ink','Bear · Ink'])for(const dir of [2,6]){
  const talk=gesture(part,dir,'Talk',.38),right=dir===2,bear=part==='Bear · Ink'
  const ls=poseLayers(S.cast[part][rigViewKeys[dir]],'Wave')
  const cap=ls.find(l=>l.id===(right?'shoulder_left':'shoulder_right'))
  cap.scaleX=2.0833333333333335
  cap.r=bear?(right?-49.3:47.5):(right?-47.1:44.3)
  if(bear&&!right)cap.y=246.89349138961973
  const target=()=>({ls,act:'Wave',dir,mats:api.frame(ls,{part,dir,act:'Wave'},.23,S)})
  const wave=target()
  for(const t of [.08,.28,.5]){
   const mid=api.joinActions(talk,wave,t,S).mats
   assert.equal(mid.profileCuffs?.get(cap)?.arm.id,cap.parent,part+' Talk to fitted Wave '+dir)
  }
  assert(!wave.mats.profileCuffs?.has(cap))
  cap.r+=1
  assert(!api.joinActions(talk,target(),.28,S).mats.profileCuffs?.has(cap))
 }
 for(const dir of [1,3,5,7]){
  const part='Alien · Ink',from=gesture(part,dir,'Walk',.38),to=gesture(part,dir,'Talk',.23)
  const mid=api.joinActions(from,to,.25,S)
  for(const cap of to.ls.filter(l=>l.kind==='shoulder'))
   assert.equal(mid.mats.profileCuffs.get(cap).arm.id,cap.parent)
 }
 const wave=gesture('Star Head · Ink',6,'Wave',.38),talk=gesture('Star Head · Ink',6,'Talk',.23)
 const mid=api.joinActions(wave,talk,.28,S)
 for(const frame of [mid,api.joinActions(mid,wave,.4,S)]){
  for(const id of ['arm_right','forearm_right','arm_left','forearm_left'])
   assert(frame.mats.paths.has(frame.ls.find(l=>l.id===id)),id+' detached during gesture change')
 }
 console.log('Town sleeves followed the elbow through four diagonals and both profiles in seven actions. Custom and repositioned art preserved.')
}

// F915–917. Test the drawn thumb side, including the far hand, separately
// from the joint position. A correct skeleton can still show a reversed hand.
{
 const sample=(name,dir,act,t,edit)=>{
  const part=name+' · Ink',ls=poseLayers(S.cast[part][rigViewKeys[dir]],act)
  const get=id=>ls.find(l=>l.id===id)
  const project=edit?.(get)||S
  const m=api.frame(ls,{part,dir,act},t,project)
  const point=id=>{const l=get(id);return m.get(l).translate(l.x,l.y)}
  return {m,get,point,ls}
 }
 // Ollie now has a real open hand instead of a hidden deck and grip.
 // Check the layer graph in each action and the actual rendered Stand.
 for(let dir=0;dir<8;dir++)for(const act of rigActions){
  const {m,get,point,ls}=sample('Ollie',dir,act,act==='Rest'?null:.31)
  assert(!get('prop_right')&&!m.deckCarry,'Ollie carrying a skateboard '+dir+' '+act)
  assert.equal(m.ollie?.dir,dir)
  for(const side of ['left','right']){
   assert.equal(get('shoulder_'+side).parent,'arm_'+side)
   assert.equal(get('hand_'+side).parent,'forearm_'+side)
  }
  if(act!=='Rest')continue
  assert.equal(point('head').e,point('body').e)
  assert.equal(point('hat').e,point('head').e)
  assert(point('hand_right').f>point('arm_right').f+50)
  if(dir===2||dir===6)assert.equal(ls.indexOf(get('hand_right'))<ls.indexOf(get('body')),dir===2)
  if(dir===1||dir===7)for(const id of ['bolt_patch','smiley_print'])
   assert((point(id).e-point('body').e)*(dir===1?1:-1)>12)
 }
 const moved=sample('Ollie',7,'Rest',null,get=>{get('ear_left').x+=2})
 assert.equal(moved.point('ear_left').e,sample('Ollie',7,'Rest',null).point('ear_left').e+2)
 {
  const part='Ollie · Ink',prior={cast:{[part]:structuredClone(templates[part])},custom:{}}
  api.fitCastPass642(prior)
  for(const ls of Object.values(prior.cast[part]))api.separateView(ls,prior)
  prior.castFitVersion=710
  const changed=structuredClone(prior),privateArt=structuredClone(prior)
  assert.equal(fitCastPass(prior),8)
  assert.deepEqual(prior.cast[part],S.cast[part])
  assert.equal(fitCastPass(prior),0)
  const v=changed.cast[part]
  v.front.find(l=>l.id==='head').x+=1
  v['¾ R'].find(l=>l.id==='hand_right').poses={Run:{r:14}}
  v.back.reverse()
  const before=structuredClone(v)
  assert.equal(fitCastPass(changed),5)
  for(const k of ['front','¾ R','back'])assert.deepEqual(v[k],before[k])
  const key=privateArt.cast[part].side.find(l=>l.id==='hair').k
  privateArt.custom[key]={...api.stock[key]}
  fitCastPass(privateArt)
  assert.deepEqual(privateArt.cast[part].side,before.side)
 }
 for(const name of ['Curly Girl','Curly Boy']){
  const {m,get}=sample(name,4,'Rest',null)
  for(const side of ['left','right'])assert(m.reviewTurn.hidden.has(get('ear_'+side)))
 }
 for(const dir of [1,2]){
  const {m,get}=sample('TV',dir,'Rest',null)
  assert(m.reviewTurn.hidden.has(get('power_cord')))
 }
 for(const [name,dir] of [['Jo',2],['Kit',2],['Sal',2],['Bea',1]]){
  const pose=act=>{
   const {m,ls}=sample(name,dir,act,.29)
   return {mats:m,ls,dir,act}
  }
  const from=pose('Walk'),to=pose('Run')
  const mid=api.joinActions(from,to,.42,S).mats
  assert.equal(mid.retouch,to.mats.retouch,name+' missing art during blend')
  assert.equal(mid.reviewTurn,to.mats.reviewTurn,name+' missing turn during blend')
 }
 // F988–993. Check the requested directions in Stand and each moving clip.
 for(const act of rigActions){
  const time=act==='Rest'?null:.31
  const rear=sample('Dee',3,act,time),profile=sample('Dee',2,act,time)
  for(const {m,get} of [rear,profile]){
   const order=m.sequence,body=order.indexOf(get('body'))
   for(const l of order.filter(l=>/^(arm|shoulder|forearm|hand|prop|cord)_/.test(l.id))){
    const behind=m===rear.m||l.id.endsWith('_right')
    assert.equal(order.indexOf(l)<body,behind,l.id+' Dee '+act)
   }
  }
  const hand=profile.get('hand_left')
  if(act!=='Float')assert.equal(profile.m.turnArt.flipAtWrist,hand,'Dee listening hand '+act)
  const quarter=sample('Cowboy',1,act,time)
  assert.equal(quarter.m.turnArt.flipAtWrist,quarter.get('pony'),'Horse faces right '+act)
  for(const dir of rigViewKeys.keys()){
   // Catch the high heel and the fully folded knee on either foot.
   const times=act==='Run'?[2/48,.125,.31,.5+2/48,.625]:[time]
   for(const t of times){
    const dog=sample('Dog',dir,act,t)
    for(const side of ['left','right']){
     const leg=dog.get('leg_'+side),shoe=dog.get('shoe_'+side),lines=[]
     assert.equal(dog.m.turnArt.cuffs.get(leg),shoe)
     assert(dog.m.sequence.indexOf(shoe)<dog.m.sequence.indexOf(leg))
     assert(api.flightDrawing(dog.m,leg,api.stock[leg.k],{},(...args)=>lines.push(args)))
     const [cuff,hem]=lines.at(-1),ankle=dog.point(shoe.id)
     assert(hem.endsWith('L14 2H-14Z'))
     // Measure both ends. Checking only the middle missed cuffs that
     // twisted off the shoe collar in the passing pose.
     for(const x of [-13,13]){
      const corner=cuff.translate(x,0),collar=ankle.translate(x,-15)
      const label=['Dog cuff',act,dir,side,t,x].join(' ')
      close(corner.e,collar.e,label+' x')
      close(corner.f,collar.f,label+' y')
     }
    }
   }
   for(const side of ['left','right']){
    const moved=sample('Dog',dir,act,time,get=>{get('leg_'+side).x+=3})
    const other=side==='left'?'right':'left'
    assert(!moved.m.turnArt.cuffs.has(moved.get('leg_'+side)))
    assert.equal(moved.m.turnArt.cuffs.get(moved.get('leg_'+other)),moved.get('shoe_'+other))
   }
  }
  const cowboy=sample('Cowboy',5,act,time)
  const rearPose=cowboy.m.mirrorStand.mirror
  const drawn=id=>{
   const layer=cowboy.m.mirrorStand.layers.get(cowboy.get(id))
   return 480-api.drawingMatrix(rearPose,layer).translate(layer.x,layer.y).e
  }
  assert(drawn('pony')>drawn('arm_left')&&drawn('arm_right')<240)
  if(act==='Rest'){
   close(drawn('arm_right'),drawn('forearm_right'),'Rear L elbow')
   close(drawn('arm_right'),drawn('hand_right'),'Rear L free hand')
  }
  assert.equal(cowboy.m.mirrorStand.layers.size,cowboy.ls.length)
  assert.equal(cowboy.m.mirrorStand.layers.get(cowboy.get('pony')).k,
   S.cast['Cowboy · Ink']['Rear R'].find(l=>l.id==='pony').k)
  assert(!sample('Cowboy',5,act,time,get=>{get('pony').r+=4}).m.mirrorStand)
  if(time!==null){
   const frame=(a,t)=>{const {m,ls}=sample('Cowboy',5,a,t);return {mats:m,ls,dir:5,act:a}}
   const blend=api.joinActions(frame('Idle',.08),frame(act,time),.4,S)
   assert.equal(blend.mats.mirrorStand.mirror.dir,3)
  }
 }
 // A profile edit used to shift all three features by 19 units.
 for(const d of [2,6])for(const act of ['Rest','Talk']){
  const ids=['nose','mouth','muzzle']
  const positions=edit=>{
   const {m,get}=sample('Dog',d,act,null,edit)
   // Measure in the head's local frame. Talk tilts the entire head.
   const local=m.get(get('head')).inverse()
   return ids.map(id=>{const l=get(id);return local.multiply(api.drawingMatrix(m,l)).translate(l.x,l.y)})
  }
  const before=positions()
  for(const chosen of ids){
   const after=positions(get=>{get(chosen).x+=3})
   ids.forEach((id,i)=>{
    const label='Dog '+act+' '+chosen+' → '+id
    close(after[i].e-before[i].e,chosen===id?3:0,label+' x')
    close(after[i].f,before[i].f,label+' y')
   })
  }
 }
 function thumb(name,dir,act,side,t=.44){
  const {m,get}=sample(name,dir,act,t),label=[name,dir,act,t].join(' ')
  assert.equal(m.palmTurn?.id,side&&'hand_'+side,label)
  if(!side)return
  const h=get('hand_'+side)
  const ink=api.drawingMatrix(m,h),base=m.talkInk?.get(h)||m.get(h)
  const det=a=>a.a*a.d-a.b*a.c
  close(det(ink),-det(base),label+' thumb')
  const a=base.translate(h.x,h.y),b=ink.translate(h.x,h.y)
  close(a.e,b.e,label+' x');close(a.f,b.f,label+' y')
 }
 for(let d=0;d<8;d++){
  const profile=d===2||d===6,raised=d>4?'right':'left'
  thumb('Astronaut',d,'Talk',d===2?undefined:'left')
  thumb('Astronaut',d,'Wave',profile?undefined:raised)
  if(profile){
   for(const n of ['Sal','Kit','Bea'])for(const act of ['Walk','Run'])
    for(const t of [.08,.58])thumb(n,d,act,d===2?'right':'left',t)
  }else{
   for(const n of ['Fry Guys','Coffee Cop','Curly Boy','Princess','Spritz','Rat King','High Five'])
    thumb(n,d,'Wave',raised)
   thumb('Duck',d,'Talk',raised)
  }
 }
 for(const dir of [3,5]){
  for(const name of ['One Eye','Rain Cloud','Horned Monster','High Five','Dinosaur','Fish Head','Duck']){
   const side=dir===5?'right':name==='Fish Head'?undefined:'left'
   for(const act of ['Rest','Idle','Walk','Run','Float','Hop']){
    const t=act==='Rest'?null:.44
    thumb(name,dir,act,side,t)
    if(side){
     assert(!sample(name,dir,act,t,get=>{get('hand_'+side).x++}).m.palmTurn)
     assert(!sample(name,dir,act,t,get=>{get('forearm_'+side).r+=6}).m.palmTurn)
    }
   }
  }
 }
 // Asymmetric drawings stay on one side through the turn. A custom
 // crop or a re-registered attachment keeps its own transform.
 for(const [name,key,layer,dirs] of [
  ['House Head','roofTurn','smoke',[1,2,3,4,5,6,7]],
  ['Bear','bearTurn','patch',[2,7]],
  ['Dog','rightEyeMark','eye_spot',[6,7]],
  ['Windy Hat','rightEyeMark','glasses',[6,7]],
  ['Rabbit','rabbitTurn','ear_left',[1,2,3,4,5,6,7]],
  ['Stoop Cat','earSwap','ear_right',[3,4,6,7]]
 ]){
  for(let d=0;d<8;d++)for(const act of ['Rest','Run','Talk']){
   const t=act==='Rest'?null:.41,tag=name+' '+d+' '+act
   const {m,get}=sample(name,d,act,t)
   assert.equal(!!m[key],dirs.includes(d),tag)
   if(!m[key])continue
   if(key==='rightEyeMark'){
    assert.equal(m[key].mark,get(layer),tag)
    assert.equal(!!m[key].far,d===7,tag)
   }
   assert(!sample(name,d,act,t,g=>{g(layer).x++}).m[key],tag+' adjusted part')
   assert(!sample(name,d,act,t,g=>{
    const k=g(layer).k
    return {...S,custom:{[k]:{...api.stock[k]}}}
   }).m[key],tag+' private art')
  }
 }
 // The gold stud is on the ear to the viewer's right at Front.
 for(let d=0;d<8;d++)for(const act of rigActions.filter(a=>a!=='Float')){
  const {m,get}=sample('Striped Kid',d,act,act==='Rest'?null:.31)
  const ear=get('ear_right'),label='Striped Kid stud '+d+' '+act
  if(d&&d!==4)assert.equal(ear===m.farEar,d<4,label)
  else{
   const x=l=>api.drawingMatrix(m,l).translate(l.x,l.y).e
   assert.equal(x(ear)>x(get('ear_left')),!d,label)
  }
  if(m.earSwap)assert(!sample('Striped Kid',d,act,.31,g=>{g('ear_right').x++}).m.earSwap,label)
 }
 // Hat details follow the face. Only change unedited, visible stock.
 // Directional costume prints belong to stock artwork only.
 for(const name of ['Doctor Mouse','Flower Mouse'])for(const dir of [0,1,2,6,7]){
  for(const act of rigActions.filter(a=>a!=='Float')){
   const t=act==='Rest'?null:.35
   const {m,get}=sample(name,dir,act,t),body=get('body'),item=api.stock[body.k]
   const frame=api.frameDrawing(body,item,t),paths=[]
   const paint=art=>api.flightDrawing(m,body,art,frame,(_,d,w,fill,stroke)=>paths.push({w,fill,stroke}))
   const doctor=name==='Doctor Mouse',label=[name,dir,act].join(' ')
   assert.equal(!!paint(item),doctor||dir===2||dir===6,label)
   if(paths.length){
    assert.equal(paths.length,doctor?3:2,label)
    assert.equal(paths[0].stroke,'#241d17',label)
    if(doctor)assert.deepEqual(paths[2],{w:0,fill:'#fff',stroke:'none'},label)
   }
   assert(!paint({...item}),label+' private shirt')
  }
 }
 const styles=['DJ','Flower','Librarian','Hoodie','King','Student','Doctor','Nurse',
  'Officer','Firefighter','Builder','Barista','Skater','Mail Carrier','Gardener','Ranger']
 for(const style of styles){
  const name=style+' Mouse'
  for(let d=0;d<8;d++)for(const act of rigActions.filter(a=>a!=='Float')){
   const t=act==='Rest'?null:.35
   const {m,get}=sample(name,d,act,t),hat=get('hat'),item=api.stock[hat.k]
   const label=[name,d,act].join(' ')
   if(!d&&style!=='Skater'){assert(!m.hatTurn,label);continue}
   const v=Math.min(d,8-d)
   const span=['Flower','Librarian','Hoodie','Gardener','Builder','Skater'].includes(style)?4:
    style==='DJ'?3:['Barista','Mail Carrier'].includes(style)?1:2
   if(v>span)continue
   assert.equal(m.hatTurn?.layer,hat,label)
   let paths=0
   assert(api.flightDrawing(m,hat,item,api.frameDrawing(hat,item,t),(a,path)=>{
    assert(Number.isFinite(a.e+a.f+a.a+a.d)&&path.length,label)
    paths++
   }),label)
   const farClip=['Flower','Librarian'].includes(style)&&d>=3&&d<=6
   assert.equal(paths>0,!farClip,label)
  }
  for(const edit of [g=>{g('hat').x++},g=>{g('hat').hide=true},g=>{
   const k=g('hat').k
   return {...S,custom:{[k]:{...api.stock[k]}}}
  }])assert(!sample(name,1,'Run',.28,edit).m.hatTurn,name+' edited hat')
 }
 for(const name of ['Planet Head','Curly Boy','Cap Boy','Flower Cloud Girl','Rabbit','Curly Girl','Windy Hat','Stoop Cat',
  'Star Glasses','Princess','Dog','Flower Dress','Striped Kid','Cowboy']){
  for(const d of [3,5]){
   if(name==='Striped Kid'&&d===5||name==='Cowboy'&&d===3)continue
   const side=d===3?'left':'right'
   for(const act of ['Rest','Run','Walk','Hop']){
    const t=act==='Rest'?null:.31
    const {m}=sample(name,d,act,t)
    const id='hand_'+side
    // Windy's parrot perches on the right hand.
    const occupied=name==='Windy Hat'&&d===5
    assert.equal([m.palmTurn?.id,m.lowerPalm?.id].includes(id),!occupied,[name,d,act].join(' '))
   }
  }
 }
 for(const d of [0,1,7])for(const act of ['Rest','Run','Walk','Idle','Talk','Hop']){
  for(const t of act==='Rest'?[null]:[0,.3,.7]){
   const {m,get,point}=sample('Dee',d,act,t),hand=point('hand_left')
   const contact=m.get(get('headwear')).translate(d===0?174:d===7?176:181,d===7?(act==='Talk'?178:175):(act==='Talk'?190:182))
   close(contact.e,hand.e,'Dee cup x '+d+' '+act)
   close(contact.f,hand.f,'Dee cup y '+d+' '+act)
  }
 }
 // A separated print should stay inside the chest in the quarter views.
 for(const [name,dir,dx] of [['Duck',1,-5],['Duck',7,4],['Bear',1,-8],['Bear',7,4],
                            ['Princess',1,-7],['Princess',7,0],['Mushroom',1,0],['Duck',0,0]]){
  const part=name+' · Ink',base=structuredClone(S.cast[part][rigViewKeys[dir]])
  api.separateView(base,S)
  for(const act of rigActions.filter(a=>a!=='Float'))for(const edited of [false,true]){
   const ls=poseLayers(base,act),shirt=ls.find(l=>l.id==='body'),print=ls.find(l=>l.id==='shirt_print')
   if(edited)print.x+=.25
   const m=api.frame(ls,{part,dir,act},act==='Rest'?null:.41,S)
   const goal=m.get(shirt).translate(edited?0:dx,!edited&&name==='Bear'?1:0)
   close(m.get(print).e,goal.e,name+' shirt x '+dir+' '+act)
   close(m.get(print).f,goal.f,name+' shirt y '+dir+' '+act)
  }
 }
 // A moving turn must use the same hairline and accessory as Stand.
 // Compare paths, not asset keys. Stock shapes share an editable pivot.
 for(const name of ['Star Glasses','Flower Dress','Cowboy','Curly Boy','Curly Girl','Striped Kid']){
  const shapes=new Map()
  for(let dir=0;dir<8;dir++)for(const act of rigActions.filter(a=>a!=='Float')){
   const t=act==='Rest'?null:.31
   const {m,get}=sample(name,dir,act,t)
   const l=get('hair_front'),item=api.stock[l.k]
   const tag=[name,dir,act].join(' '),paths=[]
   if(!dir||name==='Cowboy'&&dir===7){assert(!m.haircut,tag);continue}
   assert.equal(m.haircut?.hair,l,tag)
   const view=Math.min(dir,8-dir)
   assert(api.flightDrawing(m,l,item,api.frameDrawing(l,item,t),(a,d)=>{
    assert(Number.isFinite(a.e+a.f),tag)
    paths.push(d)
   }),tag)
   const cut=paths.join('|')
   assert(cut.length>45,tag)
   if(shapes.has(view))assert.equal(cut,shapes.get(view),tag)
   else shapes.set(view,cut)
   if(name==='Curly Boy')assert.equal(m.nestBird,get('nest_bird'),tag)
   if(name==='Curly Girl'||name==='Flower Dress'){
    const clip=get('flower_clip')
    assert.equal(m.townFlower,clip,tag)
    const draw=api.flightDrawing(m,clip,api.stock[clip.k],{},()=>{})
    assert.equal(!!draw,dir>=4&&dir<=6,tag)
   }
  }
  assert.equal(new Set(shapes.values()).size,4,name+' hair turns')
  const custom=get=>{const k=get('hair_front').k;return {...S,custom:{[k]:{...api.stock[k]}}}}
  assert(!sample(name,2,'Rest',null,custom).m.haircut,name+' imported hair')
  assert(!sample(name,2,'Run',.31,get=>{get('hair_front').hide=true}).m.haircut,name+' hidden hair')
 }
 for(const name of ['Fry Guys','Spritz','Inspector','Curator'])
 for(const act of rigActions.filter(a=>a!=='Float'&&a!=='Talk'))for(const t of act==='Rest'?[null]:[0,.25,.5,.75]){
  const {point}=sample(name,5,act,t)
  const [a,e,w]=['arm_right','forearm_right','hand_right'].map(point)
  assert((w.e-a.e)*(e.f-a.f)<=(w.f-a.f)*(e.e-a.e),name+' rear left elbow '+act+' '+t)
 }
 // F940–945. Check the actual posed layers across actions. A correct
 // standing silhouette must survive the Wave and Talk layer changes.
 for(const act of rigActions.filter(a=>a!=='Float')){
  const t=act==='Rest'?null:.47
  for(const name of ['Jo','Pip','Nico','Ace','House Head'])for(const dir of [2,6]){
   const {m,get}=sample(name,dir,act,t)
   assert.equal(m.turnArt.body,get('body'),[name,dir,act,'side shirt'].join(' '))
  }
  for(const dir of [1,2,5]){
   const {m,get}=sample('Bear',dir,act,t),ear=get(dir===5?'ear_right':'ear_left')
   assert.equal(m.turnArt.open,ear,'open ear '+dir+' '+act)
   for(const id of ['head','patch_strap'])assert(m.sequence.indexOf(ear)>m.sequence.indexOf(get(id)),act+' ear over '+id)
  }
  for(const name of ['Princess','Star Glasses'])for(const dir of [3,4,5]){
   const {m,get}=sample(name,dir,act,t)
   for(const id of ['ear_left','ear_right'])assert(m.turnArt.hidden.has(get(id)),name+' '+dir+' '+act+' '+id)
  }
  const {m,get}=sample('Aviator',7,act,t)
  assert(m.sequence.indexOf(get('flap_right'))<m.sequence.indexOf(get('head')),act+' far flap')
 }
 // A saved copy of the stock order is distinct from a deliberate reordering.
 const bloomWalk=changed=>sample('Mrs. Bloom',1,'Walk',.4,get=>{
  S.cast['Mrs. Bloom · Ink'][rigViewKeys[1]].forEach(({id},i)=>{get(id).order={Walk:i}})
  if(changed)get('arm_left').order.Walk=-1
 })
 for(const changed of [false,true]){
  const {m,get,ls}=bloomWalk(changed)
  const order=m.sequence||api.drawOrder(ls,'Walk'),rank=id=>order.indexOf(get(id))
  assert.equal(rank('arm_left')>rank('body'),!changed,'Bloom ¾ R Walk')
 }
 // Stand feedback follows the same drawings into movement. The two
 // one-sided corrections keep their opposite rear turn intact.
 for(const name of ['Robot','Mushroom','Star Head','Hoodie Kid','Skeleton']){
  for(const dir of [3,5])for(const act of ['Rest','Idle','Walk','Run','Hop']){
   const side=dir===5?'right':['Hoodie Kid','Skeleton'].includes(name)?undefined:'left'
   thumb(name,dir,act,side,act==='Rest'?null:.4)
  }
 }
 for(const act of rigActions.filter(a=>a!=='Float')){
  const t=act==='Rest'?null:.47
  for(let dir=0;dir<8;dir++){
   const {m,get}=sample('Flower Dress',dir,act,t)
   for(const side of ['left','right']){
    assert(m.sequence.indexOf(get('shoe_'+side))<m.sequence.indexOf(get('leg_'+side)),act+' denim '+dir)
   }
  }
  for(const dir of [1,2,6,7])for(const name of ['Dog','Princess','Star Glasses']){
   if(name==='Princess'&&dir===7)continue
   const {m,get}=sample(name,dir,act,t)
   assert(m.sequence.indexOf(get('ear_right'))<m.sequence.indexOf(get('head')),name+' far ear '+act+' '+dir)
   assert(m.sequence.indexOf(get('ear_left'))>m.sequence.indexOf(get('head')),name+' near ear '+act+' '+dir)
  }
  for(const dir of [2,6]){
   const {m,get}=sample('Hoodie Kid',dir,act,t)
   assert.equal(m.cords.length,2)
   for(const cord of m.cords){
    const a=m.get(cord),b=api.drawingMatrix(m,cord)
    close(Math.hypot(a.a,a.b),Math.hypot(b.a,b.b)*.89*.71,'cord width')
    const p=a.translate(cord.x,cord.y),q=b.translate(cord.x,cord.y)
    close(p.e,q.e,'cord knot x');close(p.f,q.f,'cord knot y')
   }
  }
  for(const dir of [1,2]){
   const {m,get}=sample('Cowboy',dir,act,t)
   for(const id of ['pony','arm_left','forearm_left']){
    assert(m.sequence.indexOf(get(id))>m.sequence.indexOf(get('head')),id+' in front '+act+' '+dir)
   }
  }
 }
 for(const [name,dir,ids] of [
  ['Dog',0,['head','ear_left','ear_right','nose','mouth','muzzle']],
  ['Princess',1,['head','ear_left','ear_right','hair','hair_front','hat']],
  ['Cowboy',2,['head','ear_left','ear_right','hair_front','pony']],
  ['Star Glasses',3,['head','ear_left','ear_right','hair_front']]
 ]){
  const {get}=sample(name,dir,'Rest',null)
  for(const id of ids)assert(get(id)?.k,name+' missing '+id)
 }
 for(const dir of [2,3,4,5,6]){
  const preview=edit=>sample('Princess',dir,'Rest',null,edit).m
  assert(preview().princessHair)
  assert(!preview(get=>{
   const k=get('hair_front').k
   return {...S,custom:{[k]:{...api.stock[k]}}}
  }).princessHair)
 }
 for(const name of ['Flower Dress','Cowboy','Star Glasses','Dog']){
  const {m}=sample(name,1,'Rest',null,get=>{get('head').order={Rest:0}})
  assert(!m.townDepth,'preserve personal order for '+name)
 }
 for(const t of [null,0,.25,.5,.75,1]){
  const {m}=sample('One Eye',3,'Talk',t)
  assert.equal(m.lowerPalm?.id,'hand_left')
  assert.equal(m.palmTurn?.id,'hand_right')
 }
 for(const act of ['Rest','Idle','Walk','Run','Float','Hop'])for(let dir=0;dir<8;dir++){
  const t=act==='Rest'?null:.44
  if(dir===1||dir===7){
   const {m,get}=sample('Rain Cloud',dir,act,t)
   const side=dir===1?'left':'right'
   assert.equal(m.sequence.indexOf(get('hand_'+side))+1,m.sequence.indexOf(get('shoulder_'+side)))
  }
  const {m,get}=sample('House Head',dir,act,t)
  for(const side of ['left','right']){
   const fore=get('forearm_'+side),hand=get('hand_'+side)
   assert.equal(m.profileCuffs.get(fore).hand,hand)
   assert.equal(m.sequence.indexOf(hand)+1,m.sequence.indexOf(fore))
  }
  assert(!sample('House Head',dir,act,t,get=>{get('hand_left').order={[act]:1}}).townCuffs)
 }
 for(const n of ['Cap Boy','Dog','Star Glasses'])for(const dir of [0,4])thumb(n,dir,'Talk','right')
 for(const change of [{flip:true},{r:12},{amp:0},{},null]){
  const {m}=sample('Cap Boy',0,'Talk',.44,get=>{
   const hand=get('hand_right')
   if(!change)return {...S,custom:{[hand.k]:{...api.stock[hand.k]}}}
   Object.assign(hand,Object.keys(change).length?change:{x:hand.x+2})
  })
  assert(!m.palmTurn,'Respect edited speaking hand')
 }
 for(const act of ['Rest','Idle','Talk','Walk','Run','Hop']){
  const {m,get,point}=sample('Dee',2,act,act==='Rest'?null:.28)
  const cups=get('headwear'),ear=m.get(cups).translate(228,185),p=point('hand_left')
  assert(m.listening,'Dee '+act)
  assert(m.sequence.indexOf(get('hand_left'))>m.sequence.indexOf(cups))
  close(ear.e,p.e,act+' ear x');close(ear.f,p.f,act+' ear y')
 }
 for(const name of ['Jo','Pip','Nico'])for(const d of [1,5])for(let j=0;j<36;j++){
  const {point}=sample(name,d,'Talk',j/36)
  assert(Math.abs(point('hand_left').e-point('body').e)>34,name+' hidden Talk hand '+d+' '+j)
 }
 console.log('Palm direction, drawn wrists, custom hands, earcup contact and Talk clearance passed.')
}
// F915. In the default greeting the glove and forearm clear the helmet.
// An explicit layer rank takes priority. Rat King's sleeve covers the elbow
// even though his waving wrist is above it.
{
 for(const name of ['Astronaut','Rat King']){
  const part=name+' · Ink',dir=1,act='Wave',view=S.cast[part][rigViewKeys[dir]]
  const ls=poseLayers(view,act),get=id=>ls.find(l=>l.id===id)
  const m=api.frame(ls,{part,dir,act},.44,S)
  const rank=id=>m.sequence?.indexOf(get(id))
  if(name==='Astronaut'){
   assert(m.visorStack&&rank('head')>=0&&rank('forearm_left')>rank('head')&&rank('hand_left')>rank('forearm_left'))
   const ranked=ls.map(l=>l.id==='hand_left'?{...l,order:{Wave:1}}:l)
   assert(!api.frame(ranked,{part,dir,act},.44,S).visorStack,'Respect a saved helmet stack')
  }else{
   assert.equal(m.fur?.fill,'#9b644a')
   assert(rank('forearm_left')>=0&&rank('forearm_left')<rank('shoulder_left')&&rank('hand_left')>rank('shoulder_left'))
  }
 }
}
