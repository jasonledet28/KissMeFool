// Local art coordinates follow the 200px cast sheets, measured from the sole line.
module.exports=function storyPose(id,dir,talk,{G,P,E,shoe,palmPath,palmFolds}){
 const v=Math.min(dir,8-dir),sign=dir>4?-1:1,rear=v>2,side=v===2
 const f=[0,.707,1,.707,0][v]*sign,d=[1,.707,0,-.707,-1][v]
 const project=(x,z)=>x*d+z*f
 const W='#fff9ea',K='#241d17',Y='#ffc43b',R='#e06848',T='#74b5ab',B='#283f54',A='#c98e54',blue='#adcfe1',gray='#cbc7c0'
 const parts=[],scale=1.44
 function add(id,kind,parent,x,y,art){parts.push({id,kind,parent,x:x*scale,y:y*scale,art:G(art,0,0,0,scale)})}
 const is=(...ids)=>ids.includes(id)
 const bloom=id==='bloom',king=id==='king',cop=id==='cop',gus=id==='gus',skate=id==='skater',artist=id==='artist',mail=id==='mail',dance=id==='dance',curator=id==='curator',spritz=id==='spritz'
 const suit=is('pizza','buyer','surveyor'),visor=id==='surveyor'
 const dy=skate?16:artist?9:king?1:0
 const tw=[1,.91,.73,.91,1][v],bw=king?1.47:gus?1.16:dance?.88:1
 const near=-sign,name=s=>s>0?'right':'left'
 const line=(p,w=3,c='none',ink=K)=>P(p,w,c,ink)
 const limb=p=>P(p,10.7)+P(p,5.4,'none',W)
 const both=cb=>[-1,1].map(cb).join('')
 const flower=(x,y,r)=>G(Array.from({length:6},(_,i)=>G(E(0,-8,4.2,6,W,1.9),0,0,i*60)).join('')+E(0,0,4.5,4.5,Y,1.8),x,y,0,r)
 const star=P('M0 -8L3 -4L8 -3L6 3L0 7L-6 3L-8 -3L-3 -4Z',1.6,Y)+E(0,0,1.8,1.8)
 if(king){
  const tail='M-26 -40Q-68 -14 -73 -55Q-76 -81 -90 -73'
  add('tail','body','body',project(-26,-18),-40,G(P(tail,10)+P(tail,6,'none','#eb9581')+P('M-48 -30L-48 -38M-61 -35L-58 -41M-72 -44L-66 -48M-77 -57L-71 -59M-81 -67L-76 -70',1),0,0,0,side?sign:Math.sign(d),1))
 }
 for(const s of [-near,near]){
  const n=name(s),x=project(s*(suit?19:king?27:gus?22:17),s*7),h=project(s*16,0),y=-65+dy
  let leg='M'+h+' '+y+'L'+x+' -10'
  if(skate&&s===1)leg='M'+h+' '+y+'L'+project(8,-2)+' -37L'+x+' -12'
  add('leg_'+n,'leg','body',h,y,cop||gus?P(leg,13)+P(leg,7,'none',cop?B:'#494541'):limb(leg))
  let boot=shoe(v===0?1:v===4?3:v,s)
  if(suit)boot=P('M-14 -20H12L13 -15Q32 -14 35 -2Q14 2 -14 -1Z',3,K)+P('M-10 -6Q9 -3 31 -6M6 -16L12 -12M15 -14L20 -11',2,'none',W)
  if(king)boot=P('M-14 -26H12V-18Q36 -17 36 -2H-14Z',4,W)+P('M-14 -8H35M12 -15L17 -15',2)+E(0,-16,5,5,Y,1.6)
  add('shoe_'+n,'foot','leg_'+n,x,-10,G(boot,x,0,0,(f?sign:s*d)*(bloom?.55:skate||suit?.72:.63),bloom?.53:skate?.63:.59))
 }
 const shirt=({pizza:'#464342',buyer:'#df7957',surveyor:'#332e2c',artist:T,king:'#91aad0',gus:T,cop:blue})[id]||W
 function arm(s){
  const n=name(s),hip=s<0&&is('pizza','buyer','kid','skater','spritz'),can=artist&&s<0,ear=dance&&s<0,bag=bloom&&s>0,board=skate&&s>0,tool=gus&&s>0
  const gesture=talk&&s===(is('skater','gus','bloom','dance')?-1:1)&&!ear
  const sx=project(s*29*bw,0),sy=-123+dy
  let [a,b,c,e,z]=gesture?[55,-92,78,-114,44]:hip?[60,-96,36,-76,-14]:can?[45,-85,65,-73,24]:ear?[66,-112,59,-145,2]:board?[54,-127,79,-128,12]:tool?[60,-66,49,-77,22]:bag?[45,-94,49,-84,23]:bloom?[50,-92,63,-85,15]:king?[52,-106,57,-82,18]:dance?[39,-105,41,-77,8]:[49*bw,-96,52*bw,-73,6]
  const ex=project(s*a,z*.42),ey=b+dy,wx=project(s*c,z),wy=e+dy
  let art=limb('M'+sx+' '+sy+'L'+ex+' '+ey+'L'+wx+' '+wy)
  const ang=Math.atan2(sx-ex,ey-sy)*180/Math.PI
  art+=G(P('M-11 0Q-9 -13 2 -11Q12 -11 12 0L12 22H-11Z',3.5,shirt)+P('M-11 17H12',1.5)+(is('kid','spritz')?P('M-9 5H10',6,'none',gray):''),sx,sy,ang,1,bloom||gus?1.42:.9)
  add('arm_'+n,'arm','body',sx,sy,art)
  let grip=G(P(palmPath,3,W)+P(palmFolds,1.5),wx,wy,Math.atan2(ex-wx,wy-ey)*180/Math.PI,(rear?s:-s)*.82,.82)
  let prop=''
  if(board)prop=P('M-15 5Q-15 -10 0 -10T15 5V91Q15 107 0 107T-15 91Z',3,K)+P('M-14 6Q-14 -8 0 -8T14 6V90Q14 105 0 105T-14 90Z',2,'none',W)+P('M-14 15H14M-14 81H14',5,'none',W)+both(j=>G(P('M12 8H20V22H12ZM12 74H20V88H12Z',2,Y),0,0,0,j,1))+P('M2 33H12L0 47H6L-9 62L-3 49H-9Z',0,Y)
  if(bag)prop=P('M-17 16Q0 -24 16 16',3)+P('M-13 19Q-26 -8 -12 0Q-6 -17 2 -4L8 16Z',2,'#85a25f')+G(E(0,0,8,29,A,2)+P('M-5 -16Q0 -12 6 -16M-6 -6Q0 -2 7 -6M-7 5Q0 9 7 5',1.5),13,-2,18)+P('M-17 15H21L18 55H-16Z',3,A)+flower(0,35,.74)
  if(can)prop=G(P('M-5 -26H4V-18H-5Z',2,W)+E(0,-17,12,5,T,2)+P('M-12 -16H12V15H-12Z',3,Y)+P('M-11 4H11V11H-11Z',1,R),0,5,-30)
  if(tool)prop=P('M-6 5Q9 65 -22 37L-35 19',6)+P('M-6 5Q9 65 -22 37L-35 19',3,'none',gray)+G(P('M-14 -22H17V-2H5V12H-7V-2H-14Z',3,'#393736')+P('M17 -19H36V-6H17Z',3,W)+P('M35 -20V-4',4,'none','#f58b9e')+E(2,-12,4,4,'#fa829d'),0,0,-8)
  if(dance&&s>0)prop=P('M-9 -7H9V4H-9Z',3,W)+P('M-5 -4V1M0 -4V1M5 -4V1',1.5)
  add('hand_'+n,'hand','arm_'+n,wx,wy,G(prop,wx,wy,0,d<0?-1:1,1)+grip)
 }
 arm(-near)
 if(!f)arm(near)
 let body=P('M-32 -74L-36 -48Q-17 -42 -4 -46L0 -52L5 -46Q25 -43 36 -49L32 -74Z',3,K)
 if(suit||skate)body+=P('M-32 -51L-15 -50M15 -50L32 -51',1.6,'none',W)
 if(king)body=E(0,-73,39,43,'#f7e5ca',3)
 body+=P('M-27 -131Q-36 -120 -36 -60Q0 -55 36 -60Q36 -122 26 -131Z',4,shirt)+P('M-32 -65Q0 -61 32 -65',1.5)
 if(is('kid','spritz'))for(let y=-119;y<-65;y+=14)body+=P('M-31 '+y+'q30 4 62 0',6,'none',gray)
 if(curator||bloom){
  body=P('M-24 -132L-49 -58Q0 -51 49 -58L25 -133Z',4,W)+P('M-43 -64Q0 -58 43 -64',1.5)
  if(curator)for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)body+=G(E(0,0,4,3,(i+j)%3?B:R)+E(0,0,1.4,1.4,W),j*(19+i*3)+(i%2?2:-2),-103+13*i,28)
  if(bloom)body+=P('M-47 -58Q-39 -47 -32 -55Q-24 -46 -16 -54Q-8 -45 0 -54Q8 -45 16 -54Q24 -46 32 -55Q39 -47 47 -58',2,W)
 }
 if(king)for(let y=-127;y<-71;y+=17)for(let x=-26;x<30;x+=14)body+=G(P('M-2 4Q2 3 0 0T2 -4',2.3,'none',W),x+(y%2)*2,y)
 let decor=''
 if(suit)decor=P('M-20 -135L0 -80L20 -135Z',2,W)+P('M-7 -131L0 -121L-6 -104L0 -82L6 -104L1 -121L7 -131Z',2,visor?K:id==='buyer'?Y:R)+P('M-19 -131L-25 -113L-18 -109L-25 -104L0 -80L25 -104L18 -109L25 -113L19 -131M0 -80V-60',2)+E(6,-72,2.6,2.6)
 if(visor)body+=P('M-23 -131V-64M23 -131V-64M-35 -75H35',8,'none',Y)
 if(mail)decor=P('M-14 -139L-10 -122L0 -133L10 -122L14 -139ZM0 -133V-82',1.6,W)+E(-4,-110,1.2,1.2)+E(-4,-97,1.2,1.2)
 if(mail)body+=P(rear?'M32 -130L-28 -76':'M-27 -133L24 -79',7)+P(rear?'M32 -130L-28 -76':'M-27 -133L24 -79',3.6,'none',A)+G(P('M-19 -17H20V14H-19ZM-19 -3Q0 3 20 -3',3,A)+P('M-4 -5H4V4H-4Z',1.5,Y),project(25,19),-92,-8)
 if(bloom)decor=P('M-28 -132Q-23 -102 0 -116Q23 -102 28 -132',2,W)+[-105,-92,-79].map(y=>E(0,y,2.4,2.4)).join('')
 if(curator)decor=P('M-25 -128Q-18 -101 26 -116L23 -128Z',3,R)
 if(skate)decor=P('M-18 -116H18V-78H-18Z',0,'#ee93ad')+both(s=>G(P('M-8 -3H8V3H-8Z',0,'#efd7aa'),s*12,-116,s*7))+E(1,-97,13,13,Y)+P('M-6 -96Q1 -87 8 -96',1.7)+both(s=>E(1+s*4,-100,1.5,2))
 if(spritz)decor=P('M-20 -130L-14 -103H14L20 -130M-14 -103L-27 -63H27L14 -103Z',2,W)+E(3,-90,3,3,T)+E(-6,-78,2,2,R)+E(14,-94,2,2,Y)
 if(cop||gus)decor=P('M-17 -128L0 -111L17 -128M0 -111V-65',2)+P('M7 -98H24V-85H7Z',2,gus?W:blue)+(cop?G(star,-15,-91):'')
 if(cop||gus)body+=P('M-35 -61H35',10)+P('M-6 -66H6V-56H-6Z',2,Y)
 if(dance)decor=both(s=>G(P('M0 0C-19 -7 -8 -24 0 -16C10 -24 17 -6 0 0L2 5Z',1.7,'#ac324d')+E(-4,-21,3,6,'#478456',1.4)+E(3,-22,3,6,'#478456',1.4)+E(-3,-11,1,2)+E(3,-11,1,2),s*11,-86+s*3,s*13))
 if(artist)decor=P('M-15 -131L-8 -98M15 -131L8 -98M-20 -86L-13 -93H13L20 -86',2)+E(-16,-98,4,4,W)+E(18,-99,3,4,Y)
 if(!rear&&!side)body+=G(decor,14*f,0,0,Math.abs(d),1)
 if(artist&&rear)body+=P('M-32 -126Q-27 -73 0 -86Q27 -73 32 -126Z',3,T)
 add('body','body','',0,-77+dy,G(body,0,dy,0,tw*bw,1))
 if(f)arm(near)
 const hy=({artist:-143,curator:-161,bloom:-160,king:-173,skater:-145,gus:-158,cop:-151,spritz:-154,dance:-164,kid:-162})[id]||-168
 const rx=({artist:46,curator:45,bloom:35,skater:39,gus:51,dance:35,kid:45,mail:37})[id]||43
 const ry=({artist:40,bloom:38,gus:43,dance:40,kid:45,mail:34})[id]||41
 const skin=gus?'#f2829d':W
 const center=side?rx-10:v===1?19:0
 const visible=v<2,angle=v===1?.8:1
 const ear=E(0,0,8,10,skin,3.5)+P('M-3 2Q-2 -5 3 -1',1.5)+(is('mail','bloom','curator')?E(-2,9,4.5,5,Y,2):'')
 const hair=is('buyer','pizza','curator','artist','dance','skater','kid')
 let head=''
 if(curator||dance)head+=P('M-52 4C-63 -76 46 -74 54 -16Q55 14 69 23Q54 47 32 36L-36 36Q-57 43 -69 23Q-54 19 -52 4Z',3,K)
 if(bloom)head+=E(0,-40,31,23,W,3)+E(0,-27,42,22,W,3)
 if(!gus&&!cop&&!spritz&&!king&&!side)head+=both(j=>G(ear,j*rx,5,0,j,1))
 head+=E(0,0,rx,ry,skin,4)
 if(spritz)head=P('M-34 -37H34V28H-34Z',4,W)+P('M-34 -36H34V-29Q25 -21 19 -30Q11 -38 4 -25Q1 -21 -1 -28Q-9 -36 -16 -28Q-25 -20 -34 -28Z',2,R)+P('M-37 -37H37V-42H-37ZM-37 28H37V33H-37Z',3,W)+P('M-27 -42Q-24 -56 0 -56T27 -42Z',3,T)+P('M-11 -55V-71H11V-55Z',3,Y)+E(0,-64,3,3)+E(21,8,3,3,Y)+E(16,4,1,1,R)+E(25,3,1,1,T)
 if(cop)head=P('M-46 -27H46L37 30Q0 40 -37 30Z',4,W)+E(0,-28,50,10,W,3)+E(0,-27,42,6,'#8f5735')+P('M-33 -45Q-38 -51 -32 -56M-19 -45Q-11 -50 -20 -58Q-24 -61 -20 -67',3,'none',W)
 if(hair){
  head+=G(P('M-45 -2Q-55 -32 -38 -43Q-46 -59 -22 -52Q14 -65 27 -54Q52 -46 43 -2Q29 -7 24 -23Q0 -13 -28 -19Z',4,K)+P('M-28 -36Q-1 -49 14 -44M-10 -35Q6 -40 17 -37',1.6,'none','#897064'),0,0,0,rx/43,1)
  if(rear||side)head+=side?P('M-37 -24Q-57 23 -18 37L2 -26Z',3,K):E(0,-4,rx+1,ry,K,3)
 }
 if(bloom)head+=P('M-39 -4Q-55 -14 -41 -27Q-46 -40 -27 -41Q-14 -59 3 -47Q20 -53 28 -39Q45 -37 43 -24Q54 -11 39 2Q33 -17 12 -16Q-2 -22 -7 -15Q-15 -10 -31 -12Z',3,W)+(rear?E(0,-12,43,33,W,3):'')+G(flower(0,0,1.2),d<0?34:-30,-32)
 if(!rear&&!king){
  const ey=bloom?2:cop?1:3
  let face=''
  for(const j of side?[0]:[-1,1]){
   const x=j*(gus?18:cop?12:curator?18:spritz?8:11)
   if(is('mail','bloom','surveyor','gus'))face+=E(x*(gus?1:1.24),ey,gus?15:bloom?14:11,gus?15:bloom?14:11,W,2.6)
   if(curator)face+=G(P('M3 1Q11 -4 26 -3L62 -14L43 9Q39 23 21 20Q6 20 3 1Z',3.8,W),side?-19:0,0,0,j||1,1)
   face+=E(x,ey,gus?4:cop?5:3.5,gus?3:cop?8:5.4)
   if(gus)face+=P('M'+(x-13)+' 3l26 -3',3)
   if(is('pizza','buyer','kid'))face+=G(P('M-7 -8L6 -10',2.6),x,0,j*17)
   if(artist)face+=E(x*2.2,12,4.5,2.3,'#f39672')
   if(id==='kid')face+=E(x*2,11,1.6,1.6)+E(x*2.6,10,1.6,1.6)
  }
  if(is('mail','bloom','surveyor','gus','curator'))face+=side?P('M-11 2L-36 -2',2.5):P('M-4 1H4',2.4)
  if(is('pizza','buyer','cop'))face+=G(P('M-22 2Q-13 -10 0 -2Q13 -10 22 2Q13 10 0 5Q-12 10 -22 2Z',1,K),0,16,0,cop?.9:1,1)
  face+=G(talk?P('M-7 0Q0 3 8 -1Q2 11 -7 0Z',2,K):P(gus||skate?'M-6 2Q-1 -3 6 0':'M-6 0Q0 2 7 -1',2.2),0,is('pizza','buyer','cop')?27:bloom?20:18)
  head+=G(face,center,0,0,side?.72:angle,1)
 }
 if((side||v===1||v===3)&&!is('spritz','cop','gus','king','dance'))head+=G(ear,v===1?-rx+5:v===3?rx-6:-3,4)
 const patch=(art,y)=>visible?G(art,center,y,0,angle,1):''
 if(mail)head+=G(P('M-39 -28C-62 -64 57 -62 38 -28Z',4,'#668f8c')+P('M-36 -29H43Q47 -21 13 -22H-32Z',3,K)+patch(P('M-9 -7H9V7H-9Z',1.7,W)+E(0,0,4,4,Y),-40),0,0,7)
 if(visor)head+=P('M-47 -23Q-47 -58 0 -57T47 -23Z',3,Y)+P('M-51 -23H51V-16H-51Z',3,Y)+P('M-30 -30L-26 -49M32 -30L27 -49',2)+patch(P('M-10 8V-2L0 -10L10 -2V8Z',2,W),-39)
 if(cop)head+=G(P('M-27 3V-9L0 -19L27 -9V4Z',4,B)+P('M-27 3H27V9H-27Z',3,B)+(!rear?star:''),side?0:22,-40,14,.98)
 if(artist)head+=P('M-45 -24Q-42 -58 0 -57Q39 -61 45 -24Z',4,R)+P('M-22 -52L-25 -33M-9 -54L-9 -35M18 -48L22 -36',2)+P('M-48 -31Q0 -38 48 -31V-11Q0 -16 -48 -10Z',4,R)+patch(P('M-13 -8H13V9H-13Z',2,W)+P('M-7 -3L-4 0L0 -4L4 0L7 -3L5 4H-5Z',1,K),-24)
 if(curator)head+=G(P('M-55 -11C-80 -11 -46 -53 -9 -58L-5 -68L4 -66L3 -57C42 -62 80 -29 46 -26Q-4 -29 -55 -11Z',4,K)+P('M-41 -32Q-30 -45 -12 -46M-6 -47L-3 -47',3,'none',W)+P('M-41 -13Q-7 -17 7 -38L15 -35Q-1 -16 -41 -13Z',0,T),-4,-6,-14)
 if(gus||id==='kid'){
  const c=gus?'#393939':'#457775',rev=gus?1:-1
  head+=P('M-47 -20Q-45 -62 -4 -62Q32 -64 46 -22Z',4,c)+P('M-10 -61Q-32 -54 -25 -22M0 -61Q13 -57 21 -22',1.75)+E(-8,-61,5,4,c,2)
  if(!gus&&!rear)head+=G(P('M-18 -18Q-18 -40 -1 -40Q17 -40 17 -18Z',2,K)+P('M-18 -26H18V-19H-18Z',1.6,W)+P('M-14 -23h2m4 0h2m4 0h2m4 0h2m4 0h2',2),center,0)
  head+=G(P('M-44 -24Q25 -30 76 -21Q69 -10 -44 -17Z',3,gus?Y:c),0,0,0,(side?1:Math.sign(d))*rev,1)
  if(gus)head+=patch(P('M-10 0L-4 -8L7 -6L10 1L-3 7Z',2,'#ee809c'),-43)
 }
 if(skate||dance){
  head+=G(P('M-40 -12Q-40 -55 0 -55Q40 -50 40 -12Z',4,W)+P('M-21 -16Q-23 -38 -12 -49M20 -16Q22 -40 9 -48',1.7)+P('M-42 -24Q0 -22 42 -24V-8Q0 -5 -42 -8Z',4,W)+Array.from({length:14},(_,i)=>G(P('M0 -19V-11',1.2),i*6-39,0)).join('')+(skate?G(P('M-9 -23H9V-8H-9Z',2,W)+P('M0 -23L-4 -15H0L-2 -8L6 -17H2L5 -23Z',1,Y),15,0):''),0,0,skate?-11:0)
  if(dance)head+=P('M-44 0C-51 -84 51 -84 44 0',6)+both(j=>G(P('M-10 -12Q-21 -12 -21 3Q-21 18 -10 18H-4V-12Z',3,Y),side?(j>0?0:-6):j*36,0,0,-j,1))+P('M43 10Q72 23 57 60',3)
 }
 if(king){
  const crown=P('M-15 -3L-20 -22L-7 -14L0 -28L6 -14L19 -22L14 -3Z',3,Y)+E(-20,-22,3,3,Y,2)+E(0,-28,3,3,Y,2)+E(19,-22,3,3,Y,2)
  const mouse='#9b644a'
  head=G(crown,6,-18,18)+P('M-30 18L-24 48L8 25Q32 13 21 -13Q-4 -43 -29 -7L-54 -6Q-53 6 -30 18Z',3,mouse)+E(23,-1,22,22,'#ef9a86',3)+P('M9 5Q12 -7 20 -9',2)+E(-54,-6,5,4)+P('M-54 -6Q-73 -14 -84 -9M-54 -6Q-74 -7 -84 -2M-54 -6Q-74 0 -78 7',2)
  if(!rear)head+=P('M-28 -10L-12 -7Q-22 4 -28 -10Z',2,W)+E(-20,-7,2,3)+P(talk?'M-50 1Q-40 13 -30 8L-42 6Z':'M-50 1Q-44 7 -30 8',2,K)
  else head+=E(-7,-1,22,24,mouse,2)
  head=G(head,0,0,0,v===0||v===4?1:-1,1)
 }
 const hx=artist?13*d:skate?-28*d:king?15*d:0
 add('head','head','body',hx,hy+32,G(head,hx,hy,(talk?-4:0)+(spritz?-3:0),sign,1))
 return parts
}
