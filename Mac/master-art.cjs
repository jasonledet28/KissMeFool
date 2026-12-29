// Remove only enclosing placement groups. Keep all internal shape transforms,
// paint, line widths and expression geometry in the master.
const {createHash}=require('node:crypto')
function separate(svg){
 const root=svg.match(/^<svg[^>]*>/)[0]
 let body=svg.slice(root.length,-6),start='',end=''
 while(body.startsWith('<g transform="')&&body.endsWith('</g>')){
  let depth=0,close=0
  for(const match of body.matchAll(/<g\b[^>]*>|<\/g>/g)){
   depth+=match[0]==='</g>'?-1:1
   if(!depth){close=match.index;break}
  }
  if(close!==body.length-4)break
  const group=body.slice(0,body.indexOf('>')+1)
  start+=group;end+='</g>';body=body.slice(group.length,-4)
 }
 return {root,start,body,end}
}
// Parameterize straight joints by their endpoints. Keeping the raw d string
// on the fit preserves round caps and stroke width at every limb length.
function parameterize(kind,body){
 if(['arm','forearm','leg'].includes(kind)){
  const paths=[...body.matchAll(/<path d="([^"]+)"[^>]*\/>/g)]
  const d=paths[0]?.[1]
  // Some forearms have a separate seam stroke at the elbow. Its coordinates
  // belong to the fitted joint, while stroke order and paint are shared.
  if(kind==='forearm'&&paths.length>=2&&paths.map(p=>p[0]).join('')===body&&
   paths.every(p=>/^M[-.0-9 ]+L[-.0-9 ]+(L[-.0-9 ]+)?$/.test(p[1]))){
   const [x,y,u,v]=d.match(/-?[\d.]+/g).map(Number)
   if(d.split('L').length===2&&Math.hypot(u-x,v-y)>1&&
      paths.every(p=>p[1]===d||p[1].endsWith('L'+x+' '+y)||p[1].endsWith('L'+d.slice(1)))){
    return {shape:paths.map((p,i)=>p[0].replace(p[1],'@joint'+i)).join(''),
     value:paths.map(p=>p[1]),style:paths.map(p=>p[1]===d?'long':p[1].split('L').length).join('-'),
     placement:'translate('+x+' '+y+') rotate('+(Math.atan2(v-y,u-x)*180/Math.PI)+') scale('+Math.hypot(u-x,v-y)+' 1)'}
   }
  }
  if(d&&paths.map(p=>p[0]).join('')===body&&paths.every(p=>p[1]===d)&&/^M[-.0-9 ]+L[-.0-9 ]+(L[-.0-9 ]+)?$/.test(d)){
   const [x,y,u,v,p=u,q=v]=d.match(/-?[\d.]+/g).map(Number)
   const dx=p-x,dy=q-y
   if(Math.hypot(dx,dy)>1&&Math.abs((u-x)*dy-(v-y)*dx)<1e-6&&
      (u-x)*(u-p)+(v-y)*(v-q)<=0)
    return {shape:body.replaceAll('d="'+d+'"','d="@line"'),value:d,
     placement:'translate('+x+' '+y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') scale('+Math.hypot(dx,dy)+' 1)'}
  }
 }
 if(kind==='eyes'&&/^<ellipse [^>]+\/>$/.test(body)&&body.includes('stroke-width="0"')){
  const match=body.match(/cx="([^"]+)" cy="([^"]+)" rx="([^"]+)" ry="([^"]+)"/)
  if(match){
   const [,x,y,w,h]=match
   if(+w>0&&+h>0)return {shape:body.replace(match[0],'@eye'),value:match[0],placement:'translate('+x+' '+y+') scale('+w+' '+h+')',style:+w/+h>.81?'round':'oval'}
  }
 }
 return {shape:body}
}
// Keep a single path definition. Per-fit data must reconstruct the exact
// original SVG, including the ink weight and palette on older characters.
function sharedShape(kind,shape){
 const details=[]
 const save=str=>'@fit'+(details.push(str)-1)+'@'
 let projection=''
 if(shape.startsWith('<g stroke-linecap="round" stroke-linejoin="round" transform="scale(1.85)">')){
  // Bird art repeats its outer registration on each primitive. Only lift
  // complete transform operations that are common to every primitive.
  const paths=shape.slice(shape.indexOf('>')+1,-4)
  const tags=paths.match(/<[^>]+>/g)||[]
  if(tags.length&&tags.every(t=>/^<(path|ellipse|rect|circle) /.test(t)&&t.includes(' transform="'))){
   const transforms=tags.map(t=>t.match(/ transform="([^"]*)"/)[1])
   let prefix=''
   for(const op of transforms[0].match(/\s*\w+\([^)]*\)/g)||[]){
    if(!transforms.every(t=>t.startsWith(prefix+op)))break
    prefix+=op
   }
   if(prefix){
    shape=shape.replaceAll(' transform="'+prefix,' transform="'+save(prefix))
    projection='scale(1.85) '+prefix+' scale('+(1/1.85)+')'
   }else if(kind==='leg'){
    const m=paths.match(/^<path d="M(-?[\d.]+) (-?[\d.]+)L\1 (-?[\d.]+)" transform=""/)
    if(m&&transforms.slice(1).every(t=>t.startsWith(' translate('+m[1]+' '+m[3]+')'))){
     shape=shape.replace(m[0],'<path d="M'+save(m[1])+' '+m[2]+'L'+save(m[1])+' '+m[3]+'" transform=""')
     shape=shape.replaceAll(' translate('+m[1]+' ',' translate('+save(m[1])+' ')
     projection='translate('+(1.85*Number(m[1]))+' 0)'
    }
   }
  }
 }else if(['hand','arm','forearm','leg','mouth','eyes','shoulder','foot','shorts'].includes(kind)){
  // Keep colored materials distinct. Only the two historic ink and
  // paper palettes are interchangeable for this cast.
  shape=shape.replace(/stroke-width="([\d.]+)"/g,(str,w)=>Number(w)?'stroke-width="'+save(w)+'"':str)
   .replace(/#(?:241d17|261e19|fff9ea|fff8e9)\b/g,color=>(color.startsWith('#f')?'@paper':'@ink')+save(color))
 }
 return {shape,details,projection}
}
function expand(body,value,details){
 return body.replace(/(?:@paper|@ink)?@fit(\d+)@/g,(_,n)=>details[n])
  .replace(/@line|@eye|@joint(\d+)/g,(_,i)=>i==null?value:value[i])
}
function build(stock,vectors,talkVectors){
 const masters={},fits={},legacy={},groups=new Map()
 for(const [frame,dict] of [['base',vectors],['talk',talkVectors]]){
  for(const [k,svg] of Object.entries(dict)){
   if(!stock[k]||(frame==="talk"&&!stock[k].talk))continue
   let clean=svg
   while(/<g transform="[^"]*"><\/g>/.test(clean))clean=clean.replace(/<g transform="[^"]*"><\/g>/g,'')
   const a=stock[k],{root,start,body,end}=separate(clean)
   const attrs=root.replace(/ (width|height|viewBox)="[^"]*"/g,'')
   const {shape,value,placement,style}=parameterize(a.kind,body)
   const key=d=>frame+'-'+a.kind+'-'+createHash('sha256').update(attrs+d+(style||'')).digest('hex').slice(0,24)
   const old=key(shape),shared=sharedShape(a.kind,shape),group=key(shared.shape)
   if(!groups.has(group))groups.set(group,[])
   groups.get(group).push({k,frame,old,shape,shared,clean,part:frame==='talk'?a.talk:a,fit:{root,start,end,value,placement}})
  }
 }
 for(const [group,rows] of groups){
  const merge=new Set(rows.map(r=>r.old)).size>1
  for(const {k,frame,old,shape,shared,clean,part,fit} of rows){
   const id=merge?group:old
   const master=masters[id]??={body:merge?shared.shape:shape,key:k,frame}
   if(merge){
    legacy[old]??={key:k,frame}
    part.previousMaster=old
    fit.details=shared.details
    if(shared.projection)fit.projection=shared.projection
   }
   part.master=id
   ;(fits[frame]??={})[k]={...fit,id}
   if(fit.root+fit.start+expand(master.body,fit.value,fit.details)+fit.end+'</svg>'!==clean)throw Error('Bad fit '+k)
  }
 }
 return {masters,fits,legacy}
}
function pack(stock,vectors,talkVectors,safe){
 const data=build(stock,vectors,talkVectors)
 return '(()=>{'+expand.toString()+';const {masters,fits,legacy}='+safe(data)+';window.rigMasters=masters;window.legacyMasters=legacy;window.rigFits=fits;'+
 'function fitted(frame){return Object.fromEntries(Object.entries(fits[frame]).map(([k,f])=>[k,f.root+f.start+expand(masters[f.id].body,f.value,f.details)+f.end+"</svg>"]))}'+
 'window.partVectors=fitted("base");window.partTalkVectors=fitted("talk")})();\n'
}
module.exports={build,pack}
