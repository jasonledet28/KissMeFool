// Local art coordinates follow the 200px cast sheets, measured from the sole line.
module.exports=function storyPose(id,dir,talk,{G,P,E,shoe,palmPath,palmFolds,gripPath,gripFolds}){
 if(id==='artist')return require('./artist-poses.cjs')(dir,talk,{G,P,E,shoe,palmPath,palmFolds,gripPath,gripFolds})
 if(id==='bloom')return require('./bloom-poses.cjs')(dir,talk,{G,P,E,shoe,palmPath,palmFolds})
 const v=Math.min(dir,8-dir),sign=dir>4?-1:1,rear=v>2,side=v===2
 const f=[0,.707,1,.707,0][v]*sign,d=[1,.707,0,-.707,-1][v]
 const project=(x,z)=>x*d+z*f
 const W='#fff9ea',K='#241d17',Y='#ffc43b',R='#e06848',T='#74b5ab',B='#283f54',A='#c98e54',blue='#adcfe1',gray='#cbc7c0'
 const parts=[],scale=1.44
 function add(id,kind,parent,x,y,art){parts.push({id,kind,parent,x:x*scale,y:y*scale,art:G(art,0,0,0,scale)})}
 const is=(...ids)=>ids.includes(id)
 const bloom=id==='bloom',king=id==='king',cop=id==='cop',gus=id==='gus',skate=id==='skater',mail=id==='mail',dance=id==='dance',curator=id==='curator',spritz=id==='spritz'
 const suit=is('pizza','buyer','surveyor'),visor=id==='surveyor'
 const dy=skate?6:king?-2:mail?-14:id==='kid'?7:0
 const tw=[1,.91,.73,.91,1][v],bw=king?1.47:gus?1.16:dance?.88:1
 const near=-sign,name=s=>s>0?'right':'left'
 const line=(p,w=3,c='none',ink=K)=>P(p,w,c,ink)
 const limb=p=>P(p,10.7)+P(p,5.4,'none',W)
 const both=cb=>[-1,1].map(cb).join('')
 const flower=(x,y,r)=>G(Array.from({length:6},(_,i)=>G(E(0,-8,4.2,6,W,1.9),0,0,i*60)).join('')+E(0,0,4.5,4.5,Y,1.8),x,y,0,r)
 const star=P('M0 -8L3 -4L8 -3L6 3L0 7L-6 3L-8 -3L-3 -4Z',1.6,Y)+E(0,0,1.8,1.8)
 if(king){
  const tail='M26 -44Q59 -18 66 -57Q72 -83 86 -77'
  add('tail','body','body',project(26,-18),-40,G(P(tail,10)+P(tail,6,'none','#eb9581')+P('M43 -34L43 -42M56 -36L53 -44M68 -48L62 -52M72 -63L66 -65M78 -71L74 -77',1),0,0,0,side?sign:Math.sign(d),1))
 }
 for(const s of [-near,near]){
  const n=name(s),x=project(s*(suit?19:king?25:gus?22:17),s*7),h=project(s*(king?24:16),0),y=-65+dy
  let leg='M'+h+' '+y+'L'+x+' -10'

  add('leg_'+n,'leg','body',h,y,cop||gus?P(leg,13)+P(leg,7,'none',cop?B:'#494541'):limb(leg))
  let boot=shoe(v===0?1:v===4?3:v,s)
  if(suit)boot=P('M-14 -20H12L13 -15Q32 -14 35 -2Q14 2 -14 -1Z',3,K)+P('M-10 -6Q9 -3 31 -6M6 -16L12 -12M15 -14L20 -11',2,'none',W)
  if(king)boot=P('M-14 -31H12V-21Q39 -18 39 -2H-14Z',4,W)+P('M-14 -8H35M12 -15L17 -15',2)+E(0,-18,6,6,Y,1.6)+P('M-3 -18Q0 -13 3 -18M-2 -20h.2m3 0h.2',1.2)
  add('shoe_'+n,'foot','leg_'+n,x,-10,G(boot,x,0,0,(f?sign:s*d)*(bloom?.55:king?.68:skate||suit?.77:.63),bloom?.53:king?.76:suit?.79:skate?.63:.59))
 }
 const shirt=({pizza:'#464342',buyer:'#df7957',surveyor:'#332e2c',king:'#94acd2',gus:T,cop:blue})[id]||W
 function arm(s){
  const n=name(s),hip=s<0&&is('pizza','buyer','kid','skater','spritz'),ear=dance&&s<0,bag=bloom&&s>0,board=skate&&s>0,tool=gus&&s>0
  const gesture=talk&&!is('gus','king','skater')&&s===(cop?-1:1)&&!ear
  const sx=project(s*29*bw,0),sy=-123+dy
  let [a,b,c,e,z]=gesture?(dance?[53,-98,68,-128,32]:is('kid','pizza')?[55,-94,76,-121,44]:[55,-92,78,-114,44]):hip?[60,-96,36,-76,-14]:ear?[68,-109,52,-141,2]:board?[48,-121,68,-123,12]:tool?[48,-96,56,-87,22]:gus?[48,-93,55,-63,6]:bag?[42,-93,49,-85,23]:bloom?[45,-99,64,-88,15]:king?[58,-105,65,-82,18]:dance?[39,-105,42,-73,8]:[49*bw,-96,52*bw,-73,6]
  const ex=project(s*a,z*.42),ey=b+dy,wx=project(s*c,z),wy=e+dy
  const upper='M'+sx+' '+sy+'L'+ex+' '+ey,lower='M'+ex+' '+ey+'L'+wx+' '+wy
  const outer=king?21:10.7,inner=king?15:5.4,fill=king?'#9b644a':W
  // Bridge the lower stroke's round cap with the same fill as the upper arm.
  const t=Math.min(1,(outer/2+1)/Math.hypot(sx-ex,sy-ey))
  const join='M'+(ex+(sx-ex)*t)+' '+(ey+(sy-ey)*t)+'L'+ex+' '+ey+'L'+wx+' '+wy
  add('arm_'+n,'arm','body',sx,sy,P(upper,outer)+P(upper,inner,'none',fill))
  add('forearm_'+n,'forearm','arm_'+n,ex,ey,P(lower,outer)+P(join,inner,'none',fill))
  const ang=tool?-26:Math.atan2(sx-ex,ey-sy)*180/Math.PI
  const sleeve=G(P('M-11 0Q-9 -13 2 -11Q12 -11 12 0L12 22H-11Z',3.5,shirt)+(is('king','kid','spritz')?'':P('M-11 17H12',1.5))+(king?P('M-2 1Q2 2 0 5T2 9',2.3,'none',W):'')+(is('kid','spritz')?P('M-9 5H10',6,'none',gray):''),sx,sy,ang,king?1.28:1,tool?1.55:gus?2.43:board?1.48:bloom?1.42:.9)
  add('shoulder_'+n,'shoulder','arm_'+n,sx,sy,sleeve)
  const grip=G(P(palmPath,3,king?'#9b644a':W)+P(palmFolds,1.5),wx,wy,Math.atan2(ex-wx,wy-ey)*180/Math.PI,(rear?s:-s)*.82,.82)
  let overlay=''
  if(id==='pizza'&&s>0)overlay=G(E(0,0,8,8,Y,2)+E(0,0,5,5,W)+P('M0 -3V0H3',1.5),wx+(ex-wx)*.31,wy+(ey-wy)*.31)

  let prop=''
  if(board)prop=G(P('M-15 5Q-15 -10 0 -10T15 5V91Q15 107 0 107T-15 91Z',3,K)+P('M-14 6Q-14 -8 0 -8T14 6V90Q14 105 0 105T-14 90Z',2,'none',W)+P('M-14 15H14M-14 81H14',5,'none',W)+both(j=>G(P('M12 8H20V22H12ZM12 74H20V88H12Z',2,Y),0,0,0,j,1))+P('M2 33H12L0 47H6L-9 62L-3 49H-9Z',0,Y),0,0,0,1,1.11)
  if(bag)prop=P('M-17 16Q0 -24 16 16',3)+P('M-13 19Q-26 -8 -12 0Q-6 -17 2 -4L8 16Z',2,'#85a25f')+G(E(0,0,8,29,A,2)+P('M-5 -16Q0 -12 6 -16M-6 -6Q0 -2 7 -6M-7 5Q0 9 7 5',1.5),13,-2,18)+P('M-17 15H21L18 55H-16Z',3,A)+flower(0,35,.74)
  if(tool)prop=P('M-6 5Q9 65 -22 37L-35 19',6)+P('M-6 5Q9 65 -22 37L-35 19',3,'none','#9a8779')+G(P('M-14 -22H17V-2H5V12H-7V-2H-14Z',3,'#393736')+P('M17 -19H36V-6H17Z',3,W)+P('M35 -20V-4',4,'none','#f58b9e')+P('M-9 -17H4M-9 -12H1M22 -18V-7M27 -18V-7',1.8,'none',W)+E(9,-14,4,4,'#fa829d'),0,0,-8)
  if(dance&&s>0){
   const flip=d<0?-1:1,tx=((side?18*sign:44*flip)-wx)*flip,ty=-150-wy
   const cord=gesture?'M0 0C31 55 51 -22 ':'M0 0C44 9 41 -58 '
   prop=P(cord+tx+' '+ty,2.5)
   overlay=G(P('M-9 -7H9V4H-9Z',3,W)+P('M-5 -4V1M0 -4V1M5 -4V1',1.5),wx,wy,Math.atan2(ex-wx,wy-ey)*180/Math.PI)
  }
  // Dee's plug sits on the palm. The cable passes behind it.
  if(prop)add((dance?'cord_':'prop_')+n,'prop','hand_'+n,wx,wy,G(prop,wx,wy,0,d<0?-1:1,1))
  if(dance&&side&&s>0){
   // Meet the new earcup at its lower rim, keeping the wrist pivot
   // and both handles of the original loop through speech.
   const wire=(gesture?'M0 0C31 55 51 -22 ':'M0 0C44 9 41 -58 ')+(-wx)+' '+(-150-wy)
   const lead=parts.at(-1)
   lead.cuts=[{...lead,art:G(G(P(wire,2.5),wx,wy),0,0,0,scale)}]
  }
  add('hand_'+n,'hand','forearm_'+n,wx,wy,board?G(P(palmPath,3,W)+P(palmFolds,1.5),wx,wy,0,.82,.82):grip)
  if(overlay)add('prop_'+n,'prop','hand_'+n,wx,wy,overlay)
 }
 arm(-near)
 if(!f)arm(near)
 if(!king&&!curator&&!bloom){
  let shorts=P('M-32 -74L-36 -48Q-17 -42 -4 -46L0 -52L5 -46Q25 -43 36 -49L32 -74Z',3,K)
  if(suit||skate)shorts+=P('M-32 -51L-15 -50M15 -50L32 -51',1.6,'none',W)
  if(cop||gus)shorts=P('M-34 -72L-33 -55Q0 -49 33 -55L34 -72Z',3,cop?B:'#494541')
  add('shorts','shorts','body',0,-65+dy,G(shorts,0,dy,0,tw*bw,1))
 }
 let body=''
 if(king)body=E(0,-73,39,45,'#f7e5ca',2.4)+P('M-18 -44Q-16 -37 -11 -34M16 -41Q23 -44 25 -51',1)
 body+=king?P('M-26 -133Q-33 -126 -41 -79Q-4 -54 39 -78Q35 -116 23 -135Z',2.7,shirt):P('M-27 -131Q-36 -120 -36 -60Q0 -55 36 -60Q36 -122 26 -131Z',4,shirt)+P('M-32 -65Q0 -61 32 -65',1.5)
 if(is('kid','spritz'))for(let y=-119;y<-65;y+=14)body+=P('M-31 '+y+'q30 4 62 0',6,'none',gray)
 if(curator||bloom){
  body=P('M-24 -132L-49 -58Q0 -51 49 -58L25 -133Z',4,W)+P('M-43 -64Q0 -58 43 -64',1.5)
  if(curator)for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)body+=G(E(0,0,4,3,(i+j)%3?B:R)+E(0,0,1.4,1.4,W),j*(19+i*3)+(i%2?2:-2),-103+13*i,28)
  if(bloom)body+=P('M-47 -58Q-39 -47 -32 -55Q-24 -46 -16 -54Q-8 -45 0 -54Q8 -45 16 -54Q24 -46 32 -55Q39 -47 47 -58',2,W)
 }
 if(king)for(let y=-127;y<-75;y+=17)for(let x=-26;x<30;x+=14)body+=G(P('M-2 4Q2 3 0 0T2 -4',2.3,'none',W),x+(y%2)*2,y)
 let decor=''
 if(suit)decor=P('M-20 -135L0 -80L20 -135Z',2,W)+P('M-7 -131L0 -121L-6 -104L0 -82L6 -104L1 -121L7 -131Z',2,visor?K:id==='buyer'?Y:R)+P('M-19 -131L-25 -113L-18 -109L-25 -104L0 -80L25 -104L18 -109L25 -113L19 -131M0 -80V-60',2)+E(0,-72,2.6,2.6,id==='pizza'?W:K)
 if(id==='pizza')decor+=P('M-26 -78L-13 -75M-26 -74L-17 -72',1.7,'none',W)
 if(id==='buyer')decor+=P('M14 -94L21 -103L24 -99L28 -101V-94Z',1.5,W)+P('M12 -93L31 -95',2)
 if(king)decor=P('M-20 -137L-22 -122L-14 -119L-16 -115L-12 -104L15 -126L10 -128L13 -135',2)
 if(visor){
  const straps='M-23 -131V-63M23 -131V-63M-30 -77H30'
  body+=P(straps,12)+P(straps,8,'none',Y)+P('M-34 -81H34V-73H-34Z',2,K)+P('M-26 -104H-20M20 -104H26',1.6,'none',W)
  decor=P('M-18 -134L0 -84L18 -134Z',2,W)+P('M-6 -131L0 -120L-6 -107L0 -85L6 -107L1 -120L6 -131Z',2,K)+P('M-15 -114L0 -126L15 -114',2)
 }
 if(mail)decor=P('M-14 -139L-10 -122L0 -133L10 -122L14 -139ZM0 -133V-82',1.6,W)+E(-4,-110,1.4,1.4)+E(-4,-97,1.4,1.4)+E(-4,-84,1.4,1.4)+E(-4,-71,1.4,1.4)
 if(mail)decor+=P('M-27 -133L24 -73',7)+P('M-27 -133L24 -73',3.6,'none',A)+G(P('M-19 -17H20V14H-19ZM-19 -3Q0 3 20 -3',3,A)+P('M-4 -5H4V4H-4Z',1.5,Y)+P('M-15 10h4m3 0h4m3 0h4m3 0h4',1.2),25,-75,-8)
 if(mail&&rear)body+=P('M32 -130L-28 -76',7)+P('M32 -130L-28 -76',3.6,'none',A)
 if(mail&&side)body+=G(P('M-3 -129L3 -84',7)+P('M-3 -129L3 -84',3.6,'none',A)+P('M-14 -99H16V-70H-14ZM-14 -88H16',3,A)+P('M-4 -91H4V-82H-4Z',1.5,Y),0,0)

 if(bloom)decor=P('M-28 -132Q-23 -102 0 -116Q23 -102 28 -132',2,W)+[-105,-92,-79].map(y=>E(0,y,2.4,2.4)).join('')
 if(curator)decor=P('M-25 -128Q-18 -101 26 -116L23 -128Z',3,R)
 if(skate)decor=G(P('M-24 -23Q-3 -25 24 -22L23 24L-14 25L-14 11L-24 10Z',0,'#e487a2'),0,-95,4,.8)+both(s=>G(P('M-8 -3H8V3H-8Z',0,'#efd7aa'),s*12,-116,s*7))+E(1,-97,13,13,Y)+P('M-6 -96Q1 -87 8 -96',1.7)+both(s=>E(1+s*4,-100,1.5,2))
 if(spritz){
  decor=G(P('M-31 -92L-18 -94L-12 -55L-23 -53ZM18 -94L31 -92L23 -53L12 -55Z',3,W)+P('M-24 -60Q0 -58 24 -60L25 -46L37 -4Q-3 2 -37 -3L-25 -46Z',3,W)+both(j=>E(18*j,-54,2.5,2.5))+[[-7,-18,R],[22,-41,Y],[5,-39,T]].map(([x,y,c])=>E(x,y,4,4,c)+E(x-5,y-5,2,2,c)+E(x+6,y-3,1.6,2,c)).join(''),0,-56,0,.78)
  if(rear)body+=P('M-33 -100Q0 -87 33 -100M-9 -97L0 -90L9 -97M0 -90L-6 -77M0 -90L7 -83',2)
 }
 if(cop||gus)decor=P('M-17 -128L0 -111L17 -128M0 -111V-65',2)+P('M7 -98H24V-85H7Z',2,gus?W:blue)+(cop?G(star,-15,-91):'')
 if(cop||gus)body+=P('M-35 -61H35',10)+(!rear&&!side?G(gus?star:P('M-6 -66H6V-56H-6Z',2,Y)+P('M-3 -63H3V-59H-3Z',0,K),14*f,gus?-61:0):'')
 if(gus)decor+=P('M10 -91H21',1.5)
 if(cop)decor+=P('M7 -98L15 -92L24 -98',2)+E(-1,-100,1.6,1.6)+E(-1,-90,1.6,1.6)
 if(dance)decor=both(s=>G(P('M0 0C-19 -7 -8 -24 0 -16C10 -24 17 -6 0 0L2 5Z',1.7,'#ac324d')+E(-4,-21,3,6,'#478456',1.4)+E(3,-22,3,6,'#478456',1.4)+E(-3,-11,1,2)+E(3,-11,1,2),s*11,-86+s*3,s*13))
  +both(s=>G(P('M14 -124Q8 -111 8 -96',5)+P('M14 -124Q8 -111 8 -96',2.3,'none',W)+E(8,-96,2,3,W,1.6),0,0,0,s,1))
 if(!rear&&!side)body+=G(decor,14*f,0,0,Math.abs(d),1)
 add('body','body','',0,-77+dy,G(body,0,dy,0,tw*bw,1))
 if(f)arm(near)
 if((gus&&!rear)||skate)parts.push(...parts.splice(parts.findIndex(l=>l.id==='prop_right'),2))
 const hy=({curator:-161,bloom:-160,king:-179,skater:-145,gus:-158,cop:-151,spritz:-154,dance:-164,kid:-159,mail:-180,surveyor:-173})[id]||-168
 const rx=({curator:45,bloom:35,skater:39,gus:51,dance:35,kid:45,mail:37})[id]||43
 const ry=({bloom:38,gus:43,dance:40,kid:45,mail:34})[id]||41
 const skin=gus?'#f2829d':W
 const center=side?(spritz?19:rx-10):v===1?19:0
 const visible=v<2,angle=v===1?.8:1
 const ear=E(0,0,8,10,skin,3.5)+P('M-3 2Q-2 -5 3 -1',1.5)+(is('mail','bloom','curator')?E(-2,9,4.5,5,Y,2):'')
 const ears=[]
 const hair=is('buyer','pizza','curator','dance','skater','kid')
 let head='',eyes='',mouth='',hat='',headwear='',glasses=''
 const beforeHead=[],afterHead=[]
 const detail=(id,art,x,y,kind=id)=>afterHead.push({id,art,x,y,kind})
 if(curator)beforeHead.push({id:'hair_back',kind:'hair',x:0,y:-12,art:P('M-52 4C-63 -76 46 -74 54 -16Q55 14 69 23Q54 47 32 36L-36 36Q-57 43 -69 23Q-54 19 -52 4Z',3,K)})
 if(bloom)head+=E(0,-40,31,23,W,3)+E(0,-27,42,22,W,3)
 if(!is('buyer','kid','dance')&&!gus&&!cop&&!spritz&&!king&&!side){
  for(const j of v===1?[1]:v===3?[-1]:[-1,1]){
   const x=j*(rx+(skate||id==='pizza'?2:0))
   ears.push({side:j,x,y:5,art:G(ear,x,5,0,j,1),behind:true})
  }
 }
 if(id!=='pizza')head+=E(0,0,rx,ry,skin,4)
 if(gus)head=P('M-48 0Q-53 -39 -11 -40Q38 -54 47 -21Q57 -5 42 14Q41 36 19 40Q-6 55 -21 42Q-36 44 -42 26Q-56 18 -48 0Z',4,skin)
 if(id==='pizza')head+=P('M-46 -6Q-46 -42 0 -42Q46 -42 46 -5L40 24Q35 46 0 42Q-37 40 -42 26Z',4,W)
 if(!rear&&!side&&!gus&&!cop&&!king&&!spritz)head+=G(P('M-36 -4Q-36 26 -5 36Q-39 31 -36 -4Z',0,'#e7d8bf'),0,0,0,rx/40,ry/40)

 if(spritz){
  head=P('M-34 -40H34V30Q0 37 -34 30Z',4,W)+P('M-34 -36H34V-29Q25 -21 19 -30Q11 -38 4 -25Q1 -21 -1 -28Q-9 -36 -16 -28Q-25 -20 -34 -28Z',2,R)+P('M-37 -37H37V-42H-37ZM-37 28H37V33H-37Z',3,W)+P('M-27 -42Q-24 -56 0 -56T27 -42Z',3,T)+(!rear?P('M-31 -25L-25 -24L-24 25L-31 25Z',0,'#e7d8bf'):P('M-16 -5H16V17H-16Z',1.5,W)+P('M-12 -1V13M-9 -1V13M-5 -1V13M-2 -1V13M3 -1V13M6 -1V13M10 -1V13M12 -1V13',1.7))+G(E(21,8,3,3,Y)+E(16,4,1,1,R)+E(25,3,1,1,T),side?-15:0,0)
  detail('nozzle',P('M-11 -55V-71H11V-55Z',3,Y)+(!rear?E(0,-64,4,4)+E(1,-65,1.4,1.4,W):''),0,-55)
 }
 if(cop){
  head=P('M-46 -27H46L37 30Q0 40 -37 30Z',4,W)+E(0,-28,50,10,W,3)+E(0,-27,42,6,'#8f5735')+P('M-30 -27Q-24 -30 -15 -30',1.5,'none',W)
  detail('steam',P('M-33 -45Q-38 -51 -32 -56M-19 -45Q-11 -50 -20 -58Q-24 -61 -20 -67',3,'none',W),-25,-45)
 }
 if(hair){
  let locks=G(id==='buyer'?P('M-40 -11Q-45 -41 -21 -44Q-26 -65 -2 -54Q45 -61 38 -26L32 -8L29 -23Q4 -15 -28 -30Z',4,K)+P('M-32 -34Q-24 -39 -10 -33T22 -33M-4 -45Q9 -40 24 -45',1.6,'none','#897064'):P('M-45 -2Q-55 -32 -38 -43Q-46 -59 -22 -52Q14 -65 27 -54Q52 -46 43 -2Q29 -7 24 -23Q0 -13 -28 -19Z',4,K)+P('M-28 -36Q-1 -49 14 -44M-10 -35Q6 -40 17 -37',1.6,'none','#897064'),0,0,0,rx/43,1)
  if(!rear&&!side){
   if(skate)locks+=G(P('M-49 -12Q-52 -37 -28 -41L44 -38Q55 -31 47 1L38 -12Q30 -1 15 -9L20 -17Q3 -6 -18 -9L-14 -16Q-22 -8 -37 -7L-36 -15L-46 0Z',2,K),0,0,0,.8)
   if(id==='kid')locks+=G(P('M-48 -1Q-61 -25 -28 -32L44 -29L50 -7L42 -1L38 -16Q26 -4 15 -9L20 -17Q-9 -6 -24 -11L-20 -16L-40 -9Z',2,K),0,0,0,.91)
  }
  if(rear||side)locks+=side?P('M-37 -24Q-57 23 -18 37L2 -26Z',3,K):E(0,-4,rx+1,ry,K,3)
  detail('hair',locks,0,-21)
 }
 if(bloom)head+=P('M-39 -4Q-55 -14 -41 -27Q-46 -40 -27 -41Q-14 -59 3 -47Q20 -53 28 -39Q45 -37 43 -24Q54 -11 39 2Q33 -17 12 -16Q-2 -22 -7 -15Q-15 -10 -31 -12Z',3,W)+(rear?E(0,-12,43,33,W,3):'')+G(flower(0,0,1.2),d<0?34:-30,-32)
 if(!rear&&!king){
  const ey=bloom?2:cop||visor||mail||id==='pizza'?0:3
  let face=''
  const position=art=>G(art,center,0,0,side?.72:angle,1)
  for(const j of side?[0]:[-1,1]){
   const x=j*(gus?18:cop?12:curator?18:spritz?8:mail||visor?14:11)
   if(is('mail','bloom','surveyor','gus'))glasses+=E(x*(gus||mail||visor?1:1.24),ey,gus?15:bloom?14:11,gus?15:bloom?14:11,W,2.6)
   if(curator)glasses+=G(P('M3 1Q11 -4 26 -3L62 -14L43 9Q39 23 21 20Q6 20 3 1Z',3.8,W),side?-19:0,0,0,j||1,1)
   eyes+=E(x,ey,gus?4:cop?5:3.5,gus?4.5:cop?8:5.4)
   if(gus){
    if(!talk)eyes+=G(P('M-13 1Q-11 -13 0 -14Q11 -14 13 -2Z',2.3,W)+P('M-14 1L14 -2',3),x,3)
    face+=P('M'+(x-7)+' 21q7 3 11 0',1.4)
   }
   if(is('pizza','buyer'))detail(j>0?'brow_right':'brow_left',position(G(P('M-7 -8L6 -10',2.6),x,0,j*(id==='buyer'?-23:17))),center+x*angle,-9,'brow')
   if(dance&&j===-1)detail('brow_left',position(P('M-18 -6L-8 -7',2)),center-13*angle,-6,'brow')
   if(id==='kid')face+=E(x*2,11,1.6,1.6)+E(x*2.6,10,1.6,1.6)
  }
  if(is('mail','bloom','surveyor','gus','curator'))glasses+=side?P('M-11 2L-36 -2',2.5):P('M-4 1H4',2.4)
  if(!side&&(mail||visor||gus))glasses+=P(gus?'M-47 -4L-33 1M33 1L47 -4':'M-37 -6L-25 -4M25 -4L37 -6',2)
  if(id==='pizza')face+=G(P('M0 19Q-12 6 -27 24Q-17 31 0 23Q18 33 28 21Q11 9 0 19Z',2.7,K),0,0,0,.83)
  if(id==='buyer')face+=G(P('M-24 23Q-10 11 0 20Q10 11 24 23Q10 29 0 23Q-10 29 -24 23Z',2.2,K),0,0,0,.86)
  if(cop)face+=G(P('M-22 2Q-13 -10 0 -2Q13 -10 22 2Q13 10 0 5Q-12 10 -22 2Z',1,K),0,16,0,.9,1)
  mouth=cop&&!talk?'':G(talk?P('M-7 0Q0 3 8 -1Q2 11 -7 0Z',2,K):P(is('buyer','pizza')?'M-6 0L6 1':gus||skate?'M-6 2Q-1 -3 6 0':'M-6 0Q0 2 7 -1',2.2),0,cop?25:is('pizza','buyer')?29:bloom?20:18)
  // Keep glasses, freckles, blush and mustaches fixed when changing expressions.
  if(glasses)glasses=position(glasses)
  if(face&&gus)head+=position(face)
  else if(face)detail(id==='kid'?'freckles':'mustache',position(face),center,id==='kid'?12:17)
  eyes=position(eyes)
  if(mouth)mouth=position(mouth)
 }
 if((side||v===1||v===3)&&!is('spritz','cop','gus','king','dance','buyer','kid')){
  const x=v===1?-rx+5:v===3?rx-6:-3
  ears.push({side:Math.sign(x),x,y:4,art:G(ear,x,4)})
 }
 const patch=(art,y)=>visible?G(art,center,y,0,angle,1):''
 if(mail)hat=G(P('M-39 -28C-62 -64 57 -62 38 -28Z',4,'#668f8c')+P('M-36 -29H43Q47 -21 13 -22H-32Z',3,K)+patch(P('M-9 -9h4q2 3 4 0h3q2 3 4 0h3v4q-3 2 0 4v3q-3 2 0 4v3h-4q-2 -3 -4 0h-3q-2 -3 -4 0h-3v-4q3 -2 0 -4v-3q3 -2 0 -4Z',1.7,W)+E(0,0,4,4,Y),-41),0,0,7)
 if(visor)hat=P('M-47 -23Q-47 -58 0 -57T47 -23Z',3,Y)+P('M-51 -23H51V-16H-51Z',3,Y)+P('M-30 -30L-26 -49M32 -30L27 -49',2)+patch(P('M-10 8V-2L0 -10L10 -2V8Z',2,W),-39)
 if(cop)hat=G(P('M-27 3V-8Q-25 -18 1 -19Q30 -19 27 -7V4Z',4,B)+P('M-27 3H27V9H-27Z',3,B)+(!rear?star+E(-21,6,1.8,1.8,Y)+E(21,6,1.8,1.8,Y)+P('M8 -11L19 -7',1.7,'none','#537289'):''),side?0:22,-40,14,.98)
 if(curator)hat=G(P('M-55 -11C-80 -11 -46 -53 -9 -58L-5 -68L4 -66L3 -57C42 -62 80 -29 46 -26Q-4 -29 -55 -11Z',4,K)+P('M-41 -32Q-30 -45 -12 -46M-6 -47L-3 -47',3,'none',W)+P('M-41 -13Q-7 -17 7 -38L15 -35Q-1 -16 -41 -13Z',0,T),-4,-6,-14)
 if(gus||id==='kid'){
  let cap=''
  const c=gus?'#393939':'#457775',rev=gus?1:-1
  cap+=P('M-47 -20Q-45 -62 -4 -62Q32 -64 46 -22Z',4,c)+P('M-10 -61Q-32 -54 -25 -22M0 -61Q13 -57 21 -22',1.75)+E(-8,-61,5,4,c,2)
  const snap=!gus&&!rear&&!side?G(P('M-18 -18Q-18 -40 -1 -40Q17 -40 17 -18Z',2,K)+P('M-18 -26H18V-19H-18Z',1.6,W)+P('M-14 -23h2m4 0h2m4 0h2m4 0h2m4 0h2',2),center,0,0,angle,1):''
  if(gus||rear)cap+=G(P('M-44 -24Q25 -30 76 -21Q69 -10 -44 -17Z',3,gus?Y:c),0,0,0,(side?1:Math.sign(d))*rev,1)
  else cap=G(P('M-40 -28Q-93 -25 -71 -17Q-59 -14 -38 -19Z',3,c),0,0)+cap
  if(gus)cap+=P('M-21 -27Q-21 -54 -9 -59',1.5,'none',T)+patch(P('M-10 0L-4 -8L7 -6L10 1L-3 7Z',2,'#ee809c'),-43)
  hat=G(cap+snap,0,0,gus?-5:-15,gus?.94:1,1)
 }
 if(skate||dance){
  const beanie=P('M-51 -5Q-53 -52 -11 -56Q6 -66 28 -51Q53 -39 51 -4Z',4.9,W)+P('M-48 -10Q-48 -46 -15 -52Q-34 -42 -34 -22Q1 -16 49 -24L49 -11Z',0,'#e7d8bf')+P('M-24 -19Q-21 -43 -12 -49M11 -47Q25 -36 26 -21',1.7)+P('M-55 -16Q-3 -11 54 -19Q59 -7 54 4Q-3 12 -55 6Q-59 -2 -55 -16Z',4.9,W)
  const ribs=Array.from({length:13},(_,i)=>{const x=i*8-48;return G(P('M0 -6L-1 5',1.5),x,-3-.02*x-.0012*x*x)}).join('')
  const label=skate&&visible?G(P('M8 -17L33 -18L34 5L9 7Z',2.5,W)+P('M21 -16L13 -4H20L16 6L29 -8H22L26 -16Z',1.7,Y),center,0,0,angle,1):''
  hat=G(beanie+ribs+label,0,-15,skate?-11:-7,.79)
  if(dance){
   const headphones=P(side?'M-4 0Q-8 -36 -3 -60':'M-47 -1C-51 -86 51 -86 47 -1',9)+(side?[1]:[-1,1]).map(j=>G(P('M-7 -18Q-20 -18 -20 -1Q-20 14 -9 14H-4V-18Z',3,'#efa933')+P('M-4 -19V15',6),side?-4:j*34,1,0,-j,1)).join('')
   // Keep the near earcup above the beanie, clear of the profile eye.
   headwear=headphones
  }
 }
 if(king){
  const crown=P('M-15 -3L-20 -22L-7 -14L0 -28L6 -14L19 -22L14 -3Z',3,Y)+E(-20,-22,3,3,Y,2)+E(0,-28,3,3,Y,2)+E(19,-22,3,3,Y,2)
  const mouse='#9b644a'
  hat=G(crown,6,-18,18)
  head=P('M-30 18L-20 54L8 30Q32 13 21 -13Q-4 -43 -29 -7L-54 -6Q-53 6 -30 18Z',3,mouse)
  const turn=art=>G(art,0,0,0,v===0||v===4?1:-1,1)
  if(!rear){
   eyes=turn(P('M-28 -10L-12 -7Q-22 4 -28 -10Z',2,W)+E(-20,-7,2,3)+P('M-20 -16Q-15 -17 -12 -13',1.6))
   mouth=turn(P(talk?'M-50 1Q-40 13 -30 8L-42 6Z':'M-50 1Q-44 7 -30 8',2,K)+P('M-45 5L-44 10L-38 11V7Z',1.4,W))
  }else head+=E(-7,-1,22,24,mouse,2)
  head=turn(head)
  hat=turn(hat)
  const faceSide=v===0||v===4?1:-1
  detail('nose',turn(E(-54,-6,5,4)),-54*faceSide,-6)
  detail('whiskers',turn(P('M-54 -6Q-73 -14 -84 -9M-54 -6Q-74 -7 -84 -2M-54 -6Q-74 0 -78 7',2)),-54*faceSide,-6)
  ears.push({side:faceSide,x:faceSide*13,y:0,art:turn(E(23,-1,22,22,'#ef9a86',3)+P('M9 5Q12 -7 20 -9',2))})
 }
 const hx=skate?-28*d:king?17*d:0
 const tilt=(talk?-4:0)+(spritz?-3:dance?8:id==='pizza'?3:id==='kid'?-5:0)
 const orient=art=>G(art,hx,hy,tilt,sign,1)
 const putDetail=({id,art,x,y,kind})=>{
  const a=tilt*Math.PI/180
  add(id,kind,'head',hx+sign*x*Math.cos(a)-y*Math.sin(a),hy+sign*x*Math.sin(a)+y*Math.cos(a),orient(art))
 }
 // Use the same orientation in both drawings. The king's crown tucks
 // behind the ears. Dee's headphones overlap the beanie, even in Talk.
 const hatX=cop&&!side?22:king?(v===0||v===4?6:-6):0
 const hatY=cop?-33:king?-21:mail?-28:skate||dance?-16:-20
 const addHat=()=>add('hat','hat','head',hx+sign*hatX,hy+hatY,orient(hat))
 const putEar=e=>add('ear_'+(e.side>0?'right':'left'),'ear','head',hx+sign*e.x,hy+e.y,orient(e.art))
 if(king)addHat()
 for(const e of ears)if(e.behind)putEar(e)
 beforeHead.forEach(putDetail)
 add('head','head','body',hx,hy+32,orient(head))
 afterHead.forEach(putDetail)
 if(glasses)add('glasses','glasses','head',hx+sign*center,hy+(gus||curator?3:0),orient(glasses))
 for(const e of ears)if(!e.behind)putEar(e)
 if(hat&&!king)addHat()
 if(headwear&&!side)add('headwear','overlay','head',hx,hy,orient(headwear))
 if(eyes)add('eyes','eyes','head',hx,hy,orient(eyes))
 if(mouth)add('mouth','mouth','head',hx,hy+18,orient(mouth))
 if(headwear&&side)add('headwear','overlay','head',hx,hy,orient(headwear))
 // Keep the assembled stock keys available for earlier projects. Each
 // fitted cut inherits the same head rotation, including the Talk tilt.
 function cuts(layer,art){
  const base=parts.find(l=>l.id===layer)
  base.cuts=Object.entries(art).map(([id,path])=>({id,x:base.x,y:base.y,art:G(orient(path),0,0,0,scale)}))
 }
 if(id==='buyer'){
  const sheen=d=>P(d,1.6,'none','#897064')
  const locks=side?
   P('M-43 1C-48 -28 -29 -47 -9 -46Q-5 -58 13 -54C31 -59 49 -49 42 -32Q39 -23 20 -25L3 -29Q-6 -26 -4 -9L-8 1Q-10 -10 -16 -5C-23 2 -18 11 -13 13L-17 35Q-41 26 -43 1Z',3.5,K)+
    sheen('M-34 -24Q-22 -43 1 -38T34 -37M3 -46Q16 -41 26 -46M-29 -4Q-32 9 -25 18'):
   rear?
   P('M-44 0Q-46 -37 -23 -44Q-26 -59 -3 -54C25 -59 45 -47 43 -20C54 19 30 41 0 42C-27 42 -43 25 -44 0Z',3.5,K)+
    sheen('M-24 -35Q-12 -39 4 -34T31 -36M-8 -45Q6 -41 17 -45'):
   P('M-44 -9Q-50 -40 -23 -44Q-28 -64 -3 -54C35 -60 51 -46 42 -20L38 -10L33 -24Q8 -15 -29 -30Z',3.7,K)+
    sheen('M-36 -34Q-26 -40 -11 -34T25 -34M-4 -45Q10 -40 26 -45')
  cuts('hair',{hair:locks})
  if(!rear){
   // Turn the join towards the visible cheek. Shorten the far lobe.
   const half=P('M0 19Q-8 11 -20 22Q-10 27 0 22Z',2,K)
   const near=G(half,center-(side?2:v?1:0),-2,0,side?.79:v?.93:1,1)
   const far=G(half,center-(side?2:v?1:0),-2,0,side?-.38:v?-.63:-1,1)
   cuts('mustache',{mustache:sign>0?near:far,mustache_right:sign>0?far:near})
  }
 }
 if(dance&&side){
  const band=P('M-8 -10Q-14 -44 -7 -61Q-4 -64 1 -61Q-5 -40 1 -10Z',2.8,K)
  const pad=P('M-4 -17C-19 -17 -23 -6 -21 6Q-19 22 -4 21Q13 21 14 3Q14 -15 -4 -17Z',3,K)
  const cup=P('M-5 -14C-18 -14 -19 -3 -18 5Q-16 18 -5 18C9 18 11 8 10 -2Q9 -14 -5 -14Z',3,'#efa933')
  cuts('headwear',{headwear:band+pad+cup+P('M-12 -5Q-9 -10 -4 -9',1.7,'none',W)})
 }
 return parts
}
