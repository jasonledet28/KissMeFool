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
const accessories={second_peak:'Small peak',cloud_1:'Cloud',cloud_2:'Cloud',pine:'Pine tree',cap:'Baseball cap',ring:'Planet ring'}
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
  if(svg.includes('M-10 -5Q'))return 'Grip'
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
  if(n==='Mrs. Bloom')return 'Long cuff sleeve'
  if(n==='Rain Cloud')return 'Oversized sleeve'
  if(n==='Rat King')return 'Print sleeve'
  if(n==='Kit'||n==='Spritz')return 'Striped sleeve'
  if(n==='Planet Head')return 'Plain sleeve'
  if(n==='Cowboy'&&svg.includes('M23 -149'))return 'Raised sleeve'
  return color+' sleeve'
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
 case 'hair':return n==='Princess'?'Long hair':'Curly hair'
 case 'prop':return id==='cord_right'?'Headphone cord':props[n]
 case 'rim':return 'Saucer rim'
 case 'overlay':return 'Headphones'
 case 'accessory':return accessories[id]||(id.startsWith('watch')?'Wristwatch':id.startsWith('antenna')?'Antenna':n==='Ghost'?'Floating crown':'Little crown')
 case 'face':return 'Mouse nose'
 }
}
function register({stock,templates,vectors,talkVectors}){
 const done=new Set()
 for(const [name,views] of Object.entries(templates)){
  const n=name.replace(/ · Ink$/,'')
  for(const layers of Object.values(views))for(const l of layers){
   if(done.has(l.k))continue
   done.add(l.k)
   const a=stock[l.k],label=describe(n,l,a,vectors[l.k])
   if(!label)throw Error('Missing style for '+a.name)
   a.partStyle=label
   if(a.kind==='mouth'&&a.talk){
    const talk=talkVectors[l.k]
    a.talkStyle=['Pointed beak','Short beak','Curved bill','Duck bill','Snout smile','Double curve','Stitched grin','Single tooth','Fangs'].includes(label)?label:
     /<path [^>]*fill="#|<ellipse /.test(talk)?'Open mouth':'Wide smile'
   }
  }
 }
 for(const a of Object.values(stock))if(a.eyeStyle)a.partStyle=a.eyeStyle
}
// Share identical vector primitives between fitted drawings. Expand losslessly
// for the editor, so local Illustrator and Sketch edits still get private SVGs.
function pack(vectors,talkVectors,safe){
 const pool=[],ids=new Map()
 function encode(dict){
  return Object.fromEntries(Object.entries(dict).map(([key,svg])=>[key,
   svg.split(/(<(?:path|ellipse|circle|rect|polygon|polyline|line)\b[^>]*\/>)/g).map((s,i)=>{
    if(i%2===0)return s
    if(!ids.has(s)){ids.set(s,pool.length);pool.push(s)}
    return ids.get(s)
   })]))
 }
 const base=encode(vectors),talk=encode(talkVectors)
 return '(()=>{const ink='+safe(pool)+';function expand(data){for(const k in data)data[k]=data[k].map(x=>typeof x==="number"?ink[x]:x).join("");return data}\nwindow.partVectors=expand('+safe(base)+');\nwindow.partTalkVectors=expand('+safe(talk)+');})();\n'
}
module.exports={register,pack}
