// One set of miniatures for the turntable, claw machine and treehouse.
;(()=>{
 const wonKey='scribble.arcade.claw.won',displayKey='scribble.treehouse.display.v1'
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
 globalThis.ScribbleCollection={read,apply,stand,wins,addWins,selection}
})();
