// F894. Split the actual strokes in a cast drawing. Retain placement groups,
// including nested projection, in both the cleaned base and its attachments.
const town=require('./town-accessories.cjs')
const marks=/<(?:path|ellipse|circle|rect|polygon|line)\b[^>]*\/>|<text\b[^>]*>[\s\S]*?<\/text>/g
const range=(from,end)=>Array.from({length:end-from},(_,i)=>from+i)
function pieces(id,dir,layer,m){
 const v=Math.min(dir,8-dir),front=v<2,rear=v>2
 // Bird ink records fill and stroke separately, after the underlying contour.
 if(id==='b19'&&layer==='hat'){
  // Two fill/outline pairs follow the dome, after any back seam.
  return {flap_left:range(m.length-4,m.length-2),flap_right:range(m.length-2,m.length)}
 }
 if(id==='b16'&&layer==='body')return {bow_tie:range(m.length-4,m.length)}
 if(id==='b18'&&layer==='head')return {scarf:range(m.length-2,m.length)}
 const team=['hoops','pip','nico','ace'].includes(id)
 if(layer.startsWith('ear_')&&['mail','curator','bloom'].includes(id)&&m.length>1)
  return {['earring_'+layer.slice(4)]:[m.length-1]}
 if(layer==='hat'){
  if(front&&team)return {headband_patch:[2,3]}
  if(v<=2&&id==='cop')return {cap_badge:[2,3],cap_pins:[4,5]}
  if(v<=2&&id==='artist')return {crown_patch:[3,4]}
  if(front)switch(id){
   case 'kid':return {cap_patch:[4,5,6]}
   case 'gus':return {cap_patch:[5]}
   case 'mail':return {postal_patch:[2,3]}
   case 'surveyor':return {helmet_patch:[3]}
   case 'skater':return {bolt_patch:[17,18]}
  }
 }
 if(layer==='body'){
  if(team&&v!==2)return rear?{jersey_number:[4]}:{jersey_tag:[3],jersey_number:[4]}
  switch(id){
   case 'old_artist':return {pocket:[2,3,4],drawstrings:range(5,11)}
   case 'mail':return front?{satchel_strap:[7,8],satchel:[9,10,11]}:
    rear?{satchel_strap:[2,3]}:{satchel_strap:[2,3],satchel:[4,5]}
   case 'pizza':return front?{tie:[3],pocket_stitch:[6]}:{}
   case 'buyer':return front?{tie:[3],pocket_square:[6,7]}:{}
   case 'surveyor':return front?{safety_vest:[2,3,4,5],shirt_insert:[6],tie:[7],collar:[8]}:{safety_vest:[2,3,4,5]}
   case 'dance':return front?{shirt_print:range(2,12),drawstrings:range(12,18)}:{}
   case 'skater':return front?{smiley_print:range(2,9)}:{}
   case 'curator':return front?{dress_print:range(2,26),scarf:[26]}:m.length===26?{dress_print:range(2,26)}:{}
   case 'kid':return {shirt_stripes:range(2,6)}
   case 'spritz':return {shirt_stripes:range(2,6),...(front?{apron:range(6,10),paint_spots:range(10,19)}:rear?{apron_ties:[6]}:{})}
   case 'cop':return front?{belt:[2],buckle:[3,4],shirt_placket:[5],chest_pocket:[6,9],badge:[7,8]}:{belt:[2]}
   case 'gus':return front?{belt:[2],buckle:[3,4],shirt_placket:[5],name_tag:[6,7]}:{belt:[2]}
   case 'bloom':return rear?{dress_bow:[4,5]}:front?{dress_buttons:[4,5,6]}:{}
  }
 }
 return town(id,dir,layer,m)
}
module.exports=function split(id,dir,base,talk){
 if(!['body','ear_left','ear_right','hat','head','hand_left','hand_right'].includes(base.id))return
 const names=a=>pieces(id,dir,a.id,a.art.match(marks)||[])
 const plan=names(base)
 if(!Object.keys(plan).length)return
 const group=a=>{
  const assignment=[],out={}
  for(const [name,indices] of Object.entries(names(a))){
   if(!indices.length)throw Error('Empty '+name)
   for(const i of indices){
    if(assignment[i])throw Error('Overlapping '+id+' '+name)
    assignment[i]=name
   }
  }
  for(const name of [a.id,...Object.keys(plan)]){
   let n=0,kept=0
   const art=a.art.replace(marks,mark=>{
    if((assignment[n++]||a.id)!==name)return ''
    kept++
    return mark
   })
   if(n<assignment.length||!kept)throw Error('Check '+[id,dir,a.id,name,n,assignment.length].join(' '))
   out[name]={...a,id:name,art}
  }
  return out
 }
 const rest=group(base),speech=group(talk)
 return Object.entries(rest).map(([name,a])=>({a,b:speech[name]}))
}
