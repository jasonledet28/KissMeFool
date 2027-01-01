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
 // Missing means use Studio's single display. An intentionally empty room
 // is a saved arrangement, independent of both Display and prize ownership.
 function layout(rows){
  if(!Array.isArray(rows)||rows.length>furniture.items.length)throw Error('Invalid furniture arrangement.')
  return Array.from(rows,row=>{
   const pair=selection(row)
   if(!pair||pair.toy!==row.toy||!Number.isFinite(row.x)||!Number.isFinite(row.z)||
      !Number.isInteger(row.a)||row.a<0||row.a>3)throw Error('Invalid furniture placement.')
   return {...pair,x:row.x,z:row.z,a:row.a}
  })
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
 globalThis.ScribbleCollection={read,apply,stand,wins,addWins,selection,layout,readFurniture,saveFurniture}
})();
