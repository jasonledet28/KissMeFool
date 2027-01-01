const fixtureTitles={architecture:'Architecture',bins:'Trash can',dumpsters:'Dumpster',benches:'Bench',signs:'Street sign',lights:'Streetlight',fences:'Fence',shops:'Storefront'}
// Assemblies are values. The original asset ID still owns placement, feedback,
// collision and saved map identity. Unedited placements share a stock recipe.
const fixtureGroups={
 architecture:['stoop','bay','tile','flats'],
 bins:['can','recycle','litter','trolley','blueCart'],
 dumpsters:['dumpster'],
 benches:['bench'],
 fences:['fence','woodFence','chainFence','chainGap','stoneFence'],
 lights:['lamp','globe','lantern','parkLight'],
 shops:['pizza','barber','books','gallery','bagel','deli','records','laundry','flowers','studio'],
 signs:['stop','yield','oneway','noPark','cycle','post','streetPair','bus']
}
const fixtureFamily=id=>Object.keys(fixtureGroups).find(group=>fixtureGroups[group].includes(id))
const fixtureFaces={stop:'Stop',yield:'Yield',oneway:'Do not enter',noPark:'No parking',cycle:'Bike lane',street:'Street name',arrow:'Directional arrow',parking:'Parking hours',bus:'Bus stop'}
function fixtureDefault(id){
 const kind=fixtureFamily(id)
 if(kind==='architecture')return structuredClone(streetKit.architecturePresets[id])
 if(kind==='dumpsters')return dumpsterPreset()
 if(kind==='shops'){
  const b=streetKit.building(id)
  return {kind,awning:b.awning,door:b.door,frame:b.frame,trim:'original',name:'',shelves:'original',pane:'original'}
 }
 if(kind&&streetKit.fixturePresets[id])return structuredClone(streetKit.fixturePresets[id])
}
function fixtureText(value){
 return String(value||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,16).trim()
}
function fixtureFit(q){
 if(q.kind==='lights'&&q.height===150&&q.banner!=='off'&&q.arm==='straight'&&
   (q.banner==='left'&&q.angle===180||q.banner==='right'&&q.angle===0))return 'Move the banner to the other side or raise the pole.'
 if(q.kind!=='signs')return ''
 const list=q.faces.filter(o=>o.face!=='off')
 const span=o=>({bus:[-109,24],street:[-12,12],arrow:[-12,12],yield:[-30,16],noPark:[-26,26]})[o.face]||[-23,23]
 for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
  if((a.angle+180)%360===b.angle&&![a.face,b.face].some(s=>s==='street'||s==='bus'))continue
  const [lo,hi]=span(a),[l,h]=span(b)
  if(a.y+hi+3>b.y+l&&a.y+lo<b.y+h+3)return 'Move the overlapping signs apart or turn one to the other side.'
 }
 return ''
}
