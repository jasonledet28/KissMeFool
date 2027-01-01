const stockAudio={
 bounceIntro:{name:'Brooklyn Bounce · Intro',url:'Songs/bounceIntro.mp3'},
 bounce2:{name:'Brooklyn Bounce (2)',url:'Songs/bounce2.mp3'},
 bounce1:{name:'Brooklyn Bounce (1)',url:'Songs/bounce1.mp3'},
 afternoon1:{name:'Brooklyn Afternoon (1)',url:'Songs/afternoon1.mp3'},
 afternoonOriginal:{name:'Brooklyn Afternoon',url:'Songs/afternoonOriginal.mp3'},
 rat3:{name:'Notoriously R (3)',url:'Songs/rat3.mp3'},
 rat2:{name:'Notoriously R (2)',url:'Songs/rat2.mp3'},
 rat1:{name:'Notoriously R (1)',url:'Songs/rat1.mp3'},
 ratOriginal:{name:'Notoriously R',url:'Songs/ratOriginal.mp3'},
 gum:{name:'Gum · Sticky pop',url:'data:audio/wav;base64,/*BUILTIN_GUM*/'},
 knife:{name:'Butter knife · Flick',url:'data:audio/wav;base64,/*BUILTIN_KNIFE*/'},
 cheesyBrooklyn:{name:'R.A.T. · Cheesy Brooklyn',url:'data:audio/wav;base64,/*BUILTIN_CHEESY*/'},
 venue:{name:'R.A.T. · The Underground',url:'data:audio/wav;base64,/*BUILTIN_VENUE*/'},
 mice:{name:'Mouse squeak',url:'data:audio/wav;base64,/*BUILTIN_MICE*/'}
}
// Opening one-shots. The route, label and starting mix are shared with Sound Studio.
const foley={
 underline:['Brooklyn underline',26], crown:['Crown bounce',35],
 carDoor:['Patrol door',29], spray:['Spray paint',21], wiggle:['Lace tug',23],
 wings:['Pigeon wings',28], peck:['Pigeon peck',32], cut:['Laces cut',38], wireLand:['Drop from wire',39],
 step:['Sneaker steps',14,'step1'], jump:['Jump',29], land:['Land',32],
 stretch:['Gum stretch',27], counter:['Gum counter',20], full:['All 10 pieces',33],
 twigs:['Nest repair',37], home:['Nest heart',31],
 squish:['Step in poop',41], splat:['Jump in poop',48], water:['Puddle splash',35], wash:['Clean shoes',27],
 door:['Enter a room',28], coin:['Collect coins',24], talk:['Start a conversation',19],
 flyer:['Post a flyer',27], complete:['Finish a mission',36],
 typing:['Dialogue taps',6,'type1'], button:['Button tap',16], map:['Open watch',18,'pocket'], mapClose:['Close watch',18,'close'],
 pocket:['Open pocket',19], pocketClose:['Close pocket',18,'close'], next:['Advance dialogue',14,'item'],
 dismiss:['Dismiss dialogue',16,'close'], item:['Select item',16], section:['Switch tabs',14,'item']
}
const takes=['step1','step2','step3','step4']
for(const [k,[name,,file=k]] of Object.entries(foley)){
 const id='fx_'+file
 stockAudio[id]??={name:file==='close'?'Soft close':name,url:'Foley/'+file+'.wav'}
}
takes.forEach((file,i)=>stockAudio['fx_'+file]={name:i?'Sneaker step · '+(i+1):'Sneaker steps · rotation',url:'Foley/'+file+'.wav'})
const typingTakes=['fx_type1','fx_type2','fx_type3']
typingTakes.forEach((id,i)=>stockAudio[id]={name:'Dialogue tap · '+(i+1),url:'Foley/type'+(i+1)+'.wav'})
stockAudio.fx_leaf={name:'Leaf crunch',url:'Foley/leaf.wav'}
stockAudio.fx_phone={name:'Incoming call',url:'Foley/phone.wav'}
const cues={
 ui:{typing:'Dialogue taps',button:'Button tap',map:'Open watch',mapClose:'Close watch',pocket:'Open pocket',pocketClose:'Close pocket',section:'Switch tabs',next:'Advance dialogue',dismiss:'Dismiss dialogue',item:'Select item'},
 music:{intro:'Story opening',brooklyn:'Brooklyn',night:'After dark',beach:'Waterfront',indoors:'Indoors',treehouse:'Treehouse',subway:'Subway',boombox:'Royal Express · Boomboxes',royalCar:'Royal train',gallery:'Gallery',venue:'Venue',streetShow:'Street performance',opening:'Opening night'},
 effects:{gum:'Collect gum',mice:'Gather mice'}
}
for(const [key,[label]] of Object.entries(foley))if(!Object.hasOwn(cues.ui,key))cues.effects[key]=label
const defaultsFor=k=>foley[k]?{id:'fx_'+(foley[k][2]||k),level:foley[k][1]}:k==='intro'?{id:'bounceIntro',level:85}:k==='brooklyn'?{id:'bounce2',level:45}:k==='gum'?{id:'gum',level:53}:k==='mice'?{id:'mice',level:23}:['boombox','royalCar'].includes(k)?{id:'rat3',level:k==='boombox'?64:39}:['streetShow','opening'].includes(k)?{id:'venue',level:68}:{id:'',level:100}
// Migrate the saved train assignment once. Later Sound Studio choices win.
function upgradeExpress(mix){
 if(!mix||mix.expressVersion)return
 for(const k of ['boombox','royalCar']){
  const r=mix.routes?.[k]
  if(r&&['venue','cheesyBrooklyn'].includes(r.id))r.id='rat3'
 }
 mix.expressVersion=1
}
const cue=(mix,k)=>mix?.routes?.[k]??defaultsFor(k)
const gain=(mix,k)=>cue(mix,k).muted?0:cue(mix,k).level*(mix?.[Object.hasOwn(cues.music,k)?'music':Object.hasOwn(cues.ui,k)?'ui':'effects']??100)/10000
function uiCue(mix,k){
 // A previously customized master tap still applies to unassigned buttons.
 if(k!=='button'&&mix?.routes?.button&&!mix.routes[k]&&mix.routes.button.id!=='fx_button')return mix.routes.button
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
