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
const approvedHands={
 mice:[P(palmPath+'Z',1.7,black),P(gripPath,1.6,black)].map(shapes),
 people:[P(palmPath,3.4,white)+P(palmFolds,2),P(gripPath,3.6,white)+P(gripFolds,2)].map(shapes)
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
const {stock,templates,retiredParts,originalParts,castIndex,poseLayers,writePose,validRig,artworkKeys,upgradeParts,refreshLocalCast,castChoices,distinctDrawings,previousInkViews}=Function(first('Character Parts.html')+'\n'+read('Mac/ink-library.js')+
 ';return {stock,templates,retiredParts,originalParts,castIndex,poseLayers,writePose,validRig,artworkKeys,upgradeParts,refreshLocalCast,castChoices,distinctDrawings,previousInkViews}')()
const used=new Set(Object.values(templates).flatMap(views=>Object.values(views).flat().map(l=>l.k)))
assert.deepEqual(used,new Set(Object.keys(stock)))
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
assert.equal(distinctDrawings(items,'In use',{}).length,items.length)
const shown=distinctDrawings(items,'New Ink',{})
const hidden=items.filter(a=>!shown.includes(a))
assert(hidden.every(([,a])=>['foot','hand'].includes(a.kind)))
assert(distinctDrawings(items,'All art',Object.fromEntries(hidden)).length===items.length)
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
for(const l of oldViews[jo].front){
 assert.equal(l.order.Talk,order[l.id])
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
console.log('Local startup, archived edits and repeated refresh passed.')
console.log(expected.length,'characters,',layersChecked,'layers,',speaking,'with alternate speaking drawings. Custom Alien preserved.')

// Check both Illustrator artboards and the shared renderer at a non-native size.
const win={}
Function('window',read('Mac/part-vectors.js'))(win)
const partsPage=read('Character Parts.html')
const frame=Function(partsPage.slice(partsPage.indexOf('function frameDrawing('),partsPage.indexOf('function render('))+';return frameDrawing')()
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
