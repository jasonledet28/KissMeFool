// Court cast 545. Pose coordinates are relative to the same floor as the town rigs.
// Local +X points toward the shirt patch and local +Z points out of the chest.
module.exports = function courtPose(id, dir, talk, {G,P,E,shoe,palmPath,palmFolds}) {
 const index=['hoops','pip','nico','ace'].indexOf(id)
 if(index<0 || !Number.isInteger(dir) || dir<0 || dir>7)throw new RangeError('Invalid court pose')
 const pip=index===1,nico=index===2,ace=index===3
 const ink='#241d17',paper='#fff9ea',trim=['#ffc83d','#8fc7b3','#e78965','#af9cc7'][index]
 const scale=[.925,.85,.87,.89][index],bob=[-26,-10,talk?-13:-8,-36][index]
 const v=Math.min(dir,8-dir),sign=dir>4?-1:1,back=v>2,profile=v===2
 const f=[0,.707,1,.707,0][v]*sign,d=[1,.707,0,-.707,-1][v]
 const project=(x,z)=>x*d+z*f
 const lean=nico?project(10,talk?14:22):pip?f*6:0
 const near=sign>0?-1:1
 const parts=[]
 const add=(id,kind,parent,x,y,art)=>parts.push({id,kind,parent,x:x*scale,y:y*scale,art:G(art,0,0,0,scale)})
 const limb=path=>P(path,12.6)+P(path,6.55,'none',paper)
 const name=s=>s===1?'right':'left'
 for(const s of [-near,near]){
  const n=name(s),hip=project(s*20,-2),hipY=bob-75
  const knee=project(s*[24,35,46,22][index],[3,17,24,0][index]),ky=nico?-54:-49
  const ankle=project(s*[23,26,42,24][index],s*8)
  const path='M'+hip+' '+hipY+(index?'L':'Q')+knee+' '+ky+(index?'L':' ')+ankle+' -14'
  add('leg_'+n,'leg','body',hip,hipY,limb(path))
  const view=v===0?1:v===4?3:v
  const flip=f===0?s*d:sign
  add('shoe_'+n,'foot','leg_'+n,ankle,-14,G(shoe(view,s),ankle,0,0,flip*.81,.81))
 }
 function arm(s) {
  const n=name(s),out=talk&&s===-1&&!ace,hip=!index&&s===1
  let [ex,ey,wx,wy]=pip?(out?[60,-119,93,-142]:[61,-119,80,-92]):
   nico?(out?[64,-102,86,-111]:[59,-100,46,-56]):
   ace?(s===1?[55,-92,-22,-112]:[55,-103,-24,-95]):
   hip?[71,-118,43,-95]:out?[57,-118,87,-132]:[55,-118,61,-91]
  const sx=lean+project(s*30,0),sy=bob-144
  ex=project(s*ex,ace?17:nico?19:hip?-18:pip?8:0)
  wx=project(s*wx,ace?42:out?54:nico?26:hip?11:pip?12:5)
  ey+=bob;wy+=bob
  const upper='M'+sx+' '+sy+'L'+ex+' '+ey
  const lower='M'+ex+' '+ey+'L'+wx+' '+wy
  add('arm_'+n,'arm','body',sx,sy,limb(upper))
  // Cover the end cap inside the elbow without drawing a cross seam.
  const len=Math.hypot(sx-ex,sy-ey)||1
  const join='M'+(ex+(sx-ex)*8/len)+' '+(ey+(sy-ey)*8/len)+'L'+ex+' '+ey
  add('forearm_'+n,'forearm','arm_'+n,ex,ey,limb(lower)+P(join,6.55,'none',paper))
  const angle=Math.atan2(ex-wx,wy-ey)*180/Math.PI
  const hand=P(palmPath,2.6,paper)+P(palmFolds,1.5)
  const flip=(profile?sign:(back?1:-1)*s)*(out?-1:1)
  add('hand_'+n,'hand','forearm_'+n,wx,wy,G(hand,wx,wy,angle,flip*1.14,1.14))
 }
 // Folded forearms cross in front of the number. In reverse views both tuck behind the shirt.
 const before=back&&ace?[-near,near]:!ace&&!f?[-1,1]:f?[-near]:[]
 before.forEach(arm)
 const jerseyNumbers=[
  'M-19 -127C-16 -144 6 -137 -3 -123L-18 -104H-1M9 -131L17 -136V-104M10 -104H24',
  'M0 -120C-19 -125 -11 -139 0 -138C14 -138 14 -126 0 -120C-22 -115 -9 -99 0 -101C17 -101 16 -117 0 -120Z',
  'M-22 -132L-13 -138V-102M-21 -102H-6M3 -130C4 -142 28 -141 20 -126L3 -102H23',
  'M-24 -135Q-4 -145 -6 -128Q-6 -122 -17 -121C3 -123 -2 -93 -23 -104M3 -135Q23 -145 21 -128Q21 -122 10 -121C30 -123 25 -93 4 -104'
 ]
 const kneel=lean*.75, jerseyWidth=profile?.69:f?.89:1
 const shorts=P('M-37 -90L-45 -57Q-26 -50 -6 -55L0 -67L5 -54Q28 -50 45 -58L38 -90Z',3.6,ink)+
  P(profile?'M-5 -83L-6 -60':'M-34 -83L-38 -62M34 -83L38 -62',4,'none',paper)
 let shirt=P('M-21 -164Q-32 -159 -37 -147Q-28 -130 -37 -121L-45 -83Q-2 -75 45 -83L37 -121Q28 -130 37 -147Q32 -159 21 -164Z',4.1,trim)+
  P('M-42 -90Q0 -83 42 -90',2)
 if(profile)shirt+=P('M0 -135L-1 -92',2)
 else {
  shirt+=G(P(back?'M-25 -161Q0 -151 25 -161':'M-25 -161Q0 -135 25 -161',2),f*14,0,0,Math.abs(d),1)
  if(!back)shirt+=G(P('M22 -97L34 -98L35 -92L23 -91Z',1.9,paper),f*15,0,0,Math.abs(d),1)
  const small=ace&&!back
  shirt+=G(P(jerseyNumbers[index],4.2),f*(back?-15:15),small?-38:0,0,Math.abs(d)*(small?.84:1),small?.77:1)
 }
 const hy=[-225,-215,-223,-237][index]+bob
 const hx=lean+project(pip?-5:nico?5:0,nico?10:2)
 const neck=P('M'+(hx-10)+' '+(hy+31)+'L'+(lean-9)+' '+(bob-158)+'Q'+lean+' '+(bob-152)+' '+(lean+9)+' '+(bob-158)+'L'+(hx+10)+' '+(hy+31)+'Z',3.5,paper)
 // Shear through the waist rather than tipping the shorts off the hips.
 const tank='<g transform="translate(0 '+bob+') skewX('+(-Math.atan(lean/146)*180/Math.PI)+')">'+G(shirt,0,0,0,jerseyWidth,1)+'</g>'
 add('shorts','shorts','body',kneel*.5,bob-75,G(shorts,kneel*.5,bob,0,jerseyWidth,1))
 add('body','body','',0,bob-75,back?neck+tank:tank+neck)
 for(const s of (ace&&!f?[-1,1]:[-near,near]))if(!before.includes(s))arm(s)
 // Jo's elbow goes behind the jersey but the palm rests on its front.
 if(!index&&v===0)parts.push(...parts.splice(parts.findIndex(a=>a.id==='hand_right'),1))
 let head='',hair='',freckles='',eyes='',mouth=''
 const ears=[]
 if(!f&&!back){
  head=P('M-47 -10Q-50 1 -48 14Q-42 43 -10 48Q35 55 48 15Q50 1 47 -9L38 -44H-39Z',5.5,paper)
  ears.push([-47,P('M-46 -10C-70 -11 -68 15 -47 14',5.5,paper)],[47,P('M47 15C69 17 69 -11 46 -9',5.5,paper)])
 }
 else {
  head=P(profile?'M-51 -22Q-55 32 -12 45Q38 56 48 25Q56 -5 42 -35Z':'M-48 -23C-58 18 -38 47 -6 49Q48 55 51 0L43 -33Z',4.1,paper)
  if(!back){
   const x=profile?-12:-43
   ears.push([x,G(P('M8 -9C-15 -15 -15 17 7 14',4,paper),x,0)])
  }
  if(back)hair+=P('M-50 -18Q-59 31 -27 39Q-10 54 6 43Q35 48 46 21L50 -26Z',3,ink)
 }
 hair+=P('M-50 -18Q-69 -22 -58 -40Q-69 -58 -47 -62Q-48 -84 -26 -78Q-17 -98 1 -85Q19 -99 28 -77Q51 -83 49 -62Q69 -56 59 -39Q71 -22 49 -14Q22 -22 -50 -18Z',3.6,ink)
 let band=P('M-55 -36Q-2 -45 54 -34L54 -17Q-8 -26 -54 -16Z',4.4,paper)+P('M-52 -28Q-3 -36 52 -26',2.5)
 if(!back&&(!profile||sign<0)){
  const patch=G(P('M-10 -9L9 -7L8 12L-11 10Z',2.25,trim)+P('M-7 2L-3 5L5 -2',2),0,0,0,sign,1)
  band+=G(patch,profile?40:f?(sign>0?44:1):30,-29,0,f&&sign>0?.73:1,1)
 }
 hair+=P('M-52 -49Q-50 -59 -39 -56M-33 -65Q-27 -78 -16 -70M-5 -73Q9 -82 16 -69M24 -62Q36 -67 39 -57',2.8,'none','#65574a')
 if(back||profile)band+=G(P('M0 0Q-26 2 -38 17L-20 17L-22 34Q-2 25 0 0Z',3,paper)+P('M-7 -4L6 -6L9 8L-5 10Z',2.8,trim),profile?-48:f?-40:-7,-29)
 if(!back){
  hair+=P(profile?'M-48 -16Q-45 16 -32 9Q-22 11 -20 -11Q-10 2 -3 -15Q18 -3 30 -14L45 -17Z':'M-49 -16Q-43 1 -34 -11Q-23 -5 -14 -18Q-3 -5 7 -17Q21 -4 32 -15Q44 -3 48 -17Z',2.3,ink)
  for(const s of profile?[-1]:[-1,1]){
   const eye=profile?33:f?19+s*15:s*17
   eyes+=E(eye,5,5,8,ink)
   if(!(f&&s===1))for(const [x,y] of [[28,17],[35,14],[33,21]])freckles+=E((profile?48:f?20:0)+s*x,y,1.5,1.6,ink)
  }
  mouth=G(talk?P('M-9 25Q-1 31 13 22Q3 36 -9 25Z',3,ink):P('M-4 26Q2 27 12 24',3.6),profile?36:f?18:0,0,0,profile?.65:1,1)
 }
 const tilt=[talk?-2:1,pip?-6:0,talk?7:10,talk?-9:-2][index]*(back?-1:1)
 const orient=art=>G(art,hx,hy,tilt,sign*[1.015,.97,1.03,.96][index],1)
 add('head','head','body',hx,hy+40,orient(head))
 add('hair','hair','head',hx,hy-20,orient(hair))
 if(freckles)add('freckles','freckles','head',hx+sign*(profile?16:f?-11:0),hy+17,orient(freckles))
 for(const [x,art] of ears)add(x<0?'ear_left':'ear_right','ear','head',hx+sign*x,hy+2,orient(art))
 add('hat','hat','head',hx,hy-27,orient(band))
 if(eyes)add('eyes','eyes','head',hx,hy+5,orient(eyes))
 if(mouth)add('mouth','mouth','head',hx,hy+25,orient(mouth))
 return parts
}
