// The same 360 × 600 playfield runs idle and under the glass. Only a real
// game can write a high score. Both flippers fire together on a single tap.
globalThis.pinballGame=(index,canvas)=>{
  const g=canvas.getContext('2d'),pi=Math.PI,claw=index===1
  const ink='#191b2b',cream='#fff1cc',gold='#ffcb53',red='#f06854',mint='#7ce1c6'
  const base=claw?'#492641':'#182541',dark=claw?'#703551':'#223c5c'
  const trim=claw?'#ff9356':'#65cbea',lit=claw?gold:mint
  const name=claw?'LUCKY CLAW':'MOON HOP',record='arcade.pinball.'+index
  const radius=8,arm=65,gravity=790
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
  function resetBall(){
    phase='ready';x=328;y=527;vx=vy=stroke=0;angle=.5;inLane=true
    for(const t of targets)t.flash=0
  }
  function tap(){
    if(phase==='over'){score=0;balls=3;resetBall()}
    if(phase==='ready'){
      phase='play';vy=-1060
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
        t.flash=.16;score+=t.r===19?150:100
      }
    }
    for(const s of sides){
      const ax=mirror(85,s),ay=493
      collide(ax,ay,ax+s*arm*Math.cos(angle),ay+arm*Math.sin(angle),8,.62,s*(angle-last)/dt)
    }
    const speed=Math.hypot(vx,vy)
    if(speed>1090){vx*=1090/speed;vy*=1090/speed}
    if(inLane&&vy>0&&y>=527){vy=-1100;vx=0}
    if(y>610){
      if(--balls>0)resetBall()
      else{
        phase='over'
        if(!demo&&score>best){best=score;globalThis.MH?.save(record,best)}
      }
    }
  }
  function advance(dt,demo){
    // Keep the ball's travel below its radius even on a slow frame.
    for(let left=Math.min(dt,.12);left>0;){
      if(demo&&(phase!=='play'||(y>466&&vy>0&&x<300&&!stroke)))tap()
      const h=Math.min(left,1/240)
      step(h,demo);left-=h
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
  function diamond(x,y,r,c){line([[x,y-r],[x,y+r]],c,r*.45);line([[x-r*.7,y],[x+r*.7,y]],c,r*.45)}
  function badge(){
    g.save();g.translate(161,404)
    if(claw){
      for(const s of sides){
        line([[0,-42],[s*37,-14],[s*31,16],[s*18,23]],mint,7)
        disc(s*16,-7,9,gold);disc(s*16,-7,5,red)
      }
      disc(0,-42,9,cream);disc(0,-42,4,ink)
      disc(0,4,21,gold);disc(0,11,11,cream)
      for(const s of sides)disc(s*8,2,2.7,ink)
      disc(0,9,4,ink);line([[-4,15],[0,13],[4,15]],ink,2)
    }else{
      disc(0,-7,29,gold);disc(11,-14,25,dark)
      for(const s of sides)disc(-20,s*9-6,3,'#de8945')
      diamond(15,-17,6,cream)
      g.rotate(-.32)
      disc(9,10,17,trim);disc(5,5,5,cream)
      line([[-24,17],[44,17]],ink,17);line([[-24,17],[44,17]],mint,11)
      for(let i=-2;i<=2;i++)disc(10+i*13,17,3,ink)
    }
    g.restore()
  }
  function draw(demo){
    g.save()
    g.scale(canvas.width/360,canvas.height/600)
    g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=ink;g.fillRect(0,0,360,600)
    g.fillStyle=base;g.fillRect(8,55,344,532)
    for(const s of sides){
      const p=a=>a.map(([x,y])=>[mirror(x,s),y])
      line(p([[18,255],[154,398],[98,490]]),dark,38)
      for(const [k,c] of [trim,gold,red].entries())
        line(p([[22+k*9,245],[22+k*9,337],[85+k*9,409]]),c,5)
      for(let j=0;j<4;j++)disc(mirror(102,s),400+j*17,4,j===Math.floor(clock*5)%4?cream:trim)
      for(const [j,k] of [[69,122],[105,93],[55,268],[125,197],[125,352],[89,367],[127,468]])
        diamond(mirror(j,s),k,5,j===69?gold:trim)
    }
    disc(161,400,52,dark);badge()
    text(name,161,449,19,cream,120)
    for(const [i,wall] of walls.entries()){
      line(wall,ink,11);line(wall,i<2?cream:i%2?red:trim,6)
    }
    for(let i=0;i<7;i++)line([[318,546+i*6],[338,541+i*6]],cream,3)
    for(let i=0;i<6;i++){
      const yy=213+i*49
      line([[320,yy+9],[328,yy],[336,yy+9]],i===5-Math.floor(clock*7)%6?cream:trim,4)
    }
    for(const {x,y,r,flash} of targets){
      if(flash>0)disc(x,y,r+5+flash*35,trim)
      disc(x,y+4,r+2,ink);disc(x,y,r,flash?cream:gold);disc(x,y,r-5,ink)
      disc(x,y,r-8,flash?gold:red);disc(x,y,r-11,flash?cream:base)
      diamond(x,y,r*.31,cream)
    }
    for(const s of sides){
      const ax=mirror(85,s),ay=493
      const bat=[[ax,ay],[ax+s*arm*Math.cos(angle),ay+arm*Math.sin(angle)]]
      line(bat,ink,22);line(bat,cream,16);line(bat,red,9);disc(ax,ay,4,ink)
      for(let k=0;k<2;k++)line([[mirror(31,s),476+k*15],[mirror(89,s),526+k*15]],k?gold:trim,5)
    }
    line([[16,47],[344,47]],trim,3)
    text(String(score).padStart(5,'0'),77,26,28,cream,120)
    text('BALL',236,26,16,trim,60)
    for(let i=0;i<3;i++)disc(278+i*24,26,8,i<balls?gold:dark)
    if(phase!=='over'){
      disc(x,y+3,11,ink);disc(x,y,8,'#a2b5cc');disc(x-1,y-2,6,cream);disc(x-3,y-3,3,'#fff')
    }else{
      g.fillStyle=ink;g.fillRect(24,215,274,109)
      text('GAME OVER',161,249,32,gold,250);text('BEST  '+best,161,291,24,cream,235)
    }
    text(demo?name:phase==='over'?'TAP TO REPLAY':phase==='ready'?'TAP TO LAUNCH':'TAP TO FLIP',161,565,22,lit,256)
    g.restore()
  }
  resetBall();draw(false)
  return {tap(){tap();draw(false)},frame(dt){if(phase==='play')advance(dt,false)},
    demo(t){advance(demoTime===undefined?0.06:Math.max(0,t-demoTime),true);demoTime=t}}
}
