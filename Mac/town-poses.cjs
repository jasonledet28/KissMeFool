// Shared silhouettes and prints from Cast Review. Project the joints independently
// so the far sleeve passes behind the shirt and the near hand stays editable.
const ink=require('./town-ink.cjs')
const faces={
 '-1':[9,10,11,12,13,14],
 0:[3,4,5,6,7,8],1:[3,4,5,6,7,8,9,10,18],2:[1,2,3,4,5,6,7,8],3:[1,2,3,4,5],
 4:[3,4,5,6,7,8,9,10],6:[3,4,5,6,7,8],7:[5,6,7,8],8:[1,2,3,4,5,6,7,8],
 9:[2,3,4,5],10:[2,3,4,5,6,7],11:[1,2,3,4,5,6,7],12:[2,3,4,5,6,7,8],
 13:[3,4,5,6],14:[1,2,3,4],15:[9,10,11,12,13,14,15,16,17],16:[1,2,3,4],
 17:[3,4,6],18:[4,5,6],19:[8,9,10,11],20:[1,2],22:[1,2,3],23:[19,20],
 24:[2,3],25:[3,4],26:[4,5,6],27:[6,7],28:[6,7,8,9],29:[4,5],30:[6,7,8,9],
 31:[1,2],32:[2,3,4]
}
function town(id,dir,talk,{G,P,E,shoe,palmPath,palmFolds,rig,defaults}){
 const v=Math.min(dir,8-dir),side=dir>4?-1:1,back=v>2
 const W='#fff9ea',K='#241d17',f=[0,.707,1,.707,0][v]*side,d=[1,.707,0,-.707,-1][v]
 if(id==='ghost'){
  const pose=rig({...defaults,who:1,dir,act:'Rest'},0,false,true)
  return pose.parts.map(a=>{
   let art=G(a.art,0,0,0,pose.side,1)
   if(a.id==='body'){
    const patch=P('M-10 -12L10 -11L9 11L-9 12Z',1.7,'#bdc7b5')+P('M-6 -15v6M4 -14v6M-6 9v6M5 8v6M-13 1h6M7 0h6',1.5)
    if(v<2)art+=G(patch,40*d+f*22,-123,9)
   }
   if(talk&&a.id==='eyes'&&!back)art+=G(P('M-6 0Q0 6 6 0',2.8),a.x*pose.side,a.y+20)
   return {...a,x:a.x*pose.side,art}
  })
 }
 if(isMouse(id)){
  const resident=id==='ballmouse'?undefined:Number(id.slice(1))
  const pose=rig({...defaults,who:3,resident,dir,act:'Rest'},0,false,true)
  const sheet=resident===62
  // Ghost Mouse wears a continuous sheet. Keep the body pivot for the walk cycle.
  const drape=P('M-31 -2C-32 -47 33 -46 31 0Q30 32 35 72L23 65L14 77L4 68L-6 78L-17 68L-30 75Q-25 53 -30 24Z',4,W)+P('M-20 55l-1 8M18 59l-2 -13',1.8)
  const armId=v===1?'left':'right'
  const pivot=pose.parts.find(a=>a.id==='arm_'+armId)
  const parts=[]
  for(const a of pose.parts){
   if(sheet&&/^(head|arm_|hand_)/.test(a.id))continue
   const offset=sheet&&!/^(leg_|shoe_)/.test(a.id)?12:0
   let art=a.art
   if(sheet&&a.id==='body')art=G(drape,0,-105,0,v===2?.93:1,1)
   if(a.id==='nose'){
    if(!resident)art=G(art,0,-2)
    if(talk&&!sheet)art+=G(P('M-5 0Q0 6 6 0',2.1),v===2?26:v===1?18:0,-89)
   }
   // Rotate the wrist with its arm while retaining the neutral rig pivots.
   if(talk&&!sheet&&(a.id==='arm_'+armId||a.id==='hand_'+armId)){
    const turn=v===2?-42:armId==='left'?45:-45
    art=G(G(art,-pivot.x,-pivot.y),pivot.x,pivot.y,turn)
   }
   if(talk&&sheet&&a.id==='tail')art=G(G(art,-a.x,-a.y),a.x,a.y,back?-10:10)
   parts.push({...a,parent:sheet&&a.parent==='head'?'body':a.parent,x:a.x*pose.side,y:a.y+offset,art:G(art,0,offset,0,pose.side,1)})
  }
  return parts
 }
 const i=id==='curly'?-1:Number(id.slice(1)),alien=i===18,hand=P(palmPath,3.4,W)+P(palmFolds,2)
 const a=ink(i,talk,hand),parts=[],y0=({1:-38,6:-33,18:-13,19:-8,30:-30}[i]??-23)
 const add=(id,kind,parent,x,y,art)=>parts.push({id,kind,parent,x,y:y+y0,art:G(art,0,y0)})
 const name=s=>s>0?'right':'left',limb=p=>P(p,12)+P(p,5.8,'none',W)
 const project=(x,z)=>d*x+f*z
 const width=[1,.92,.68,.92,1][v]
 const near=-side
 const sy={27:-195,20:-218,24:-211,23:-177,25:-179,28:-201,32:-183,16:-214,7:-203,10:-206}[i]??-191
 if(a.back)add('hair','hair','head',0,sy,G(a.back,0,0,0,width,1))
 if(alien)add('saucer','body','',0,-82,G(a.under,0,13)+a.saucer)
 for(const s of [-near,near]){
  const n=name(s),hip=project(({28:14,27:15,30:15}[i]??19)*s,0),ankle=project(({18:30,27:18,28:17,30:18}[i]??21)*s,s*7),y=({1:20,6:15,18:-39,19:-10,30:12}[i]??5)
  const path='M'+hip+' -74L'+ankle+' '+y
  add('leg_'+n,'leg','body',hip,-74,i===15?G(P('M8 -71L31 -70Q31 -21 40 7Q23 10 5 7Q10 -27 8 -71Z',3.6,'#7998a1')+P('M7 1Q21 3 37 1',1.8)+(s<0&&!back?P('M30 -25Q22 -29 14 -24L17 -19Q24 -17 29 -21Z',1.8,W):''),ankle-21*s*(back?-1:1)*width,0,0,s*(back?-1:1)*width,1):i===10?P(path,30)+P(path,23,'none',a.shorts):limb(path))
  const flip=f===0?s*d:side
  add('shoe_'+n,'foot','leg_'+n,ankle,y,G(shoe(v===0?1:v===4?3:v,s),ankle-(alien?flip*15:0),y+18,alien?flip*39:0,flip*.79,.79))
 }
 function arm(s){
  const n=name(s),wave=talk&&s===(i>=22?1:-1)&&![0,3,7,8,12,25,29,31,26,28].includes(i)
  const frog=i===4&&s===1,pony=i===17&&s===-1,dy=i===20?-23:i===24?-21:0
  const shoulder=project(s*(i===28?21:26),0),ey=(wave?-106:pony?-95:frog?-93:-114)+dy
  const elbow=project(s*(wave?65:pony?64:({28:39,31:44,30:41,23:42}[i]??48)),wave?32:pony?18:2)
  const wrist=project(s*(wave?80:pony?85:frog?33:alien?61:({23:44,25:55,28:42,30:44,31:46}[i]??50)),wave?64:pony?48:frog?24:alien?44:9)
  const wy=(wave?-146:pony?-124:frog?-98:i===30?-66:i===25?-79:-86)+dy
  const sx=s*(back?-1:1)*(v===2?.48:width)
  const sleevePath=i===25?'M16 -149Q45 -148 64 -91L42 -83L20 -123':i===29?'M17 -149Q39 -146 55 -103L33 -97L16 -126':i===31?'M21 -149Q39 -144 51 -115L34 -109L25 -125':wave||pony?'M23 -149Q38 -151 56 -129L39 -116L30 -123':'M18 -150Q34 -147 54 -118L36 -109L26 -122'
  const seam=i===31?'<g stroke-dasharray="3 3">'+P('M48 -121L32 -115',1.8)+'</g>':[25,29].includes(i)?'':P(wave||pony?'M51 -134L36 -122':'M50 -123L33 -115',1.8)
  const sleeve=[28,32,23,30].includes(i)?'':G(P(sleevePath,3.7,a.shirt)+(i===13||alien?P(wave?'M51 -134L36 -122':'M50 -123L33 -115',alien?1.8:4,'none',a.trim):seam),shoulder-23*sx,dy,0,sx,1)
  const line='M'+shoulder+' '+(-140+dy)+'L'+elbow+' '+ey+'L'+wrist+' '+wy
  const thick=i===23?28:i===30?25:0
  add('arm_'+n,'arm','body',shoulder,-140+dy,(thick?P(line,thick)+P(line,thick-7,'none',a.shirt):limb(line))+sleeve)
  const angle=Math.atan2(ey-wy,elbow-wrist)*180/Math.PI+90
  const grip=i===23?P('M-12 -5L-15 37Q-2 40 15 37L12 -5',3.7,a.shirt)+P('M-13 29Q0 33 13 29M-8 23L-6 17',1.9):hand
  if(i===20)parts[parts.length-1].art+=G(P('M-9 -16H9V-1H-9Z',3,W)+P('M-8 -11H8V-6H-8Z',0,'#ffc83d'),wrist,wy+y0,angle)
  if(pony)add('pony','prop','arm_'+n,wrist,wy,G(a.front,wrist+85*(back?-1:1),0,0,back?-1:1,1))
  else add('hand_'+n,'hand','arm_'+n,wrist,wy,G(grip,wrist,wy,angle,s*(back?1:-1),1))
 }
 arm(-near)
 if(!f)arm(near)
 const shirt=P('M-30 -130L-39 -87Q-4 -82 39 -87L30 -130L24 -149Q0 -158 -24 -149Z',3.7,a.shirt)
 const shorts=P('M-35 -94L-39 -64Q-23 -60 -5 -63L0 -72L5 -63Q26 -60 39 -64L35 -94Z',4,a.shorts||K)
 const detail=back||v===2?'':G(a.detail||'',f*17,0,0,d,1)
 const dress=i===1||i===9
 const hem=dress?P('M-31 -126L-44 -60Q-27 -55 -2 -59Q21 -63 44 -60L31 -126',3.8,W)+P('M-39 -65Q-28 -61 -2 -65Q22 -69 39 -65M-29 -74L-26 -81M28 -75L24 -82',1.6):P('M-34 -92Q0 -88 34 -92',1.9,'none',a.trim||K)
 const neck=i===7||i===10?P('M-9 -180L-8 -149Q0 -143 8 -149L9 -180Z',3.7,W):''
 const tee=alien&&v===0?P('M-30 -128L-39 -87Q-4 -82 39 -87L30 -128L25 -150Q0 -158 -25 -150Z',0,W)+P('M-30 -130L-39 -87Q-4 -82 39 -87L30 -130M-24 -149Q0 -158 24 -149',3.7):shirt
 let body=G(neck+(dress?'':a.pants??shorts)+(a.top??tee+hem),0,0,0,width,1)+detail
 if(i===10)body+=G(a.front.slice(a.front.indexOf('<clipPath')),0,0,0,width,1)
 if(i===16)body+=a.front
 add('body','body',alien?'saucer':'',0,-80,body)
 if(f)arm(near)
 if(alien){
  add('rim','rim','saucer',0,-82,a.rim)
  for(const s of [-1,1]){const at=parts.findIndex(l=>l.id==='hand_'+name(s));parts.push(...parts.splice(at,1))}
 }
 let j=-1
 // Feature indices refer to the vector paths in town-ink, including those
 // nested in rotated eye groups. Keep those transforms in the front drawing.
 let head=v===0?a.head:a.head.replace(/<(?:path|ellipse)\b[^>]*\/>/g,shape=>{
  if(!faces[i].includes(++j))return shape
  if(back||alien)return ''
  if(v===2&&j===faces[i][1]&&![7,8,24].includes(i))return ''
  if(i===7)return G(shape,v===2?35:15,0,0,v===2?.38:.82,1)
  if(i===31)return G(shape,v===2?30:13,0,0,v===2?.89:.94,1)
  return G(shape,(v===2?(i===12?38:30):16)-(i===26?13:0),0,0,v===2?.71:.86,1)
 })
 if(alien&&v>0&&!back){
  head+=G(E(0,0,9,15),v===2?34:-3,0,-19)
  if(v===1)head+=G(E(0,0,8,14),32,-1,20)
  head+=G(talk?P('M-7 -2Q0 0 8 -4Q4 10 -7 -2Z',2,K):P('M-6 0Q0 2 6 -2',3),v===2?29:16,23)
 }
 if(i===31)head=G(head,-11,-7,0,1.13,1.15)
 if(i===32)head=G(head,0,0,0,.93,1)
 if(i===27)head=G(head,0,0,0,1.08,1.08)
 add('head','head','body',0,sy+46,(i===14?a.under:'')+G(head,f*5,sy,(a.angle||0)*side,side*(v===2?.89:1),1)+(a.over||''))
 if(i===1)for(const l of parts.filter(l=>l.kind==='foot'))l.art+=G(E(0,0,5,2.5,'#99623f')+E(4,-4,1.6,1.6,'#99623f'),l.x,l.y+10)
 if(i===4&&!back)add('frog','prop','hand_right',project(42,24),-98,G(a.front,project(49,24)-52,0))
 if(i===4&&!back)parts.push(...parts.splice(parts.findIndex(l=>l.id==='hand_right'),1))
 if(a.front&&![1,4,10,16,17].includes(i)&&!back)add('prop','prop',i===2?'arm_right':'body',0,-110,G(a.front,f*12,0,0,side*width,1))
 if([26,27,31,32].includes(i)){
  const slim=i===31||i===32,sx=slim?.83:.81,sy=slim?1.08:1
  for(const l of parts)if(l.id!=='head'){
   l.x*=sx;l.y*=sy;l.art=G(l.art,0,0,0,sx,sy)
  }
 }
 return parts
}
const isMouse=id=>id==='ballmouse'||/^r(3[3-9]|[45]\d|6[0-2])$/.test(id)
town.supports=id=>isMouse(id)||['curly','ghost'].includes(id)||(/^r\d+$/.test(id)&&Object.hasOwn(faces,id.slice(1)))
module.exports=town
