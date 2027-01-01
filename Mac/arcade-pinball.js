// The same 360 × 600 playfield runs idle and under the glass. Only a real
// game can write a high score. Both flippers fire together on a single tap.
globalThis.pinballGame=(index,canvas)=>{
  const glass=canvas.getContext('2d'),pi=Math.PI,claw=index===1
  let g=glass
  const ink='#191b2b',cream='#fff1cc',gold='#ffcb53',red='#f06854',mint='#7ce1c6'
  const base=claw?'#492641':'#182541',dark=claw?'#703551':'#223c5c'
  const trim=claw?'#ff9356':'#65cbea',lit=claw?gold:mint
  const name=claw?'LUCKY CLAW':'MOON HOP',record='arcade.pinball.'+index
  const radius=8,arm=57,gravity=790
  const targets=(claw?[[92,180],[230,180],[161,264],[78,333],[244,333]]:
    [[161,148],[85,233],[237,233],[161,321]]).map(([x,y],i)=>({x,y,r:i>2?19:24,flash:0}))
  const sides=[1,-1],mirror=(x,s)=>s===1?x:322-x
  const walls=[
    [[14,390],[14,140],[18,111],[32,87],[55,71],[84,65],[269,65],[298,70],[324,85],[340,105],[346,135],[346,572]],
    [[310,136],[310,572]]
  ]
  for(const s of sides){
    const rail=points=>points.map(([x,y])=>[mirror(x,s),y])
    walls.push(rail([[14,390],[23,443],[85,493]]),
      rail([[49,390],[81,453],[48,430],[49,390]]))
  }
  const segments=walls.flatMap(w=>w.slice(1).map((p,i)=>[...w[i],...p]))
  let x,y,vx,vy,score=0,balls=3,best=globalThis.MH?.load(record,0)||0
  let phase='ready',clock=0,stroke=0,angle=.5,inLane=true,demoTime
  // The four inserts stay lit between balls. Orbit pays a timed multiplier.
  // On the plush table the two pairs unlock the middle prize instead.
  let double=0,award='',notice=0,recoil=0,recordSet=false,active=false,carry=0
  const bank=targets.filter((t,i)=>!claw||i!==2)
  const count=()=>bank.reduce((n,t)=>n+(t.lit?1:0),0)
  const trail=[]
  function resetBank(){for(const t of bank)t.lit=false}
  function saveBest(){
    if(!active||score<=best)return
    best=score;recordSet=true;globalThis.MH?.save(record,best)
  }
  function hit(t){
    const center=claw&&t===targets[2],jackpot=center&&count()===4
    const points=(t.r===19?150:100)*(double>0?2:1)
    t.flash=.22;t.value=points;score+=points
    if(!center&&!double)t.lit=true
    if(jackpot){
      score+=1000;resetBank();notice=1.4;award='PRIZE +1000'
    }else if(!claw&&!double&&count()===4){
      double=8;notice=1.2;award='ORBIT ×2'
    }
  }
  function resetBall(){
    phase='ready';x=328;y=527;vx=vy=stroke=0;angle=.5;inLane=true
    trail.length=0;notice=0;recoil=0
    for(const t of targets)t.flash=0
  }
  // Shorter bats leave a ball-wide gap at full extension. Stagger the
  // three plunger pulls so an unattended replay cannot loop one path.
  const pulls=claw?[985,1005,1040]:[975,1005,1080]
  function tap(){
    if(phase==='over'){score=0;balls=3;double=0;recordSet=false;resetBank();resetBall()}
    if(phase==='ready'){
      if(active&&balls===3)globalThis.lacesPlaytest?.activity(name)
      phase='play';vy=-pulls[3-balls]
    }else if(stroke<=0||stroke>.132)stroke=.0001
  }
  // Resolve against the nearest point on a rail or moving bat. Transfer only
  // the part of the bat's velocity that pushes into the ball.
  function collide(ax,ay,bx,by,r,bounce,omega=0){
    const dx=bx-ax,dy=by-ay
    const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
    const nx=x-ax-u*dx,ny=y-ay-u*dy,d2=nx*nx+ny*ny
    if(d2>=(radius+r)**2)return false
    const d=Math.sqrt(d2)||1
    x+=nx*((radius+r)/d-1);y+=ny*((radius+r)/d-1)
    const speed=(vx*nx+vy*ny-omega*u*(dx*ny-dy*nx))/d
    if(speed>=0)return false
    vx-=(1+bounce)*speed*nx/d;vy-=(1+bounce)*speed*ny/d
    return true
  }
  function step(dt,demo){
    clock+=dt
    notice=Math.max(0,notice-dt);recoil=Math.max(0,recoil-dt)
    if(double>0){double=Math.max(0,double-dt);if(!double)resetBank()}
    for(const t of targets)t.flash=Math.max(0,t.flash-dt)
    const last=angle
    if(stroke>0){stroke+=dt;if(stroke>=.22)stroke=0}
    angle=.50-1.02*Math.min(1,stroke/.065,(.22-stroke)/.11)
    if(phase!=='play')return
    vy+=gravity*dt
    x+=vx*dt;y+=vy*dt
    if(x<299)inLane=false
    if(!inLane&&y>124&&x>299){x=299;vx=-Math.abs(vx)*.75}
    for(const rail of segments)collide(...rail,3,.87)
    for(const t of targets){
      if(!collide(t.x,t.y,t.x,t.y,t.r,.92))continue
      if(t.flash<=0){
        const kick=Math.max(100,535-Math.hypot(vx,vy))
        vx+=(x-t.x)*kick/(radius+t.r);vy+=(y-t.y)*kick/(radius+t.r)
        hit(t)
      }
    }
    for(const s of sides){
      const ax=mirror(85,s),ay=493
      if(collide(ax,ay,ax+s*arm*Math.cos(angle),ay+arm*Math.sin(angle),8,.62,s*(angle-last)/dt)
        &&angle<last&&y<ay+arm*Math.sin(last)+radius){
        // A clean contact near the tip drives across the table. A catch
        // closer to the hinge sends a slower shot back up the same side.
        const u=Math.min(1,Math.abs(x-ax)/arm)
        vy=Math.min(vy,-550-260*u)
        vx=.64*vx+s*(u-.45)*370
        recoil=.125
      }
    }
    const speed=Math.hypot(vx,vy)
    if(speed>1090){vx*=1090/speed;vy*=1090/speed}
    if(inLane&&vy>0&&y>=527){vy=-1100;vx=0}
    if(y>610){
      if(--balls>0)resetBall()
      else{
        phase='over'
        if(!demo)saveBest()
      }
    }
  }
  function advance(dt,demo){
    // Keep the ball's travel below its radius even on a slow frame.
    carry+=Math.min(dt,.12)
    const h=1/240
    while(carry>=h){
      carry-=h
      if(phase!=='play'&&!demo){carry=0;break}
      if(demo&&(phase!=='play'||(y>466&&vy>0&&x<300&&!stroke)))tap()
      step(h,demo)
      const last=trail[trail.length-1]
      if(!last||Math.hypot(last.x-x,last.y-y)>5){
        trail.push({x,y,t:clock})
        if(trail.length>8)trail.shift()
      }
    }
    draw(demo)
  }
  function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  function line(points,color,w){
    g.lineWidth=w;g.strokeStyle=color;g.beginPath()
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
  }
  function text(word,x,y,size,color,width=300){
    g.font='900 '+size+'px "Arial Rounded MT Bold", Nunito, sans-serif'
    g.fillStyle=color;g.fillText(word,x,y,width)
  }
  function poly(points,color){
    g.fillStyle=color;g.beginPath()
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()
  }
  function star(x,y,r,c,n=5){
    const pts=[]
    for(let i=0;i<2*n;i++){
      const l=i%2?r*.46:r
      pts.push([x+l*Math.sin(i*pi/n),y-l*Math.cos(i*pi/n)])
    }
    poly(pts,c)
  }
  function paw(x,y,r,c){
    disc(x,y+r*.25,r*.52,c)
    for(const s of sides){
      disc(x+s*r*.32,y-r*.61,r*.246,c)
      disc(x+s*r*.76,y-r*.14,r*.23,c)
    }
  }
  function bear(x,y,z){
    g.save();g.translate(x,y);g.scale(z,z)
    for(const s of sides){
      disc(s*16,-13,10,ink);disc(s*16,-13,7,gold);disc(s*16,-13,4,red)
    }
    disc(0,0,22,ink);disc(0,0,19,gold);disc(0,7,9,cream)
    for(const s of sides)disc(s*8,-2,2.6,ink)
    disc(0,5,3.6,ink);line([[-4,11],[0,9],[4,11]],ink,1.8)
    g.restore()
  }
  function badge(){
    g.save();g.translate(161,401)
    if(claw){
      for(const s of sides){
        const bar=[[0,-42],[s*37,-14],[s*31,16],[s*18,23]]
        line(bar,ink,12);line(bar,mint,7)
        disc(s*37,-14,6,ink);disc(s*37,-14,3,cream)
      }
      disc(0,-42,9,ink);disc(0,-42,6,cream);disc(0,-42,3,red)
      bear(0,4,1)
    }else{
      disc(-8,-10,30,ink);disc(-8,-10,27,gold)
      disc(-25,-16,5,'#df8546');disc(-23,-4,3,'#df8546');disc(-13,-28,3,'#df8546')
      star(29,-20,8,cream,4)
      g.rotate(-.31)
      disc(7,6,20,ink);disc(7,6,16,mint)
      for(const s of sides)disc(7+s*5,1,2.6,ink)
      poly([[-33,14],[4,5],[44,14],[31,28],[-21,28]],ink)
      poly([[-25,16],[4,9],[37,16],[29,24],[-18,24]],trim)
      for(let i=-2;i<=2;i++)disc(6+i*11,18,2.6,i%2?red:cream)
    }
    g.restore()
  }
  function field(){
    g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=ink;g.fillRect(0,0,360,600)
    g.fillStyle=base;g.fillRect(8,55,344,532)
    g.fillStyle=ink;g.fillRect(312,136,32,445)
    if(claw){
      // A striped circus tent and a rack of plush prizes.
      for(let i=0;i<12;i+=2)poly([[161,291],[36+i*22,77],[58+i*22,77]],dark)
      for(let i=0;i<9;i++){
        const l=35+i*28,top=112-21*Math.abs(4-i)/4
        poly([[l,top],[l+13,top+14],[l+28,top]],i%2?red:gold)
      }
      for(const s of sides){
        const l=mirror(37,s)
        for(let i=0;i<3;i++)line([[l,160],[l+s*45,198+i*13]],dark,5)
        for(let i=0;i<5;i++)disc(l,201+i*22,4,i%2?trim:gold)
        for(let i=0;i<3;i++)paw(mirror(75+i*29,s),257+10*Math.sin(i*3),9,dark)
      }
    }else{
      for(let i=0;i<72;i++)disc(29+(i*89)%264,104+(i*53)%341,i%4?1.3:2,i%3?dark:trim)
      g.save();g.translate(161,235);g.rotate(-.51);g.scale(.96,.54)
      for(const r of [142,153,164]){
        g.beginPath();g.arc(0,0,r,0,2*pi);g.strokeStyle=dark;g.lineWidth=6;g.stroke()
      }
      g.restore()
      for(const s of sides){
        for(const [x,y,r] of [[55,157,7],[119,196,5],[68,290,9],[112,367,6],[83,114,6]])star(mirror(x,s),y,r,trim,4)
        for(let j=0;j<3;j++)line([[mirror(33+j*9,s),303-j*9],[mirror(96+j*9,s),376-j*9]], [trim,gold,red][j],5)
      }
    }
    for(const s of sides){
      const pair=a=>a.map(([x,y])=>[mirror(x,s),y])
      line(pair([[21,333],[100,414],[71,471]]),dark,12)
      poly(pair([[49,390],[81,453],[48,430]]),red)
      for(let j=0;j<3;j++)line(pair([[31,475+j*15],[89,526+j*15]]),[trim,gold,red][j],5)
    }
    disc(161,397,49,ink);disc(161,397,45,dark);badge()
    line([[104,448],[218,448]],ink,25)
    text(name,161,449,18,cream,122)
    for(const [i,wall] of walls.entries()){
      line(wall,ink,11);line(wall,i<2?cream:i%2?red:trim,6)
    }
    for(let i=0;i<6;i++)line([[319,546+i*6],[337,541+i*6]],cream,3)
    line([[18,47],[342,47]],trim,3)
  }
  // Cache the printed artwork separately from the bulbs and moving metal.
  // A one-time canvas keeps the two attract loops cheap on the room camera.
  let print
  if(typeof OffscreenCanvas==='function'){
    print=new OffscreenCanvas(360,600)
    const surface=print.getContext('2d')
    if(surface){g=surface;field();g=glass}
    else print=null
  }
  let buttonPaint
  function draw(demo){
    buttonPaint=globalThis.scribbleButtonPaint
    g.save()
    g.scale(canvas.width/360,canvas.height/600)
    g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle'
    if(print)g.drawImage(print,0,0)
    else field()
    // The lamp bank tracks a descending ball into the striking zone.
    const approach=phase==='play'&&!inLane&&vy>0&&y>370&&y<517
    for(const s of sides){
      for(let j=0;j<4;j++){
        const on=approach?y>370+j*25:j===Math.floor(clock*5)%4
        disc(mirror(94,s),397+j*16,4,recoil?cream:on?gold:trim)
      }
      const ax=mirror(85,s),ay=493
      const bat=[[ax,ay],[ax+s*arm*Math.cos(angle),ay+arm*Math.sin(angle)]]
      line(bat,ink,22);line(bat,cream,16);line(bat,recoil?gold:approach&&y>433?lit:red,9);disc(ax,ay,5,ink);disc(ax,ay,2,gold)
    }
    for(let i=0;i<6;i++){
      const yy=213+i*49
      line([[320,yy+9],[328,yy],[336,yy+9]],i===5-Math.floor(clock*7)%6?cream:trim,4)
    }
    const prize=claw&&count()===4
    for(const t of targets){
      const {x,y,r,flash}=t,center=claw&&t===targets[2]
      const hot=center?prize:t.lit
      if(flash||center&&hot&&Math.sin(clock*8)>0){
        for(let i=0;i<8;i++){
          const u=Math.cos(i*pi/4),v=Math.sin(i*pi/4)
          line([[x+u*(r+6),y+v*(r+6)],[x+u*(r+12+flash*27),y+v*(r+12+flash*27)]],gold,3)
        }
      }
      disc(x,y+4,r+3,ink);disc(x,y,r+2,ink);disc(x,y,r,flash?cream:hot?gold:trim)
      disc(x,y,r-4,ink);disc(x,y,r-7,hot?gold:dark)
      if(center)bear(x,y,.58)
      else (claw?paw:star)(x,y,r*.54,hot?ink:cream)
      if(flash){
        // Keep the top star's score out of the objective strip.
        const tx=y<160?x+64:x,ty=y-(y<160?0:r+8)-(.22-flash)*46
        text('+'+t.value,tx,ty,19,ink);text('+'+t.value,tx,ty-2,19,cream)
      }
    }
    const intro=phase==='ready'&&balls===3
    const objective=intro?(claw?'LIGHT 4 PAWS':'4 STARS = ×2'):
      double?'×2   '+Math.ceil(double)+'s':
      prize?'HIT THE BEAR!':(claw?'PAWS  ':'STARS  ')+count()+'/4'
    line([[90,94],[232,94]],ink,30)
    text(notice?award:objective,161,95,20,notice||prize||double?gold:cream,143)
    text(String(score).padStart(5,'0'),75,25,29,cream,129)
    text('BEST  '+best,195,25,17,trim,108)
    for(let i=0;i<3;i++){
      disc(272+i*26,25,8,i<balls?gold:dark)
      if(i<balls)disc(270+i*26,23,2,cream)
    }
    if(phase!=='over'){
      for(const dot of trail){
        const life=1-(clock-dot.t)/.065
        if(life>0)disc(dot.x,dot.y,5*life,trim)
      }
      disc(x,y+2,12,ink);disc(x,y,9,'#96b8ce');disc(x-1,y-2,7,cream);disc(x-3,y-3,4,'#fff')
    }else{
      line([[58,253],[264,253]],gold,103);line([[58,253],[264,253]],ink,96)
      text('GAME OVER',161,237,31,cream,237)
      text((recordSet?'NEW BEST  ':'BEST  ')+best,161,273,24,gold,241)
    }
    // The idle marquee is artwork, not a playable control.
    const action=phase==='over'?'pinballReplay':phase==='ready'?'pinballLaunch':'pinballFlip'
    const face=demo?ink:buttonPaint?.(action,'base',ink)??ink
    const label=demo?lit:buttonPaint?.(action,'ink',lit)??lit
    line([[50,564],[272,564]],face,34)
    const input=globalThis.navigator?.maxTouchPoints>0||globalThis.matchMedia?.('(any-pointer: coarse)').matches?'PRESS':'TAP'
    text(demo?name:input+' TO '+(phase==='over'?'REPLAY':phase==='ready'?'LAUNCH':'FLIP'),161,565,22,label,244)
    g.restore()
  }
  resetBall();draw(false)
  return {saveBest,tap(){active=true;tap();draw(false)},frame(dt){
      if(phase==='play')advance(dt,false)
      else if(buttonPaint!==globalThis.scribbleButtonPaint)draw(false)
    },
    demo(t){advance(demoTime===undefined?0.06:Math.max(0,t-demoTime),true);demoTime=t}}
}
