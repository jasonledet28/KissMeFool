// Split only the trusted SVGs produced by the pose generators. Keep the exact
// source transform stack (including each view's mirroring) and render on the
// same pixel grid before measuring pivots. The user never loses the old pair.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')

function components(name,content){
 // One Eye has a single iris and pupil. Rat King and the bandaged Bear show
 // one eye. Robot's two talking chevrons share one compound path.
 if(['One Eye','Rat King','Bear'].includes(name))return
 if(name==='Robot')content=content.replace(/<path d="(M[^M"]+)(M[^M"]+)"([^>]+)>/g,'<path d="$1"$3><path d="$2"$3>')
 const mark=/<(ellipse|path)\b[^>]*\/>/g
 const signature=Array.from(content.matchAll(mark),m=>m[1][0]).join('')
 // Keep each window, rim, eyelid and brow attached to the correct eye.
 if(['e','eee','epp','ep'].includes(signature))return
 const boundary={ee:1,epe:2,epep:2,pppp:2,eeeeee:3,eppepp:3,pp:1}[signature]
 if(!boundary)throw Error('Check eye grouping: '+name+' '+signature)
 return [0,1].map(side=>{
  let i=0
  return content.replace(mark,m=>Number(i++>=boundary)===side?m:'')
 })
}

module.exports=function({root,stock,templates,vectors,talkVectors,croppedVector,fallback}){
 const folder=root+'/eyes'
 fs.mkdirSync(folder,{recursive:true})
 const prior={},jobs=[],files=new Map(),sources=[]
 const frame='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="0 0 480 480" stroke-linejoin="round" stroke-linecap="round">'
 function queue(art){
  if(files.has(art))return files.get(art)
  const id=sources.length
  files.set(art,id)
  sources.push(frame+art+'</svg>')
  fs.writeFileSync(folder+'/'+id+'.svg',sources[id])
  return id
 }
 function split(name,svg){
  const m=svg.match(/^<svg [^>]+><g transform="translate\((-?\d+) (-?\d+)\) scale\(2\)">(.*)<\/g><\/svg>$/)
  if(!m)throw Error('Missing original eye crop '+name)
  const pieces=components(name,m[3])
  if(pieces)return pieces.map(art=>({id:queue(art),x:-Number(m[1]),y:-Number(m[2])}))
 }
 for(const [name,views] of Object.entries(templates)){
  const title=name.replace(/ · Ink$/,'')
  for(const [view,ls] of Object.entries(views)){
   const l=ls.find(p=>p.id==='eyes')
   if(!l)continue
   const rest=split(title,vectors[l.k])
   if(!rest)continue
   const talk=talkVectors[l.k]?split(title,talkVectors[l.k]):null
   if(!!talk!==!!stock[l.k].talk||l.flip||l.r||l.scale!==1)throw Error('Check eye registration '+name+' '+view)
   ;(prior[name]??={})[view]=l
   jobs.push({name,title,view,ls,l,rest,talk})
  }
 }
 const ink='#241d17'
 const dot=(rx,ry)=>'<ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" fill="'+ink+'"/>'
 const line=d=>'<path d="'+d+'" stroke="'+ink+'" stroke-width="3" fill="none"/>'
 const styles=Object.entries({
  Round:dot(5,5),Oval:dot(5,8),'Tall oval':dot(4,9),
  'Half closed':'<path d="M-5 0H5C5 9 -5 9 -5 0Z" fill="'+ink+'"/>'+line('M-6 0H6'),
  Closed:line('M-6 -1Q0 4 6 -1'),Happy:line('M-6 2Q0 -7 6 2'),
  Surprised:'<ellipse cx="0" cy="0" rx="7" ry="9" stroke="'+ink+'" stroke-width="2.4" fill="#fff9ea"/>'+dot(2.6,4),
  Squinting:line('M-5 -5L5 0L-5 5')
 }).map(([style,art])=>[style,queue('<g transform="translate(240 240)">'+art+'</g>')])
 const boxes=JSON.parse(execFileSync(root+'/crop',[folder,String(files.size)],{encoding:'utf8'}))
 const png=i=>'data:image/png;base64,'+fs.readFileSync(folder+'/'+i+'.png').toString('base64')
 function register(name,base,talk,eyeStyle){
  const url=png(base.id),alt=talk&&png(talk.id)
  const [x,y,w,h]=boxes[base.id]
  // The same two images can have different speaking offsets.
  let speech
  if(alt){
   const [u,v,r,s]=boxes[talk.id]
   speech={baseW:w/2,baseH:h/2,dx:(u-talk.x-x+base.x)/2,dy:(v-talk.y-y+base.y)/2,w:r/2,h:s/2}
  }
  const k='pose-'+createHash('sha256').update(url+(alt?alt+JSON.stringify(speech):'')).digest('hex').slice(0,24)
  if(!stock[k]){
   stock[k]={name:'Shared Ink · '+name,kind:'eyes',url}
   vectors[k]=croppedVector(sources[base.id],boxes[base.id])
   if(alt){
    stock[k].talk={url:alt,...speech}
    talkVectors[k]=croppedVector(sources[talk.id],boxes[talk.id])
   }
  }
  if(eyeStyle)Object.assign(stock[k],{eyeStyle,name:'Shared Ink · '+name})
  return k
 }
 for(const [style,id] of styles)register(style+' eye',{id},null,style)
 for(const {title,view,ls,l,rest,talk} of jobs){
  const shift=stock[l.k].talk
  // Use the old layer origin, not the source character's global coordinates:
  // many characters share a drawing but place it at different positions.
  const pair=rest.map((base,i)=>{
   const [x,y,w,h]=boxes[base.id]
   const speech=talk&&{id:talk[i].id,x:talk[i].x-2*shift.dx,y:talk[i].y-2*shift.dy}
   const k=register(title+' '+view+' eye '+(i+1),base,speech)
   return {...l,k,x:l.x-l.px*l.w+(x-base.x+w/2)/2,y:l.y-l.py*l.h+(y-base.y+h/2)/2,w:w/2,h:h/2,px:.5,py:.5}
  })
  // Preserve painting order even for overlapping spectacle rims.
  pair[0].id=pair[0].x<pair[1].x?'eye_left':'eye_right'
  pair[1].id=pair[0].id==='eye_left'?'eye_right':'eye_left'
  ls.splice(ls.indexOf(l),1,...pair)
 }
 // Measured in the middle Cast Review panel, scaled to each stock head.
 // Keep the pre-alignment layers so an edited save is never reset.
 const alignment={}
 for(const [title,left,right] of [
  ['Ollie',[190.75,198],[208.5,198]],
  ['Kit',[225.25,167],[255,164.5]],
  ['Ghost',[241.5,202.5],[269.5,202.5]],
  ['Bookworm Mouse',[232,291],[248,291]]
 ]){
  const name=title+' · Ink',ls=templates[name].front
  const old=alignment[name]=structuredClone(ls.filter(l=>l.kind==='eyes'||(title==='Ghost'&&l.id==='mouth')))
  for(const l of old){
   const part=ls.find(p=>p.id===l.id)
   const [x,y]=l.id==='mouth'?[255.5,224]:l.id==='eye_left'?left:right
   Object.assign(part,{x,y})
  }
 }
 const live=new Set(Object.values(templates).flatMap(views=>Object.values(views).flat().map(l=>l.k)))
 for(const {l} of jobs)if(!live.has(l.k)&&stock[l.k]){
  fallback[l.k]=stock[l.k]
  delete stock[l.k]
 }
 console.log('Split eye pairs in',jobs.length,'views using',files.size,'component drawings')
 return {priorEyes:prior,alignment}
}
