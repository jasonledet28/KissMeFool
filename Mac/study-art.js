// The cast study shares the live ink rig's drawing helpers and shoe master.
// Levels are discrete drawing decisions. Keep the pose, eyes and scale fixed.
const studyNames=['Mountain','Ghost','TV','Cap Bird','Basketball Mouse','Curly Boy','Cap Boy','Flower Cloud Girl','House Head','Planet Head']
const studyDefaults=[1,2,2,2,2,2,2,2,2,2]
// Retain the positional API used by the live rig. All levels use its master.
function studyPalm(_round,filled){
 const art=globalThis.castArt?.svg('Hands/Open',filled?1.6:0)
 if(art)return filled?G(art,0,0,0,.73):art
 return filled?G(P(palmPath+'Z',1.6,black),0,0,0,.73):P(palmPath,3.4,white)+P(palmFolds,2)
}
function studyArt(index,level,model=null){
 const shape=d=>P(d,4.4,white),solid=d=>P(d,2.5,black)
 // Fixed ink contours keep the eyes steady across detail levels.
 const dots=(y,d)=>
  G(P('M-0.4 -3.85 C1.9 -4.12 3.65 -2.46 3.78 -0.32 C4.04 2.18 2.33 3.88 0.29 3.79 C-2.24 3.86 -3.67 2.47 -3.8 0.12 C-3.98 -1.82 -2.5 -3.48 -0.4 -3.85Z',0,black),-d,y)+
  G(P('M0.18 -3.7 C2.48 -3.64 3.92 -2.2 3.76 0.29 C3.58 2.54 2.18 4.01 -0.24 3.78 C-2.59 3.58 -3.96 1.75 -3.76 -0.46 C-3.51 -2.72 -2.08 -3.92 0.18 -3.7Z',0,black),d,y)
 const eyes=(y,d=8)=>E(-d,y,3.2,6.7)+E(d,y,3.2,6.7)
 const layer=(id,s)=>model?((model[id]=s),''):'<g id="'+id+'">'+s+'</g>'
 const both=fn=>[-1,1].map(j=>G(fn(j),0,0,0,j,1)).join('')
 const hatch=d=>level===1?P(d,1.55):''
 const seam=d=>level<=2?P(d,2.7):''
 const mark=d=>level<=3?P(d,3.5):''
 const plus=d=>level<=4?P(d,3.8):''
 if(index<5){
  const who=[0,1,4,2,3][index],dir=[1,7,1,2,0][index]
  const r=rig({...defaults,act:'Idle',who,dir,ink:level===1?100:0},.08)
  const parts=r.parts.map(a=>{
   let art=a.art
   if(a.id.startsWith('shoe_'))return layer(a.id,art)
   if(index===0){
    if(level>=3&&a.id==='cloud_2'||level>=4&&a.id==='pine'||level>=5&&a.id==='second_peak')return ''
    if(level>=2)art=art.replace(/<path [^>]*stroke-width="1\.[^>]*\/>/g,'')
   }
   if(index===1){
    if(level>=2&&a.id==='body')art=art.replace(/<path [^>]*stroke-width="0"\/>/g,'')
    if(level>=3&&a.id==='crown')art=art.replace(/<ellipse [^>]+\/>/g,'')
    if(level>=4&&a.id==='body')art=art.replace(/<path d="M-44 -23[^>]+\/>/g,'')
    if(level>=5&&a.id==='crown')return ''
   }
   if(index===2&&a.id==='body'){
    if(level>=3)art=art.replace(/<path d="M0 -20L[^>]+\/>/g,'')
    if(level>=4)art=art.replace(/<path d="M-18 -102[^>]+\/>/g,'')
    if(level>=5)art=art.replace(/<path d="M-53 -70[^>]+\/>/g,'')
   }
   if(index===3&&a.id==='cap'){
    if(level>=3)art=art.replace(/<path d="M-2 -43[^>]+\/>/g,'')
    if(level>=4)art=art.replace(/<ellipse [^>]+\/>/g,'')
    if(level>=5)return ''
   }
   if(index===4){
    if(level>=3&&a.id==='body')art=art.replace(/<path d="M-22 -9[^>]+\/>/g,'')
    if(level>=4&&a.id==='tail')art=art.replace(/M0 0C-51[^"]+/, 'M0 0Q-36 1 -32 -34')
    if(level>=5&&a.id==='body')art=art.replace(/<path d="M-13 -30[^>]+\/>/g,'')
   }
   return layer(a.id,art)
  }).join('')
  const ink=G(parts,0,0,0,r.side,1).replaceAll(blue,white).replaceAll(gold,index===1?white:black).replace(/#(?:8f826e|bbaa95|948678)/g,black)
  return ink+(level===1?G(P(['M-35 -49l4 -8M-30 -55l3 -6','M-34 -45l3 -12 M-29 -49l1 -4','M-39 -75l6 -6 M-38 -68l4 -4','M-13 -112l6 -2M-12 -107l4 -1','M-31 -98q7 -8 14 -3 M24 -101q6 -7 13 -2'][index],1.8),0,[ -107,-109,-114,-41,-31][index]):'')
 }
 const kit=partSets[partFamily(index)]
 const n=index-5,spread=[14,13,14,15,15][n],scale=[.76,.72,.74,.76,.76][n],hip=[-82,-63,-84,-78,-76][n]
 let art=model?'':both(j=>layer(j<0?'leg_left':'leg_right',P('M'+spread+' '+hip+'V-22',8.5)+P('M'+spread+' '+hip+'V-22',2.7,'none',white))+layer(j<0?'shoe_left':'shoe_right',G(kit.foot(1,j),spread,0,0,scale)))
 const arm=(line,x,y,sleeve='')=>{
  if(model){
   model.relaxed={x,y,art:P(line,13)+P(line,5,'none',white)+(sleeve?shape(sleeve):'')}
   return ''
  }
  return both(j=>{
  const side=j<0?'left':'right'
  const limb=P(line,level<=3?13:4.8)+(level<=3?P(line,5,'none',white):'')
  const hand=kit.palm()
  return layer('arm_'+side,limb+G(hand,x,y,0,-1,1)+(level<=3&&sleeve?shape(sleeve):''))
  })
 }
 if(n===0){
  art+=arm('M21 -165 Q36 -144 39 -111',39,-111,'M17 -183 Q32 -185 41 -151L22 -146Z')
  let shirt=shape('M-8 -207V-184Q-25 -180 -23 -154L-22 -129H23L24 -163Q25 -181 8 -184L8 -207Z')
  if(level<=3)shirt+=P('M-21 -169H21M-22 -154H22 M-23 -139H23',6)+(model?'':both(()=>P('M27 -169l7 -2M27 -156l11 -3',4)))
  shirt+=both(()=>level<5?P('M13 -181L14 -128',level<=3?10:4)+(level<=3?P('M13 -181L14 -128',4,'none',white):''):'')
  art+=layer('body',shirt+shape('M-23 -131Q0 -128 24 -131L29 -82H2L0 -101L-2 -82H-30Z')+mark('M-29 -91L-3 -90M3 -91L28 -92')+seam('M-7 -182Q0 -178 7 -182 M-24 -114Q-14 -115 -13 -129 M23 -114Q15 -114 13 -129')+both(()=>level<=2?E(14,-130,3.6,3.6,white,2.8):'')+hatch('M-11 -100l3 -5M-6 -102l1 -2 M23 -87l2 -1'))
  let hair=solid('M-17 -201 Q-35 -195 -40 -209 C-51 -207 -59 -219 -54 -228 C-65 -233 -62 -249 -52 -252 C-56 -262 -47 -272 -37 -270 C-36 -282 -24 -288 -14 -281 C-9 -293 8 -293 14 -283 C23 -290 35 -283 36 -274 C47 -278 57 -267 54 -257 C66 -254 67 -239 58 -233 C65 -223 56 -212 46 -213 Q39 -198 17 -201Z')
  const curl=d=>P(d,2.05,'none',white)
  if(level<=3)hair+=curl('M-10 -263 C-10 -273 3 -274 3 -266 C3 -260 -3 -263 1 -270 C5 -277 15 -273 14 -266 C17 -271 23 -268 21 -263 M-50 -245 Q-49 -253 -41 -254 M-46 -245 Q-46 -249 -43 -249')
  if(level<=2)hair+=curl('M-31 -249 C-37 -255 -31 -262 -25 -259 Q-25 -264 -20 -263 M-30 -253 Q-31 -256 -28 -256 M38 -254 Q43 -259 46 -252 C54 -254 55 -244 48 -243 M36 -226 Q37 -232 44 -232')
  if(level===1)hair+=curl('M-19 -266 Q-20 -272 -15 -275 M-15 -265 Q-16 -271 -11 -274 M-34 -270 l-1 -.6 M-30 -272 l-1.6 -1.3 M-26 -274 l-1 -2 M-43 -220 Q-49 -225 -44 -230 M-43 -225 l1 -1 M16 -251 Q12 -257 20 -258 M46 -238 l1.3 .2 M35 -231 Q36 -234 40 -235')
  if(model)model.hair=hair
  art+=layer('head',hair+shape('M-22 -225C-37 -242 -43 -207 -22 -211Q-18 -191 0 -191Q19 -192 22 -211C42 -208 38 -239 22 -225L21 -243 Q10 -239 4 -249Q-7 -238 -21 -243Z')+layer('face',dots(-222,9))+seam('M-31 -222l4 4 M31 -222l-4 4'))
 }else if(n===1){
  art+=arm('M16 -136 Q31 -114 35 -84',35,-84)
  art+=layer('body',solid('M-23 -86H23L22 -62H3L0 -71L-3 -62H-22Z')+shape('M-7 -155L-7 -141Q-27 -137 -35 -102L-25 -98L-26 -78 Q-2 -73 26 -79L24 -98 L35 -103Q27 -136 7 -141 V-155Z')+plus('M-25 -98L-23 -115 M24 -98L21 -114')+mark('M-9 -140Q0 -134 9 -140')+seam('M-33 -108l8 3M33 -108l-8 3')+hatch('M-19 -84l3 -6M16 -122l3 6'))
  if(model)model.frontShirt=solid('M-23 -86H23L22 -62H3L0 -71L-3 -62H-22Z')+shape('M-7 -155V-141 Q-24 -138 -26 -78 Q-2 -73 26 -79 Q24 -138 7 -141V-155Z')+mark('M-9 -140Q0 -134 9 -140')+hatch('M-19 -84l3 -6 M16 -122l3 6')
  art+=layer('head',E(0,-168,27,28,white,4.5)+layer('face',dots(-163,9)))
  art+=layer('cap',G(shape('M-33 0Q-34 -43 1 -44Q35 -44 33 0Z')+(level<=3?E(0,-45,4,3,white,3):'')+plus('M-2 -43 Q8 -33 6 -3')+seam('M-4 -43 Q-19 -37 -20 -4')+P('M-33 -2 Q85 -17 60 -4 Q54 0 -30 4Z',4,level<5?black:white),-1,-181,-8,.96))
 }else if(n===2){
  art+=arm('M16 -166Q39 -137 48 -102',48,-102,'M12 -169Q31 -163 49 -116L35 -109L16 -135Z')
  art+=layer('body',shape('M-12 -172Q-26 -149 -39 -85Q-21 -78 0 -83Q19 -86 38 -84Q22 -145 12 -172Z')+seam('M-36 -92Q-20 -86 0 -90Q20 -93 35 -91')+hatch('M-24 -99l3 -7M-19 -99l2 -3 M26 -96l-2 -5'))
  if(level<5)art+=layer('flower',Array.from({length:5},(_,i)=>G(E(0,-10,7,9),0,-125,i*72)).join('')+E(0,-125,4,4,white))
  art+=layer('head',shape('M-47 -181C-79 -187 -64 -219 -47 -220 Q-42 -244 -21 -236 C-12 -262 20 -254 22 -236 Q49 -243 49 -219 C71 -217 73 -179 46 -180 Q34 -156 12 -168 Q-10 -157 -25 -169 Q-41 -161 -47 -181Z')+layer('face',eyes(-205,10))+hatch('M-49 -198l4 -5M-45 -196l2 -2 M45 -193l3 -4 M-24 -177l4 -2'))
 }else if(n===3){
  art+=arm('M21 -145Q45 -119 46 -95',46,-95,'M18 -158 Q38 -154 49 -110 Q43 -104 32 -106 L21 -119Z')
  art+=layer('body',shape('M-20 -165Q-32 -141 -35 -90 L-32 -78 Q0 -74 32 -78L35 -88 Q32 -139 18 -165Z')+plus('M-22 -155Q0 -132 22 -155')+mark('M-33 -89Q0 -85 33 -89')+seam('M-14 -153l-3 4M-7 -152l-2 6M0 -153v8M7 -152l2 6M14 -153l3 4 M-24 -87v8M-12 -86v8M0 -86v8M12 -86v8M24 -87v8')+hatch('M-22 -104l4 -9 M22 -120l2 6'))
  art+=layer('head',shape('M17 -225V-248H29V-213Z')+(level<=3?shape('M14 -254H32V-246H14Z'):'')+shape('M-39 -157L-40 -210L0 -246L41 -210L40 -156Z')+P('M-47 -206L0 -249L47 -207',8)+P('M-27 -199H-9V-179H-27Z M9 -199H27V-179H9Z',4)+plus('M-18 -199V-179M18 -199V-179 M-27 -189H-9M9 -189H27')+hatch('M-31 -166l4 -5 M21 -164l3 -5 M-5 -223l4 -6'))
  if(level<=4)art+=layer('smoke',shape('M21 -257Q16 -271 27 -272 Q30 -287 43 -283 C62 -302 79 -275 59 -273 Q53 -263 39 -266L27 -257Z'))
 }else{
  art+=arm('M21 -143 Q46 -129 51 -94',51,-94,'M21 -156 Q43 -147 55 -115 L37 -109L19 -130Z')
  art+=layer('body',shape('M-18 -157 Q-39 -140 -40 -79 Q0 -71 40 -79 Q38 -137 17 -157Z')+layer('star',solid('M0 -136L5 -124L18 -123L8 -114L10 -101L0 -108L-12 -101L-8 -114L-18 -123L-5 -124Z'))+seam('M-38 -86 Q0 -79 38 -86 ' + (model?'':'M-50 -122l13 5 M51 -122l-12 5'))+hatch('M-29 -94l2 -6 M31 -100l-2 -4'))
  // Both edges follow the same tilted orbit. Hide the rear band under the head.
  const orbit=ink=>G(ink,0,-194,-17)
  const band=level===5?black:white
  art+=layer('ring_back',orbit(P('M-88 0 A88 20 0 0 1 88 0 H71 A71 11 0 0 0 -71 0Z',0,band)+P('M-88 0 A88 20 0 0 1 88 0 M71 0 A71 11 0 0 0 -71 0',4.2)))
  art+=layer('head',E(0,-199,55,53,white,4.6)+layer('face',eyes(-208,11))+hatch('M-38 -226l5 -6 M-33 -226l2 -3 M25 -161l6 -5M39 -224l-3 -5')+mark('M-46 -196l3 -7'))
  art+=layer('ring',orbit(P('M-88 0 A88 20 0 0 0 88 0 H71 A71 11 0 0 1 -71 0Z',0,band)+P('M-88 0 A88 20 0 0 0 88 0 M71 0 A71 11 0 0 1 -71 0',4.2)))
 }
 return art
}

// Live rigs use the approved level-one drawings and short hands. Cache neutral art only.
const inkModels=new Map()
function inkModel(i){
 if(!inkModels.has(i)){
  const model={}
  studyArt(i,1,model)
  inkModels.set(i,model)
 }
 return inkModels.get(i)
}

// Directional masters. Head and garment shapes use the same neck and hip
// pivots as the front drawing. The rig mirrors the finished stack for left.
function castTurn(n,v){
 const fill=d=>P(d,4.25,white),solid=d=>P(d,2.6,black),seam=d=>P(d,2.7),glint=d=>P(d,2.05,'none',white)
 const profile=v===2,rear=v>=3
 const out={}
 if(n===0){
  if(profile){
   out.hair=solid('M-10 -199Q-23 -193 -31 -205C-48 -201 -56 -216 -51 -226C-65 -231 -62 -251 -51 -254Q-54 -274 -35 -272C-31 -288 -17 -291 -7 -284Q6 -298 21 -283Q41 -287 42 -268C56 -263 51 -243 36 -241L19 -232L1 -205Z')
    +glint('M-25 -260Q-26 -267 -19 -266Q-16 -275 -8 -269C5 -277 7 -262 1 -265C-4 -270 13 -280 18 -268Q24 -272 26 -266 M-33 -256Q-35 -265 -29 -268M-29 -256Q-30 -262 -26 -264 M-51 -242Q-51 -250 -42 -249 M-46 -241Q-46 -245 -42 -245 M-38 -220Q-44 -224 -40 -229 M-34 -222l-1 -2 M29 -257q6 -6 10 0')
   out.head=fill('M-7 -211Q-17 -210 -18 -219C-20 -230 -10 -233 -5 -224L-4 -239Q6 -235 13 -247Q20 -239 32 -243Q35 -233 34 -224Q34 -219 39 -216Q42 -212 34 -210Q31 -189 14 -191Q1 -192 -7 -211Z')+seam('M-13 -221l3 4')
   out.body=fill('M-8 -202L-9 -184Q-22 -179 -20 -154L-18 -127L18 -128Q23 -155 17 -171Q15 -179 7 -184L8 -203Z')
    +P('M-17 -169Q-1 -166 16 -170 M-17 -153Q0 -151 18 -154 M-16 -139Q0 -136 17 -139',5)
    +P('M-16 -131Q-16 -170 -5 -181Q9 -183 13 -131',8.4)+P('M-16 -131Q-16 -170 -5 -181Q9 -183 13 -131',3,'none',white)
    +fill('M-19 -131Q0 -128 18 -132Q18 -106 21 -83Q3 -79 -21 -83Q-24 -111 -19 -131Z')
    +seam('M-20 -92Q0 -89 20 -92M13 -129Q12 -116 3 -114M-2 -127L-3 -97M-14 -103l3 -6M-10 -104l1 -2')+E(13,-130,3.4,3.4,white,2.5)
  }else if(v===1){
   out.head=fill('M-12 -224C-24 -239 -34 -211 -13 -210Q-10 -191 10 -191Q32 -191 33 -215L31 -242Q20 -238 13 -249Q6 -239 -9 -242Z')+seam('M-21 -222l4 4')
  }else if(rear){
   out.body=fill('M-8 -208V-184Q-25 -177 -23 -153L-22 -129H23L24 -163Q24 -181 8 -184V-208Z')
    +P('M-21 -169H21M-21 -154H22M-21 -139H22',5)+P('M-14 -180L14 -130 M14 -180L-14 -130',9)+P('M-14 -180L14 -130 M14 -180L-14 -130',3.5,'none',white)
    +fill('M-23 -131Q0 -128 24 -131L29 -82H2L0 -99L-2 -82H-30Z')+seam('M-27 -91H-3M3 -91H27M6 -120H19V-111L13 -108L6 -111Z')
  }
 }else if(n===1){
  if(profile){
   out.head=fill('M-19 -180Q-21 -198 5 -195Q28 -195 27 -167Q28 -164 31 -162Q33 -159 27 -158Q22 -141 8 -141Q-5 -140 -13 -155C-29 -154 -26 -174 -15 -166Z')+seam('M-19 -163l3 3')
   out.body=solid('M-19 -82H17L18 -62H-18Z')+fill('M-7 -154L-8 -141Q-22 -136 -21 -79Q-5 -74 21 -79Q23 -127 7 -141V-155Z')+seam('M-19 -86Q-1 -82 19 -86M11 -93l3 -6')
   out.cap=fill('M-29 -179C-33 -235 29 -242 29 -183Z')+seam('M-26 -183Q-16 -211 1 -222M1 -222Q13 -205 10 -184')+E(1,-223,3.8,3.5,white,3)+solid('M-30 -182Q19 -187 54 -186Q65 -185 55 -181Q26 -178 -29 -176Z')
  }else if(rear){
   out.cap=fill('M-33 -181Q-34 -225 1 -225Q35 -225 33 -181H12Q10 -199 -1 -198Q-12 -196 -12 -181Z')+E(0,-226,4,3.5,white,3)+seam('M0 -222V-200M-30 -187H-13M13 -187H30')+solid('M-15 -185H15V-180H-15Z')+(v===3?solid('M26 -188L51 -192Q57 -189 29 -182Z'):'')
  }
 }else if(n===2&&profile){
  out.head=fill('M-31 -178C-57 -181 -62 -209 -42 -219Q-43 -240 -22 -237C-14 -260 14 -252 18 -236Q40 -241 39 -218C61 -209 54 -181 33 -181Q22 -156 1 -168Q-20 -159 -31 -178Z')+seam('M-37 -199l4 -5M-32 -198l2 -3M-15 -177l3 -2')
  out.body=fill('M-10 -172Q-20 -142 -31 -85Q-7 -79 29 -85Q21 -141 9 -172Z')+seam('M-28 -93Q-6 -87 26 -93M-19 -102l2 -5')
 }else if(n===3&&v!==0&&v!==4){
  const windowInk=P('M-11 -201H11V-179H-11Z',3.9,white)+seam('M0 -200V-179M-10 -190H10')
  if(profile){
   out.head=fill('M-34 -157V-213H34V-157Z')+fill('M-39 -211L-36 -247H36L40 -211Z')+P('M-39 -211H40',6)+seam('M-30 -229l3 -6M-25 -229l2 -3M-26 -168l4 -5')
    +fill('M-19 -236V-249H-8V-236Z')+fill('M-22 -254H-5V-247H-22Z')+G(windowInk,12,0)
   out.smokeX=-34
  }else{
   out.head=fill('M-44 -157V-210L-19 -246H15L44 -210V-157Z')+fill('M-47 -210L-22 -248H17L-10 -210Z')+P('M-10 -210V-158M-13 -208L16 -248L47 -208',5)+fill('M-27 -228V-249H-16V-228Z')+fill('M-30 -254H-13V-247H-30Z')+G(windowInk,-27,0,0,.76,1)
    +(rear?'':G(windowInk,4,0,0,.76,1)+G(windowInk,30,0,0,.76,1))
   out.smokeX=-42
  }
 }
 return out
}
