// One drawing plane per wearer. Feet are projected from the two live high-tops.
function neighbourInk(g,key,{time,back,feet,step,jump,talk,weight,load,raise=0,dribble=1,playing=false,holdBoard=false,done}){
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
 // Ollie balances on the live collars. The rear view carries the same
 // marker bolt as the board and the watch cap's sewn-on patch.
 if(key==='skater'){
  const sea='#fff8e9',cap=sea,sway=Math.sin(time*3.2)
  const shade='#e3d8c3',rust=shade,canvas='#e9d8bb'
  // Settle over one leg between demonstrations. Keep both shoes planted.
  const waiting=!feet&&!back&&!jump&&!step&&!playing
  const shift=waiting?-11:0
  const beat=talk&&!back?Math.pow(.5+.5*Math.sin(time*5.1),2):0
  const bob=3+weight*11+1.8*sway-4*Math.abs(step)+jump*7+beat*2
  const tilt=step*.055+sway*.024-jump*.075+shift*.006
  const limb=d=>{line(d,null,12.6);g.strokeStyle=paper;line(d,null,6.55);g.strokeStyle=ink}
  const bolt=(x,z,k)=>local(x,z,.08,()=>{
   g.scale(k,k)
   line('M-2 -16L11 -17L2 -3L10 -4L-7 17L-3 4L-11 5Z',gold,3.5)
  })
  for(const side of [-1,1]){
   const [x,z]=feet?.[side>0?1:0]||[side*((waiting?30:25)+jump*10),-14-jump*(side>0?25:11)-Math.max(0,step*side*15)]
   const knee=(waiting&&side===1?-15:0)+side*(24+14*jump)+step*8+shift*.65+tilt*56
   limb('M'+(side*20+shift+tilt*78)+' '+(-78+bob)+' Q'+knee+' '+(-41+bob)+' '+x+' '+z)
   if(!feet)local(x,z,Math.atan2(knee-x,Math.max(12,z+41-bob)),()=>{
    line('M-6 -18Q0 -16 6 -18L5 1H-5Z',paper,3)
    line('M-5 -14Q0 -12 5 -14L5 -10Q1 -8 -5 -10Z',cap,0)
   })
   if(!feet)local(x,z,side*jump*.19,()=>{
    g.scale(side,1);castShoe(g,paper,ink,14,.84,back?3:1)
   })
  }
  local(shift,bob,tilt,()=>{
   // A bent elbow holds the talking hand clear of the brim. Both arms
   // extend on a jump, leaving the hands free of the borrowed shoes.
   for(const side of [-1,1]){
    if(waiting&&side===-1){
     limb('M-40 -145Q-62 -133 -74 -111Q-75 -106 -49 -96')
     palm(-49,-96,-1.22,-1);continue
    }
    if(waiting&&holdBoard&&side===1){
     // The board stays planted while his shoulder moves with his breath.
     const bx=101-shift,bz=-77-bob
     const u=bx*Math.cos(tilt)+bz*Math.sin(tilt),w=bz*Math.cos(tilt)-bx*Math.sin(tilt)
     local(u,w,-tilt,()=>{
      line('M-22 -56C-21 -84 22 -85 23 -56L23 55C22 84 -21 84 -22 55Z',ink,5)
      g.strokeStyle=paper;line('M-18 -53C-19 -79 19 -79 19 -53L19 54C19 78 -18 78 -18 54Z',null,2.2);g.strokeStyle=ink
      bolt(0,0,1.38)
      for(const yy of [-43,43])local(0,yy,0,()=>{
       line('M-26 -4H26V4H-26Z',paper,3)
       for(const xx of [-23,23])local(xx,0,0,()=>line('M-6 -8Q0 -11 6 -8L6 9Q0 11 -6 9Z',gold,4))
      })
     })
     const wx=u-10+72*Math.sin(-tilt),wz=w-72
     limb('M40 -146Q57 -140 65 -141L'+wx+' '+wz)
     palm(wx,wz,-.2-tilt,1);continue
    }
    const wave=side===1&&talk&&!back
    const x=side*(wave?99-9*beat:62+42*jump)+step*8
    const z=wave?-142-22*beat:-86-51*jump+side*(step*10+sway*3)-4*side
    const ex=side*(wave?74:64+11*jump),ez=wave?-114-5*beat:-113-22*jump
    const wrist=Math.atan2(ex-x,z-ez)
    limb('M'+side*37+' -148 Q'+side*53+' -131 '+ex+' '+ez+' Q'+(ex*.46+x*.54+side*2)+' '+((ez+z)*.5)+' '+x+' '+z)
    if(side===(back?-1:1))local(x,z,wrist,()=>{
     line('M-6 -14Q0 -12 6 -14L6 -5Q0 -3 -6 -5Z',cap,3)
    })
    palm(x,z,wrist,side)
   }
   line('M-39 -95L-45 -60Q-25 -56 -5 -59L0 -68L5 -59Q24 -55 45 -61L39 -96Z',ink,6)
   g.strokeStyle=paper
   line('M-40 -66Q-28 -62 -12 -65M12 -65Q25 -62 40 -67',null,2)

   g.strokeStyle=ink
   line('M-23 -165Q-42 -164 -51 -150L-66 -129L-46 -115L-40 -122L-46 -80Q-9 -71 45 -79L41 -123L47 -116L67 -130L52 -151Q40 -164 24 -165Z',sea,6.8)
   line('M-61 -130L-47 -119L-39 -131L-39 -120L-43 -82Q-22 -78 -4 -79L-34 -85L-29 -93L-35 -92L-33 -143L-46 -128Z',shade,0)
   line('M-28 -154Q-3 -125 30 -157L25 -164H-21Z',shade,2.5)
   line('M-60 -134L-47 -124M48 -124L61 -135M-40 -86Q-6 -79 40 -85M-34 -96L-31 -102',null,2.6)
   if(back)bolt(0,-115,1.16)
   else local(0,-113,.045,()=>{
    // Torn pink paper, two strips of tape and a hand-inked smile.
    line('M-24 -23Q-3 -25 24 -22L23 24L-14 25L-14 11L-24 10Z','#e487a2',0)
    line('M-26 -26L-12 -27L-11 -21L-25 -20ZM12 -26L26 -24L25 -18L11 -20Z','#e8cf9e',0)
    local(3,2,.13,()=>{
     line('M-17 0C-18 -21 16 -25 17 -3C20 21 -16 24 -17 0Z','#ffce32',0)
     oval(-5,-4,1.9,2.8);oval(6,-4,1.9,2.8)
     line('M-9 3Q0 15 10 2',null,4.3)
    })
   })
  })
  local(shift+tilt*162,-196+bob+beat*2,tilt+(talk?.11*beat-.06:-.04),()=>{
   line('M-47 -13Q-66 -17 -62 3Q-60 14 -47 14Q-40 48 2 47Q41 46 48 12C69 13 67 -17 48 -13L40 -43H-38Z',back?ink:paper,6.5)
   if(!back){
    line('M-47 -4Q-41 43 10 44Q-27 52 -43 21L-48 12Q-58 13 -60 3Q-51 10 -47 -4Z',canvas,0)
    line('M-55 3Q-56 -4 -50 0M51 2Q55 -4 57 2',null,3)
    line('M-49 -12Q-52 -37 -28 -41L44 -38Q55 -31 47 1L38 -12Q30 -1 15 -9L20 -17Q3 -6 -18 -9L-14 -16Q-22 -8 -37 -7L-36 -15L-46 0Z',ink,3)
    const blink=(time+.73)%4.1<.13
    for(const x of [-8,7])oval(x,7,3.9,blink?1:6.5)
    if(talk){
     // Keep the right corner lifted even as the mouth closes between syllables.
     const open=Math.max(0,.4+.6*Math.sin(15*time+1.2*Math.sin(time*5.1)))
     line('M-4 26Q5 30 14 23Q6 '+(30+open*10)+' -4 26Z',ink,3.6)
    }else line('M-2 28Q5 26 13 28',null,4.6)
   }else{
    line('M-50 -15Q-43 0 -54 19L-43 16Q-43 30 -48 34L-35 31Q-23 49 -6 44L8 49L9 42Q28 45 39 30L51 33L44 21L54 22L48 -17Z',ink,4)
   }
   local(0,-22,-.17,()=>{
    line('M-51 -5Q-53 -52 -11 -56Q6 -66 28 -51Q53 -39 51 -4Z',cap,6.5)
    line('M-48 -10Q-48 -46 -15 -52Q-34 -42 -34 -22Q1 -16 49 -24L49 -11Z',rust,0)
    line('M-24 -19Q-21 -43 -12 -49M11 -47Q25 -36 26 -21',null,2.7)
    line('M-55 -16Q-3 -11 54 -19Q59 -7 54 4Q-3 12 -55 6Q-59 -2 -55 -16Z',cap,6.5)
    line('M-53 0Q-5 6 52 -3L52 2Q0 9 -53 4Z',rust,0)
    for(let x=-48;x<=48;x+=8)local(x,-3-.02*x-.0012*x*x,0,()=>line('M0 -6L-1 5',null,2.3))
    if(!back){
     line('M8 -17L33 -18L34 5L9 7Z',paper,3.4)
     for(const x of [12,30])line('M'+x+' -13l.3 3m.5 8v4',null,2)
     bolt(21,-5,.56)
    }
   })
  })
  g.restore();return
 }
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
   if(!globalThis.castArt?.paint(g,'Hands/Open',paper,ink,2.55,1.071)){line(approvedPalm,paper,3.4);line(approvedPalmFolds,null,1.7)}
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
function drawJo(g,{time,back,feet,step,jump,talk,weight,raise,dribble,playing,done,opponent=0}){
 const ink='#241d17',paper='#fff9ea',gold=['#ffc83d','#8fc7b3','#e78965','#af9cc7'][opponent]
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
   if(!globalThis.castArt?.paint(g,'Hands/Open',paper,ink,2.55,1.071)){line(approvedPalm,paper,3.4);line(approvedPalmFolds,null,1.7)}
  })
  g.restore()
 }
 arm(-1);arm(1)
 local(0,bob,.035*step-.035*raise,()=>{
  line('M-37 -90L-45 -57Q-26 -50 -6 -55L0 -67L5 -54Q28 -50 45 -58L38 -90Z',ink)
  g.strokeStyle=gold;line('M-34 -83L-38 -62M34 -83L38 -62',null,4);g.strokeStyle=ink
  line('M-21 -169Q-33 -166 -40 -157Q-27 -130 -37 -121L-45 -83Q-2 -75 45 -83L37 -121Q27 -130 40 -157Q31 -166 21 -169Z',gold,5.5)
  line('M-42 -90Q0 -83 42 -90M-25 -161Q0 -135 25 -161',null,3)
  if(opponent){
   g.fillStyle=ink;g.font='900 42px Nunito, sans-serif';g.textAlign='center';g.fillText(['','8','12','33'][opponent],0,-101)
  }else line('M-19 -127C-16 -144 6 -137 -3 -123L-18 -104H-1M9 -131L17 -136V-104M10 -104H24',null,6.7)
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
