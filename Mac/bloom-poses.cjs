// Original Cast Review 520 paths in sole-relative coordinates. Keep the
// registration of the painted layers independent from their trimmed bounds.
module.exports=function bloom(dir,talk,{P,E,G,palmPath,palmFolds,shoe}){
 const parts=[],scale=1.24,ink='#261e19',milk='#fff8e9',gold='#efbc45'
 const v=Math.min(dir,8-dir),sign=dir>4?-1:1,back=v>2,profile=v===2,quarter=v===1||v===3
 const time=talk?1.38:2.7,sway=Math.sin(time*2.65),bob=-2*sway,tilt=.015*sway
 const deg=180/Math.PI
 const width=quarter?.88:1
 let art=''
 const path=(d,c,w=4.6)=>art+=P(d,w?(c?w*.75:Math.max(1,w*.63)):0,c||'none',ink)
 const dot=(x,y,a,b,c=ink,w=0)=>art+=E(x,y,a,b,c,w*.75,ink)
 function flower(x,y,k){
  const previous=take()
    path('M0 -8C5 -25 20 -15 11 -4C30 -1 18 15 8 8C9 24 -8 22 -6 9C-21 18 -26 0 -12 -3C-22 -17 -5 -21 0 -8Z',milk,3.4);
  dot(0,0,5.5,5.5,gold,2.8)
  art=previous+G(take(),x,y,0,k)
 }
 function take(){const drawing=art;art='';return drawing}
 function add(id,kind,parent,x,y,drawing,upper=true){
  const px=upper?x*Math.cos(tilt)-y*Math.sin(tilt):x
  const py=upper?bob+x*Math.sin(tilt)+y*Math.cos(tilt):y
  parts.push({id,kind,parent,x:px*scale,y:py*scale,art:G(upper?G(drawing,0,bob,tilt*deg):drawing,0,0,0,scale)})
 }
 function bag(){
    path('M-19 21L-11 14L28 13L33 23L19 34L-16 32Z','#91603f',4);
    path('M-7 30Q-10 1 3 0Q19 -2 23 28',null,3.5);
  const rear=take()
    path('M-10 8Q-10 -28 -9 -48C-8 -73 10 -72 11 -49Q13 -29 10 8Z','#e7a34c',4.3);
    path('M-7 -52Q-5 -60 0 -61M-6 -47Q-1 -45 6 -52Q3 -44 -6 -47M-6 -34Q-1 -32 7 -39Q4 -31 -6 -34M-6 -21Q2 -20 7 -26Q3 -18 -6 -21','#fff1ba',1.4);
    path('M7 -42L8 -40M-6 -27L-5 -28M6 -15L7 -14',null,1.8);
  art=rear+G(take(),14,24,.31*deg)
    path('M-6 28C-4 18 -25 18 -19 10Q-24 1 -14 2Q-10 -5 -5 7Q-1 -2 5 4Q11 2 10 10Q18 17 5 24L4 30Z','#86a05a',3.4);
    path('M-1 25L-11 10M-4 19L3 10',null,1.9);
    path('M-19 21L-8 23L-3 20L7 23L18 20L23 22L33 20L29 70L17 75L-17 72Z','#e1ad71',4.6);
    path('M19 22L32 20L29 70L17 74L20 60Z','#b3794d',2.5);
    path('M25 30L24 60L28 68M19 70L24 60M-14 67L6 69M-15 29L-9 30',null,1.8);
    path('M-10 28Q-16 -1 0 -2Q15 -1 11 28',null,4.5);
    flower(0,48,.69);
  return take()
 }
 const near=sign
 for(const side of [-near,near]){
  const n=side>0?'right':'left',s=back?-side:side
  const x=profile?side*sign*9:s*21*width,y=-13
  const leg='M'+((profile?side*sign*9:s*20*width))+' '+(-93+bob)+'Q'+((profile?side*sign*9:s*20*width))+' '+(-51+bob*.4)+' '+x+' '+y
  add('leg_'+n,'leg','body',(profile?side*sign*9:s*20*width),-93+bob,P(leg,12.6,'none',ink)+P(leg,6.55,'none',milk),false)
  const boot=shoe(profile?2:back?3:1,1).replace(/stroke-width="([.0-9]+)"/g,(m,w)=>w<=1.15?m:'stroke-width="'+(w*(w>3?.75:.63))+'"')
  add('shoe_'+n,'foot','leg_'+n,x,y,G(boot,x,0,0,.68*(profile?sign:s),.68),false)
 }
 function arm(side){
  const carrying=side===1,n=carrying?'right':'left',s=back?-side:side
  const x=profile?(carrying?-12:15)*sign:s*43*width,y=profile?-151:-152
  const a=profile?(carrying?.4:.12):carrying?-.69:-.46
  const flip=profile?sign:s
  const pose=p=>G(G(p,0,0,a*deg),x,y,0,flip,1)
  const wx=x-flip*51*Math.sin(a),wy=y+51*Math.cos(a)
  const joint='arm_'+n
  path('M-6 0L-6 31H6L6 0',milk,3.5)
  add(joint,'arm','body',x,y,pose(take()))
  path('M-6 24L-6 55H6L6 24',milk,3.5)
  add('forearm_'+n,'forearm',joint,x-flip*26*Math.sin(a),y+26*Math.cos(a),pose(take()))
  if(profile){
      path('M-12 2Q-11 -14 3 -11Q16 -8 13 19L12 45Q0 50 -11 44Z',milk,4.6);
      path('M-11 36Q0 41 12 37',null,2.6);
  }else{
        path('M-11 7Q-10 -11 2 -10Q14 -9 15 13L13 44Q3 48 -12 44Q-15 29 -11 7Z',milk,0);
        path('M5 -9Q14 -7 15 13L13 44Q3 48 -12 44Q-15 29 -11 10',null,4.7);
      path('M-12 36Q0 40 13 36M-10 27l6 3',null,2.4);
  }
  add('shoulder_'+n,'shoulder',joint,x,y,pose(take()))
  if(carrying){
   add('prop_right','prop','hand_right',wx,wy,G(bag(),wx+6*s,wy+9,0,s,1))
   const grip=P('M-10 -5Q-9.5 -7 -6 -8L-2 -11Q2 -13 4 -9Q12 -10 10 -3Q13 0 10 4Q11 11 2 10L-4 9Q-9 8 -10 5',3.4,milk,ink)
   add('hand_right','hand','forearm_'+n,wx,wy,pose(G(grip,0,62,90)))
  }else{
   const palm=P(palmPath,2.85,milk,ink)+P(palmFolds,1.197,'none',ink)
   add('hand_left','hand','forearm_'+n,wx,wy,pose(G(palm,0,51,-.2*deg,back?1.15:-1.15,1.1)))
  }
 }
 if(back||profile||quarter)arm(-near)
 if(back&&!quarter)arm(near)
 if(profile){
    path('M-49 -86Q-45 -66 -32 -77Q-23 -62 -11 -74Q2 -63 14 -73Q26 -62 35 -76Q45 -68 50 -89Z',milk,4);
    path('M-20 -170Q-39 -157 -37 -135Q-38 -109 -52 -86Q-10 -76 53 -86Q43 -111 41 -139Q37 -169 15 -173Z',milk,5.4);
    path('M5 -163Q25 -136 35 -153M25 -93l5 -8M33 -94l2 -4',null,3);
 }else{
  path('M-61 -87Q-57 -67 -42 -76Q-35 -63 -20 -74Q-12 -61 0 -72Q14 -62 23 -75Q37 -63 43 -77Q60 -68 60 -89Z',milk,4);
  path('M-22 -172Q-44 -169 -48 -141Q-54 -113 -68 -86Q-13 -72 68 -86Q53 -112 46 -143Q41 -168 22 -172Z',milk,5.4);
  path('M-55 -92l7 -12m-2 14l3 -5M49 -106l4 8',null,1.8);
  if(back){
    path('M-28 -166Q0 -140 28 -166M-38 -120Q0 -112 40 -120',null,3);
    path('M0 -118L-11 -127Q-20 -115 -12 -108L0 -116L12 -108Q19 -118 12 -127Z',ink,2);
    path('M0 -115L-9 -97M1 -116L13 -102',null,4);
  }else{
    path('M-33 -165Q-28 -128 0 -149Q27 -127 34 -165',milk,3.5);
    for(const y of [-132,-115,-98])dot(0,y,3.3,3.3);
  }
 }
 add('body','body','',0,-92,G(take(),0,0,0,profile?sign:width,1))
 if(!back&&!quarter&&!profile)arm(-near)
 if(!back||quarter)arm(near)
 const hx=profile?sign*7:quarter?sign*6:0
 const angle=.055*sway+(talk?.045*Math.sin(time*14):0),sx=profile?sign:quarter?.94:1
 const head=p=>G(p,hx,-198,angle*deg,sx,1)
 function feature(id,kind,x,y){
  add(id,kind,'head',hx+sx*x*Math.cos(angle)-y*Math.sin(angle),
   -198+sx*x*Math.sin(angle)+y*Math.cos(angle),head(take()))
 }
 if(profile){
    path('M-51 -28C-72 -38 -70 -56 -57 -60C-58 -79 -34 -87 -24 -77C-5 -83 5 -60 -4 -45Z',milk,5);
    path('M-56 -51q3 -13 17 -14M-44 -46l7 -8',null,2.4);
    feature('bun','bun',-32,-47)
    path('M-38 -9Q-34 -54 12 -46Q45 -44 44 -12C47 25 32 42 6 39Q-32 39 -38 -9Z',milk,4.8);
    add('head','head','body',hx,-163,head(take()))
    path('M-12 12Q-29 28 -39 12Q-58 11 -51 -10Q-63 -23 -48 -36Q-52 -49 -30 -51Q-20 -69 -3 -59Q17 -70 27 -52Q48 -52 44 -34Q34 -19 19 -30Q8 -18 -3 -26Z',milk,5);
    feature('hair','hair',-8,-26)
    flower(-32,-46,1.1)
    feature('flower','flower',-32,-46)
    path('M-5 0L24 -5',null,4);
    dot(33,-3,15,18.5,milk,4.4);
    path('M23 3l4 -5',null,2.5)
    feature('glasses','glasses',33,-3)
    // The near ear sits in front of the glasses arm in profile.
    path('M-5 -5C-18 -12 -22 11 -6 10',milk,4);
    dot(-10,13,5.6,6.5,gold,3)
    feature(sign>0?'ear_left':'ear_right','ear',-6,2)
 }else{
  path('M-29 -39C-49 -54 -35 -75 -23 -74C-17 -95 9 -91 15 -80C34 -85 44 -66 35 -54Q43 -40 26 -33Z',milk,5);
  path('M-26 -64Q-15 -80 -2 -73M5 -65Q19 -75 25 -64M-13 -57l7 -6',null,2.3);
  feature('bun','bun',0,-48)
  path('M-50 -6Q-65 -17 -52 -31Q-53 -49 -35 -49Q-28 -64 -12 -56Q1 -69 16 -56Q33 -63 40 -46Q60 -42 54 -24Q65 -6 47 1L22 22H-30Z',milk,5);
  if(back){
    path('M-51 -13Q-60 13 -39 14Q-28 33 -12 23Q0 36 14 24Q33 32 39 12Q59 11 52 -13',milk);
    path('M-36 -13q-5 11 6 15M-20 6q8 9 15 3M29 -29q11 4 9 15',null,2.2);
  }else{
    feature('hair','hair',0,-23)
    // Complete the cheeks so hiding either ear leaves a closed face.
    path('M-45 -8Q-45 0 -41 9C-28 52 32 48 42 8Q44 0 42 -8Q34 -26 14 -30Q3 -23 -12 -30Q-21 -18 -41 -16Z',milk,4.5);
  }
  add('head','head','body',hx,-163,head(take()))
  flower(back?33:-33,-49,1.12)
  feature('flower','flower',back?33:-33,-49)
  for(const side of [-1,1]){
   // The open edge covers the cheek stroke. From behind, the hair
   // conceals each ear except for its gold earring.
   if(!back){
    if(side<0){
     path('M-47 -8L-39 -8L-38 9L-43 9Z',milk,0)
     path('M-45 -8Q-62 -11 -51 6L-41 9',milk,4.5)
    }else{
     path('M40 -8L45 -8L45 8L39 8Z',milk,0)
     path('M42 8Q59 4 50 -9L42 -8',milk,4.5)
    }
   }
   dot(side*48,10,5.6,6.5,gold,3)
   feature((back?-side:side)<0?'ear_left':'ear_right','ear',side*(back?48:43),back?10:0)
  }
  if(!back){
   for(const side of [-1,1]){
    const x=side*21+(quarter?sign*9:0)
      dot(x,-1,18.5,18.5,milk,4.2);
      path('M'+(x-12)+' 5l4 -5',null,1.6);
   }
   const shift=quarter?sign*9:0
   path('M-49 -5l'+(8+shift)+' 2M49 -6l'+(-9+shift)+' 2',null,3.4)
   art+=G(P('M-3 -3Q0 -6 3 -3',2.14,'none',ink),shift,0)
   feature('glasses','glasses',shift,-3)
  }
 }
 if(!back){
  if(profile)dot(36,-3,3.8,7.6)
  else for(const s of [-1,1])dot(s*21+(quarter?sign*11:0),-1,4.2,8.1)
  add('eyes','eyes','head',hx,-199,head(take()))
  if(profile)path(talk?'M29 22q4 2 8 -1q-3 8 -8 1Z':'M29 22q4 2 8 -1',talk?ink:null,2.5)
  else path(talk?'M-8 22Q0 26 9 20Q1 34 -8 22Z':'M-6 22Q0 28 7 21',talk?ink:null,talk?2.7:2.8)
  add('mouth','mouth','head',hx,-176,head(G(take(),quarter?sign*12:0,0)))
 }
 return parts
}
