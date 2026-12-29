// One input per machine. In the room, attract mode draws the same art on the
// same screen without advancing a player's round or writing a high score.
globalThis.cabinetGame=(index,canvas)=>{
 let g=canvas.getContext('2d')
 const ink='#211f2d',night='#151e39',navy='#344258',cream='#fff3cf',gold='#ffce4e',red='#ef5940',mint='#77dfba',blue='#67bce8'
 const {sin,cos,abs,min,max,PI}=Math
 const title=['MAC-MAN','OTHER SIDE','TONY PIGEON SKATE'][index],accent=[gold,mint,'#ff8973'][index]
 // Keep the scores from the old cabinets intact for those games.
 const record='arcade.best.'+title.toLowerCase().replaceAll(' ','-')
 let phase='ready',score=0,time=0,best=MH.load(record,0),game
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function line(pts,w,c=ink){
  g.beginPath();g.lineWidth=w;g.lineJoin=g.lineCap='round';g.strokeStyle=c
  for(const [x,y] of pts)g.lineTo(x,y)
  g.stroke()
 }
 function text(str,x,y,size,c,w=310){
  g.fillStyle=c;g.font='900 '+size+'px Nunito, "Arial Rounded MT Bold", sans-serif'
  g.textBaseline='middle';g.textAlign='center';g.fillText(str,x,y,w)
 }
 function stamp(x,y,s,art,t=0,direction=1){
  g.save();g.translate(x,y);g.scale(direction*s,s);art(t);g.restore()
 }
 function saveBest(){
  if(score>best){best=score;MH.save(record,best)}
 }
 function end(){
  if(phase!=='play')return
  phase='over'
  saveBest()
 }
 // A ribbed elbow noodle with two open ends rolls back and forth under the chute.
 function noodle(t){
  for(const s of [-1,1]){
   const dx=s*2*sin(18*t)
   line([[6*s,8],[6*s+dx,17],[6*s+dx+3,17]],4)
   line([[6*s+dx-1,17],[6*s+dx+3,17]],2,red)
  }
  function bend(width,c){
   g.beginPath();g.lineWidth=width;g.lineCap='butt';g.strokeStyle=c
   g.moveTo(-9,-12);g.quadraticCurveTo(-14,10,15,5);g.stroke()
  }
  bend(20,ink);bend(16,gold)
  for(let i=0;i<3;i++)line([[3+4*i,0],[2+4*i,10]],1.3,'#d88b30')
  for(const [x,y,angle] of [[-9,-12,.19],[15,5,1.42]]){
   for(const r of [9.9,8,5.4]){
    g.beginPath();g.fillStyle=r>9?ink:r>6?cream:'#95462b'
    g.ellipse(x,y,r,r*.46,angle,0,2*PI);g.fill()
   }
  }
  for(const x of [-11,-4]){dot(x,-2,3.3,cream);dot(x+.7,-2.4,1.9,ink)}
  line([[-9,4],[-6,5],[-3,3]],1.5)
 }
 function ball(x,y,c){
  dot(x,y,9,ink);dot(x,y,7.4,c);dot(x-2.5,y-2.7,2.1,cream)
 }
 function mac(){
  let x=62,dir=1,misses=0,next=0,n=0,pop=0,flash=0,caught=0,bite=0,biteX=0
  const balls=[],colors=[mint,red,gold,blue],bin=[161,257,112,53,204,84,238,147,61,265]
  function draw(t,attract){
   rect(0,0,320,232,'#2d3961')
   for(let i=0;i<8;i++)for(let j=0;j<5;j++){
    rect(41*i,20+38*j,39,36,(i+j)%2?'#36456e':'#33416a')
    rect(41*i+3,23+38*j,8,2,'#6577a0')
   }
   rect(0,19,320,19,ink);rect(0,22,320,10,'#8e5063')
   for(let i=-1;i<16;i++)rect(22*i+t*40%22,23,12,8,'#f9a056')
   rect(0,195,320,17,ink);rect(0,199,320,9,'#93627e')
   for(let j=0;j<20;j++)dot(j*16+6,203,3,cream)
   if(attract){
    for(let j=0;j<4;j++){
     const f=(t*.65+j*.25)%1
     ball(160+98*sin(t*2.35+(1-f)*3.6),32+137*f,colors[j])
    }
   }else{
    for(const b of balls)ball(b.x,b.y,b.color)
    if(flash>0)rect(0,195,320,6,red)
   }
   const px=attract?160+98*sin(t*2.35):x
   if(!attract&&pop>0)text('+'+bite,biteX,137-48*(.4-pop),17,bite===2?gold:cream)
   stamp(px,173,1.14+pop*.28,noodle,t,attract?(cos(t*2.35)>0?1:-1):dir)
  }
  return {
   icon:noodle,hint:'TAP TO TURN    •    3 MISSES AND OUT',goal:'Catch balls. A direct bite earns 2!',
   hud(){
    for(let j=0;j<3;j++)dot(141+19*j,10,5,j<3-misses?red:'#544969')
   },
   tap(){dir=-dir},
   step(dt){
    x+=dir*(143+min(60,caught*3))*dt
    if(x<23||x>297){x=min(297,max(23,x));dir=-dir}
    pop=max(0,pop-dt);flash=max(0,flash-dt);next-=dt
    if(next<=0){
     const v=78+min(56,caught*2)
     balls.push({x:bin[n%bin.length],y:36,v,color:colors[n%4]})
     n++;next=1.52-min(.48,.021*caught)
    }
    for(let i=balls.length-1;i>=0;i--){
     const b=balls[i];b.y+=b.v*dt
     // The upright opening sits ten pixels behind Mac's center, on either turn.
     const direct=b.y>=149&&b.y<=159&&abs(b.x-(x-dir*10))<=9
     if(direct||(b.y>=159&&b.y<=183&&abs(b.x-x)<25)){
      balls.splice(i,1);caught++;bite=direct?2:1;biteX=b.x;score+=bite;pop=.4
     }
     else if(b.y>192){
      balls.splice(i,1);flash=.24
      if(++misses===3)end()
     }
    }
   },draw
  }
 }
 // The two high-tops bound together across one carriageway at a time.
 function shoes(t){
  for(let i=0;i<2;i++){
   g.save();g.translate(i?6:-5,i?4:-5)
   g.rotate(.08*cos(t*8+i*PI))
   const shape=[[-11,-10],[2,-10],[3,-3],[12,0],[15,5],[15,9],[-11,9],[-11,-10]]
   line(shape,4);g.fillStyle=cream;g.fill()
   line([[-10,5],[14,5]],1.5);line([[0,-6],[3,-6]],2)
   line([[1,-2],[5,-2]],2);line([[5,1],[8,1]],2)
   dot(-5,-3,4,ink);dot(-5,-3,3,gold)
   dot(-6,-4,.65,ink);dot(-4,-4,.65,ink)
   line([[-6,-2],[-5,-1.5],[-4,-2]],.85)
   g.restore()
  }
 }
 function cross(){
  let row=0,wave=0,hop=0,waiting=0,queued=false,traffic=0
  // Lane centers are separated by 25 pixels. Each row has its own tempo.
  const lanes=[[-56,41,267,gold],[77,180,221,red],[-66,95,213,blue],[59,18,246,mint],[-96,206,288,'#cb7baa']]
  const demoPeriod=4.4,hopTime=.17,pace=()=>1+min(.6,wave*.09)
  const carRadius=26,laneRadius=12,laneSpacing=25
  const laneY=i=>189-laneSpacing*i
  function cars(t,visit,attract=false){
   for(const [i,[v,start,gap,c]] of lanes.entries()){
    // In attract mode each car completes whole laps and leaves a gap for
    // the demonstration hop. Real play uses independent speeds and offsets.
    const laps=Math.sign(v)*(abs(v)>70?2:1)
    const offset=attract?160+gap*(.5+laps*(t-.46-i*.56)/demoPeriod):start+t*v
    const pos=(offset%gap+gap)%gap
    for(let x=pos-gap;x<347;x+=gap)if(x>-27)visit(x,laneY(i+1),c,Math.sign(v),i)
   }
  }
  // Predict the car positions during the part of a hop spent in each lane.
  // The light is advice only. A tap always moves the shoes.
  function clearHop(){
   let clear=true
   cars(traffic,(x,y,c,dir,i)=>{
    const lane=i+1
    if(lane!==row&&lane!==row+1)return
    const speed=lanes[i][0]*pace()
    // Leave 300ms after landing to plan the next move.
    const exit=hopTime*laneRadius/laneSpacing
    const a=x+speed*(lane===row?0:hopTime-exit)
    const b=x+speed*(lane===row?exit:hopTime+.3)
    if(min(a,b)<160+carRadius&&max(a,b)>160-carRadius)clear=false
   })
   return clear
  }
  function auto(x,y,c,dir,i){
   g.save();g.translate(x,y);g.scale(dir,1)
   rect(-22,-6,44,13,ink);rect(-14,-11,26,7,ink)
   rect(-12,-9,22,5,c);rect(-10,-9,7,4,night);rect(0,-9,8,4,night)
   rect(-20,-4,40,9,c);rect(15,-3,5,3,cream);rect(-20,-2,4,3,red)
   if(i===0)for(let j=-4;j<4;j++)rect(j*2,j%2?0:-2,2,2,ink)
   for(const k of [-12,12]){dot(k,6,4.5,ink);dot(k,6,2,cream)}
   g.restore()
  }
  function draw(t,attract){
   rect(0,0,320,232,'#485266')
   for(let j=0;j<2;j++){
    const y=j?177:20
    rect(0,y,320,34,'#bba98a')
    for(let x=12;x<320;x+=38)rect(x,y,2,34,'#917d65')
    rect(0,j?177:50,320,4,cream)
    for(const x of [62,255]){
     rect(x,y+8,3,14,ink);dot(x+1,y+7,8,ink);dot(x+1,y+7,5,j?gold:mint)
    }
   }
   for(let y=58;y<177;y+=11)rect(136,y,48,6,'#bec9bf')
   for(let y=76;y<177;y+=25){
    for(let x=8;x<320;x+=28)if(x<122||x>173)rect(x,y,15,2,y===126?gold:cream)
   }
   cars(attract?t:traffic,auto,attract)
   const cycle=min(6,max(0,(t%demoPeriod-.33)/.56))
   const step=attract?Math.floor(cycle):row
   const advance=attract?min(1,(cycle-step)*.56/hopTime):hop>0?1-hop/hopTime:0
   const y=laneY(step+advance)
   g.save();g.translate(160,y)
   dot(0,0,13,night);dot(0,0,11,mint)
   stamp(0,-5*sin(PI*advance),.58,shoes,t)
   g.restore()
   if(waiting>0)text('ACROSS!  +5',160,111,23,gold)
  }
  return {
   icon:shoes,hint:'TAP TO HOP    •    DODGE TRAFFIC',goal:'Hop on green. Reach the far sidewalk!',
   hud(){
    if(waiting>0||hop>0)return
    const go=clearHop()
    rect(134,2,52,16,go?mint:red);text(go?'GO':'WAIT',160,11,13,ink)
   },
   tap(){
    if(waiting>0)return
    if(hop>0)queued=true
    else hop=hopTime
   },
   step(dt){
    traffic+=dt*pace()
    if(waiting>0){
     waiting-=dt
     if(waiting<=0){row=0;wave++}
     return
    }
    if(hop>0){
     hop=max(0,hop-dt)
     if(!hop){
      row++;score++
      if(row===6){score+=5;waiting=.72;queued=false;return}
      if(queued){hop=hopTime;queued=false}
     }
    }
    const y=laneY(row+(hop>0?1-hop/hopTime:0))
    cars(traffic,(x,cy)=>{
     if(abs(x-160)<carRadius&&abs(cy-y)<laneRadius)end()
    })
   },draw
  }
 }
 // Tony threads an endless Brooklyn block of bags and lidded trash cans.
 function pigeon(t){
  const kick=sin(t*9)*.08
  line([[-19,12],[-14,15],[14,15],[19,12]],5)
  line([[-19,11],[-14,14],[14,14],[19,11]],2,gold)
  for(const x of [-11,11]){dot(x,18,3,ink);dot(x,18,1.8,cream)}
  for(const x of [-6,6]){line([[x,6],[x,12],[x+3,12]],3);line([[x,7],[x,11],[x+3,11]],1.4,red)}
  line([[-19,-1],[-10,2]],6)
  dot(0,0,12,ink);dot(0,0,10,'#c9d5d5')
  dot(6,-5,9,ink);dot(6,-5,7.6,mint)
  dot(8,-10,9,ink);dot(8,-10,7.5,'#92adca')
  line([[15,-10],[21,-7],[15,-6],[15,-10]],2);g.fillStyle=gold;g.fill()
  dot(10,-11,3,cream);dot(11,-11,1.7,ink)
  g.save();g.rotate(kick)
  line([[-14,1],[-6,-3.5],[0,1],[-6,6],[-13,6],[-14,1]],3)
  g.fillStyle='#718aab';g.fill()
  for(const x of [-10,-6])line([[x,4],[x+2,1]],1.1)
  g.restore()
  line([[-2,-15],[1,-19],[12,-19],[15,-15],[-2,-15]],3)
  g.fillStyle=red;g.fill();line([[-4,-15],[10,-15]],2,ink)
 }
 function skate(){
  let track=0,jump=0,last=-1,queued=false,cleared=0,bonus=0
  const trash=[]
  function spawn(x){
   const n=++last
   trash.push({x,bin:n%3!==0,token:n%2===1,scored:false})
  }
  spawn(343)
  function token(x,t){
   const y=57+2*sin(t*6)
   dot(x,y,12,ink);dot(x,y,10,gold)
   for(const s of [-1,1])dot(x+3*s,y-3,1.6,ink)
   line([[x-5,y+2],[x-3,y+5],[x,y+6],[x+3,y+5],[x+5,y+2]],2)
  }
  function drawTrash(x,bin){
   g.save();g.translate(x,185)
   if(bin){
    rect(-13,-33,26,33,ink);rect(-10,-31,20,28,'#699a88')
    rect(-15,-35,30,7,ink);rect(-13,-33,26,3,mint)
    rect(-5,-38,10,4,ink)
    for(const x of [-6,0,6])rect(x,-25,2,19,navy)
   }else{
    dot(1,-12,13,ink);dot(-6,-9,9,ink)
    line([[-4,-28],[1,-23],[6,-28]],4,ink)
    line([[-9,-12],[-7,-16],[-3,-18]],2,'#78839a')
    line([[-4,-23],[4,-23]],2,gold)
   }
   g.restore()
  }
  function draw(t,attract){
   rect(0,0,320,232,'#87c6ce');dot(255,53,24,'#ffe79a')
   const dist=attract?t*137:track
   for(let j=0;j<10;j++){
    const x=j*44-dist*.15%44-44,y=79+j*37%34
    rect(x,y,45,80,'#66939c');rect(x+10,y-9,7,9,'#66939c')
   }
   for(let j=0;j<6;j++){
    const x=(j*100-dist*.42%600+600)%600-100,y=85+j%3*9
    rect(x,y,98,74,['#ae6348','#a75145','#c27f52'][j%3]);rect(x-1,y,100,5,ink)
    for(let k=0;k<4;k++){
     rect(x+8+23*k,y+11,14,24,ink);rect(x+10+23*k,y+14,10,18,cream)
     rect(x+8+23*k,y+18,14,3,ink)
    }
   }
   rect(0,151,320,32,'#e1bf96')
   for(let x=-(dist%48);x<320;x+=48)rect(x,151,2,32,'#ac937e')
   rect(0,182,320,4,ink);rect(0,186,320,26,navy)
   for(let x=-(dist%64);x<320;x+=64)rect(x,200,36,3,gold)
   if(attract){
    for(let i=0;i<2;i++){
     const x=352-((dist+192*i)%384)
     drawTrash(x,!!i);if(i)token(x,t)
    }
   }else{
    for(const ob of trash){drawTrash(ob.x,ob.bin);if(ob.token)token(ob.x,t)}
    if(bonus>0)text('+2',72,37+bonus*40,17,night)
   }
   const lift=attract?min(1,max(0,.5-((dist+8)%192-96)/118)):jump
   const f=4*lift*(1-lift)
   if(f>0)line([[54+9*f,181],[90-9*f,181]],4,'#a97f64')
   g.save();g.translate(72,160-74*f);g.rotate(-.34*f*(2*lift-1))
   stamp(0,0,1.12,pigeon,t)
   g.restore()
  }
  return {
   icon:pigeon,hint:'TAP TO OLLIE    •    CLEAR THE TRASH',goal:'Jump the trash. Grab a smiley for +2!',
   tap(){if(!jump)jump=1;else if(jump<.19)queued=true},
   step(dt){
    const dx=(147+min(90,cleared*4.3))*dt
    track+=dx;bonus=max(0,bonus-dt)
    jump=max(0,jump-dt/.86)
    if(!jump&&queued){jump=1;queued=false}
    for(const ob of trash){
     ob.x-=dx
     if(abs(ob.x-72)<25&&74*4*jump*(1-jump)<(ob.bin?33:24)){end();return}
     if(ob.token&&abs(ob.x-72)<12&&4*jump*(1-jump)>.88){
      ob.token=false;score+=2;bonus=.4
     }
     if(ob.x<42&&!ob.scored){ob.scored=true;score++;cleared++}
    }
    if(trash[0].x<-27)trash.shift()
    // Keep spacing in world distance, including any travel past the spawn line.
    const next=trash.at(-1).x+219+last*29%56
    if(next<343)spawn(next)
   },draw
  }
 }
 function reset(){time=score=0;game=[mac,cross,skate][index]()}
 function paint(){
  game.draw(time,false)
  rect(0,0,320,20,night);rect(0,211,320,21,night)
  text('SCORE  '+score,66,11,15,cream,116);text('BEST  '+best,254,11,15,gold,116)
  if(phase==='play')game.hud?.()
  text(game.hint,160,222,14,accent,304)
  if(phase!=='play'){
   const ready=phase==='ready'
   rect(10,57,300,120,ink);rect(12,59,296,112,accent);rect(15,62,290,106,night)
   text(ready?title:'GAME OVER',160,86,26,accent,264)
   text(ready?game.goal:'SCORE  '+score+'     •     BEST  '+best,160,114,15,cream,267)
   rect(67,132,186,26,accent)
   text(ready?'TAP TO START':'TAP TO RETRY',160,146,16,night)
  }
 }
 reset();paint()
 return {
  title,saveBest,
  icon(ctx,x,y,scale){
   const sprite=document.createElement('canvas')
   sprite.width=sprite.height=180
   const tmp=sprite.getContext('2d')
   tmp.translate(90,90);tmp.scale(3.8,3.8)
   const main=g
   try{g=tmp;game.icon(0)}finally{g=main}
   ctx.drawImage(sprite,x-90*scale,y-90*scale,180*scale,180*scale)
  },
  demo(t){
   game.draw(t,true)
   for(let y=3;y<232;y+=5)rect(0,y,320,1,'#14162338')
  },
  tap(){
   if(phase!=='play'){reset();phase='play'}
   else game.tap()
   paint()
  },
  frame(dt){
   if(phase!=='play')return
   // Substeps keep collision timing consistent on slower phones.
   for(let left=min(.12,dt);left>0&&phase==='play';){
    const step=min(left,1/120)
    time+=step;game.step(step);left-=step
   }
   paint()
  }
 }
}
