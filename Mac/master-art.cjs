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
function expand(body,value){
 return body.replace(/@line|@eye|@joint(\d+)/g,(_,i)=>i==null?value:value[i])
}
function build(stock,vectors,talkVectors){
 const masters={},fits={}
 for(const [frame,dict] of [['base',vectors],['talk',talkVectors]]){
  for(const [k,svg] of Object.entries(dict)){
   if(!stock[k]||(frame==="talk"&&!stock[k].talk))continue
   let clean=svg
   while(/<g transform="[^"]*"><\/g>/.test(clean))clean=clean.replace(/<g transform="[^"]*"><\/g>/g,'')
   const a=stock[k],{root,start,body,end}=separate(clean)
   const attrs=root.replace(/ (width|height|viewBox)="[^"]*"/g,'')
   const {shape,value,placement,style}=parameterize(a.kind,body)
   const id=frame+'-'+a.kind+'-'+createHash('sha256').update(attrs+shape+(style||"")).digest('hex').slice(0,24)
   const master=masters[id]??={body:shape,key:k,frame}
   if(master.body!==shape)throw Error('Master collision')
   const part=frame==='talk'?a.talk:a
   part.master=id
   ;(fits[frame]??={})[k]={id,root,start,end,value,placement}
   if(root+start+expand(master.body,value)+end+'</svg>'!==clean)throw Error('Bad fit '+k)
  }
 }
 return {masters,fits}
}
function pack(stock,vectors,talkVectors,safe){
 const data=build(stock,vectors,talkVectors)
 return '(()=>{'+expand.toString()+';const {masters,fits}='+safe(data)+';window.rigMasters=masters;window.rigFits=fits;'+
 'function fitted(frame){return Object.fromEntries(Object.entries(fits[frame]).map(([k,f])=>[k,f.root+f.start+expand(masters[f.id].body,f.value)+f.end+"</svg>"]))}'+
 'window.partVectors=fitted("base");window.partTalkVectors=fitted("talk")})();\n'
}
module.exports={build,pack}
