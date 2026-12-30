// Shared silhouettes and prints from Cast Review. Project the joints independently
// so the far sleeve passes behind the shirt and the near hand stays editable.
const ink=require('./town-ink.cjs')
// The head vectors contain nested transforms, including rotated eyes and
// asymmetric caps. Index only drawing primitives, not the enclosing groups.
// Each row lists eyes, mouth and any other marks that turn with the face.
// An absent mouth stays absent, including in Talk for the mouthless cast.
const facialParts=talk=>({
 '-1':[[9,10],[11]],
 0:[[1,2],talk?[4,5]:[4]],
 1:[[3,4],[10]],
 2:[[1,2],[4]],
 3:[[1,2],talk?[6]:[]],
 4:[[3,4],[5]],
 6:[[3,4],[5]],
 7:[talk?[4]:[4,5],[talk?5:6],[3]],
 8:[[2,3],[],[1,4]],
 9:[[2,3],[4]],
 10:[[2,3],talk?[6,7]:[6]],
 11:[[1,2],talk?[8]:[]],
 12:[[2,3],talk?[4,5,6,7,8]:[4,5,6,7]],
 13:[[4,5],talk?[7]:[],[3,6]],
 14:[[1,2],[3],[4]],
 15:[[9,10],[11]],
 16:[[1,2],talk?[4,5]:[4]],
 17:[[3,4],[7]],
 18:[[4,5],[6]],
 19:[[5],[10],[8,9,11]],
 20:[[1,2]],
 22:[[1,2],talk?[3]:[]],
 23:[[19,20]],
 24:[[2,3]],
 25:[[3,4]],
 26:[[6,7],[8]],
 27:[[6,7],talk?[8]:[]],
 28:[[6,7],talk?[8,9]:[8]],
 29:[[4,5]],
 30:[[6,7,8,9]], // Two windows, each with its own crossbar.
 31:[[1,2]],
 32:[[3,4],talk?[6]:[]]
})
const neutral=facialParts(false),speaking=facialParts(true)
// Indices in the approved Bear drawing. Keep the tuft on the head, the
// inner ear with its outline, and the entire continuous strap under the patch.
const bearParts=['ear_left','ear_left','ear_right','ear_right','head','eyes',
 'patch_strap','patch','muzzle','nose','mouth','head']
// Positions are in the approved head drawing's local coordinates. Keep
// islands of artwork together, including highlights, inner lines and tips.
// The primitive numbers count paths and ellipses as in facialParts above.
// 'face' follows the turn, 'near' drops the far cheek in full profile,
// 'behind' sits underneath a complete head. All other details sit above it.
function headDetails(i,talk){
 const out=[]
 const piece=(id,kind,x,y,indices,mode)=>out.push({id,kind,x,y,indices,mode})
 const curls=()=>piece('hair_front','hair',0,-23,[1,2])
 const freckles=(start,left=-32,right=32,y=14)=>{
  piece('freckles_left','freckles',left,y,[start,start+1,start+2],'face')
  piece('freckles_right','freckles',right,y,[start+3,start+4,...(i===15?[start+5]:[])],'near')
 }
 const brows=(start,y)=>{
  piece('brow_left','brow',-14,y,[start],'face')
  piece('brow_right','brow',14,y,[start+1],'near')
 }
 switch(i){
  case -1:
   piece('hair_back','hair',0,-32,[0],'behind')
   piece('nest_bird','head_detail',18,-66,[2,3,4,5,6])
   piece('hair_front','hair',0,-22,[7,8])
   piece('freckles_left','freckles',-30,15,[12,13,14],'face')
   break
  case 0:case 3:{
   const rabbit=i===0,start=rabbit?(talk?6:5):4,x=rabbit?31:40
   piece('nose','nose',0,rabbit?17:18,[3],'face')
   piece('whiskers_left','whiskers',-x,20,[start],'face')
   piece('whiskers_right','whiskers',x,20,[start+1],'face')
   break
  }
  case 1:
   curls()
   piece('flower_clip','head_detail',-42,-43,[11,12])
   freckles(5)
   brows(13,-9)
   piece('mud_left','mark',-29,15,[15,16,17,18],'face')
   piece('mud_right','mark',34,9,[19],'near')
   break
  case 2:piece('mustache','mustache',0,17,[3],'face');break
  case 4:
   piece('hair_front','hair',0,-28,[1,2,11])
   freckles(6)
   break
  case 6:curls();break
  case 7:piece('antenna','head_detail',0,-43,[0,1],'behind');break
  case 8:
   piece('cord_left','head_detail',-10,32,[5,6,7],'face')
   piece('cord_right','head_detail',10,32,[8,9,10],'face')
   break
  case 9:piece('hair_front','hair',0,-25,[1]);break
  case 10:
   piece('eye_spot','mark',-15,-6,[1],'face')
   piece('muzzle','muzzle',0,21,[4],'face')
   piece('nose','nose',0,13,[5],'face')
   break
  case 11:freckles(3);break
  case 12:piece('tuft','hair',0,-41,[0],'behind');break
  case 15:
   piece('hair_front','hair',0,-28,[1,2])
   piece('flower_clip','head_detail',-37,-35,[3,4,5,6,7,8])
   freckles(12,-31,31,20)
   break
  case 16:piece('nose','nose',0,18,[3],'face');break
  case 17:
   piece('hair_front','hair',0,-25,[1])
   piece('cheek_patch','mark',14,10,[2],'near')
   brows(5,-5)
   break
  case 23:piece('petals','head_detail',0,-17,Array.from({length:18},(_,i)=>i),'behind');break
  case 24:piece('lashes','head_detail',0,-44,[0],'behind');break
  case 26:
   piece('tail_fin','head_detail',-38,2,[0,1],'behind')
   piece('top_fin','head_detail',8,-35,[2,3],'behind')
   break
  case 28:
   piece('horn_left','head_detail',-27,-25,[0,1],'behind')
   piece('horn_right','head_detail',27,-25,[2,3],'behind')
   piece('scar','mark',20,-20,[5],'near')
   break
  case 29:piece('ring_back','head_detail',0,5,[0,1],'behind');break
  case 30:
   piece('chimney','head_detail',25,-47,[0],'behind')
   piece('smoke','head_detail',37,-96,[1,2,3],'behind')
   piece('roof','head_detail',0,-45,[5])
   break
  case 32:
   piece('spike_left','head_detail',-28,-34,[0],'behind')
   piece('spike_right','head_detail',13,-33,[1],'behind')
   piece('nostrils','nose',-8,19,[5],'face')
   break
 }
 return out
}
// Reverse hat drawings use the same head attachment and local axis as
// the approved front. Project the adjuster away from the visible side.
function rearMouseHat(resident,quarter,P,E,G){
 const paper='#fff9ea',m=quarter?-9:0
 const cap=(d,color=paper)=>P(d,2.25,color)
 const line=d=>P(d,1.45)
 const band=color=>cap('M-23 -27Q0 -33 22 -27L24 -19Q3 -24 -23 -19Z',color)
 const tab=(y,fill=paper)=>G(P('M-5 -3L5 -3L5 3L-5 3Z',1.5,fill)+line('M2 -2V2'),m,y)
 const peek=color=>quarter?P('M16 -25Q32 -26 34 -22Q33 -20 17 -21Z',2,color):''
 const shell=color=>cap('M-22 -25Q-20 -47 1 -46Q21 -46 22 -25Z',color)
 switch(resident){
  case 37:return cap('M-19 -21L-23 -43L-9 -34L0 -49L9 -34L22 -43L18 -21Z','#ffc83d')
  case 43:return G(peek('#235342')+P('M-23 -17C-25 -47 22 -52 24 -19Q1 -16 -23 -17Z',2.1,paper)+
   line(quarter?'M-4 -40Q-10 -35 -10 -27':'M-4 -40Q0 -35 0 -27')+
   G(P('M-7 -18Q-7 -30 0 -29Q7 -29 7 -18Z',1.85,paper)+P('M-9 -22L9 -22V-17H-9Z',1.7,'#235342'),m,0),-1,0,-4)
  case 45:return band('#539fa9')+tab(-26)
  case 46:return cap('M-15 -22L-21 -39Q0 -47 20 -39L15 -22Z')+
   line(quarter?'M-19 -38L-6 -26L18 -39':'M-19 -38L0 -26L18 -39')
  case 47:return peek(paper)+cap('M-21 -24L-28 -36L0 -47L27 -36L22 -24Z','#476482')+
   P('M-22 -28Q-1 -31 22 -28L21 -22Q0 -25 -21 -22Z',2,'#303c4b')
  case 48:return shell('#db4e32')+band('#db4e32')+E(0,-22,29,4,'#db4e32',2.25)+
   line(quarter?'M-3 -45Q-9 -37 -11 -28M7 -44Q2 -35 1 -29':'M-6 -44L-7 -29M6 -44L7 -29')
  case 51:return peek(paper)+shell('#986046')+band('#986046')+tab(-26,'#d3a168')
  case 54:return shell('#718ea6')+band('#718ea6')+
   P(quarter?'M-15 -24Q-37 -24 -37 -19Q-30 -15 16 -21L13 -26Z':'M-21 -23Q-8 -14 20 -21L18 -26Z',2.1,paper)
  case 57:return peek(paper)+band('#4c86ae')+tab(-26)
  case 60:return cap('M-20 -26L-13 -43L12 -44L21 -26Z','#577d59')+E(0,-24,34,5,paper,2.25)
 }
}

function town(id,dir,talk,{G,P,E,shoe,palmPath,palmFolds,rig,defaults}){
 const v=Math.min(dir,8-dir),side=dir>4?-1:1,back=v>2
 const W='#fff9ea',K='#241d17',f=[0,.707,1,.707,0][v]*side,d=[1,.707,0,-.707,-1][v]
 if(id==='ghost'){
  const pose=rig({...defaults,who:1,dir,act:'Rest'},0,false,true)
  const parts=pose.parts.map(a=>{
   let art=G(a.art,0,0,0,pose.side,1)
   if(a.id==='body'){
    const patch=P('M-10 -12L10 -11L9 11L-9 12Z',1.7,'#bdc7b5')+P('M-6 -15v6M4 -14v6M-6 9v6M5 8v6M-13 1h6M7 0h6',1.5)
    if(v<2)art+=G(patch,40*d+f*22,-123,9)
   }
   return {...a,kind:a.id==='eyes'?'eyes':a.kind,x:a.x*pose.side,art}
  })
  const eyes=parts.find(a=>a.id==='eyes')
  if(talk&&eyes&&!back)parts.push({id:'mouth',kind:'mouth',parent:'body',x:eyes.x,y:eyes.y+20,art:G(P('M-6 0Q0 6 6 0',2.8),eyes.x,eyes.y+20)})
  return parts
 }
 if(isMouse(id)){
  const resident=id==='ballmouse'?undefined:Number(id.slice(1))
  const pose=rig({...defaults,who:3,resident,dir,act:'Rest',tailSource:true},0,false,true)
  const sheet=resident===62
  // Ghost Mouse wears a continuous sheet. Keep the body pivot for the walk cycle.
  const drape=P('M-31 -2C-32 -47 33 -46 31 0Q30 32 35 72L23 65L14 77L4 68L-6 78L-17 68L-30 75Q-25 53 -30 24Z',4,W)+P('M-20 55l-1 8M18 59l-2 -13',1.8)
  const armId=v===1?'left':'right'
  const pivot=pose.parts.find(a=>a.id==='arm_'+armId)
  const turn=v===2?-42:armId==='left'?45:-45
  const parts=[]
  for(const a of pose.parts){
   if(sheet&&/^(head|hat|ear_|arm_|hand_)/.test(a.id))continue
   const offset=sheet&&!/^(leg_|shoe_)/.test(a.id)?12:0
   let art=a.art
   if(back&&a.id==='hat'){
    const rear=rearMouseHat(resident,v===3,P,E,G)
    if(rear)art=G(rear,0,-105)
   }
   if(sheet&&a.id==='body')art=G(drape,0,-105,0,v===2?.93:1,1)
   if(a.id==='nose'&&!resident)art=G(art,0,-2)
   // Rotate the wrist with its arm while retaining the neutral rig pivots.
   if(talk&&!sheet&&(a.id==='arm_'+armId||a.id==='hand_'+armId)){
    art=G(G(art,-pivot.x,-pivot.y),pivot.x,pivot.y,turn)
   }
   if(talk&&sheet&&a.id==='tail')art=G(G(art,-a.x,-a.y),a.x,a.y,back?-10:10)
   // Bisect the existing quadratic exactly, preserving its stroke and transforms.
   if(!sheet&&a.kind==='arm'){
    const curve=art.match(/M0 0 Q([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)/)
    if(!curve)throw Error('Expected a quadratic mouse arm for '+id+' '+a.id)
    const [cx,cy,wx,wy]=curve.slice(1).map(Number)
    const ex=(2*cx+wx)/4,ey=(2*cy+wy)/4
    const radians=talk&&a.id==='arm_'+armId?turn*Math.PI/180:0
    const x=a.x+ex*Math.cos(radians)-ey*Math.sin(radians),y=a.y+ex*Math.sin(radians)+ey*Math.cos(radians)
    const upper=art.replace(curve[0],'M0 0 Q'+[cx/2,cy/2,ex,ey].join(' '))
    const lower=art.replace(curve[0],'M'+ex+' '+ey+' Q'+[(cx+wx)/2,(cy+wy)/2,wx,wy].join(' '))
    parts.push({...a,x:a.x*pose.side,art:G(upper,0,0,0,pose.side,1)})
    parts.push({id:'fore'+a.id,kind:'forearm',parent:a.id,x:x*pose.side,y,art:G(lower,0,0,0,pose.side,1)})
    continue
   }
   const parent=sheet&&a.parent==='head'?'body':a.id==='eyes'&&!sheet?'head':a.kind==='hand'?'fore'+a.parent:a.parent
   parts.push({...a,parent,kind:a.id==='eyes'?'eyes':a.kind,x:a.x*pose.side,y:a.y+offset,art:G(art,0,offset,0,pose.side,1)})
   if(a.id==='nose'&&talk&&!sheet&&!back){
    const x=(v===2?26:v===1?18:0)*pose.side
    parts.push({id:'mouth',kind:'mouth',parent:'head',x,y:-89,art:G(P('M-5 0Q0 6 6 0',2.1),x,-89,0,pose.side,1)})
   }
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
  const waveSide=i>=22||[-1,6,9,10,18,20].includes(i)?1:-1
  const n=name(s),wave=talk&&s===waveSide&&![0,3,7,8,12,17,25,29,31,26,28].includes(i)
  const frog=i===4&&s===1,pony=i===17&&s===-1,dy=i===20?-23:i===24?-21:0
  const shoulder=project(s*(i===28?21:26),0),ey=(wave?-106:pony?-95:frog?-93:-114)+dy
  const elbow=project(s*(wave?65:pony?64:({28:39,31:44,30:41,23:42}[i]??48)),wave?32:pony?18:2)
  const wrist=project(s*(wave?80:pony?85:frog?29:alien?61:({23:44,25:55,28:42,30:44,31:46}[i]??50)),wave?64:pony?48:frog?24:alien?44:9)
  const wy=(wave?-146:pony?-124:frog?-99:i===30?-66:i===25?-79:-86)+dy
  const sx=s*(back?-1:1)*(v===2?.48:width)
  const sleevePath=i===25?'M16 -149Q45 -148 64 -91L42 -83L20 -123':i===29?'M17 -149Q39 -146 55 -103L33 -97L16 -126':i===31?'M21 -149Q39 -144 51 -115L34 -109L25 -125':wave||pony?'M23 -149Q38 -151 56 -129L39 -116L30 -123':'M18 -150Q34 -147 54 -118L36 -109L26 -122'
  const seam=i===31?'<g stroke-dasharray="3 3">'+P('M48 -121L32 -115',1.8)+'</g>':[25,29].includes(i)?'':P(wave||pony?'M51 -134L36 -122':'M50 -123L33 -115',1.8)
  const sleeve=[28,32,23,30].includes(i)?'':G(P(sleevePath,3.7,a.shirt)+(i===13||alien?P(wave?'M51 -134L36 -122':'M50 -123L33 -115',alien?1.8:4,'none',a.trim):seam),shoulder-23*sx,dy,0,sx,1)
  const upperY=-140+dy,upper='M'+shoulder+' '+upperY+'L'+elbow+' '+ey
  const lower='M'+elbow+' '+ey+'L'+wrist+' '+wy
  const outer=i===23?28:i===30?25:12,inner=outer===12?5.8:outer-7,fill=outer===12?W:a.shirt
  // Restore the inner stroke across the forearm's round cap to keep the elbow open.
  const t=Math.min(1,(outer/2+1)/Math.hypot(shoulder-elbow,upperY-ey))
  const join='M'+(elbow+(shoulder-elbow)*t)+' '+(ey+(upperY-ey)*t)+'L'+elbow+' '+ey
  add('arm_'+n,'arm','body',shoulder,upperY,P(upper,outer)+P(upper,inner,'none',fill))
  add('forearm_'+n,'forearm','arm_'+n,elbow,ey,P(lower,outer)+P(join+'L'+wrist+' '+wy,inner,'none',fill))
  const angle=frog&&!f&&!back?105:Math.atan2(ey-wy,elbow-wrist)*180/Math.PI+90
  const grip=i===23?P('M-12 -5L-15 37Q-2 40 15 37L12 -5',3.7,a.shirt)+P('M-13 29Q0 33 13 29M-8 23L-6 17',1.9):hand
  if(sleeve)add('shoulder_'+n,'shoulder','arm_'+n,shoulder,-140+dy,sleeve)
  if(i===20)add('watch_'+n,'accessory','forearm_'+n,wrist,wy,G(P('M-9 -16H9V-1H-9Z',3,W)+P('M-8 -11H8V-6H-8Z',0,'#ffc83d'),wrist,wy,angle))
  if(pony)add('pony','prop','forearm_'+n,wrist,wy,G(a.front,wrist+85*(back?-1:1),0,0,back?-1:1,1))
  else add('hand_'+n,'hand','forearm_'+n,wrist,wy,G(grip,wrist,wy,angle,s*(back?1:-1),1))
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
 // Skeleton's custom frayed shorts follow the neck path in the source art.
 const waist=i===16?a.front.indexOf('<path',1):-1
 const bottoms=dress?'':i===16?a.front.slice(waist):a.pants??shorts
 if(bottoms)add('shorts','shorts','body',0,-80,G(bottoms,0,0,0,width,1))
 // F804. When a profile arm swings clear, the opposite edge of the
 // shirt is exposed. Carry both seams up to the existing collar endpoints.
 const sides=i===27&&v===2?P('M-30 -130L-26 -148M30 -130L26 -148',3.7):''
 let body=G(neck+(a.top??tee+hem)+sides,0,0,0,width,1)+detail
 if(i===10)body+=G(a.front.slice(a.front.indexOf('<clipPath')),0,0,0,width,1)
 if(i===16)body+=a.front.slice(0,waist)
 add('body','body',alien?'saucer':'',0,-80,body)
 if(f)arm(near)
 if(alien){
  add('rim','rim','saucer',0,-82,a.rim)
  // In a rear three-quarter view the far wrist is tucked behind the
  // torso. Keep that hand with its arm and bring only the near grip forward.
  for(const s of v===3?[near]:[-1,1]){
   const at=parts.findIndex(l=>l.id==='hand_'+name(s))
   parts.push(...parts.splice(at,1))
  }
 }
 const [eyeIds,mouthIds=[],marks=[]]=(talk?speaking:neutral)[i]
 // The crown, spotted cap and green brim come after the facial marks
 // in the original vectors. A speaking mouth adds one more shape.
 const hatStart=({9:5,11:talk?9:8,22:talk?4:3})[i]
 const headScale=side*(v===2?.89:1),headAngle=(a.angle||0)*side
 const orient=art=>G(art,f*5,sy,headAngle,headScale,1)
 const eyeScale=v===2?.71:v?.86:1,eyeX=v===2?(i===6?45:30):v?16:0
 function addGlasses(){
  if(!a.glasses||back)return
  const {x,y,lens,arms,art}=a.glasses
  // Turn the lenses with the pupils. Only the near star is visible in profile.
  const centers=v===2?[-25]:[-25,25]
  const projected=c=>eyeX+c*eyeScale
  const drawing=lens?arms[v]+centers.map(c=>G(lens,projected(c),y,0,1.6*eyeScale,1.6)).join(''):G(art,eyeX,0,0,eyeScale,1)
  const dx=headScale*projected(lens&&v===2?centers[0]:x),t=headAngle*Math.PI/180
  add('glasses','glasses','head',f*5+dx*Math.cos(t)-y*Math.sin(t),sy+dx*Math.sin(t)+y*Math.cos(t),orient(drawing))
 }
 function addEars(){
  if(!a.ears)return
  const t=headAngle*Math.PI/180
  for(const [index,[x,y,art]] of a.ears.entries()){
   // Use the same projected joint as the head. Keep both rabbit ears
   // visible, including the inner pink mark during the speaking bend.
   const dx=headScale*x
   add(index?'ear_right':'ear_left','ear','head',f*5+dx*Math.cos(t)-y*Math.sin(t),sy+dx*Math.sin(t)+y*Math.cos(t),orient(art))
  }
 }
 const details=headDetails(i,talk)
 const owners=new Map()
 for(const part of details)for(const j of part.indices)owners.set(j,part.id)
 // The side mouth belongs on the cheek, including the open talking shape.
 // Several drawings have a translated local origin inside a nested group.
 const mouthX={2:27,6:22,10:24,11:23,14:23,15:27,16:15,22:13,28:20,32:19}
 function addDetails(behind){
  for(const {id,kind,x,y,mode} of details){
   if((mode==='behind')!==behind)continue
   const face=mode==='face'||mode==='near'
   if(face&&(back||mode==='near'&&v===2))continue
   const sx=face?eyeScale:1
   let tx=face?(v===2?({2:27,10:24,16:24,32:27}[i]??30):v===1?16:0):0
   // Align the pale eye with its dark spot, and keep the far cheek clear of the silhouette.
   if(v===2&&id==='eye_spot')tx=30
   if(v===1&&id==='freckles_right')tx=i===11?8:12
   if(v===1&&id==='scar')tx=3
   // Hold the far whisker roots on the cheek, even when the muzzle turns.
   if(id==='whiskers_right'&&v)tx=Math.min(tx,(i===0?43:49)-x*sx)
   // The two halves of the planet ring share pivot and animation.
   if(id==='ring_back'){
    add(id,'accessory','head',0,sy,feature(id))
    continue
   }
   const size=i===32?.93:1,t=headAngle*Math.PI/180
   const dx=headScale*size*(x*sx+tx),dy=y*size
   add(id,kind,'head',f*5+dx*Math.cos(t)-dy*Math.sin(t),sy+dx*Math.sin(t)+dy*Math.cos(t),feature(id,tx,sx))
  }
  // The original orbit is painted in two passes in body coordinates.
  if(i===14)add(behind?'stars_back':'stars_front','head_detail','head',0,sy-54,behind?a.under:a.over)
 }
 function feature(kind,tx=0,sx=1){
  if(i===22&&back&&kind==='hat'){
   // The bill is on the far side. Only its edge peeks past the
   // quarter view. Keep the white dome and green snap strap.
   const pine='#205947',quarter=v===3
   const rim=quarter?P('M26 -24Q55 -23 54 -19Q53 -15 25 -17Z',3,pine):''
   const panels=quarter?'M-7 -68Q-20 -52 -18 -35M-7 -68Q13 -58 18 -20':'M-5 -68Q0 -52 0 -35M-5 -68Q-29 -58 -30 -20M-5 -68Q24 -58 29 -18'
   const strap=P('M-14 -16Q-15 -35 -1 -35Q13 -35 13 -16Z',3.2,W)+
    P('M-16 -22Q0 -20 16 -22L16 -14Q0 -12 -16 -14Z',2.9,pine)+P('M-8 -20L-8 -15',1.8)
   return orient(G(rim+E(-5,-69,5,4,W,3,K)+P('M-40 -18C-42 -83 36 -92 39 -18Q-1 -12 -40 -18Z',4.4,W)+
    P(panels,2.3)+G(strap,quarter?-15:0,0),0,7,6))
  }
  let j=-1
  let art=a.head.replace(/<(?:path|ellipse)\b[^>]*\/>/g,shape=>{
   j++
   const role=owners.get(j)||(j>=hatStart?'hat':i===19?bearParts[j]:eyeIds.includes(j)?'eyes':mouthIds.includes(j)?'mouth':i===29&&j===6?'ring':'head')
   if(role!==kind)return ''
   if(!v||(!['eyes','mouth'].includes(role)&&!marks.includes(j)))return shape
   if(back||alien)return ''
   if(v===2&&role==='eyes'&&j===eyeIds[1]&&![7,8,24,30].includes(i))return ''
   if(a.glasses&&role==='eyes')return G(shape,eyeX,0,0,eyeScale,1)
   if(i===30&&role==='eyes'&&j>=8)return G(shape,v===2?14:12,0,0,v===2?.54:.82,1)
   if(role==='mouth'&&v===1&&(i===16||i===22))return G(shape,i===16?9:11,0,0,.86,1)
   if(role==='mouth'&&v===2&&mouthX[i]!=null)return G(shape,mouthX[i],0,0,.71,1)
   if(i===7)return G(shape,v===2?35:15,0,0,v===2?.38:.82,1)
   if(i===31)return G(shape,v===2?30:13,0,0,v===2?.89:.94,1)
   return G(shape,(v===2?(i===12?38:30):16)-(i===26?13:0),0,0,v===2?.71:.86,1)
  })
  if(alien&&v>0&&!back){
   if(kind==='eyes'){
    art+=G(E(0,0,9,15),v===2?34:-3,0,-19)
    if(v===1)art+=G(E(0,0,8,14),32,-1,20)
   }
   if(kind==='mouth')art+=G(talk?P('M-7 -2Q0 0 8 -4Q4 10 -7 -2Z',2,K):P('M-6 0Q0 2 6 -2',3),v===2?29:16,23)
  }
  if(!/<(?:ellipse|path)\b/.test(art))throw Error('Missing '+kind+' artwork for '+id)
  if(tx||sx!==1)art=G(art,tx,0,0,sx,1)
  if(i===31)art=G(art,-11,-7,0,1.13,1.15)
  if(i===32)art=G(art,0,0,0,.93,1)
  if(i===27)art=G(art,0,0,0,1.08,1.08)
  return orient(art)
 }
 if(i===19){
  // Place joints in the neutral art's coordinates, including the same
  // projection the face uses in profile. Talk shares those registrations.
  const joint=(id,kind,x,y)=>add(id,kind,'head',f*5+side*(v===2?.89:1)*x,sy+y,feature(id))
  joint('ear_left','ear',-32,-32)
  joint('ear_right','ear',32,-32)
  add('head','head','body',0,sy+46,feature('head'))
  if(!back)add('eyes','eyes','head',0,sy,feature('eyes'))
  joint('patch_strap','strap',0,-10)
  joint('patch','patch',20,-1)
  if(back)parts.at(-1).hide=true
  else{
   const center=v===2?30:v===1?16:0
   joint('muzzle','muzzle',center,21)
   joint('nose','nose',center,14)
   add('mouth','mouth','head',0,sy+21,feature('mouth'))
  }
 }else{
  const behind=i===0||i===7
  if(behind)addEars()
  addDetails(true)
  add('head','head','body',0,sy+46,feature('head'))
  addDetails(false)
  addGlasses()
  if(!behind)addEars()
  if(hatStart)add('hat','hat','head',f*5+(i===9?-9*side:0),sy+(i===9?-45:i===11?-6:-17),feature('hat'))
  if(!back){
   add('eyes','eyes','head',0,sy,feature('eyes'))
   if(mouthIds.length)add('mouth','mouth','head',0,sy+21,feature('mouth'))
  }
 }
 // Keep the raised near wrist and glove together in front of the petals.
 if(i===20&&talk&&(!f||near===1))for(const id of ['watch_right','hand_right']){
  const at=parts.findIndex(l=>l.id===id)
  parts.push(...parts.splice(at,1))
 }
 if(i===29)add('ring','accessory','head',0,sy,feature('ring'))
 if(i===1)for(const l of parts.filter(l=>l.kind==='foot'))l.art+=G(E(0,0,5,2.5,'#99623f')+E(4,-4,1.6,1.6,'#99623f'),l.x,l.y+10)
 if(i===4&&!back)add('frog','prop','hand_right',project(52,24),-104,G(a.front,project(52,24)-52,0))
 if(i===4&&!back)parts.push(...parts.splice(parts.findIndex(l=>l.id==='hand_right'),1))
 if(a.front&&![1,4,10,16,17].includes(i)&&!back)add('prop','prop',i===2?'shoulder_right':'body',i===2?49:0,i===2?-133:-110,G(a.front,f*12,0,0,side*width,1))
 if([26,27,31,32].includes(i)){
  const slim=i===31||i===32,sx=slim?.83:.81,sy=slim?1.08:1
  for(const l of parts)if(l.id!=='head'&&l.parent!=='head'){
   l.x*=sx;l.y*=sy;l.art=G(l.art,0,0,0,sx,sy)
  }
 }
 return parts
}
const isMouse=id=>id==='ballmouse'||/^r(3[3-9]|[45]\d|6[0-2])$/.test(id)
town.supports=id=>isMouse(id)||['curly','ghost'].includes(id)||(/^r\d+$/.test(id)&&Object.hasOwn(neutral,id.slice(1)))
module.exports=town
