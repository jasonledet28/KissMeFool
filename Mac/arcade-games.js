// The joystick steers Mac and the crossing neighbors. One button operates every cabinet. In the room, attract mode draws the same art on the
// same screen without advancing a player's round or writing a high score.
globalThis.cabinetGame=(index,canvas)=>{
 let g=canvas.getContext('2d')
 const ink='#211f2d',night='#151e39',navy='#344258',cream='#fff3cf',gold='#ffce4e',red='#ef5940',mint='#77dfba',blue='#67bce8'
 const {sin,cos,abs,min,max,PI}=Math
 const touch=globalThis.navigator?.maxTouchPoints>0||globalThis.matchMedia?.('(any-pointer: coarse)')?.matches
 const action=touch?'BUTTON':'TAP'
 const title=['MAC-MAN','OTHER SIDE','TONY PIGEON SKATE'][index],accent=[gold,mint,'#ff8973'][index]
 // Keep the scores from the old cabinets intact for those games.
 const record='arcade.best.'+title.toLowerCase().replaceAll(' ','-')
 let recordRun=false,phase='ready',score=0,time=0,best=MH.load(record,0),game
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function line(pts,w,c=ink){
  g.beginPath();g.lineWidth=w;g.lineJoin=g.lineCap='round';g.strokeStyle=c
  for(const [x,y] of pts)g.lineTo(x,y)
  g.stroke()
 }
 function fill(pts,c){
  g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath();g.fillStyle=c;g.fill()
 }
 function plate(x,y,w,h,r,c){
  const step=min(4,Math.floor(h/4),Math.floor(w/4),Array.isArray(r)?4:r)
  rect(x+step,y,w-2*step,h,c)
  rect(x,y+step,w,h-2*step,c)
 }
 function sparkle(x,y,s,c){
  fill([[x,y-s],[x+s*.29,y-s*.28],[x+s,y],[x+s*.29,y+s*.28],
    [x,y+s],[x-s*.29,y+s*.28],[x-s,y],[x-s*.29,y-s*.28]],c)
 }
 function sparks(x,y,r,progress){
  for(let i=0;i<7;i++){
   const a=i*PI*2/7-.3,d=r*(.46+.54*progress)
   sparkle(x+d*cos(a),y+.68*d*sin(a),6*(1-progress),i%2?cream:gold)
  }
 }
 function text(str,x,y,size,c,w=310){
  g.fillStyle=c;g.font='bold '+size+'px Menlo, Monaco, monospace'
  g.textBaseline='middle';g.textAlign='center';g.fillText(str,x,y,w)
 }
 function stamp(x,y,s,art,t=0,direction=1){
  g.save();g.translate(x,y);g.scale(direction*s,s);art(t);g.restore()
 }
 function saveBest(){
  if(score>best){recordRun=true;best=score;MH.save(record,best)}
 }
 function end(){
  if(phase!=='play')return
  phase='over'
  saveBest()
 }
 // Paint original sprites from horizontal runs of colored pixels. The
 // palette is shared by screen art, lobby demos and marquee badges.
 const colors={k:'#1e1826',w:'#fff5dc',c:'#ffdd84',y:gold,o:'#e98a33',t:'#9a4732',b:blue,s:'#397cb1',
  r:'#e64b38',p:'#ef89b2',d:'#ac496c',g:'#92bf65',l:'#cce89c',m:'#359572',a:mint,v:'#9685bd',n:'#53537d'}
 function sprite(rows){
  const runs=[]
  rows.forEach((row,i)=>{
   for(let j=0;j<row.length;){
    let end=j+1
    while(end<row.length&&row[end]===row[j])end++
    if(colors[row[j]])runs.push([j-rows[0].length/2,i-rows.length/2,end-j,colors[row[j]]])
    j=end
   }
  })
  return (x,y,pixel=1)=>{
   for(const [u,v,len,color] of runs){
    const left=Math.round(x+u*pixel),top=Math.round(y+v*pixel)
    rect(left,top,Math.round(x+(u+len)*pixel)-left,Math.round(y+(v+1)*pixel)-top,color)
   }
  }
 }
 // A bent ribbed tube. The two cut ends hinge towards one another, with
 // a little brown hollow in each rim. Even closed it stays a curved noodle.
 const elbow=sprite([
  '....kkkkkkk..','..kkwwyyyyokk','.kwyyyoyyoyyk','kyyoyyoyyokkk',
  'koyyoyokkk...','kyywyok......','koywyok......','kyyyyok......',
  'koyyyookkk...','.kyoyyoyyokkk','.koyoyoyyoyyk','..kkoyyyyyokk','....kkkkkkk..'
 ])
 const rim=sprite(['.kkk.','kwwwk','kytok','kytok','koook','.kkk.'])
 function noodle(t,scale=1){
  const open=(1+sin(t*18))/2
  const px=n=>Math.round(n*scale)
  function band(x,y,w,h,c){
   rect(px(x),px(y),px(x+w)-px(x),px(y+h)-px(y),c)
  }
  elbow(0,0,3*scale)
  for(const s of [-1,1]){
   const y=s*(6+open*8)
   band(7,y-6,11,13,ink)
   band(8,y-4,10,9,gold)
   band(9,y-4,2,9,'#de9237')
   rim(17*scale,y*scale,2*scale)
  }
  band(-15,-10,10,10,ink);band(-14,-9,8,8,cream);band(-10,-7,4,5,ink)
 }
 const sneaker=sprite([
  '.kkkkk....','.kwwwk....','.kywwkk...','.kwwkwkk..',
  '.kwwwkwwkk','.kwkkwwwwk','.kwwwwwwwk','.kkkkkkkkk'
 ])
 const roller=sprite([
  '..kkkkk..','.krrokrk.','krokrrkrk','korkrkrrk','kkkkkkkkk',
  'krkrkrrrk','krkrrkrdk','.krkrddk.','..kkkkk..'
 ])
 const tin=sprite([
  '...kkk...','.kkkkkkk.','kawaaaamk','kkkkkkkkk','.kmlglmk.',
  '.kmkgkmk.','.kmgmgmk.','.kmmmmmk.','.kkkkkkk.','..k...k..'
 ])
 const directions=['right','down','left','up']
 function mac(){
  // Build a network of linked blocks, not tunnels. A new block flips which
  // side has the short route across the central courtyard.
  const width=15,delta=[1,width,-1,-width],at=(x,y)=>y*width+x
  const px=i=>20+(i%width)*20,py=i=>35+Math.floor(i/width)*20
  let roads,links,gum,shoes,player,chase,turn=-1,power=0,lives=3,level=1
  let pause=0,grace=0,bonus=0,banner='',streak=0
  function actor(cell,dir){return {cell,dir,to:cell,part:0,x:px(cell),y:py(cell),out:0}}
  function resetActors(){
   player=actor(at(7,8),0);chase=[actor(at(14,7),1),actor(at(0,0),0)]
   power=streak=0;turn=-1
  }
  function newBlock(){
   roads=new Set()
   const blocks=[[0,0,3,4],[3,0,9,2],[6,2,9,6],[3,2,6,6],[9,0,14,4],
     [11,2,14,6],[0,4,3,8],[3,6,11,8],[9,4,11,6],[11,6,14,8]]
   for(const [left,top,right,bottom] of blocks){
    for(let x=left;x<=right;x++){roads.add(at(x,top));roads.add(at(x,bottom))}
    for(let y=top;y<=bottom;y++){roads.add(at(left,y));roads.add(at(right,y))}
   }
   for(let x=level%2?3:6;x<=(level%2?6:9);x++)roads.add(at(x,4))
   links=[]
   for(const i of roads)links[i]=delta.map((d,j)=>roads.has(i+d)&&Math.abs(px(i+d)-px(i))<=20?j:-1).filter(j=>j>=0)
   gum=new Set(roads);gum.delete(at(7,8))
   shoes=new Set([at(11,8),at(3,2),at(9,4)])
   resetActors()
  }
  newBlock()
  function say(msg){banner=msg;bonus=.8}
  function direction(name){
   const dir=directions.indexOf(name)
   if(dir<0)return
   if(dir===(player.dir+2)%4&&player.part>0){
    // Reverse between junctions with no snap to the nearest tile.
    const to=player.to
    player.to=player.cell;player.cell=to;player.part=1-player.part
    player.dir=dir;turn=-1
   }else turn=dir
  }
  function collect(i){
   if(!gum.delete(i))return
   if(shoes.delete(i)){
    score+=5;power=4;streak=0
    for(const h of chase){
     if(!h.part||h.out>0)continue
     const to=h.to;h.to=h.cell;h.cell=to;h.part=1-h.part;h.dir=(h.dir+2)%4
    }
    say('POWER SHOES!  +5')
   }else score++
   if(!gum.size){
    score+=50;level++;newBlock();pause=.9;say('BLOCK CLEAR!  +50')
   }
  }
  // Shortest paths along real lanes. The rolling ball follows Mac while
  // the bin tries to block the next corner. Neither can turn through a wall.
  function pursue(h){
   let goal=player.to
   if(h===chase[1])for(let n=0;n<3&&links[goal].includes(player.dir);n++)goal+=delta[player.dir]
   const dist=[];dist[goal]=0
   const queue=[goal]
   for(let k=0;k<queue.length;k++){
    const i=queue[k]
    for(const d of links[i]){
     const next=i+delta[d]
     if(dist[next]!==undefined)continue
     dist[next]=dist[i]+1;queue.push(next)
    }
   }
   const options=links[h.cell].filter(dir=>dir!==(h.dir+2)%4)
   const cost=d=>dist[h.cell+delta[d]]*(power>0?-1:1)
   return options.reduce((a,b)=>cost(a)<=cost(b)?a:b)
  }
  function advance(a,step){
   while(step>0){
    if(!a.part){
     if(a===player){
      const open=links[a.cell]
      if(open.includes(turn)){a.dir=turn;turn=-1}
      // Wait at the wall facing forward so Reverse still retraces this lane.
      else if(!open.includes(a.dir))return
     }else a.dir=pursue(a)
     a.to=a.cell+delta[a.dir]
    }
    const move=min(step,1-a.part);a.part+=move;step-=move
    a.x=px(a.cell)+(px(a.to)-px(a.cell))*a.part
    a.y=py(a.cell)+(py(a.to)-py(a.cell))*a.part
    if(a.part>=1){
     a.cell=a.to;a.part=0
     if(a===player)collect(a.cell)
    }
   }
  }
  function draw(t,attract){
   rect(0,0,320,232,'#17172e')
   const wall=level%2?'#536fb7':'#337e84'
   for(const i of roads){
    const x=px(i),y=py(i)
    rect(x-10,y-10,20,20,wall)
    rect(x-8,y-8,16,16,'#202443')
    if(links[i].includes(0))rect(x+8,y-8,4,16,'#202443')
    if(links[i].includes(1))rect(x-8,y+8,16,4,'#202443')
    if(links[i].includes(2))rect(x-10,y-8,2,16,'#202443')
    if(links[i].includes(3))rect(x-8,y-10,16,2,'#202443')
    if(shoes.has(i)){
     sparkle(x,y,10+sin(t*9),gold);sneaker(x,y,1.5)
    }else if(gum.has(i)){
     rect(x-3,y-2,6,4,'#d36e9b');rect(x-2,y-3,4,4,'#ffb6c7');rect(x-2,y-3,2,2,cream)
    }
   }
   for(let i=0;i<2;i++){
    const h=chase[i]
    if(h.out>0)continue
    const x=attract?(i?20+abs(t*39%120-60):240+abs(t*47%120-60)):h.x
    const y=attract?(i?35:195):h.y
    if(power>0)rect(Math.round(x)-10,Math.round(y)-10,20,20,mint)
    const rival=i?tin:roller
    rival(x,y,1.8)
   }
   if(!attract&&phase!=='play')return
   const x=attract?80+abs(t*79%320-160):player.x,y=attract?195:player.y
   if(power>0||grace>0){
    dot(x,y,12,power?mint:cream);dot(x,y,10,night)
   }
   g.save();g.translate(Math.round(x),Math.round(y))
   const facing=attract?(t*79%320<160?2:0):player.dir
   if(facing===2)g.scale(-1,1)
   else g.rotate(facing*PI/2)
   noodle(t,.54)
   g.restore()
  }
  return {
   icon:noodle,goal:'Chomp gum. Shoes let you chase!',
   get hint(){
    if(phase!=='play')return touch?'STICK TO STEER • BUTTON TO REVERSE':'ARROWS TO STEER • SPACE TO REVERSE'
    if(bonus>0)return banner
    if(power>0)return 'CHASE THEM!   '+Math.ceil(power)+'s'
    return 'BLOCK '+level+' • '+gum.size+' LEFT • '+(touch?'STICK':'ARROWS')+' TO STEER'
   },
   hud(){
    for(let j=0;j<3;j++)if(j<lives)sneaker(139+20*j,10,1.6)
   },
   tap(){direction(directions[(player.dir+2)%4])},
   direction,draw,
   step(dt){
    bonus=max(0,bonus-dt)
    if(pause>0){pause-=dt;return}
    power=max(0,power-dt);grace=max(0,grace-dt)
    advance(player,dt*(5+min(1,level*.12)))
    if(pause>0)return
    for(const h of chase){
     if(h.out>0){h.out-=dt;continue}
     advance(h,dt*(power?2.1:min(4.8,2.75+level*.27)))
     if(grace>0||Math.hypot(h.x-player.x,h.y-player.y)>13)continue
     if(power>0){
      const points=15*(++streak);score+=points;say('TAGGED!  +'+points)
      Object.assign(h,actor(h===chase[0]?at(14,0):at(0,0),2),{out:1.8})
     }else if(--lives<=0){end();return}
     else{resetActors();grace=1.2;pause=.48;say('TRY AGAIN!');return}
    }
   }
  }
 }
 // A little queue of neighbors. Each crossing advances the line.
 const pedestrians=[
  sprite([
   '....kkk.....','...kglgk....','.kkglgggkk..','kglggggglgk.','kggmggggggmk',
   '.kkgmmgggkk.','...kllllk...','...klklkk...','...kllllk...','..kwkllkwk..',
   '..kwgwwwkk..','...kwwwwk...','...kkkkkk...'
  ]),
  sprite([
   '...kkkkkk...','..krwrrwrk..','.krwrrrrrrk.','krwrrwrrwrrk','krrrrrrwrrrk',
   '.kkkkkkkkkk.','..kwwwwwwk..','..kwkwwkwk..','..kpwwwwpk..','...kkkkkk...',
   '..kwkrrkwk..','..kkwwwwkk..','...kmmmmk...'
  ]),
  sprite([
   '.kk.....kk..','.kwk...kwk..','.kpk..kwpk..','.kpk..kpk...','.kwkkkkwk...',
   '.kwwwwwwwk..','.kwkwwwkwk..','.kwwkykwwk..','..kwwwwwk...','...kkkkk....',
   '..kbsbbbk...','..kkbbbbkk..','...kkkkkk...'
  ]),
  sprite([
   '....kkkk....','..kkorrrkk..','.krrroyrrrk.','.krrrrrrrrk.','.kkkkkkkkkk.',
   '..kokkkkok..','..kwwwwwwk..','.kkwkwwkwkk.','.kkpwwwwpkk.','...kkkkkk...',
   '..kmmaammk..','..kkammaak..','...kkkkkk...'
  ]),
  sprite([
   '...kkkkkk...','..kwyyywkk..','.kwwyywwwk..','kwwwwwwwwwk.','kwwwwwwwwwk.',
   'kwwkwwwkwwk.','kwwkwwwkwwk.','kwwwwwwwwwk.','kwwwwwwwwwk.','kwwwwwwwcck.',
   'kwwwwwccwkk.','kwwkwwkkwk..','.kk.kk..k...'
  ])
 ]
 function walker(n,x,y,size,t){
  const stride=t===0?0:Math.round(sin(t*14))
  for(const sign of [-1,1]){
   const u=Math.round(x+sign*size*2.2),v=Math.round(y+6*size+stride*sign)
   rect(u-size*2,v,4*size,3*size,ink)
   rect(u-size*1.5,v+size*.4,3*size,1.55*size,cream)
  }
  pedestrians[n%pedestrians.length](x,y-size, size)
 }
 function cross(){
  let row=0,column=0,furthest=0,wave=0,hop=0,waiting=0,traffic=0
  let dx=0,dy=0,queued=null,held=null,repeat=0
  let perfect=true,green=true
  const streets=[
   ['#525c6d','#d3b69a','#79b784'],['#47445e','#e2a67e','#d5724e'],['#343952','#b5a8b8','#509b9a']
  ]
  // Lane centers are separated by 25 pixels. Each row has its own tempo.
  const lanes=[[-56,41,267,gold],[77,180,221,red],[-66,95,213,blue],[59,18,246,mint],[-96,206,288,'#cb7baa']]
  const demoPeriod=4.4,hopTime=.17,pace=()=>1+min(.6,wave*.09)
  const carRadius=26,laneRadius=12,laneSpacing=25
  const laneY=i=>189-laneSpacing*i
  const laneX=i=>160+i*22
  // Shoes straddle the traffic center. On the wider curbs, align with
  // the queue and clear the top score bar.
  const feetY=i=>i===0?204:i===6?47:laneY(i)
  const travelY=(from,to,t)=>feetY(from)+(feetY(to)-feetY(from))*t
  const walkerSize=1.5
  function cars(t,visit,attract=false,margin=27){
   for(const [i,[v,start,gap,c]] of lanes.entries()){
    // In attract mode each car completes whole laps and leaves a gap for
    // the demonstration hop. Real play uses independent speeds and offsets.
    const laps=Math.sign(v)*(abs(v)>70?2:1)
    const offset=attract?160+gap*(.5+laps*(t-.46-i*.56)/demoPeriod):start+t*v
    const pos=(offset%gap+gap)%gap
    for(let x=pos-gap;x<320+margin;x+=gap)if(x>-margin)visit(x,laneY(i+1),c,Math.sign(v),i)
   }
  }
  // Compare car and walker positions only while they share a lane.
  // The signal shows the forward hop from the current column.
  function clearHop(across=0,forward=1){
   let clear=true
   cars(traffic,(x,y,c,dir,i)=>{
    const lane=i+1
    if(lane!==row&&lane!==row+forward)return
    const speed=lanes[i][0]*pace()
    // A sideways hop stays in the lane. The first and last hops
    // cover different distances between the two sidewalks and traffic.
    const exit=forward?hopTime*laneRadius/abs(feetY(row+forward)-feetY(row)):hopTime
    const distance=t=>x+speed*t-laneX(column+across*min(1,t/hopTime))
    const a=distance(lane===row?0:hopTime-exit)
    const b=distance(lane===row+forward?hopTime:exit)
    // Leave 300ms after landing to plan the next move.
    const coda=lane===row+forward?distance(hopTime+.3):b
    if(min(a,b,coda)<carRadius&&max(a,b,coda)>-carRadius)clear=false
   },false,carRadius+96*pace()*(hopTime+.3))
   return clear
  }
  function beginHop(x,y){
   if(abs(column+x)>5)x=0
   if(row+y<0)y=0
   if(!x&&!y)return
   dx=x;dy=y
   green=clearHop(dx,dy)
   hop=hopTime
  }
  function move(x,y){
   if(waiting>0)return
   if(hop>0)queued=[x,y]
   else beginHop(x,y)
  }
  function auto(x,y,c,dir,i){
   g.save();g.translate(x,y);g.scale(dir,1)
   line([[-20,8],[20,8]],4,'#32364e')
   if(i===2){ // Delivery truck
    plate(-22,-11,27,19,3,ink);plate(-20,-9,23,15,2,cream)
    fill([[-12,-8],[-7,-8],[-10,-3],[-6,-3],[-14,5],[-12,0],[-16,0]],red)
    plate(3,-9,15,17,2,ink);rect(6,-7,10,6,blue)
    rect(7,-6,8,4,night);rect(4,0,16,6,c)
   }else{
    const cab=i===0,van=i===4,roof=van?-18:-12
    const shape=[[-21,6],[-21,-3],[roof,-5],[roof+3,-10],[7,-10],[13,-4],[20,-3],[21,5],[-21,6]]
    line(shape,3);fill(shape,c)
    fill([[roof+3,-4],[roof+5,-8],[5,-8],[9,-4]],night)
    rect(-3,-9,2,6,c)
    line([[13,-2],[17,-2]],1.2,cream)
    if(cab){
     plate(-6,-12,9,4,1,ink);rect(-4,-11,5,2,gold)
     for(let j=-4;j<4;j++)rect(j*2,j%2?0:-2,2,2,ink)
    }else if(van){
     line([[-19,1],[12,1]],2,cream)
    }else rect(-6,-2,4,1.5,ink)
    rect(-21,-2,4,3,'#c63847')
   }
   plate(16,-3,6,8,2,ink);rect(16,-2,5,5,c);rect(17,-2,4,3,cream)
   for(const k of [-12,12]){dot(k,6,4.5,ink);dot(k,6,2.2,cream);dot(k,6,.9,navy)}
   g.restore()
  }
  function tree(x,y,c){
   plate(x-14,y+5,28,9,3,navy)
   line([[x,y],[x,y+9]],4,ink)
   for(const [u,v,s] of [[-8,-4,8],[7,-4,9],[0,-9,10]]){
    dot(x+u,y+v,s+1.5,ink);dot(x+u,y+v,s,c)
   }
   line([[x-6,y-10],[x-4,y-14],[x,y-15]],2,'#fff3cfac')
  }
  function draw(t,attract){
   const [asphalt,paving,leaf]=streets[wave%streets.length]
   rect(0,0,320,232,asphalt)
   for(let j=0;j<2;j++){
    const y=j?177:20
    rect(0,y,320,34,paving)
    if(!attract&&phase!=='play')continue
    for(let x=12;x<320;x+=38)rect(x,y,2,34,'#917d65')
    rect(0,j?177:50,320,4,cream)
    for(const x of [19,301])tree(x,y+19,leaf)
    rect(134,j?177:50,52,4,gold)
    for(let x=140;x<185;x+=8)dot(x,j?185:46,1.5,'#947758')
   }
   if(!attract&&phase!=='play')return
   // Destination sign, park bench and storm drain tucked against the curbs.
   plate(62,26,60,20,4,ink);plate(64,28,56,16,3,'#267059')
   text('BLOCK '+(wave+1),92,37,11,cream,52)
   for(const x of [212,240])rect(x,38,4,9,ink)
   plate(208,31,40,12,3,ink)
   for(const y of [33,38])rect(210,y,36,3,'#cd754c')
   // Leave a space in the waiting line when the player steps back.
   for(let i=1;i<=3;i++){
    const slot=-1-i
    const yieldSlot=!attract&&column<=slot
    walker(wave+i,laneX(slot+(yieldSlot?1:0)),193,1.5,0)
   }
   plate(208,184,26,13,3,ink)
   for(let x=212;x<232;x+=5)rect(x,186,2,9,navy)
   for(let i=0;i<5;i++){
    rect(0,54+i*25,320,3,'#16203d26')
    for(const k of [-5,5])rect(136,laneY(i+1)+k-3,48,6,'#b0bbc0')
   }
   for(let y=76;y<177;y+=25){
    for(let x=8;x<320;x+=28)if(x<122||x>173)rect(x,y,15,2,y===126?gold:cream)
   }
   // Mark the next landing in the scene. The arrow and stop bar also work
   // without color, and traffic passes in front of the paint.
   if(!attract&&waiting<=0&&!hop&&phase==='play'){
    // Keep the cue visible just above the waiting neighbor's head.
    const go=clearHop(),x=laneX(column),y=laneY(row+1)-6
    plate(x-14,y-6,28,12,3,go?mint:'#f89a81')
    if(go)line([[x-7,y+3],[x,y-3],[x+7,y+3]],3)
    else line([[x-9,y],[x+9,y]],4)
   }
   cars(attract?t:traffic,auto,attract)
   const cycle=min(6,max(0,(t%demoPeriod-.33)/.56))
   const step=attract?Math.floor(cycle):row
   const advance=attract?min(1,(cycle-step)*.56/hopTime):hop>0?1-hop/hopTime:0
   const x=attract?160:laneX(column+dx*advance)
   const next=step+(attract?1:dy)
   const y=travelY(step,next,advance)
   g.save();g.translate(Math.round(x),Math.round(y))
   line([[-7,0],[7,0]],4,'#1f263988')
   // walker() draws each shoe from 6 to 9 pixels below its origin.
   const lift=Math.round(6*sin(PI*advance))
   walker(wave,0,-Math.round(7.5*walkerSize)-lift,walkerSize,lift?t:0)
   g.restore()
   if(!attract&&waiting>0){
    const bonus=wave>0&&perfect
    plate(78,93,164,bonus?62:35,12,night)
    text('ACROSS!  +5',160,111,22,gold)
    if(bonus)text('ALL GREEN!  +3',160,138,15,mint)
    sparks(x,39,65,1-waiting/.72)
   }
  }
  return {
   icon(t){walker(0,0,0,3,t)},goal:'Dodge traffic. Reach the far curb!',
   get hint(){
    const control=touch?'STICK':'ARROWS'
    return control+' TO MOVE • '+(wave&&perfect&&phase==='play'?'ALL GREEN +3':action+' FORWARD')
   },
   hud(){
    if(waiting>0||hop>0)return
    const go=clearHop()
    rect(134,2,52,16,go?mint:red);text(go?'GO':'WAIT',160,11,13,ink)
   },
   tap(){move(0,1)},
   direction(dir){
    move(dir==='left'?-1:dir==='right'?1:0,dir==='down'?-1:dir==='up'?1:0)
   },
   steer(x,y,releasing){
    const previous=held
    held=x||y?[x,y]:null
    if(releasing||!held||waiting>0)return
    // Merge the two keys of a diagonal at takeoff. Releasing one key
    // changes the next repeat without ordering an extra step.
    if(previous&&hop>hopTime-.05&&x&&y&&(!dx||!dy)){
     const remaining=hop
     beginHop(x,y);hop=remaining
    }else if(!previous||x*previous[0]+y*previous[1]<=0)move(x,y)
   },
   step(dt){
    traffic+=dt*pace()
    if(waiting>0){
     waiting-=dt
     if(waiting<=0){row=column=furthest=0;wave++;perfect=true}
     return
    }
    if(hop>0){
     hop=max(0,hop-dt)
     if(!hop){
      row+=dy;column+=dx
      if(!green)perfect=false
      if(row>furthest){furthest=row;score++}
      if(row===6){
       score+=wave>0&&perfect?8:5
       waiting=.72;queued=held=null;return
      }
      repeat=.065
      if(queued){beginHop(...queued);queued=null}
     }
    }else if(held&&(repeat-=dt)<=0){
     beginHop(...held)
    }
    const progress=hop>0?1-hop/hopTime:0
    const px=laneX(column+dx*progress),py=travelY(row,row+dy,progress)
    cars(traffic,(x,cy)=>{
     if(abs(x-px)<carRadius&&abs(cy-py)<laneRadius)end()
    })
   },draw
  }
 }
 // Tony threads an endless Brooklyn block of bags and lidded trash cans.
 // Pose the head, wing, feet and deck separately on the cabinet's pixel grid.
 const cap=sprite([
  '....rrrrrr....',
  '...rroorrrr...',
  '..rrrorrrrrr..',
  '..drrrrrrwwr..',
  'dddrrdddrrrr..',
  '....sbbbbbb...',
  '...sbbbbbwwb..',
  '...sbbbbbkkb..',
  '...ssbbbbkwcy.',
  '...nssbbbbbocc',
  '...mabbbbbooo.',
  '..vmmaaass....',
  '..nvmmmmm.....'
 ])
 const breast=sprite([
  '.........mmm...',
  '.......vmmmmaa.',
  '.....vvnvvvmaaw',
  '...bbvnnvvaawww',
  '..bssnnbaawwwww',
  '.bsnnsbbwwwwwww',
  'ssnvssbwwwwwwwc',
  '.snnsbwwwwwwwc.',
  '...nsbbwwwwwc..',
  '.....sbbbwwc...',
  '.......sss.....'
 ])
 const wing=sprite([
  '.......bbbb..',
  '.....bbbwwbb.',
  '....bsbbbbbbs',
  '...bsnbbbvvvs',
  '..bsnbbbvvvss',
  '.bsnnvbvvvss.',
  'ssnnvvnnsss..',
  'nnnvvnnsss...'
 ])
 const raised=sprite([
  '..bb........',
  '.bsbb.......',
  'bbnbsb......',
  '.bsnsbb.....',
  'bsbnsbbb....',
  '.bsnbbbbb...',
  '..snvbbbwb..',
  '...nvvsbbb..',
  '....nvvsbbb.',
  '.....snvvsbs',
  '......snvsss',
  '........sss.'
 ])
 const tail=sprite(['bbss........','ssnsbbb.....','.snnnssbb...','..vssnnsbb..','..nsnnnnsbb.','...vvnnsnnss'])
 const wheel=sprite(['.wwww.','wwccww','wcoocw','ccoocc','.cccc.'])
 const clamp01=n=>min(1,max(0,n))
 function pigeon(t,p=0,flip=0,land=0){
  // Pop about the rear truck. At contact the tail is on the ground
  // (y=21) and the nose is already up. The front foot levels the board.
  const pop=clamp01((p-.04)/.034),level=clamp01((p-.14)/.30)
  const pitch=.58*pop*(1-level*(2-level)),s=sin(pitch),c=cos(pitch)
  const flight=clamp01((p-.12)/.88)
  const lift=Math.round(74*4*flight*(1-flight))
  const spin=sin(PI*flip),roll=cos(2*PI*flip)
  const base=14-lift-Math.round(11*s+4*c-4)+Math.round(spin*3)
  const deckY=x=>base+Math.round(-s*x-3*roll*max(0,(abs(x)-16)/7))
  const deckX=x=>Math.round(x*c)
  const bend=sin(PI*clamp01(p/.105)),tuck=sin(PI*clamp01((p-.09)/.58))
  const dip=Math.round(6*bend+4*land),bx=Math.round(-3*bend+3*tuck)
  const by=base-16+dip-Math.round(3*pop*(1-level)+6*spin)
  const back=-12-9*clamp01(p/.06)*(1-level),front=7+8*tuck
  // Draw trucks behind the maple edge. The underside appears only as
  // the deck rolls, while the feet stay clear until Tony catches it.
  for(const x of [-11,11]){
   const cx=deckX(x),cy=base+Math.round(-s*x+4*c*roll)
   rect(cx-2,min(cy,deckY(x)),4,abs(cy-deckY(x))+1,'#584177')
   wheel(cx,cy)
  }
  const face=Math.round(abs(sin(2*PI*flip))*10)
  for(let x=-deckX(23);x<=deckX(23);x++){
   const y=deckY(x/c),top=y-Math.floor(face/2)
   if(face)rect(x,top,1,face,roll<0?(abs(x)<6?gold:red):'#413e72')
   rect(x,top+face,1,2,roll<0?gold:'#fa6939')
   if(roll>0)rect(x,top+face,1,1,gold)
   rect(x,top-1,1,1,roll<0?red:'#433456')
  }
  if(p>.073&&p<.20){
   const d=Math.round(84*(p-.073))
   rect(-23-d,19-d,4,2,cream);rect(-29-d,20,3,1,gold)
   rect(-17,17-d,2,3,gold)
  }
  for(const foot of [back,front]){
   const side=foot<0?-1:1,x=deckX(foot),y=deckY(foot)-2-Math.round(spin*(side>0?16:12))
   const hip=bx+side*5,knee=x+Math.round(side*(3+dip)+9*pop*(1-level))
   const mid=Math.round((by+6+y)/2)
   // Two jointed, stepped legs with toes planted on the grip.
   for(let row=by+5;row<y;row++){
    const u=row<mid?hip+(knee-hip)*(row-by-5)/max(1,mid-by-5):knee+(x-knee)*(row-mid)/max(1,y-mid)
    rect(Math.round(u)-1,row,3,1,side<0?'#d85338':'#ff8d37')
   }
   rect(x-2,y-1,8,2,'#d85338');rect(x-1,y-2,5,2,'#ffad36')
  }
  tail(bx-14,by+1-Math.round(3*bend),2)
  breast(bx,by,2)
  const bob=p||land?0:Math.round(sin(10*t))
  cap(bx+8+dip,by-12+Math.round(dip*.6)+bob,2)
  if(tuck>.42||spin>.36)raised(bx-9,by-7-Math.round(5*tuck),2)
  else wing(bx-6,by-1-Math.round(tuck*8)+bob,2)
 }
 function skate(){
  let track=0,jump=0,last=-1,queued=false,cleared=0,bonus=0
  let trick=0,trickClear=false,landed=0,settle=0
  const trash=[]
  function spawn(x){
   const n=++last
   trash.push({x,bin:n%3!==0,blueBin:n%3===2,token:n%2===1,scored:false})
  }
  spawn(343)
  const smile=sprite([
   '....ccccc....','..ccwwyyyyy..','.cwwyyyyyyyo.','.cwyyyyyyyyo.',
   'cwyykkyykkyyo','ccyykkyykkyyo','cyyyyyyyyyyyo','yyykyyyyykyyo',
   'yyykkyyykkyyo','.yyykkkkkyyo.','.oyyyyyyyyoo.','..ooyyyyooo..','....ooooo....'
  ])
  const sack=sprite([
   '....nv..vsr....','....snvvsn.....','......yyy......',
   '.....bsvnn.....','....vsbnvvn....','...vbssnvnnn...',
   '..vbsnnnvnnns..','.vbsnnnvnnnnns.','.vsnnnvnnssnns.',
   'vvsnnnnnsnnnnns','vsnnnnnsnnnnnns','snnnnsnnnnnsnns',
   'snnnsnnnnnssnss','.sssnnnnnsssss.','..sssssssssss..'
  ])
  function token(x,t){
   const y=Math.round(57+2*sin(t*6))
   smile(x,y,2)
   if(sin(8*t)>0){rect(x-12,y-12,7,1,cream);rect(x-9,y-15,1,7,cream)}
  }
  function drawTrash(x,bin,blueBin){
   x=Math.round(x)
   rect(x-14,181,31,3,'#b37962')
   if(!bin){sack(x,167,2);return}
   const [shade,base,ridge,lid]=blueBin?['#3c5090','#447cc0','#58a8d7','#91d8e3']:['#246264','#218675','#45b588','#94e6a4']
   for(const dx of [-9,6]){
    rect(x+dx,176,5,6,'#423555')
    rect(x+dx+1,178,2,2,'#978da2')
   }
   rect(x-12,148,24,29,shade);rect(x-10,151,18,24,base)
   rect(x+4,151,4,23,ridge)
   for(const dx of [-9,-5,0])rect(x+dx,154,2,18,ridge)
   rect(x-6,144,12,4,base);rect(x-3,145,6,3,shade)
   rect(x-13,147,26,3,lid);rect(x-15,149,30,4,base)
   rect(x-14,149,25,2,ridge);rect(x-12,153,24,2,shade)
   if(blueBin){
    rect(x-7,157,14,13,base)
    rect(x-3,158,6,2,cream)
    for(const s of [-1,1]){
     rect(x+s*4-1,160,2,3,cream);rect(x+s*5-1,163,2,3,cream)
     rect(x+s*3-2,166,4,2,cream)
    }
   }
  }
  function skyline(dist){
   // Band the sunset and step the light across the rooftops. Different
   // pixel scroll rates give the blocks, river and sidewalk their depth.
   const dusk=['#8e77bc','#ae7bb3','#db8ca6','#f79d91','#ffb17e','#ffce85']
   rect(0,0,320,232,dusk[0])
   for(let i=1;i<dusk.length;i++)rect(0,i*16+18,320,16,dusk[i])
   for(let y=-22;y<=22;y+=2){
    const r=2*Math.round(Math.sqrt(23*23-y*y)/2)
    rect(256-r,y+63,2*r,y>6?1:2,'#fff1af')
   }
   for(let j=0;j<4;j++){
    const x=(j*105-Math.floor(dist*.07)%420+420)%420-78,y=30+j*19%27
    rect(x,y+3,53,2,'#ffc39b');rect(x+9,y,28,3,'#ffc39b')
    rect(x+15,y-3,10,3,'#ffc39b');rect(x+36,y+8,26,2,'#ffba97')
   }
   for(let j=0;j<21;j++){
    const x=(j*18-Math.floor(dist*.12)%378+378)%378-24,y=61+(j*17+j*j)%28
    if(x>320)continue
    const far=j%3?'#a06d99':'#ac7395'
    rect(x,y,19,47,far);rect(x+6,y-5,6,5,far)
    if(!(j%6)){rect(x+3,y-12,12,13,far);rect(x+8,y-24,2,12,far)}
    for(let i=0;i<3;i++)rect(x+3+i*5,y+4+i,2,5,'#ef9a97')
   }
   // Roof tanks, shop lights and fire escapes.
   for(let j=0;j<7;j++){
    const x=(j*88-Math.floor(dist*.44)%616+616)%616-88,y=84+(j*19)%17
    if(x>320)continue
    const wall=['#844e70','#874f5f','#724c73'][j%3]
    if(j%3===0){
     rect(x+21,y-14,3,14,'#68507f');rect(x+38,y-14,3,14,'#68507f')
     for(let n=0;n<6;n++)rect(x+24+2*n,y-2*n-2,4,2,'#68507f')
     rect(x+17,y-31,27,21,'#684d77');rect(x+21,y-30,20,20,'#a95d69')
     rect(x+36,y-30,5,19,'#d67f74')
     for(const v of [15,26])rect(x+17,y-v,27,2,'#705174')
     for(let n=0;n<5;n++)rect(x+15+n*3,y-32-n*2,31-n*6,2,'#65517f')
    }else{
     rect(x+54,y-8,9,8,wall);rect(x+53,y-10,12,3,'#c47775')
    }
    rect(x,y,88,153-y,wall);rect(x+81,y,7,153-y,'#633e66')
    rect(x,y,87,3,'#d47776');rect(x,y+3,88,4,'#674267')
    for(let k=0;k<4;k++){
     const u=x+6+19*k
     rect(u,y+10,12,17,'#493c6a')
     for(let pane=0;pane<2;pane++){
      const lit=(j+k+pane)%4===0
      rect(u+2+pane*5,y+12,4,12,lit?'#e9916d':'#625881')
      rect(u+2+pane*5,y+19,4,5,lit?'#ffd08a':'#736087')
     }
     rect(u-1,y+26,15,2,'#ab5c70')
    }
    rect(x+3,130,80,23,'#50395f')
    if(j%2){
     rect(x+9,133,67,17,'#82628a')
     for(let k=0;k<5;k++)rect(x+9,134+3*k,67,1,'#69537c')
     rect(x+22,y+23,42,3,'#51406e');rect(x+22,y+32,42,3,'#51406e')
     for(let k=0;k<8;k++)rect(x+23+k*5,y+26,2,6,'#51406e')
    }else{
     for(let k=0;k<5;k++){
      rect(x+7+15*k,134,12,17,'#a26175')
      rect(x+7+15*k,138,11,10,'#d58174')
     }
     for(let k=0;k<8;k++){
      const u=x+3+k*10
      rect(u,126,10,7,k%2?'#c15266':'#f8b67c')
      rect(u+1,133,8,2,k%2?'#a7405f':'#d68072')
     }
    }
   }
  }
  function draw(t,attract){
   const dist=attract?t*137:track
   skyline(dist)
   rect(0,151,320,32,'#e7a478')
   rect(0,151,320,5,'#c97c6b');rect(0,160,320,2,'#fbbc82')
   rect(0,183,320,28,'#4c4267')
   for(let x=-Math.floor(dist%52);x<320;x+=52){
    rect(x,156,2,26,'#c88467')
    rect(x+2,162,2,20,'#f4b87b')
    rect(x+9,168,5,1,'#d88a67');rect(x+36,173,3,2,'#db8c6a')
    rect(x,182,52,2,'#ffd28c');rect(x,184,51,5,'#b76d62')
    rect(x,189,52,3,'#59405d')
   }
   for(let x=-Math.floor(dist%73);x<320;x+=73){
    rect(x,201,35,3,'#ffb85e');rect(x,200,35,1,'#ffe584')
    rect(x+40,194,10,2,'#625479');rect(x+59,205,4,1,'#75688a')
   }
   if(attract){
    for(let i=0;i<2;i++){
     const x=352-((dist+192*i)%384)
     drawTrash(x,!!i,Math.floor((dist+192*i)/384)%2);if(i&&x>80)token(x,t)
    }
   }else{
    if(phase!=='play')return
    for(const ob of trash){drawTrash(ob.x,ob.bin,ob.blueBin);if(ob.token)token(ob.x,t)}
    if(bonus>0)text('+2',72,37+bonus*40,17,night)
   }
   const p=attract?clamp01((dist%192-27)/122):jump?1-jump:0
   const air=4*p*(1-p)
   const flip=attract?clamp01((p-.3)/.4):trick
   const r=Math.round(22-11*air)
   rect(72-r,181,2*r,3,'#ab776a')
   g.save();g.translate(72,161)
   pigeon(t,p,flip,sin(PI*settle))
   g.restore()
   if(!attract&&landed>0){
    plate(13,98,118,24,10,night)
    text('KICKFLIP  +3',72,111,15,gold)
    for(let i=0;i<6;i++){
     const a=PI*i/3,r=45-35*landed
     const dx=Math.round(72+r*cos(a)),dy=Math.round(157+r*.55*sin(a))
     rect(dx-3,dy,7,1,gold);rect(dx,dy-3,1,7,cream)
    }
   }
  }
  return {
   icon:()=>stamp(1,2,.84,pigeon),goal:'Clear trash. Smileys score +2!',
   get hint(){
    if(phase!=='play')return action+' TO OLLIE • AGAIN TO FLIP'
    if(trick)return 'CLEAR TRASH AND LAND FOR +3'
    return jump>=.42?(touch?'PRESS':'TAP')+' AGAIN TO KICKFLIP!':action+' TO OLLIE • CLEAR THE TRASH'
   },
   tap(){
    if(!jump)jump=1
    else if(jump<.19)queued=true
    else if(jump>=.42&&!trick)trick=.001
   },
   step(dt){
    const dx=(147+min(90,cleared*4.3))*dt
    track+=dx;bonus=max(0,bonus-dt)
    const airborne=jump>0
    jump=max(0,jump-dt/.86)
    settle=jump?0:airborne?1:max(0,settle-dt/.16)
    landed=max(0,landed-dt)
    // An early second tap queues the flip until the tail leaves the pavement.
    if(trick&&jump<.865)trick=min(1,trick+dt/.34)
    if(!jump){
     if(trick===1&&trickClear){score+=3;landed=.48}
     trick=0;trickClear=false
     if(queued){jump=1;queued=false}
    }
    for(const ob of trash){
     ob.x-=dx
     if(abs(ob.x-72)<25&&74*4*jump*(1-jump)<(ob.bin?33:24)){end();return}
     if(ob.token&&abs(ob.x-72)<12&&4*jump*(1-jump)>.88){
      ob.token=false;score+=2;bonus=.4
     }
     if(ob.x<42&&!ob.scored){
      ob.scored=true;score++;cleared++
      if(jump)trickClear=true
     }
    }
    if(trash[0].x<-27)trash.shift()
    // Keep spacing in world distance, including any travel past the spawn line.
    const next=trash.at(-1).x+219+last*29%56
    if(next<343)spawn(next)
   },draw
  }
 }
 function reset(){recordRun=false;time=score=0;game=[mac,cross,skate][index]()}
 function paint(){
  game.draw(time,false)
  rect(0,0,320,20,night);rect(0,211,320,21,night)
  text('SCORE  '+score,66,11,15,cream,116);text('BEST  '+best,254,11,15,gold,116)
  if(phase==='play')game.hud?.()
  text(game.hint,160,222,14,accent,304)
  if(phase!=='play'){
   const ready=phase==='ready'
   // Marquee art doubles as the little cabinet badge. Use the same controls,
   // words and hit target in both start and replay states.
   rect(0,20,320,191,'#151e3970')
   plate(13,58,294,134,21,ink);plate(15,56,290,130,20,accent)
   plate(19,60,282,122,17,night)
   for(const side of [-1,1]){
    sparkle(160+side*46,45,9,cream);sparkle(160+side*63,37,5,accent)
   }
   dot(160,52,30,ink);dot(160,52,27,accent);dot(160,52,23,cream)
   stamp(160,52,.86,game.icon,0)
   if(index===1&&ready){
    for(const [num,x] of [[1,48],[2,80],[3,240],[4,272]])walker(num,x,40,2,0)
   }
   text(ready?title:'GAME OVER',160,98,25,accent,259)
   const result=(recordRun?'NEW BEST!  ':'SCORE  ')+score
   text(ready?game.goal:result,160,123,15,cream,264)
   plate(68,141,184,31,15,accent)
   fill([[87,150],[87,163],[97,156.5]],ink)
   text(action+(ready?' TO START':' TO RETRY'),168,157,16,ink,143)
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
  steer:index===1?(x,y,releasing=false)=>{
   if(phase!=='play'){
    if(releasing||!x&&!y)return
    reset();phase='play'
   }
   game.steer(x,y,releasing)
   paint()
  }:null,
  direction(dir){
   if(!directions.includes(dir))return
   if(phase!=='play'){reset();phase='play'}
   if(game.direction)game.direction(dir)
   else if(dir==='up')game.tap()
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
