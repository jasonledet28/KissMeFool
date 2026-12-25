const stockAudio={
 gum:{name:'Gum · Sticky pop',url:'data:audio/wav;base64,/*BUILTIN_GUM*/'},
 knife:{name:'Butter knife · Flick',url:'data:audio/wav;base64,/*BUILTIN_KNIFE*/'},
 venue:{name:'R.A.T. · The Underground',url:'data:audio/wav;base64,/*BUILTIN_VENUE*/'},
 mice:{name:'Mouse squeak',url:'data:audio/wav;base64,/*BUILTIN_MICE*/'}
}
const cues={
 ui:{button:'Button tap',map:'Open watch',mapClose:'Close watch',pocket:'Open pocket',pocketClose:'Close pocket',section:'Switch tabs',next:'Advance dialogue',dismiss:'Dismiss dialogue',item:'Select item'},
 music:{brooklyn:'Brooklyn',night:'After dark',beach:'Waterfront',indoors:'Indoors',treehouse:'Treehouse',subway:'Subway',boombox:'Royal Express · Boomboxes',royalCar:'Royal train',gallery:'Gallery',venue:'Venue',streetShow:'Street performance',opening:'Opening night'},
 effects:{jump:'Jump',land:'Land',gum:'Collect gum',coin:'Collect coins',door:'Enter a room',talk:'Start a conversation',flyer:'Post a flyer',mice:'Gather mice',complete:'Finish a mission'}
}
const defaultsFor=k=>k==='gum'?{id:'gum',level:53}:k==='mice'?{id:'mice',level:23}:['streetShow','opening','boombox'].includes(k)?{id:'venue',level:68}:{id:'',level:100}
const cue=(mix,k)=>mix?.routes?.[k]??defaultsFor(k)
const gain=(mix,k)=>cue(mix,k).muted?0:cue(mix,k).level*(mix?.[Object.hasOwn(cues.music,k)?'music':Object.hasOwn(cues.ui,k)?'ui':'effects']??100)/10000
function uiCue(mix,k){
 const r=cue(mix,k)
 if(k==='button'||r.id||r.muted)return r
 const base=cue(mix,'button')
 return {...base,level:base.level*r.level/100}
}
const audioData=s=>typeof s==='string'&&/^data:audio\/(mpeg|wav|mp4);base64,[A-Za-z0-9+/]+=*$/.test(s)

// Stored frame numbers are one-based on the lab's 24 fps ruler.
const knifeTrack='Butter knife',knifeStartOffset=.5
const markersFor=(mix,key)=>mix?.markers?.[key]??(key===knifeTrack?[{frame:15,ids:['knife'],level:80,pitch:0}]:[])
function crossed(list,from,to,fire){
 for(const m of list)if(from<m.frame-1&&to>=m.frame-1)fire(m)
}
function fireMarker(mix,m,emit){
 const id=m.ids[Math.floor(Math.random()*m.ids.length)]
 emit(id,m.level*(mix?.effects??100)/10000,2**(m.pitch/12))
}
