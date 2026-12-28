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
    const flower=Array.from({length:6},(_,j)=>G(E(0,-7,4,6,'#78acd2',1),0,0,j*60)).join('')+E(0,0,4,4,'#ffc83d',1)
    if(v<2)art+=G(patch,32*d+f*24,-123,9)+G(flower,-32*d+f*44,-132,talk?18:0)
   }
   return {...a,x:a.x*pose.side,art}
  })
 }
 if(id==='r41'){
  const pose=rig({...defaults,who:3,resident:41,dir,act:'Rest'},0,false,true)
  const parts=pose.parts.map(a=>({...a,x:a.x*pose.side,art:G(a.art,0,talk&&a.id==='nose'?-2:0,0,pose.side,1)}))
  const band=P('M-29 -125Q0 -132 29 -125L31 -116Q0 -122 -31 -116Z',2.7,'#fff9ea')+P('M-29 -121Q0 -127 29 -121',3,'none','#ed8647')
  parts.push({id:'sweatband',kind:'hat',parent:'head',x:0,y:-121,art:G(band,0,0,side*2)})
  return parts
 }
 const i=id==='curly'?-1:Number(id.slice(1)),alien=i===18,hand=P(palmPath,3.4,W)+P(palmFolds,2)
 const a=ink(i,talk,hand),parts=[],y0=alien?-13:-23
 const add=(id,kind,parent,x,y,art)=>parts.push({id,kind,parent,x,y:y+y0,art:G(art,0,y0)})
 const name=s=>s>0?'right':'left',limb=p=>P(p,12)+P(p,5.8,'none',W)
 const project=(x,z)=>d*x+f*z
 const width=[1,.92,.68,.92,1][v]
 const near=-side
 const sy={20:-218,24:-211,23:-177,25:-179,28:-201,32:-183,16:-214,7:-203,10:-206}[i]??-191
 if(a.back)add('hair','hair','head',0,sy,G(a.back,0,0,0,width,1))
 if(alien)add('saucer','body','',0,-82,a.saucer)
 for(const s of [-near,near]){
  const n=name(s),hip=project(19*s,0),ankle=project((alien?30:21)*s,s*7),y=alien?-39:5
  const path='M'+hip+' -74L'+ankle+' '+y
  add('leg_'+n,'leg','body',hip,-74,i===10?P(path,30)+P(path,23,'none',a.shorts):limb(path))
  const flip=f===0?s*d:side
  add('shoe_'+n,'foot','leg_'+n,ankle,y,G(shoe(v===0?1:v===4?3:v,s),ankle,y+18,alien?flip*33:0,flip*.79,.79))
 }
 function arm(s){
  const n=name(s),wave=talk&&s===-1,shoulder=project(s*26,0)
  const frog=i===4&&s===1
  const elbow=project(s*(wave?65:48),wave?32:2),wrist=project(s*(wave?80:frog?42:alien?61:50),wave?64:frog?24:alien?44:9)
  const ey=wave?-106:frog?-93:-114,wy=wave?-146:frog?-98:-86
  const sleeve=G(P('M23 -149Q38 -151 56 -129L39 -116L30 -123',3.7,a.shirt)+P('M51 -134L36 -122',1.8),shoulder,0,0,s*(back?-1:1)*(v===2?.48:width),1)
  const line='M'+shoulder+' -140L'+elbow+' '+ey+'L'+wrist+' '+wy
  add('arm_'+n,'arm','body',shoulder,-140,(i===23?P(line,23)+P(line,16,'none',a.shirt):limb(line))+G(sleeve,-23*s*(back?-1:1)*(v===2?.48:width),0))
  const angle=Math.atan2(ey-wy,elbow-wrist)*180/Math.PI+90
  add('hand_'+n,'hand','arm_'+n,wrist,wy,G(hand,wrist,wy,angle,s*(back?1:-1),1))
 }
 arm(-near)
 const shirt=P('M-30 -130L-39 -87Q-4 -82 39 -87L30 -130L24 -149Q0 -158 -24 -149Z',3.7,a.shirt)
 const shorts=P('M-35 -94L-39 -64Q-23 -60 -5 -63L0 -72L5 -63Q26 -60 39 -64L35 -94Z',4,a.shorts||K)
 const detail=back||v===2?'':G(a.detail||'',f*17,0,0,d,1)
 let body=G(shorts+shirt+P('M-34 -92Q0 -88 34 -92',1.9),0,0,0,width,1)+detail
 if(i===10)body+=G(a.front.slice(a.front.indexOf('<clipPath')),0,0,0,width,1)
 if(i===16)body+=a.front
 add('body','body',alien?'saucer':'',0,-80,body)
 arm(near)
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
 add('head','head','body',0,sy+46,G(head,f*5,sy,(a.angle||0)*side,side*(v===2?.89:1),1)+(a.over||''))
 if(i===1)for(const l of parts.filter(l=>l.kind==='foot'))l.art+=G(E(0,0,5,2.5,'#99623f')+E(4,-4,1.6,1.6,'#99623f'),l.x,l.y+10)
 if(i===4&&!back)add('frog','prop','hand_right',project(42,24),-98,G(a.front.replace(/^(<path[^>]*\/>){2}/,''),project(49,24)-52,0))
 if(a.front&&![1,4,10,16].includes(i)&&!back)add('prop','prop',i===2?'arm_right':'body',0,-110,G(a.front,f*12,0,0,side*width,1))
 return parts
}
town.supports=id=>['curly','r41','ghost'].includes(id)||(/^r\d+$/.test(id)&&Object.hasOwn(faces,id.slice(1)))
module.exports=town
