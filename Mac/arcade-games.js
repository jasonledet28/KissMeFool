// One button per cabinet. Each instance owns only its canvas and play state.
globalThis.cabinetGame=(index,canvas)=>{
 const g=canvas.getContext('2d')
 const ink='#24212b',night='#191e30',navy='#344258',cream='#fff0c9',gold='#ffcc54',red='#e16446',mint='#7eccae',blue='#659bc1'
 const round=Math.round,abs=Math.abs
 const record='arcade.best.'+index
 let phase='ready',time=0,score=0,best=MH.load(record,0),game
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(round(x),round(y),r,0,Math.PI*2);g.fill()}
 function text(label,x,y,size,color,width=152){
  g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color
  g.fillText(label,x,y,width)
 }
 function end(){
  phase='over'
  if(score>best){best=score;MH.save(record,best)}
 }
 function roof(){
  let offset=0,y=86,vy=0,grounded=true,roofId=0
  const runs=[{x:0,end:111,id:0}]
  function extend(){
   while(runs.at(-1).end-offset<160){
    const prev=runs.at(-1),id=prev.id+1,x=prev.end+20+Math.min(10,id)+id*7%5
    runs.push({x,end:x+64+id*19%31,id})
   }
  }
  extend()
  return {
   hint:'TAP TO JUMP',
   tap(){if(grounded){grounded=false;vy=-172}},
   step(dt){
    offset+=(56+Math.min(36,score*3))*dt
    if(runs[0].end<offset)runs.shift()
    extend()
    const support=runs.find(r=>r.x<=offset+56&&r.end>=offset+43)
    if(!support)grounded=false
    if(!grounded){
     const before=y
     vy+=460*dt;y+=vy*dt
     if(support&&before<=86&&y>=86&&vy>0){
      grounded=true;vy=0;y=86
      if(support.id!==roofId){score++;roofId=support.id}
     }
    }
    if(y>110)end()
   },
   draw(){
    dot(122,35,15,gold)
    for(let j=0;j<11;j++){
     const x=160-(20*j+offset*.34)%220,h=40+j*41%36
     rect(x,h,19,80,'#405270')
     for(let row=0;row<3;row++)rect(x+4,h+5+row*8,4,4,row===j%3?cream:blue)
    }
    for(const r of runs){
     const x=r.x-offset,w=r.end-r.x
     rect(x,86,w,20,'#a25d47');rect(x,86,w,4,red)
     for(let j=5;j<w-8;j+=16)rect(x+j,94,7,7,ink)
    }
    const lift=grounded?round(Math.sin(time*21)):0
    rect(43,y-8+lift,17,7,cream);rect(43,y-15+lift,10,9,cream)
    rect(43,y-3+lift,18,3,mint);rect(45,y-12+lift,4,4,gold)
    rect(52,y-8+lift,3,2,ink)
   }
  }
 }
 function swish(){
  let aim=0,flight=0,target=0,hits=0
  return {
   hint:'TAP IN THE YELLOW',
   tap(){if(!flight){flight=.001;target=112+(aim-.5)*62}},
   step(dt){
    if(!flight){aim=.5-.5*Math.cos(time*(3.25+Math.min(score*.25,3)));return}
    flight+=dt
    if(flight>=.8){
     if(abs(target-112)<=8)score++
     hits++
     flight=0
     if(hits===10)end()
    }
   },
   draw(){
    rect(0,81,160,23,'#a25d47');rect(0,81,160,2,cream)
    rect(129,18,5,36,cream);rect(134,48,4,33,blue)
    for(let x=99;x<127;x+=6)rect(x,51,2,11,cream)
    rect(100,58,25,2,cream)
    // At u=.75 the descending ball crosses the rim. The target is fixed at release.
    const u=flight/.8,x=18+(target-18)*Math.min(1,u/.75),y=72-151*u*(1-u)+7*u
    dot(x,y,8,ink);dot(x,y,7,gold);rect(x-6,y-1,13,2,ink);rect(x-1,y-6,2,13,ink)
    rect(96,48,34,4,red)
    rect(16,87,128,12,ink);rect(64,88,32,10,gold)
    rect(18+124*aim-2,85,4,16,cream)
    text(Math.min(10,hits+1)+'/10',25,26,11,mint)
   }
  }
 }
 function rush(){
  let lane=0,x=58,scroll=0,count=0
  const cars=[]
  function spawn(){
   // Change up the next lane without ever blocking both at once.
   cars.push({x:[58,102][(count*7+Math.floor(count/3))%2],y:-13,c:[gold,blue,mint][count%3]})
   count++
  }
  spawn()
  function car(x,y,color){
   rect(x-11,y-8,22,18,night);rect(x-9,y-13,18,26,color)
   rect(x-7,y-8,14,6,ink);rect(x-6,y+6,12,4,navy)
   for(const dx of [-7,4])rect(x+dx,y-12,3,2,cream)
  }
  return {
   hint:'TAP TO CHANGE LANES',
   tap(){lane=1-lane},
   step(dt){
    const distance=(65+Math.min(86,score*5))*dt
    scroll+=distance
    x+=Math.max(-320*dt,Math.min(320*dt,(lane?102:58)-x))
    for(const car of cars){
     car.y+=distance
     if(abs(car.y-83)<24&&abs(car.x-x)<18){end();return}
    }
    if(cars.at(-1).y>79)spawn()
    if(cars[0].y>109){cars.shift();score++}
   },
   draw(){
    for(let side=0;side<2;side++){
     const base=side*130
     rect(base,0,30,104,navy)
     for(let j=0;j<5;j++)rect(base,(32*j+scroll)%160-20,30,6,mint)
    }
    rect(34,0,92,106,ink)
    for(let j=0;j<7;j++)rect(79,(22*j+scroll)%154-16,3,12,cream)
    car(x,83,red)
    for(const a of cars)car(a.x,a.y,a.c)
   }
  }
 }
 function moon(){
  let y=56,vy=-38,offset=0
  const gates=[{x:153,y:56}]
  const gap=()=>Math.max(19,26-score*.48)
  return {
   hint:'TAP TO BOOST',
   tap(){vy=-84},
   step(dt){
    const distance=(46+Math.min(35,score*2))*dt
    offset+=distance
    vy+=244*dt;y+=vy*dt
    if(y<18||y>97){end();return}
    for(const a of gates){
     a.x-=distance
     if(abs(a.x-38)<15&&abs(a.y-y)>gap()-5){end();return}
     if(a.x<23&&!a.clear){a.clear=true;score++}
    }
    if(gates.at(-1).x<84)gates.push({x:168,y:41+Math.random()*33})
    if(gates[0].x< -10)gates.shift()
   },
   draw(){
    for(let j=0;j<28;j++)rect(160-(j*79+offset*.4)%162,(j*17)%116,2,2,cream)
    dot(119,26,13,blue);rect(99,24,41,3,cream)
    for(const a of gates){
     const top=a.y-gap(),bottom=a.y+gap()
     rect(a.x-5,0,10,top,blue);rect(a.x-5,bottom,10,116-bottom,blue)
     for(const edge of [top-5,bottom])rect(a.x-7,edge,14,5,mint)
    }
    rect(23,y-2,vy<0?10:6,4,gold);rect(30,y-6,5,12,red)
    rect(31,y-4,13,8,cream);rect(43,y-2,4,4,red);rect(37,y-2,4,4,blue)
   }
  }
 }
 function reset(){score=0;time=0;game=[roof,swish,rush,moon][index]()}
 function paint(){
  rect(0,0,160,116,night);game.draw()
  rect(0,0,160,13,ink);rect(0,103,160,13,ink)
  text('SCORE '+score,39,7,11,cream,76);text('BEST '+best,121,7,11,gold,76)
  text(game.hint,80,110,11,mint,108)
  if(phase!=='play'){
   rect(14,38,132,40,gold);rect(16,40,128,36,ink)
   const title=['ROOF RUN','SWISH!','RUSH HOUR','MOON HOP'][index]
   text(phase==='ready'?title:index===1?score+' / 10':'GAME OVER',80,50,15,gold)
   text(phase==='ready'?'TAP TO START':'TAP TO RETRY',80,66,12,cream)
  }
 }
 reset();paint()
 return {
  tap(){
   if(phase!=='play'){reset();phase='play'}
   else game.tap()
   paint()
  },
  frame(dt){
   if(phase!=='play')return
   // Substeps keep narrow roof edges and fast lane changes reliable on phones.
   for(let left=Math.min(.12,dt);left>0&&phase==='play';){
    const step=Math.min(left,1/120)
    time+=step;game.step(step);left-=step
   }
   paint()
  }
 }
}
