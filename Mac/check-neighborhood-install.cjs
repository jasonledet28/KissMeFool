// Run from the checkout with a throwaway project. Never open the live database.
const assert=require('node:assert/strict'),fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const parts=read('Character Parts.html')
const {installNeighborhoodKids,templates,stock,retiredParts,artworkKeys,validRig,rigAsset,
 rigViewKeys,creatorMotionSource,upgradeParts,fitCastPass,separateAccessories}=Function(
 parts.split('<script>')[1].split('</script>')[0]+'\n'+read('Mac/ink-library.js')+
 ';return {installNeighborhoodKids,templates,stock,retiredParts,artworkKeys,validRig,rigAsset,'+
 'rigViewKeys,creatorMotionSource,upgradeParts,fitCastPass,separateAccessories}')()
const window={}
Function('window',read('Mac/neighborhood-kids.js'))(window)
const kit=window.neighborhoodKids
const kinds=new Set(['other',...Object.values({...retiredParts,...stock}).map(a=>a.kind)])
for(const [key,item] of Object.entries(kit.custom)){
 assert.match(key,/^[a-z0-9-]+$/i)
 assert(kinds.has(item.kind),key+' invalid art kind '+item.kind)
 assert.equal(typeof item.name,'string',key)
 assert.match(item.url,/^data:image\/png;base64,/)
 if(item.talk){
  assert.match(item.talk.url,/^data:image\/png;base64,/)
  assert([item.talk.dx,item.talk.dy,item.talk.w,item.talk.h].every(Number.isFinite),key)
 }
}
function check(project){
 assert.deepEqual(Object.keys(project.kids09).sort(),['Cass','Frankie','Giz','Lottie','Nell'])
 for(const id of Object.values(project.kids09)){
  const views=project.cast[id]
  assert.equal(Object.keys(views).length,8,id)
  for(const dir of rigViewKeys){
   const ls=views[dir],label=id+' '+dir
   assert.equal(creatorMotionSource(ls),'Bea · Ink',label)
   assert.equal(new Set(ls.map(l=>l.id)).size,ls.length,label)
   assert(validRig(ls),label)
   for(const l of ls)assert([l.x,l.y,l.px,l.py,l.w,l.h,l.r,l.scale].every(Number.isFinite),label+' '+l.id)
   for(const key of artworkKeys(ls))assert(rigAsset(project,key)?.url,label+' '+key)
  }
 }
}
const fresh={cast:{},custom:{}}
installNeighborhoodKids(fresh,kit)
check(fresh)
// Reuse a real layer key and character name to exercise both collisions.
const key=artworkKeys(Object.values(kit.cast).flatMap(views=>Object.values(views).flat())).find(k=>kit.custom[k])
assert(key)
const project={cast:structuredClone(templates),custom:{[key]:{name:'Imported art',url:'local'}}}
upgradeParts(project);fitCastPass(project);separateAccessories(project)
const original=structuredClone(project.cast['Cap Boy · Ink'])
project.cast.Lottie={front:[{id:'existing',k:key}]}
installNeighborhoodKids(project,kit)
check(project)
assert.notEqual(project.kids09.Lottie,'Lottie')
assert.deepEqual(project.cast.Lottie,{front:[{id:'existing',k:key}]})
assert.deepEqual(project.cast['Cap Boy · Ink'],original)
assert.equal(project.custom[key].url,'local')
for(const id of Object.values(project.kids09)){
 const views=project.cast[id]
 assert(!artworkKeys(Object.values(views).flat()).includes(key))
 const head=views.front.find(l=>l.id==='head')
 head.order={Base:8,Wave:10}
 head.poses={...head.poses,Wave:{k:key,x:104}}
}
const saved=JSON.parse(JSON.stringify(project))
upgradeParts(saved);fitCastPass(saved);separateAccessories(saved)
installNeighborhoodKids(saved,kit)
assert.deepEqual(saved,JSON.parse(JSON.stringify(project)))
console.log('Neighborhood kids passed fresh and existing projects, eight views, art/name collisions, saved edits and reopening.')

// Optionally pass the previous release's Mac/neighborhood-kids.js to
// exercise the exact v1 signatures without bundling a second set of art.
const old={}
if(process.argv[2])Function('window',read(process.argv[2]))(old)
const before={cast:{},custom:{}},next={...kit,version:2}
installNeighborhoodKids(before,old.neighborhoodKids||{...kit,version:1})
delete before.kids09Version // Original installer did not write a version.
const edited=structuredClone(before)
const artKey=artworkKeys(edited.cast.Lottie.front).find(k=>edited.custom[k])
edited.custom[artKey].url='local-edit'
edited.cast.Giz.front[0].poses={Wave:{x:17}}
edited.cast.Frankie.side.push({...edited.cast.Frankie.side[0],id:'added'})
edited.cast.Renamed=edited.cast.Nell
delete edited.cast.Nell
edited.kids09.Nell='Renamed'
edited.cast['Lottie · Sketch']={front:[]}
const kept=structuredClone(edited)
installNeighborhoodKids(edited,next)
check(edited)
for(const id of ['Lottie','Giz','Frankie','Renamed','Lottie · Sketch']){
 assert.deepEqual(edited.cast[id],kept.cast[id])
 assert(!Object.values(edited.kids09).includes(id))
}
for(const [k,a] of Object.entries(kept.custom))assert.deepEqual(edited.custom[k],a)
assert.equal(edited.kids09Version,2)
const reopened=JSON.parse(JSON.stringify(edited))
installNeighborhoodKids(reopened,next)
assert.deepEqual(reopened,edited)
if(old.neighborhoodKids){
 assert.equal(edited.kids09.Cass,'Cass · Kids 09')
 const prior=structuredClone(before.kids09)
 // Native serialization may reorder JSON properties, including layer keys.
 before.cast.Lottie=JSON.parse(JSON.stringify(before.cast.Lottie,(_,v)=>
  v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).reverse()):v))
 upgradeParts(before);fitCastPass(before);separateAccessories(before)
 installNeighborhoodKids(before,next)
 assert.deepEqual(before.kids09,prior)
 assert.equal(Object.keys(before.cast).filter(n=>n.includes('Sketch')).length,0)
 check(before)
 console.log('Verified all five v1 signatures on unedited rigs.')
}
console.log('Sketch upgrade preserved imported art, poses, extra layers, renamed rigs, name collisions and reload.')
