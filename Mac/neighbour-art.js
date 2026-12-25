// One drawing plane per wearer. Feet are projected from the two live high-tops.
function neighbourInk(g,key,{time,back,feet,step,jump,talk,weight,load,raise=0,dribble=1,playing=false,done}){
 if(key==='gus')return drawGus(g,arguments[2])
 if(key==='king')return drawRatKing(g,arguments[2])
 if(key==='hoops')return drawJo(g,{time,back,feet,step,jump,talk,weight,raise,dribble,playing,done})
 const ink='#241e1c',paper='#fff9ec',red='#cf5a42',blue='#69918f',gold='#efb640',rose='#e4958d'
 const sal=key==='pizza',kit=key==='kid',dee=key==='dance',bea=key==='mail',ghost=key==='ghost'
 const accent=sal?red:kit?red:dee?rose:blue
 const coat=key==='surveyor'?'#739c91':key==='buyer'?'#df7757':sal?'#454341':ghost?paper:accent
 const shape=(p,c,w=5)=>{
  if(c){g.fillStyle=c;g.fill(p)}
  if(w){g.lineWidth=w>=8||g.strokeStyle===paper?w:Math.max(1,w*(c?.75:.63));g.stroke(p)}
 }
 const line=(d,c=null,w)=>shape(new Path2D(d),c,w)
 const oval=(x,y,a,b,c=ink,w=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,0,0,TAU);shape(p,c,w)}
 const local=(x,y,rot,f)=>{g.save();g.translate(x,y);g.rotate(rot);f();g.restore()}
 const beat=Math.sin(time*5),lift=Math.abs(step)*6+beat*1.7
 const short=kit?47:bea?13:0
 const y=short-lift+weight*13
 const hem=y-(kit?90:68),head=y-199
 g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=ink
 for(const side of [-1,1]){
  const [x,z]=feet?.[side===1?1:0]||[side*(21+jump*16),-12-jump*21*(side+1)]
  line('M'+side*20+' '+(hem-9)+' Q'+(x+step*side*9)+' '+((hem+z)/2)+' '+x+' '+z,null,sal?17:10)
  if(!feet)local(x,z,side*jump*.38,()=>{
   g.scale(side,1)
   if(!sal)return castShoe(g,paper,ink,9,.83,back?3:1)
   // Sal keeps his black work shoes.
   line('M-11 7L-10 -7Q2 -15 12 -6Q36 -6 31 8Q5 11 -11 7Z',ink)
   line('M-9 3L27 3',null,2.5)
   oval(17,-3,6,1.6,paper)
  })
 }
 if(ghost){
  local(0,y-Math.sin(time*3)*6,step*.045,()=>{
   line('M-76 -70Q-57 -110 -51 -184C-48 -285 58 -272 54 -190Q53 -111 72 -71Q64 -48 43 -74Q27 -39 8 -68Q-10 -28 -29 -67Q-56 -40 -56 -72Q-68 -58 -76 -70Z',paper,7)
   line('M-51 -97Q-40 -109 -40 -136M29 -83L34 -115M-31 -89L-26 -100',null,2)
   if(!back)for(const x of [-18,18])oval(x,-198,7,13)
   local(-25,-269+beat*4,-.27+step*.1,()=>{
    line('M-31 -23L-13 -8L0 -33L14 -9L29 -22L23 6L-26 5Z',gold,6)
    for(const [x,b] of [[-31,-23],[0,-33],[29,-22]])oval(x,b,5,5,gold,4)
   })
   for(let i=0;i<load;i++)flower(38-i*13,-92-i%2*14)
  })
  g.restore();return
 }
 function flower(x,z){
  for(let i=0;i<5;i++)oval(x+9*Math.cos(i*TAU/5),z+9*Math.sin(i*TAU/5),6,6,'#89bada',2)
  oval(x,z,4,4,gold)
 }
 const shoulder=head+51
 // The stack and supporting palm share one transform. Keep the load on the
 // same arm through the rear view and while the free arm swings or waves.
 const carrying=load>0&&(sal||bea),traySide=back?-1:1
 const trayX=traySide*(sal?55:58),trayY=hem-(sal?12:5)
 const trayAngle=step*.04
 const tray=draw=>local(trayX,trayY,trayAngle,draw)
 function palm(x,z,angle,side){
  local(x,z,angle,()=>{
   g.scale((back?side:-side)*1.13,1.13)
   line(approvedPalm,paper,3.4);line(approvedPalmFolds,null,1.7)
  })
 }
 function stack(){
  tray(()=>{
   for(let i=0;i<load;i++)local(0,-i*(sal?19:21),0,()=>{
    if(sal){
     line('M-53 -15L-40 -28H41L53 -15V1H-53Z',paper)
     line('M-52 -15H51',null,3)
     for(let x=-42;x<50;x+=20)oval(x,-7,4,4,red)
    }else{
     line('M-22 0V-22H23V0Z','#d3a56e',4)
     line('M-4 -22H4V-12H-4Z',paper,2)
    }
   })
   palm(-traySide*6,9,-traySide*Math.PI/2,traySide)
  })
 }
 for(const side of [-1,1]){
  if(carrying&&side===traySide){
   const x=trayX-side*6*Math.cos(trayAngle)-9*Math.sin(trayAngle)
   const z=trayY-side*6*Math.sin(trayAngle)+9*Math.cos(trayAngle)
   line('M'+side*34+' '+shoulder+'L'+side*70+' '+(z-12)+'L'+x+' '+z,null,10)
   local(side*34,shoulder,-side*.52,()=>line('M-11 1Q0 -12 13 0L15 32H-13Z',coat))
   continue
  }
  const raised=dee&&jump>.05||talk&&side===1
  const arm=raised?-2.18-jump*.25:-(.47+step*side*.23+jump*.64)
  const reach=kit?46:66
  local(side*34,shoulder,side*arm,()=>{
   line('M0 0Q'+side*5+' '+reach*.55+' 0 '+reach,null,10)
   line(kit?'M-11 1Q0 -12 13 0L15 23H-13Z':'M-11 1Q0 -12 13 0L15 32H-13Z',coat)
   palm(0,reach,0,side)
  })
 }
 if(carrying&&back)stack()
 local(0,hem,step*.045,()=>{
  const h=hem-shoulder
  line('M-41 0 Q-40 '+(-h-18)+' -23 '+(-h-15)+' L23 '+(-h-15)+' Q42 '+(-h-15)+' 43 0Z',coat,6)
  if(!kit)line('M-40 -2H41V15H5L0 6L-5 15H-41Z',ink)
  if(key==='spritz'&&back){
   line('M-35 -57Q-4 -40 35 -57M-11 -51L1 -44L11 -52M1 -44L-7 -27M1 -44L8 -33',null,3)
  }else if(key==='spritz'){
   line('M-29 -73L-15 -37H16L29 -73M-21 -30H21V-11Q0 -6 -21 -11Z',paper,4)
   oval(-15,-20,4,4,red);oval(7,-15,3,3,gold);oval(27,-43,4,6,paper)
  }
  if(key==='buyer'||key==='surveyor'){
   line('M-23 -79L-1 -27L24 -78Z',paper,4)
   line('M-6 -77H6L4 -67L8 -47L0 -37L-7 -47L-4 -68Z',key==='buyer'?gold:ink,3)
   line('M-30 -37L-15 -36V-23H-30Z',paper,2)
  }
  if(sal&&!back){
   line('M-23 -99L0 -28L24 -99Z',paper)
   line('M-6 -85H7L4 -75L10 -47L0 -37L-10 -46L-4 -75Z',red,3)
   line('M-30 -87L-20 -74L-28 -66L0 -30L25 -66L19 -74L27 -87',null,4)
   oval(0,-17,3,3,paper)
  }
  if(kit||dee){
   line('M-37 -26H38M-35 -44H37',paper,0)
   g.strokeStyle=paper;line('M-37 -26H38M-35 -44H37',null,9);g.strokeStyle=ink
   if(back&&kit){line('M-24 -11V-51Q-17 -77 21 -59L26 -12Z',gold);line('M-17 -34H18M-10 -30V-25',null,3)}
  }
  if(bea){
   line('M-32 -85L40 -13',null,11)
   line('M9 -40H58V2L10 0Z','#ad7752')
   line('M10 -39L33 -21L56 -39',null,3)
  }
 })
 local(0,head,(talk?.07*Math.sin(time*6):step*.05),()=>{
  if(key==='spritz'){
   // A spray can with a rolled metal rim, a drippy label and a paint-stained nozzle.
   line('M-39 -41Q-36 -61 0 -61Q35 -61 39 -41Z',blue,6)
   line('M-15 -59L-14 -81Q0 -86 15 -81L16 -59Z',gold,5)
   if(!back){oval(1,-72,6,6);oval(2,-73,2,2,paper)}
   line('M-48 -39Q-42 -45 0 -43Q45 -45 48 -39V45Q0 55 -48 45Z',paper,6)
   line('M-46 -37H46V-25Q32 -13 26 -23T12 -19Q8 -8 5 -22Q-8 -31 -19 -21T-46 -24Z',red,3)
   for(const v of [-40,43])local(0,v,0,()=>line('M-48 -4Q0 0 48 -4Q56 -1 48 5Q0 10 -48 5Q-55 0 -48 -4Z',paper,5))
   if(back){
    line('M-23 -7Q0 -5 23 -7V24Q0 26 -23 24Z',paper,2)
    for(const x of [-17,-13,-7,-3,4,8,13,17])line('M'+x+' -2v19',null,x%2?2:4)
    return
   }
   for(const x of [-16,16])oval(x,0,5,time%4<.14?1:8)
   if(talk)oval(0,22,7,4+3*Math.sin(time*18))
   else line('M-10 18Q0 29 12 16',null,4)
   oval(-32,15,4,4,gold);oval(32,15,4,4,gold)
   return
  }
  if(dee)for(let i=0;i<10;i++)oval(49*Math.cos(i*.52-3.9),39*Math.sin(i*.52-3.9)-8,17,17)
  oval(0,0,sal?52:48,48,back&&!bea?ink:paper,6)
  if(!back){
   const blink=time%3.8<.12
   for(const x of [-17,17])oval(x,-3,5,blink?1:8)
   if(talk)oval(0,26,7,3+3*Math.sin(time*19))
   else line('M-8 22Q0 30 10 19',null,3.6)
   if(sal)line('M0 10Q-12 -2 -27 17Q-17 24 0 15Q18 26 28 14Q11 0 0 10Z',ink)
   if(key==='surveyor'){
    for(const x of [-18,18])oval(x,-3,14,16,null,3)
    line('M-4 -5H4M-47 -9L-32 -7M32 -7L47 -10',null,3)
    line('M-50 -22Q-46 -64 0 -60Q46 -65 51 -21L61 -15H-61Z',gold,5)
    line('M-11 -58L-8 -32M11 -58L8 -32M-50 -22H51',null,3)
   }
   if(key==='buyer'){
    line('M-45 -16Q-55 -50 -25 -52Q-32 -74 3 -58C52 -75 70 -35 40 -12L36 -25Q5 -15 -32 -34Z',ink,4)
    line('M-24 15Q-10 3 0 13Q10 3 24 15Q10 22 0 16Q-10 22 -24 15Z',ink,3)
   }
   if(bea)for(const x of [-18,18])oval(x,-3,13,14,null,3)
   if(kit)for(const x of [-31,-25,25,31])oval(x,9+(x%3)*2,1.7,2)
   if(sal||dee)line('M-46 -4C-79 -61 23 -78 43 -37L48 -8Q28 -13 22 -32Q-4 -13 -33 -21Z',ink)
  }
  if(kit||bea||sal&&done){
   line('M-52 -25Q-47 -69 0 -64Q48 -64 52 -24Z',accent)
   line(back?'M-53 -26H51V-16H-51Z':'M-54 -24Q-67 -12 -5 -12H66Q76 -29 -54 -24Z',paper)
   oval(0,-44,9,9,paper,3)
  }
  if(dee){
   line('M-50 -3Q-57 -71 0 -65Q57 -69 50 -3',null,10)
   for(const x of [-49,49])oval(x,-1,11,20,gold,5)
  }
 })
 if(carrying&&!back)stack()
 g.restore()
}
// Jo shares the wrist coordinates with the ball so the fingers follow the gather.
function joWrist(lift,dribble){
 return {x:71+19*lift+12*Math.sin(Math.PI*lift),y:-115-104*lift+11*(1-lift)*(1-dribble)}
}
function drawJo(g,{time,back,feet,step,jump,talk,weight,raise,dribble,playing,done}){
 const ink='#241d17',paper='#fff9ea',gold='#ffc83d'
 const bob=Math.sin(time*3.4)*1.7-4*Math.abs(step)+weight*12
 const head=-202+bob-3*raise
 const line=(d,c=null,w=4.8)=>{
  const p=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(p)}
  if(w){g.lineWidth=w>=8||g.strokeStyle===paper?w:Math.max(1,w*(c?.75:.63));g.stroke(p)}
 }
 const limb=d=>{line(d,null,12.6);g.strokeStyle=paper;line(d,null,6.55);g.strokeStyle=ink}
 const dot=(x,y,w,h)=>{g.fillStyle=ink;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 const local=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
 g.save();g.strokeStyle=ink;g.lineJoin=g.lineCap='round'
 for(const side of [-1,1]){
  const [x,y]=feet?.[side>0?1:0]||[side*(23+8*jump),-14-jump*(side>0?14:29)-Math.max(0,side*step*16)]
  limb('M'+side*20+' '+(-75+bob)+' Q'+(side*(24+12*jump)+step*9)+' '+(-49+bob*.45)+' '+x+' '+y)
  if(!feet)local(x,y,side*jump*.24,()=>{
   g.scale(side,1)
   castShoe(g,paper,ink,14,.81,back?3:1)
  })
 }
 function arm(side){
  const shoot=playing&&side===1,gesture=!back&&talk&&side===-1
  const wrist=joWrist(raise,dribble)
  const x=shoot?wrist.x:gesture?87:61-8*step*side+25*jump
  const y=shoot?wrist.y:gesture?-152+5*Math.sin(time*8):-91+bob+step*side*12-47*jump
  const ex=shoot?66+20*raise:gesture?57:55+9*jump,ey=shoot?-113-40*raise:-118+bob
  g.save();g.scale(side,1)
  limb('M32 '+(-148+bob)+'L'+ex+' '+ey+'L'+x+' '+y)
  local(x,y,Math.atan2(ey-y,ex-x)+Math.PI/2+(shoot?-.22:0),()=>{
   g.scale(back?1.16:-1.16,1.16)
   line(approvedPalm,paper,3.4);line(approvedPalmFolds,null,1.7)
  })
  g.restore()
 }
 arm(-1);arm(1)
 local(0,bob,.035*step-.035*raise,()=>{
  line('M-37 -90L-45 -57Q-26 -50 -6 -55L0 -67L5 -54Q28 -50 45 -58L38 -90Z',ink)
  g.strokeStyle=gold;line('M-34 -83L-38 -62M34 -83L38 -62',null,4);g.strokeStyle=ink
  line('M-21 -169Q-33 -166 -40 -157Q-27 -130 -37 -121L-45 -83Q-2 -75 45 -83L37 -121Q27 -130 40 -157Q31 -166 21 -169Z',gold,5.5)
  line('M-42 -90Q0 -83 42 -90M-25 -161Q0 -135 25 -161',null,3)
  line('M-19 -127C-16 -144 6 -137 -3 -123L-18 -104H-1M9 -131L17 -136V-104M10 -104H24',null,6.7)
  line('M-33 -96L-31 -103M32 -96L30 -101',null,2)
 })
 local(-5*raise,head,.065*step-.1*raise+(talk?.055*Math.sin(time*7):.025*Math.sin(time*3)),()=>{
  line('M-47 -10C-70 -11 -68 15 -48 14Q-42 43 -10 48Q35 55 48 15C69 17 69 -11 47 -9L38 -44H-39Z',back?ink:paper,5.5)
  line('M-50 -18Q-69 -22 -58 -40Q-69 -58 -47 -62Q-48 -84 -26 -78Q-17 -98 1 -85Q19 -99 28 -77Q51 -83 49 -62Q69 -56 59 -39Q71 -22 49 -14Q22 -22 -50 -18Z',ink)
  line('M-55 -36Q-2 -45 54 -34L54 -17Q-8 -26 -54 -16Z',paper,4.4)
  line('M-52 -28Q-3 -36 52 -26',null,2.5)
  if(back){
   line('M-35 -29Q-61 -27 -73 -12L-55 -12L-57 5Q-37 -4 -35 -29Z',paper,4)
   line('M-42 -33L-29 -35L-26 -21L-40 -19Z',gold,3.7)
  }else{
   line('M-49 -16Q-43 1 -34 -11Q-23 -5 -14 -18Q-3 -5 7 -17Q21 -4 32 -15Q44 -3 48 -17Z',ink,3)
   const blink=time%3.6<.13
   for(const s of [-1,1]){
    dot(s*17,5,5,blink?1:8)
    for(const [x,y] of [[28,17],[35,14],[33,21]])dot(s*x,y,1.5,1.6)
   }
   if(talk)dot(0,28,7,4+3*Math.sin(17*time))
   else line(done?'M-14 23Q0 41 15 21':'M-8 28Q1 29 8 23',null,3.6)
  }
 })
 g.restore()
}
