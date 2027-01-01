// One set of miniatures for the turntable, claw machine and treehouse.
;(()=>{
 const wonKey='scribble.arcade.claw.won',displayKey='scribble.treehouse.display.v1'
 const furnitureKey='scribble.treehouse.furniture.v1'
 const toys=globalThis.ScribbleToys,furniture=globalThis.ScribbleFurniture
 const ids=new Set(toys.items.map(t=>t.id))
 function wins(){
  const raw=JSON.parse(localStorage.getItem(wonKey)||'[]')
  if(!Array.isArray(raw))throw Error('Cannot read claw prizes')
  return [...new Set(raw.filter(k=>ids.has(k)))]
 }
 function addWins(list){
  if(!Array.isArray(list)||list.length>ids.size||list.some(id=>!ids.has(id)))return false
  // Preserve the previous save even if a second launch returns an older list.
  const raw=JSON.parse(localStorage.getItem(wonKey)||'[]')
  if(!Array.isArray(raw))return false
  localStorage.setItem(wonKey,JSON.stringify([...new Set([...raw,...list])]))
  return true
 }
 function selection(d){
  const item=furniture.items.find(f=>f.id===d?.furniture)
  const toy=toys.items.find(t=>t.id===d?.toy)
  return item?{furniture:item.id,toy:toy?.id||''}:null
 }
 function read(){return selection(JSON.parse(localStorage.getItem(displayKey)||'null'))}
 function apply(d){
  if(d&&!selection(d))throw Error('Unknown furniture')
  localStorage.setItem(displayKey,JSON.stringify(selection(d)))
 }
 // Support IDs survive reordering. Recompute height from the catalog so a
 // revised model carries everything above it to its new landing plane.
 function stackY(rows,entry){
  let y=0
  for(let n=0;entry.on!==undefined;n++){
   const base=rows.find(r=>r.furniture===entry.on)
   if(!base||n>=rows.length-1)throw Error('Invalid furniture support.')
   y+=furniture.items.find(f=>f.id===base.furniture).height
   entry=base
  }
  return y
 }
 // Missing means use Studio's single display. An intentionally empty room
 // is a saved arrangement, independent of both Display and prize ownership.
 function layout(rows){
  if(!Array.isArray(rows)||rows.length>furniture.items.length)throw Error('Invalid furniture arrangement.')
  const pieces=new Map(),prizes=new Set(),occupied=new Set()
  const result=Array.from(rows,row=>{
   const pair=selection(row)
   if(!pair||pair.toy!==row.toy||!Number.isFinite(row.x)||!Number.isFinite(row.z)||
      !Number.isInteger(row.a)||row.a<0||row.a>3)throw Error('Invalid furniture placement.')
   if(pieces.has(pair.furniture)||prizes.has(pair.toy))throw Error('Duplicate furniture or prize.')
   if(pair.toy)prizes.add(pair.toy)
   const e={...pair,x:row.x,z:row.z,a:row.a}
   if(row.on!==undefined){
    if(typeof row.on!=='string'||!row.on||occupied.has(row.on))throw Error('Invalid furniture support.')
    occupied.add(row.on)
    e.on=row.on
   }
   pieces.set(e.furniture,e)
   return e
  })
  for(const e of result)if(e.on){
   const base=pieces.get(e.on)
   if(!base||base.toy||base.x!==e.x||base.z!==e.z)throw Error('Invalid furniture support.')
   stackY(result,e) // Also reject loops before touching a save.
  }
  return result
 }
 function readFurniture(){
  const raw=localStorage.getItem(furnitureKey)
  return raw===null?null:layout(JSON.parse(raw))
 }
 function saveFurniture(rows){
  localStorage.setItem(furnitureKey,JSON.stringify(layout(rows)))
  return true
 }
 function stand(T,d){
  const item=furniture.items.find(f=>f.id===d?.furniture)
  if(!item)return null
  const mesh=furniture.make(T,item),toy=toys.items.find(t=>t.id===d.toy)
  if(toy){
   const figure=toys.make(T,toy)
   figure.scale.setScalar(.46)
   figure.position.y=item.height
   mesh.add(figure)
  }
  return mesh
 }
 globalThis.ScribbleCollection={read,apply,stand,wins,addWins,selection,layout,stackY,readFurniture,saveFurniture}
})();
