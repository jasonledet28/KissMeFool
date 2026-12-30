// Render each joint separately. The current and speaking drawings share the
// same registration point, even when the new silhouette changes the crop.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const court=require('./court-poses.cjs'),town=require('./town-poses.cjs')
const roster=require('./cast-review.json')
module.exports=function({artist,root,stock,templates,fallback,index,kit,viewKeys,vectors,talkVectors,croppedVector}){
 const split=require('./accessory-layers.cjs'),kits=[]
 const profiles=[],previous={},pending=[],drawings=new Map(),ids=new Map()
 const folder=root+'/poses'
 fs.mkdirSync(folder)
 function render(a){
  if(!a?.art||/NaN|undefined/.test(a.art)||!Number.isFinite(a.x+a.y))throw Error('Invalid '+a?.id)
  const src=kit.svg(kit.G(a.art,240,395),'0 0 480 480',960,960)
  if(!drawings.has(src)){
   fs.writeFileSync(folder+'/'+drawings.size+'.svg',src)
   drawings.set(src,drawings.size)
  }
  return drawings.get(src)
 }
 index['Crown Goose · Ink'].label='Pigeon'
 index['Mountain · Ink'].label='Mountain Guy'
 for(const c of roster){
  if(c.aliasOf||c.kind==='reader')continue
  const name=({mountain:'Mountain',b0:'Crown Goose'}[c.id]||c.name)+' · Ink'
  if(index[name])index[name].castId=c.id
  if(['capbird','mountain','r21'].includes(c.id)){
   const views=templates[name]
   previous[name]=structuredClone(views)
   viewKeys.forEach((key,dir)=>{
    for(const l of views[key]){
     if(l.id==='eyes'){l.kind='eyes';stock[l.k].kind='eyes'}
     if(l.id!=='bill')continue
     l.kind='mouth'
     const beak=act=>{
      const pose=kit.rig({...kit.defaults,who:2,dir,act},act==='Rest'?0:.12,false,true)
      const p=pose.parts.find(a=>a.id==='bill')
      return render({...p,art:kit.G(p.art,0,0,0,pose.side,1)})
     }
     pending.push({layer:l,name:c.name+' '+key+' bill',base:beak('Rest'),talk:beak('Talk')})
    }
   })
   continue
  }
  if(c.kind==='bird'){
   const views=templates[name]
   previous[name]=structuredClone(views)
   viewKeys.forEach((key,dir)=>{
    const pose=require('./bird-layers.cjs')(index[name].bird,dir,true)
    const i=views[key].findIndex(l=>l.id==='eyes')
    const speech=require('./bird-layers.cjs')(index[name].bird,dir,true,true)
    // Register these strokes separately for the matching base headings.
    // Retain the combined drawings for saved rigs with private edits.
    if(c.id==='b18'||(c.id==='b16'&&(dir===2||dir===6))){
     const layer=views[key].find(l=>l.id===(c.id==='b18'?'head':'body'))
     const part=pose.parts.find(p=>p.id===layer.id)
     const a={...part,art:kit.G(part.art,0,0,0,pose.side,1)}
     queueKit(c.id,c.name,dir,key,layer,a,a,stock[layer.k].neckwearKit??={})
    }
    const paint=p=>render({...p,art:kit.G(p.art,0,0,0,pose.side,1)})
    for(const layer of views[key].filter(l=>l.kind==='wing')){
     const neutral=pose.parts.find(p=>p.id===layer.id),raised=speech.parts.find(p=>p.id===layer.id)
     if(neutral&&raised)pending.push({layer,name:c.name+' '+key+' '+layer.id,base:paint(neutral),talk:paint(raised)})
    }
    // Rear views still have headwear or ears. The owl's face and
    // pointed ears are on its body, the other birds have a neck joint.
    const extra=pose.parts.filter(p=>p.kind==='hat'||p.kind==='ear')
    if(extra.length){
     const root=extra[0].parent
     const at=views[key].findIndex(l=>l.id===root)
     const split=[pose.parts.find(p=>p.id===root),...extra].map(p=>{
      const layer={id:p.id,kind:p.kind,parent:p.parent,x:240+p.x*pose.side,y:395+p.y,scale:1,r:0,flip:false}
      const base=paint(p)
      if(c.id==='b19'&&p.id==='hat'){
       const a={...p,art:kit.G(p.art,0,0,0,pose.side,1)}
       queueKit(c.id,c.name,dir,key,layer,a,a)
      }
      pending.push({layer,name:c.name+' '+key+' '+p.id,base,talk:base})
      return layer
     })
     views[key].splice(at,1,...split)
    }
    if(i<0)return
    const face=pose.parts.filter(p=>['eyes','beak','glasses'].includes(p.id)).map(p=>{
     const layer={...views[key][i],id:p.id,kind:p.id==='beak'?'mouth':p.id}
     if(p.id==='glasses'){layer.x=240+p.x*pose.side;layer.y=395+p.y}
     const base=render({ ...p,art:kit.G(p.art,0,0,0,pose.side,1) })
     pending.push({layer,name:c.name+' '+key+' '+p.id,base,talk:p.id==='beak'?paint(speech.parts.find(b=>b.id===p.id)):base})
     return layer
    })
    if(!face.some(l=>l.id==='beak')||!face.some(l=>l.id==='eyes'))throw Error(name+' missing beak')
    views[key].splice(views[key].findIndex(l=>l.id==='eyes'),1,...face)
   })
   continue
  }
  const isCourt=['hoops','pip','nico','ace'].includes(c.id)
  const draw=isCourt?court:town.supports(c.id)?town:c.kind==='actor'&&c.id!=='ghost'?require('./story-poses.cjs'):null
  if(!draw)continue
  if(templates[name])previous[name]=templates[name]
  const meta=index[name]??={who:5,family:'people'}
  meta.directional=true;meta.castId=c.id
  const views=templates[name]={}
  viewKeys.forEach((key,dir)=>{
   const rest=draw(c.id,dir,false,kit),speech=draw(c.id,dir,true,kit)
   if(!rest?.length||new Set(rest.map(a=>a.id)).size!==rest.length)throw Error(name+' '+key)
   // A speaking-only mouth uses a transparent resting frame of identical size.
   for(const [i,b] of speech.entries())if(!rest.some(a=>a.id===b.id)){
    if(b.id!=='mouth')throw Error(name+' unpaired '+b.id)
    rest.splice(i,0,{...b,art:'<!--blank-rest-->'+b.art})
   }
   views[key]=rest.map(a=>{
    if(a.parent&&!rest.some(b=>b.id===a.parent))throw Error(name+' missing '+a.parent)
    const layer={id:a.id,kind:a.kind,parent:a.parent||'',x:240+a.x,y:395+a.y,scale:1,r:0,flip:false}
    if(a.hide)layer.hide=true
    if(a.id==='eyes'||a.id==='mouth')layer.kind=a.id
    if(c.id==='r18')layer.hover=true
    const b=speech.find(b=>b.id===a.id)||a
    if((b.x!==a.x||b.y!==a.y)&&['forearm','hand','prop','shoulder','arm'].includes(layer.kind))
     layer.talkPivot=[b.x-a.x,b.y-a.y]
    pending.push({layer,name:c.name+' '+key+' '+a.id,base:render(a),talk:render(b)})
    // Keep the old front-facing crops available to saved poses. Register
    // the two side silhouettes independently in head coordinates.
    if((dir===2||dir===6)&&(c.id==='r12'||c.id==='r19')){
     const {P,E,G}=kit,duck=c.id==='r12',side=dir===2?1:-1
     const art=duck?{
      mouth:P('M-8 1Q-4 12 10 10Q22 9 27 3L19 0Z',3,'#f19a37')+
       P('M-10 -1Q-6 -11 1 -9C7 -8 10 -3 22 -4Q34 -6 29 1Q24 6 5 5Q-6 6 -10 -1Z',3,'#ffca39')+E(1,-5,2,1.4)
     }:{
      muzzle:P('M-16 3C-17 -9 -9 -17 4 -16Q22 -14 22 0Q21 15 3 17C-7 18 -15 14 -16 3Z',3,'#fff9ea'),
      nose:P('M7 -10Q10 -15 20 -13Q26 -12 22 -6Q16 1 10 -4Q7 -6 7 -10Z',1,'#241d17'),
      mouth:P('M16 -4Q17 1 16 5Q8 11 2 4',2.6)
     }
     if(art[a.id]){
      const profile={...layer},x=side*(duck?44:42),y=duck?-199:-178
      const base=render({...a,art:G(art[a.id],x,y,duck?-3*side:0,side,1)})
      pending.push({layer:profile,name:c.name+' '+key+' profile '+a.id,base,talk:base})
      profiles.push({layer,profile,key})
     }
    }
    queueKit(c.id,c.name,dir,key,layer,a,b)
    return layer
   })
  })
 }
 function queueKit(id,name,dir,key,layer,a,b,item){
  const pieces=a.cuts?a.cuts.map((part,i)=>({a:part,b:b.cuts[i]})):split(id,dir,a,b)
  if(!pieces)return
  const parts=pieces.map(({a:part,b:alt},i)=>{
   const child={id:part.id,kind:i?'accessory':layer.kind,x:layer.x,y:layer.y}
   pending.push({layer:child,name:name+' '+key+' '+child.id+' · separate',base:render(part),talk:render(alt),separate:true})
   return child
  })
  kits.push({layer,parts,key,item})
 }
 // The older Graffiti Kid hoodie has a taller chest than the approved
 // rig. Recover its authored placement, including both diagonal views.
 for(const key of ['front','¾ R','¾ L']){
  const layer=artist.views[key].find(l=>l.id==='body')
  const svg=artist.vectors[layer.k]
  const start='<g transform="translate(240 395) rotate(0) scale(1 1)">'
  if(!svg.includes(start)||!svg.endsWith('</g></g></svg>'))throw Error('Unexpected hoodie transform')
  const a={id:'body',x:0,y:0,art:svg.split(start)[1].slice(0,-14)}
  queueKit('old_artist','Graffiti Kid',viewKeys.indexOf(key),key,layer,a,a,artist.art[layer.k])
 }
 // Keep the assembled vest for old saves and give the separated pieces
 // the same editable vector masters and cropped PNGs as other accessories.
 const safetyKit={}
 for(const [id,art] of [
  ['webbing',kit.P('M0 -49V49',18,'none','#241d17')+kit.P('M0 -49V49',12,'none','#ffc43b')+kit.P('M-6 -10H6M-6 27H6',2.4,'none','#fff9ea')],
  ['belt',kit.P('M-47 0H47',14,'none','#241d17')]
 ]){
  const base=render({x:0,y:-140,art:kit.G(art,0,-140)})
  const layer=safetyKit[id]={id,kind:'accessory',x:240,y:255}
  pending.push({layer,name:'Inspector '+id,base,talk:base,separate:true})
 }
 // Keep the fitted blank/rest crop and its saved layer key. Only the
 // speaking alternate changes, centered on the existing mouth pivot.
 const neutral=render({x:0,y:-190,art:kit.G(kit.P('M-6 0C-6 -3 5 -3.5 6 -.5C7 3 -5 4 -6 0Z',1.6,'#241b15'),0,-190)})
 console.log('Rendering',drawings.size,'drawings for',pending.length,'directional layers')
 const boxes=JSON.parse(execFileSync(root+'/crop',[folder,String(drawings.size)],{encoding:'utf8'}))
 const sources=[...drawings.keys()]
 const png=i=>'data:image/png;base64,'+fs.readFileSync(folder+'/'+i+'.png').toString('base64')
 for(const {layer,name,base,talk,separate} of pending){
  const [x,y,w,h]=boxes[base]
  if(['eyes','mouth'].includes(layer.kind)){
   layer.x=(x+w/2)/2;layer.y=(y+h/2)/2
  }
  const id=(separate?'piece-':'')+base+'-'+talk
  if(!ids.has(id)){
   const url=png(base),alt=base===talk?null:png(talk)
   const key=(separate?'piece-':'pose-')+require('node:crypto').createHash('sha256').update(url+(alt||'')).digest('hex').slice(0,24)
   const item={name:'Shared Ink · '+name,kind:layer.kind,url}
   if(sources[base].includes('<!--blank-rest-->'))item.talkOnly=true
   vectors[key]=croppedVector(sources[base].includes('<!--blank-rest-->')?kit.svg('','0 0 480 480',960,960):sources[base],boxes[base])
   if(alt)talkVectors[key]=croppedVector(sources[talk],boxes[talk])
   if(alt){const [u,v,r,s]=boxes[talk];item.talk={url:alt,baseW:w/2,baseH:h/2,dx:(u-x)/2,dy:(v-y)/2,w:r/2,h:s/2}}
   if(layer.kind==='mouth'&&layer===templates['Broccoli · Ink'].front.find(l=>l.id==='mouth')){
    const [,,nw,nh]=boxes[neutral]
    Object.assign(item.talk,{url:png(neutral),w:nw/2,h:nh/2,dx:(w-nw)/4,dy:(h-nh)/4})
    talkVectors[key]=croppedVector(sources[neutral],boxes[neutral])
   }
   stock[key]=item;ids.set(id,key)
  }
  Object.assign(layer,{k:ids.get(id),px:(layer.x*2-x)/w,py:(layer.y*2-y)/h,w:w/2,h:h/2})
 }
 const active=new Set(Object.values(templates).flatMap(v=>Object.values(v).flat().map(l=>l.k)))
 for(const [id,{k}] of Object.entries(safetyKit)){
  active.add(k)
  stock[k].partStyle=id==='belt'?'Safety belt':'Safety suspender'
 }
 const jacket=templates['Inspector · Ink'].front.find(l=>l.id==='body')
 stock[jacket.k].safetyKit={belt:safetyKit.belt.k,webbing:safetyKit.webbing.k}
 // Use the old crop as a common coordinate system. Derive the new
 // pivots from the measured pixels, including asymmetrical accessories.
 for(const {layer,profile,key} of profiles){
  active.add(profile.k)
  stock[profile.k].pieceView=key
  stock[profile.k].partStyle='Profile '+profile.id
  stock[layer.k].profileFit=profile
 }
 for(const {layer,parts,key,item} of kits){
  const group=parts.map((p,i)=>{
   const a=stock[p.k]
   active.add(p.k)
   a.partStyle??=i?p.id.replace(/_(left|right)$/,'').replaceAll('_',' ').replace(/^./,c=>c.toUpperCase()):
    ({body:'Plain outfit',ear:'Ear',hat:'Plain hat'}[p.kind]||'Plain '+p.kind)
   a.pieceView??=key
   return {id:p.id,k:p.k,w:p.w,h:p.h,left:Math.round((layer.px*layer.w-p.px*p.w)*2)/2,
    top:Math.round((layer.py*layer.h-p.py*p.h)*2)/2}
  })
  // Identical left and right ears may use the same stock key.
  Object.assign(group[0],{fullW:layer.w,fullH:layer.h})
  const groups=(item||stock[layer.k]).pieces??={}
  if(groups[layer.id]&&JSON.stringify(groups[layer.id])!==JSON.stringify(group))
   throw Error('Ambiguous parts for '+stock[layer.k].name)
  groups[layer.id]=group
 }
 for(const key in stock)if(!active.has(key)){fallback[key]=stock[key];delete stock[key]}
 return previous
}
