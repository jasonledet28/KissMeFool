// Run from project root after building. Check the paths before rasterisation,
// since the same hand will produce different PNGs at different wrist angles.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const first=file=>read(file).split('<script>')[1].split('</script>')[0]
const {rig,defaults,residents,shoe,E,P,black,white,palmPath,gripPath,gripFolds,studyArt,partFamily}=Function(
 first('Animation-Lab.html')+'\n'+read('Mac/study-art.js')+'\n'+read('Mac/residents.js')+
 ';return {rig,defaults,residents,shoe,E,P,black,white,palmPath,gripPath,gripFolds,studyArt,partFamily}')()
const shapes=s=>s.replace(/<\/?g\b[^>]*>/g,'').replace(/stroke-width="[^"]*"/g,'')
const shoes=new Set([0,1,2,3,4].map(v=>shapes(shoe(v,1))))
const approvedHands={
 mice:[P(palmPath+'Z',1.7,black),P(gripPath,1.6,black)].map(shapes),
 people:[P(palmPath,3.4,white),P(gripPath,4,white)+P(gripFolds,2)].map(shapes)
}
const groups=new Set()
let poses=0,count=0
for(const [resident,name] of residents.names.entries()){
 const who=residents.template(resident),family=partFamily(who,resident)
 groups.add(family)
 assert.equal(family==='mice',resident>=33,name)
 const handsForGroup=family==='mice'?approvedHands.mice:approvedHands.people
 for(let dir=0;dir<8;dir++)for(const act of ['Rest','Walk','Talk','Bicycle','Scooter','Wave','Run','Skateboard']){
  const {parts}=rig({...defaults,who,resident,dir,act},.3,false,true)
  poses++
  const label=[name,dir,act].join(' ')
  const hands=parts.filter(a=>a.kind==='hand'),feet=parts.filter(a=>a.kind==='foot')
  assert.equal(feet.length,2,label)
  assert.equal(hands.length,[1,4].includes(who)?0:2,label)
  for(const a of feet)assert(resident>=33?shapes(a.art)===shapes(E(3,-6,14,7)):shoes.has(shapes(a.art)),label+' '+a.id)
  for(const a of hands)assert(handsForGroup.includes(shapes(a.art)),label+' '+a.id)
  count+=hands.length+feet.length
 }
}
assert.deepEqual(groups,new Set(['mice','people','characters']))
for(let i=0;i<10;i++)for(let n=1;n<=5;n++)assert(!/undefined|NaN/.test(studyArt(i,n)))
const {stock,templates,retiredParts,originalParts,upgradeParts,castChoices,distinctDrawings}=Function(first('Character Parts.html')+'\n'+read('Mac/ink-library.js')+
 ';return {stock,templates,retiredParts,originalParts,upgradeParts,castChoices,distinctDrawings}')()
const used=new Set(Object.values(templates).flatMap(views=>Object.values(views).flat().map(l=>l.k)))
assert.deepEqual(used,new Set(Object.keys(stock)))
for(const k of used)assert(!stock[k].retired&&!retiredParts[k])
const state={cast:structuredClone(originalParts),custom:{},name:'Curly Boy'}
upgradeParts(state)
assert.deepEqual(new Set(Object.keys(state.cast)),new Set(Object.keys(templates)))
const custom=structuredClone(originalParts),name=Object.keys(custom)[0],layer=Object.values(custom[name])[0][0]
layer.x+=1
upgradeParts({cast:custom,custom:{},name})
assert(Object.values(custom[name]).flat().includes(layer)&&!!(stock[layer.k]||retiredParts[layer.k]))
console.log(poses,'poses,',count,'hand/foot layers,',used.size,'active drawings. Stock migration and custom edit passed.')

const athlete='Athlete Mouse · Ink'
assert(!castChoices(state).includes(athlete))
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
