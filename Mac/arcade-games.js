// The joystick steers Mac. One button operates every cabinet. In the room, attract mode draws the same art on the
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
      else if(!open.includes(a.dir))a.dir=open.find(d=>d!==(a.dir+2)%4)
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
  let row=0,wave=0,hop=0,waiting=0,queued=false,traffic=0
  let perfect=true
  const streets=[
   ['#525c6d','#d3b69a','#79b784'],['#47445e','#e2a67e','#d5724e'],['#343952','#b5a8b8','#509b9a']
  ]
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
  function beginHop(){
   if(!clearHop())perfect=false
   hop=hopTime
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
    for(const x of [32,288])tree(x,y+19,leaf)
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
   for(let i=1;i<=3;i++)walker(wave+i,147-i*25,193,1.5,0)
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
    const go=clearHop(),y=laneY(row+1)
    plate(136,y-10,48,20,4,go?mint:'#f89a81')
    if(go)line([[153,y+3],[160,y-3],[167,y+3]],3)
    else line([[151,y],[169,y]],4)
   }
   cars(attract?t:traffic,auto,attract)
   const cycle=min(6,max(0,(t%demoPeriod-.33)/.56))
   const step=attract?Math.floor(cycle):row
   const advance=attract?min(1,(cycle-step)*.56/hopTime):hop>0?1-hop/hopTime:0
   const y=laneY(step+advance)
   g.save();g.translate(160,y)
   const rise=sin(PI*advance)
   line([[-10,6],[10,6]],6,'#1f263955')

   walker(wave,0,-2-6*rise,2,t)
   g.restore()
   if(!attract&&waiting>0){
    const bonus=wave>0&&perfect
    plate(78,93,164,bonus?62:35,12,night)
    text('ACROSS!  +5',160,111,22,gold)
    if(bonus)text('ALL GREEN!  +3',160,138,15,mint)
    sparks(160,39,65,1-waiting/.72)
   }
  }
  return {
   icon(t){walker(0,0,0,3,t)},goal:'Hop on green to cross the block!',
   get hint(){
    const move=touch?'UP OR BUTTON TO HOP':'TAP TO HOP'
    return move+' • '+(wave&&perfect&&phase==='play'?'ALL GREEN +3':'DODGE TRAFFIC')
   },
   hud(){
    if(waiting>0||hop>0)return
    const go=clearHop()
    rect(134,2,52,16,go?mint:red);text(go?'GO':'WAIT',160,11,13,ink)
   },
   tap(){
    if(waiting>0)return
    if(hop>0)queued=true
    else beginHop()
   },
   step(dt){
    traffic+=dt*pace()
    if(waiting>0){
     waiting-=dt
     if(waiting<=0){row=0;wave++;perfect=true}
     return
    }
    if(hop>0){
     hop=max(0,hop-dt)
     if(!hop){
      row++;score++
      if(row===6){
       score+=wave>0&&perfect?8:5
       waiting=.72;queued=false;return
      }
      if(queued){beginHop();queued=false}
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
 const tony=sprite([
  '...........kkkkkk...',
  '..........krrwwrrk..',
  '.........krrrrrrrrk.',
  '........kkkkkkkkkkk.',
  '..........kbbwwbk...',
  '..........kbwkkwkk..',
  '..........ksbwbkyyk.',
  '.........kamsbbkokk.',
  '.........kmmaaakk...',
  'kk....kkkwwmmmwk....',
  'kvkkkknnwwwwwwwk....',
  '.knnnnvnwwwwwwwk....',
  '..kkkkvnwwwwwwk.....',
  '......knnwwwck......',
  '.......kkkkkk.......'
 ])
 const wing=sprite([
  '...kkkk..','..kvvvnk.','kkvvvnnnk','knnnvnnnk','.kknnknk.',
  '...kkkk..'
 ])
 function pigeon(t,flip=0){
  const air=sin(PI*flip),kick=sin(t*9)*.08+.74*air
  // Rotate the deck around its long axis while Tony tucks his feet.
  const angle=2*PI*flip,deck=cos(angle)
  g.save()
  g.translate(0,14+4*air)
  g.rotate(-.15*sin(angle))
  for(const x of [-11,11]){dot(x,4*deck,3,ink);dot(x,4*deck,1.8,cream)}
  const path=[[-19,-3*deck],[-14,0],[14,0],[19,-3*deck]]
  line(path,5+3*max(0,-deck))
  line(path,2+3*max(0,-deck),deck<0?red:gold)
  if(deck<-.4)for(const x of [-6,0,6])dot(x,0,1.6,cream)
  g.restore()
  g.save();g.translate(0,-4*air)
  for(const x of [-6,6]){line([[x,6],[x,12],[x+3,12]],3);line([[x,7],[x,11],[x+3,11]],1.4,red)}
  tony(0,-5,2)
  g.save();g.rotate(kick)
  wing(-6,1,2)
  g.restore()
  g.restore()
 }
 function skate(){
  let track=0,jump=0,last=-1,queued=false,cleared=0,bonus=0
  let trick=0,trickClear=false,landed=0
  const trash=[]
  function spawn(x){
   const n=++last
   trash.push({x,bin:n%3!==0,blueBin:n%3===2,token:n%2===1,scored:false})
  }
  spawn(343)
  function token(x,t){
   const y=57+2*sin(t*6)
   dot(x,y,12,ink);dot(x,y,10,gold)
   for(const s of [-1,1])dot(x+3*s,y-3,1.6,ink)
   line([[x-5,y+2],[x-3,y+5],[x,y+6],[x+3,y+5],[x+5,y+2]],2)
  }
  function drawTrash(x,bin,blueBin){
   g.save();g.translate(x,185)
   if(bin){
    plate(-13,-33,26,33,3,ink);rect(-10,-31,20,28,blueBin?'#417ab2':'#699a88')
    plate(-15,-35,30,7,2,ink);rect(-13,-33,26,3,blueBin?blue:mint)
    rect(-5,-38,10,4,ink)
    if(blueBin){
     line([[-6,-10],[0,-22],[6,-10],[-6,-10]],2,cream)
     for(const s of [-1,1])dot(s*8,-2,3,ink)
    }else for(const x of [-6,0,6])rect(x,-25,2,19,navy)
   }else{
    dot(1,-12,13,ink);dot(-6,-9,9,ink)
    line([[-4,-28],[1,-23],[6,-28]],4,ink)
    line([[-9,-12],[-7,-16],[-3,-18]],2,'#78839a')
    line([[-4,-23],[4,-23]],2,gold)
   }
   g.restore()
  }
  function skyline(dist){
   rect(0,0,320,232,'#91cfd3')
   dot(260,58,25,'#ffe39b')
   for(let j=0;j<3;j++){
    const x=((j*161-dist*.07)%483+483)%483-75,y=37+j*9
    line([[x,y],[x+44,y]],5,'#fff0cf')
    dot(x+11,y-2,6,'#fff0cf');dot(x+20,y-5,8,'#fff0cf')
   }
   // Wrap whole skyline strips, so a scrolling roof never changes shape.
   for(let j=0;j<10;j++){
    const x=(j*44-dist*.15%440+440)%440-44,y=68+j*37%34
    rect(x,y,45,86,'#64979f');rect(x+10,y-9,7,9,'#64979f')
    for(let u=0;u<4;u++)rect(x+6+u*9,y+7,4,9,'#97bbaf')
   }
   for(let j=0;j<6;j++){
    const x=(j*100-dist*.42%600+600)%600-100,y=91+j%3*9
    if(x>320)continue
    const brick=['#b8644a','#98534c','#c67f54'][j%3]
    if(j%3===0){
     for(const u of [18,36])rect(x+u,y-16,3,16,navy)
     line([[x+18,y],[x+37,y-15]],2,navy)
     plate(x+13,y-35,29,22,2,navy)
     rect(x+15,y-33,25,18,'#a87553')
     for(const dy of [-30,-19])rect(x+15,y+dy,25,2,navy)
     fill([[x+10,y-35],[x+27,y-45],[x+45,y-35]],navy)
    }else{
     rect(x+57,y-8,10,8,brick);rect(x+55,y-10,14,3,navy)
    }
    rect(x,y,98,70,brick);rect(x-1,y,100,5,ink);rect(x,y+5,98,3,'#3123396b')
    for(let k=0;k<4;k++){
     const u=x+8+23*k
     rect(u,y+11,14,20,ink);rect(u+2,y+13,10,16,k===j%4?cream:'#8cabb5')
     rect(u,y+18,14,2,ink);rect(u-1,y+31,16,2,navy)
    }
    if(j%2===0){
     rect(x+5,130,88,21,night)
     for(let u=0;u<8;u++)plate(x+5+u*11,127,11,10,[0,0,4,4],u%2?cream:'#cf5040')
     for(let u=13;u<85;u+=18)rect(x+u,138,3,13,'#a9845e')
    }else{
     rect(x+39,134,18,17,navy);rect(x+41,136,14,15,'#2e6c71')
     for(const u of [10,68])rect(x+u,138,19,13,navy)
     line([[x+11,y+24],[x+11,y+35],[x+53,y+35],[x+53,y+24]],2,ink)
     line([[x+10,y+24],[x+54,y+24]],2,ink)
     for(let k=17;k<52;k+=6)rect(x+k,y+24,1.5,11,ink)
    }
   }
  }
  function draw(t,attract){
   const dist=attract?t*137:track
   skyline(dist)
   rect(0,151,320,32,'#e1bf96')
   for(let x=-(dist%48);x<320;x+=48)rect(x,151,2,32,'#ac937e')
   rect(0,182,320,4,ink);rect(0,186,320,26,navy)
   for(let x=-(dist%64);x<320;x+=64)rect(x,200,36,3,gold)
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
   const lift=attract?min(1,max(0,.5-((dist+8)%192-96)/118)):jump
   const f=4*lift*(1-lift)
   const flip=attract?min(1,max(0,(.78-lift)*1.8)):trick
   const y=160-74*f
   line([[53+9*f,181],[91-9*f,181]],4,'#a97f64')
   for(let j=0;j<3;j++){
    const x=43-(dist*.55+j*6)%15
    line([[x,y+5*j],[x-12+j*3,y+5*j]],2,cream)
   }
   g.save();g.translate(72,y);g.rotate(-.34*f*(2*lift-1))
   stamp(0,0,1.12,()=>pigeon(t,flip))
   g.restore()
   if(!attract&&landed>0){
    plate(13,98,118,24,10,night)
    text('KICKFLIP  +3',72,111,15,gold)
    sparks(72,160,50,1-landed/.48)
   }
  }
  return {
   icon:pigeon,goal:'Clear trash. Smileys score +2!',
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
    jump=max(0,jump-dt/.86)
    landed=max(0,landed-dt)
    if(trick)trick=min(1,trick+dt/.34)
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
