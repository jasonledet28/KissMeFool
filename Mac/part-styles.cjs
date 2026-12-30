// A style can have different fitted drawings by angle, side and expression.
// Keep those registrations on the original rig keys, including saved projects.
const names=require('./part-names.cjs')
const colors={
 'b1c5b7':'Mint','79a4b4':'Blue','df9f72':'Apricot','a5baa1':'Sage','b2c2ce':'Slate',
 'cd9b81':'Clay','eab958':'Gold','ede9df':'Cream','314852':'Navy','455968':'Slate',
 '72ada4':'Teal','7998a1':'Blue','7496a1':'Blue','494541':'Gray','283f54':'Navy',
 '464342':'Charcoal','74b5ab':'Teal','94acd2':'Periwinkle','332e2c':'Dark',
 'df7957':'Coral','adcfe1':'Light blue','70b8ab':'Teal','241d17':'Black'
}
const props={'Windy Hat':'Parrot','Striped Kid':'Frog',Cowboy:'Hobby horse',Sal:'Watch',Dee:'Music player',Gus:'Hose','Mrs. Bloom':'Grocery bag',Ollie:'Skateboard','Graffiti Kid':'Spray can'}
const accessories={power_cord:'Power cord',pocket:'Paint spot pocket',drawstrings:'Hood drawstrings',hood:'Hood',second_peak:'Small peak',cloud_1:'Cloud',cloud_2:'Cloud',pine:'Pine tree',cap:'Baseball cap',ring:'Planet ring'}
const mouths={
 'Curly Girl':'Straight mouth','Striped Kid':'Straight mouth','Star Glasses':'Straight mouth',
 Princess:'Straight mouth',Robot:'Straight mouth','Windy Hat':'Straight mouth',Sal:'Straight mouth','Fry Guys':'Straight mouth',
 Gus:'Frown',Ollie:'Frown','Mrs. Bloom':'Wide smile','Fish Head':'Wide smile',
 Rabbit:'Snout smile',Dog:'Snout smile',Bear:'Double curve',Skeleton:'Stitched grin',
 'Horned Monster':'Fangs','Rat King':'Single tooth',Duck:'Duck bill',
 Jo:'Smirk',Pip:'Smirk',Nico:'Smirk',Ace:'Smirk','Curly Boy':'Smirk'
}
function describe(n,l,a,svg){
 const id=l.id,kind=a.kind
 const color=colors[svg.match(/fill="#(\w{6})"/)?.[1]]||'Cream'
 const mouse=n.endsWith(' Mouse')
 const lean=(.5-l.px)*l.w,fall=(.5-l.py)*l.h
 const angle=fall<0?'Raised':Math.abs(lean)>1.6*fall?'Extended':Math.abs(lean)<.28*fall?'Straight':lean>0?'Slant right':'Slant left'
 switch(kind){
 case 'head':return names[n][0]
 case 'hat':return names[n][2]
 case 'ear':
  if(mouse)return id==='ear_right'?'Round mouse ear':'Open mouse ear'
  if(n==='Bear')return id==='ear_right'?'Notched ear':'Round ear'
  if(n==='Rabbit')return 'Rabbit ear'
  if(n==='Dog')return 'Floppy ear'
  if(n==='Owl'||n==='Stoop Cat')return 'Pointed ear'
  if(n==='Robot')return 'Ear disc'
  if(n==='Rat King')return 'Pink rat ear'
  return ['Mrs. Bloom','Curator','Bea'].includes(n)?'Ear with earring':'Ear'
 case 'glasses':return ({
  'Windy Hat':'Monocle','Star Glasses':'Gold stars',Curator:'Cat-eye glasses',
  Aviator:'Blue goggles',Owl:'Owl eye rings','Glasses Chick':'Chick glasses',
  'Bookworm Mouse':'Wire glasses',Gus:'Wide glasses'
 })[n]||(mouse?'Mouse glasses':'Round glasses')
 case 'strap':return 'Eye patch strap'
 case 'patch':return 'Yellow eye patch'
 case 'muzzle':return 'Round muzzle'
 case 'nose':return 'Oval nose'
 case 'body':return id==='saucer'?'Flying saucer':id==='tail'?'Rat tail':names[n][1]
 case 'eyes':return a.eyeStyle||'Original eye'
 case 'mouth':
  if(id==='beak')return n==='Crown Goose'?'Short beak':'Pointed beak'
  if(id==='bill')return 'Curved bill'
  if(a.talkOnly)return 'Talk only'
  return mouths[n]||'Smile mouth'
 case 'hand':
  if(mouse)return 'Black paw'
  if(n==='Flower Face')return 'Covered hand'
  if(n==='Rat King')return 'Brown paw'
  if(svg.includes('M-10 -5Q')||svg.includes('M-5 9.36 Q'))return 'Grip'
  return l.py>.55?'Raised hand':Math.abs(lean)>.75*Math.abs(fall)?'Turned hand':'Open hand'
 case 'arm':case 'forearm':{
  const prefix=mouse?'Line':n==='Rat King'?'Brown':n==='Mrs. Bloom'?'Open joint':angle
  return prefix+(kind==='arm'?' upper arm':' forearm')
 }
 case 'leg':
  if(mouse)return 'Short line leg'
  if(svg.includes('#efb849')||svg.includes('#f2b840'))return 'Bird leg'
  if(svg.includes('#7998a1'))return 'Denim leg'
  if(svg.includes('#494541'))return 'Gray leg'
  if(svg.includes('#283f54'))return 'Navy leg'
  if(!svg.includes('#fff'))return 'Line leg'
  if(n==='Pip'||n==='Nico')return 'Bent leg'
  if(n==='Alien')return 'Dangling leg'
  return l.w>l.h*.34?'Angled leg':l.h>105?'Long leg':l.h<80?'Short leg':'Straight leg'
 case 'shoulder':
  if(n==='Mrs. Bloom')return svg.includes('M5 -9Q')?'Open sleeve · long cuff':'Rounded sleeve · long cuff'
  if(n==='Rain Cloud')return 'Open sleeve · oversized'
  if(n==='Rat King')return 'Rounded sleeve · print'
  if(n==='Graffiti Kid')return (svg.includes('M-2 -7Q')?'Open':'Rounded')+' sleeve · sea green'
  if(n==='Kit'||n==='Spritz')return 'Rounded sleeve · striped'
  if(n==='Planet Head')return 'Open sleeve · plain'
  if(n==='Cowboy'&&svg.includes('M23 -149'))return 'Open sleeve · raised'
  if(svg.includes('M21 -149'))return 'Open sleeve · stitches'
  if(svg.includes('M18 -150')){
   if(color!=='Cream')return 'Open sleeve · '+color.toLowerCase()
   return 'Open sleeve · '+(svg.includes('#457973')?'teal':svg.includes('#d3583e')?'red':'black')+' seam'
  }
  return 'Rounded sleeve · '+(svg.includes('#70b8ab')?'sea green':color.toLowerCase())
 case 'shorts':
  if(['Jo','Pip','Nico','Ace'].includes(n))return 'Basketball shorts'
  if(n==='Dinosaur')return 'Cuffed jeans'
  if(n==='Skeleton'||n==='One Eye')return 'Torn shorts'
  if(['Gus','Coffee Cop'].includes(n))return color+' uniform shorts'
  if(svg.includes('M-32 -74')&&svg.includes('fill="none"'))return 'Trim shorts'
  return color+' shorts'
 case 'foot':
  if(mouse)return 'Black paw foot'
  if(n==='Cap Bird')return 'Bird toes'
  if(n==='Rat King')return 'Yellow patch shoe'
  if(svg.includes('M-14 -20H12'))return 'Dress shoe'
  if(svg.includes('#99623f'))return 'Gum sole'
  return svg.includes('M-14 -39 Q-3')?'Front high-top':'High-top'
 case 'tail':return mouse?'Curled tail':color+' tail'
 case 'wing':return n==='Cap Bird'?'Line wing':n==='Crown Goose'?'Feather wing':n==='Flower Wing'?'Flower wing':color+' wing'
 case 'hair':
  if(id==='hair_back')return 'Back hair'
  if(id==='bun')return 'Hair bun'
  if(['Jo','Pip','Nico','Ace'].includes(n))return 'Court curls'
  if(n==='Curly Girl'||n==='Star Glasses')return 'Round curls'
  return n==='Princess'?'Long hair':id==='hair_front'?'Front hair':'Swept hair'
 case 'brow':return 'Eyebrow'
 case 'whiskers':return 'Whiskers'
 case 'freckles':return 'Freckles'
 case 'mustache':return n==='Windy Hat'?'Curled mustache':'Mustache'
 case 'bun':return 'Hair bun'
 case 'flower':return 'Flower'
 case 'blush':return 'Blush'
 case 'nozzle':return 'Spray nozzle'
 case 'steam':return 'Steam'
 case 'mark':case 'head_detail':return id.replaceAll('_',' ').replace(/^./,s=>s.toUpperCase())
 case 'prop':return id==='cord_right'?'Headphone cord':props[n]
 case 'rim':return 'Saucer rim'
 case 'overlay':return 'Headphones'
 case 'accessory':return id==='ring_back'?'Back ring':accessories[id]||(id.startsWith('watch')?'Wristwatch':id.startsWith('antenna')?'Antenna':n==='Ghost'?'Floating crown':'Little crown')
 case 'face':return 'Mouse nose'
 }
}
// Center both expressions inside the narrow stalk and tapered cup.
// The registration belongs to this crop, never the shared eye master.
function registerTalkFaces(stock,templates){
 for(const name of ['Broccoli · Ink','Coffee Cop · Ink']){
  const stalk=name==='Broccoli · Ink'
  for(const side of [1,-1])for(const profile of [true,false]){
   const view=profile?(side===1?'side':'Left'):(side===1?'¾ R':'¾ L')
   const layers=templates[name][view]
   const head=layers.find(l=>l.id==='head')
   for(const l of layers){
    if(l.parent!=='head'||!['eyes','mouth','mustache'].includes(l.kind))continue
    const talk=stock[l.k].talk
    if(!talk)continue
    talk.matchCenter=true
    const eye=l.kind==='eyes',mouth=l.kind==='mouth'
    // The other eye stays visible on turns. Its crop is on the near cheek.
    const far=side*(l.x-head.x)>(stalk?20:28)
    const pos=stalk?
     profile?(eye?12:13):(eye?(far?15:1):8):
     profile?(eye?33:29):(eye?(far?35:8):22)
    talk.dx=head.x+side*pos-l.x+(l.w-talk.w)/2
    if(stalk&&profile&&mouth)talk.stalkProfile=side
    if(!stalk&&eye)talk.dy=head.y-48-l.y+(l.h-talk.h)/2
    if(!stalk&&mouth)talk.dy=head.y-10-l.y+(l.h-talk.h)/2
    if(!stalk&&l.kind==='mustache')talk.dy=head.y-24.5-l.y+(l.h-talk.h)/2
   }
  }
 }
}
function register({stock,templates,vectors,talkVectors}){
 registerTalkFaces(stock,templates)
 const done=new Set()
 for(const [name,views] of Object.entries(templates)){
  const n=name.replace(/ · Ink$/,'')
  for(const layers of Object.values(views))for(const l of layers){
   if(done.has(l.k))continue
   done.add(l.k)
   const a=stock[l.k],label=describe(n,l,a,vectors[l.k])
   if(!label)throw Error('Missing style for '+a.name)
   a.partStyle=label
   // In a bent arm, the inner stroke has to point back toward the
   // upper arm. Register the two bone vectors for each original crop.
   if(a.kind==='forearm'&&/^(Dee|Spritz|Ollie|Gus|Inspector|Fry Guys|Coffee Cop|Graffiti Kid|Curator)$/.test(n)){
    const upper=layers.find(p=>p.id===l.parent),palm=layers.find(p=>p.parent===l.id&&p.kind==='hand')
    const scale=n==='Graffiti Kid'?1.4:1.44
    const joint=(p,t)=>[p.x+(t?p.talkPivot?.[0]||0:0),p.y+(t?p.talkPivot?.[1]||0:0)]
    const fit=t=>{
     const [x,y]=joint(l,t),[u,v]=joint(upper,t),[w,h]=joint(palm,t)
     return {x,y,px:l.px+(x-l.x)/l.w,py:l.py+(y-l.y)/l.h,w:l.w,h:l.h,dx:w-x,dy:h-y,ux:u-x,uy:v-y,scale}
    }
    if(upper&&palm){
     a.elbow=fit(false)
     if(a.talk)a.talk.elbow=fit(true)
    }
   }
   if(a.kind==='mouth'&&a.talk){
    const talk=talkVectors[l.k]
    a.talkStyle=['Pointed beak','Short beak','Curved bill','Duck bill','Snout smile','Double curve','Stitched grin','Single tooth','Fangs'].includes(label)?label:
     /<path [^>]*fill="#|<ellipse /.test(talk)?'Open mouth':'Wide smile'
   }
  }
 }
 // The same hood hangs a little off center on rear turns. Keep a single
 // full-size vector and move its layer, so the three views share art edits.
 const artist=templates['Graffiti Kid · Ink']
 for(const [view,dx] of [['Rear R',-6],['back',0],['Rear L',6]]){
  const hood=artist[view].find(l=>l.id==='hood')
  hood.x+=dx
  stock[hood.k].partStyle='Rounded hood'
 }
 for(const a of Object.values(stock))if(a.eyeStyle)a.partStyle=a.eyeStyle
}
module.exports={register}

// Name the shared drawing once. A pose's translation, rotation or mirror
// doesn't make a new library item. Prefer the angle when the outline varies.
module.exports.qualify=function(stock,templates){
 const angles={front:'front',side:'right',back:'back'}
 const views=new Map()
 for(const rig of Object.values(templates))for(const [view,ls] of Object.entries(rig))
  for(const l of ls)if(!views.has(l.k))views.set(l.k,angles[view]||view)
 for(const talk of [false,true]){
  const drawings=new Map(),families=new Map()
  for(const [k,a] of Object.entries(stock)){
   const m=(talk&&a.talk?.master)||a.master
   if(!m||!a.partStyle)continue
   if(!drawings.has(m)){
    let label=talk?a.talkStyle||a.partStyle:a.partStyle
    if(!talk){
     // A single joint master is posed at several angles and lengths.
     label=label.replace(/^(Slant left|Slant right|Raised|Extended|Straight) (upper arm|forearm)$/,(_,pose,part)=>part==='upper arm'?'Upper arm':'Forearm')
      .replace(/^(Turned|Raised) hand$/,'Open hand')
    }
    const item={label,view:views.get(k)||angles[a.pieceView]||a.pieceView,parts:[],speaking:talk&&!!a.talk?.master}
    drawings.set(m,item)
   }
   const current=drawings.get(m)
   if(!talk&&a.kind==='body'&&current.label!==a.partStyle){
    current.label=/apron|stripe/i.test(current.label)?'Striped shirt':'Plain tee'
   }
   current.parts.push(a)
  }
  for(const item of drawings.values()){
   const id=item.parts[0].kind+'|'+item.label
   if(!families.has(id))families.set(id,[])
   families.get(id).push(item)
  }
  for(const family of families.values()){
   for(const item of family){
    const versions=family.filter(other=>other.speaking===item.speaking)
    const peers=versions.filter(other=>other.view===item.view)
    let label=item.label
    if(versions.length<family.length&&item.speaking)label+=' · talking'
    if(versions.length>peers.length&&item.view)label+=' · '+item.view
    if(peers.length>1)label+=' '+(peers.indexOf(item)+1)
    for(const a of item.parts){
     if(!talk)a.partStyle=label
     else if(label===a.partStyle)delete a.talkStyle
     else a.talkStyle=label
    }
   }
  }
 }
}
