// Render each joint separately. The current and speaking drawings share the
// same registration point, even when the new silhouette changes the crop.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const court=require('./court-poses.cjs'),town=require('./town-poses.cjs')
const roster=require('./cast-review.json')
module.exports=function({root,stock,templates,fallback,index,kit,viewKeys,vectors,talkVectors,croppedVector}){
 const previous={},pending=[],drawings=new Map(),ids=new Map()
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
  if(c.kind==='bird')continue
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
   views[key]=rest.map(a=>{
    if(a.parent&&!rest.some(b=>b.id===a.parent))throw Error(name+' missing '+a.parent)
    const layer={id:a.id,kind:a.kind,parent:a.parent||'',x:240+a.x,y:395+a.y,scale:1,r:0,flip:false}
    if(c.id==='r18')layer.hover=true
    const b=speech.find(b=>b.id===a.id)||a
    pending.push({layer,name:c.name+' '+key+' '+a.id,base:render(a),talk:render(b)})
    return layer
   })
  })
 }
 console.log('Rendering',drawings.size,'drawings for',pending.length,'directional layers')
 const boxes=JSON.parse(execFileSync(root+'/crop',[folder,String(drawings.size)],{encoding:'utf8'}))
 const sources=[...drawings.keys()]
 const png=i=>'data:image/png;base64,'+fs.readFileSync(folder+'/'+i+'.png').toString('base64')
 for(const {layer,name,base,talk} of pending){
  const [x,y,w,h]=boxes[base]
  const id=base+'-'+talk
  if(!ids.has(id)){
   const url=png(base),alt=base===talk?null:png(talk)
   const key='pose-'+require('node:crypto').createHash('sha256').update(url+(alt||'')).digest('hex').slice(0,24)
   const item={name:'Shared Ink · '+name,kind:layer.kind,url}
   vectors[key]=croppedVector(sources[base],boxes[base])
   if(alt)talkVectors[key]=croppedVector(sources[talk],boxes[talk])
   if(alt){const [u,v,r,s]=boxes[talk];item.talk={url:alt,baseW:w/2,baseH:h/2,dx:(u-x)/2,dy:(v-y)/2,w:r/2,h:s/2}}
   stock[key]=item;ids.set(id,key)
  }
  Object.assign(layer,{k:ids.get(id),px:(layer.x*2-x)/w,py:(layer.y*2-y)/h,w:w/2,h:h/2})
 }
 const active=new Set(Object.values(templates).flatMap(v=>Object.values(v).flat().map(l=>l.k)))
 for(const key in stock)if(!active.has(key)){fallback[key]=stock[key];delete stock[key]}
 return previous
}
