// The joystick steers Mac and the crossing neighbors and picks Tony's trick.
// Tony has a separate jump button. Attract mode uses the same artwork
// without advancing a player's round or writing a high score.
globalThis.cabinetGame=(index,canvas)=>{
 let g=canvas.getContext('2d')
 const ink='#211f2d',night='#151e39',navy='#344258',cream='#fff3cf',gold='#ffce4e',red='#ef5940',mint='#77dfba',blue='#67bce8'
 const {sin,cos,abs,min,max,PI}=Math
 const touch=globalThis.navigator?.maxTouchPoints>0||globalThis.matchMedia?.('(any-pointer: coarse)')?.matches
 const action=touch?(index===2?'BUTTON':'STICK'):'TAP'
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
 // Save on impact, including when someone leaves during the animation.
 // Inputs resume only once the replay button is visible.
 let failTime=0,failDuration=0
 function end(duration=0){
  if(phase!=='play')return
  failTime=0;failDuration=duration
  phase=duration?'fail':'over'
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
 function noodle(t,scale=1,bite=0){
  const open=(1+sin(t*18))/2*(1-bite)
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
 const meatball=sprite([
  '...oorrr...','..orrrtrr..','.owrrrorrr.','rrkrrrrrktr','rrwkkwkkwrt',
  'rwwkwwwkwwt','rorrtttrrrt','trrtkkktrtt','.trrorrrtt.','..ttrrott..','...ttttt...'
 ])
 const tin=sprite([
  '...kkk...','.kkkkkkk.','kawaaaamk','kkkkkkkkk','.kmlglmk.',
  '.kmkgkmk.','.kmgmgmk.','.kmmmmmk.','.kkkkkkk.','..k...k..'
 ])
 // The chilled versions keep the meatball's round shape and the bin's
 // lid. Wide eyes, open mouths and a shiver make them readable without hue.
 const coldRivals=[[
  '...bbbbb...','..bwwbbbs..','.bwwbbbbbs.','bbwwbbbwwbs','bwwwwbwwwws',
  'bwkkwbwkkws','bbwwbbbwwss','sbbbkkkbbss','.ssbkkkbss.','..ssbbbss..','...sssss...'
 ],[
  '...bbbbb...','...bsssb...','.bwwbbbbbb.','bbbbbbbbbbb','.ssbbbbbss.',
  '.bwwwwwwws.','.bwkkwkkws.','.bbwwwwwss.','.sbkkkkkss.','.ssbbbbbss.','..ss...ss..'
 ]].map(rows=>[sprite(rows),sprite(rows.map(row=>row.replaceAll('w','c').replaceAll('b','w').replaceAll('s','v')))])
 const directions=['right','down','left','up']
 function mac(){
  // Build a network of linked blocks, not tunnels. A new block flips which
  // side has the short route across the central courtyard.
  const width=15,delta=[1,width,-1,-width],at=(x,y)=>y*width+x
  const px=i=>20+(i%width)*20,py=i=>35+Math.floor(i/width)*20
  let roads,links,gum,shoes,player,chase,turn=-1,power=0,lives=3,level=1
  let pause=0,bonus=0,banner='',streak=0,tumble=0,chew=0
  const lossTime=.86,shoeTime=4,biteTime=.1
  const warning=()=>power>0&&power<=1.25
  function actor(cell,dir){return {cell,dir,to:cell,part:0,x:px(cell),y:py(cell),out:0}}
  function resetActors(){
   player=actor(at(7,8),0);chase=[actor(at(14,7),1),actor(at(0,0),0)]
   power=streak=chew=0;turn=-1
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
   if(tumble>0)return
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
    score+=5;power=shoeTime;streak=0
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
  // Test the full relative movement, so contact works from either end of
  // a street and even when two actors pass between consecutive samples.
  function contact(x,y,other){
   const dx=other.x-player.x-x,dy=other.y-player.y-y
   const length2=dx*dx+dy*dy
   const u=length2?max(0,min(1,-(x*dx+y*dy)/length2)):0
   // Stay inside the 20px road spacing, even with the jaws wide open.
   return Math.hypot(x+dx*u,y+dy*u)<=16
  }
  function chomp(h,i){
   const points=15*(++streak)
   const bite={x:h.x,y:h.y,points,age:0}
   score+=points;chew=biteTime;say('CHOMP!  +'+points)
   Object.assign(h,actor(i?at(0,0):at(14,0),2),{out:1.8,bite})
  }
  function crumbs(i,{x,y,points,age}){
   const u=min(1,age/biteTime)
   if(u<1)coldRivals[i][0](x+(player.x-x)*u,y+(player.y-y)*u,1.65*(1-u))
   const p=min(1,age/.48)
   if(p<1){
    sparks(x,y,25,p)
    const tx=max(17,min(303,x)),ty=y<57?y+20+6*p:y-18-8*p
    plate(tx-16,ty-8,32,16,2,night)
    text('+'+points,tx,ty,13,gold,30)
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
    if(h.out>0){
     if(!attract&&h.bite)crumbs(i,h.bite)
     continue
    }
    const x=attract?(i?20+abs(t*39%120-60):240+abs(t*47%120-60)):h.x
    const y=attract?(i?35:195):h.y
    if(power>0&&!attract){
     const flash=warning()&&Math.floor(power*6)%2
     const wiggle=Math.round(sin(28*t+i*3))
     coldRivals[i][flash?1:0](x+wiggle,y,1.65)
    }else if(i)tin(x,y,1.8)
    else meatball(x,y,1.63)
   }
   if(!attract&&phase!=='over'&&tumble>0){
    // Pop the elbow out of the lane and scatter little pasta curls.
    const u=1-tumble/lossTime,x=Math.round(player.x),y=Math.round(player.y)
    const lift=Math.round(min(24,y-30)*sin(PI*min(1,u/.6)))
    if(u<.6){
     g.save();g.translate(x,y-lift);g.rotate(u*PI*3)
     const size=.54+.17*sin(PI*u/.6)
     g.scale(1,max(.25,min(1,.35+u*5)))
     noodle(t,size);g.restore()
    }
    if(u>.5){
     const p=(u-.5)*2
     for(let i=0;i<7;i++){
      const a=i*PI*2/7-.5,r=5+p*29
      const cx=Math.round(x+cos(a)*r),cy=Math.round(y+sin(a)*r*.74-8*sin(PI*p))
      const b=Math.ceil(3*(1-p))
      rect(cx,cy,b*2,b,gold);rect(cx,cy-b,b,b,cream)
     }
     sparks(x,y,35,p)
    }
    return
   }
   if(!attract&&phase!=='play')return
   const x=attract?80+abs(t*79%320-160):player.x,y=attract?195:player.y
   const powered=!attract&&power>0
   const bite=chew/biteTime
   if(powered){
    const life=(shoeTime-power)/.4
    if(life<1)sparks(x,y,32,life)
    for(let j=0;j<3;j++){
     const a=t*5+j*2*PI/3
     sparkle(x+15*cos(a),y+14*sin(a),3.2,warning()?gold:cream)
    }
   }
   g.save();g.translate(Math.round(x),Math.round(y))
   const facing=attract?(t*79%320<160?2:0):player.dir
   if(facing===2)g.scale(-1,1)
   else g.rotate(facing*PI/2)
   if(powered&&player.part){
    const trail=warning()?gold:blue
    rect(-19,-4,9,2,trail);rect(-16,3,8,2,cream)
   }
   noodle(t, powered?.58+.09*bite:.54,bite)
   g.restore()
  }
  return {
   icon:noodle,goal:'Grab shoes. Eat blue rivals!',
   get hint(){
    if(phase==='play'&&tumble>0)return 'OUCH!'
    if(phase!=='play')return touch?'STICK TO STEER OR REVERSE':'ARROWS TO STEER • SPACE TO REVERSE'
    if(power>0)return ''
    if(bonus>0)return banner
    return 'BLOCK '+level+' • '+gum.size+' LEFT • '+(touch?'STICK':'ARROWS')+' TO STEER'
   },
   hud(){
    for(let j=0;j<lives;j++)sneaker(139+20*j,10,1.6)
    if(power>0){
     const color=warning()?gold:blue
     const label=warning()?'LAST BITES!':bonus>0?banner:'EAT BLUE RIVALS!'
     text(label,83,222,14,color,154)
     rect(168,217,109,10,navy)
     rect(170,219,Math.ceil(105*power/shoeTime),6,color)
     for(let i=1;i<shoeTime;i++)rect(170+Math.round(105*i/shoeTime),217,2,10,night)
     text(Math.ceil(power)+'s',296,222,14,cream)
    }
   },
   tap(){direction(directions[(player.dir+2)%4])},
   direction,draw,
   step(dt){
    if(tumble>0){
     tumble=max(0,tumble-dt)
     if(!tumble&&lives){resetActors();pause=.22;say('TRY AGAIN!')}
     return
    }
    bonus=max(0,bonus-dt)
    if(pause>0){pause-=dt;return}
    for(const h of chase)if(h.out>0){h.out=max(0,h.out-dt);h.bite.age+=dt}
    if(chew>0){chew=max(0,chew-dt);return}
    if(power>0){
     power=max(0,power-dt)
     if(!power)say('POWER OVER!')
    }
    const x=player.x,y=player.y
    advance(player,dt*(5+min(1,level*.12)))
    if(pause>0)return
    for(let i=0;i<chase.length;i++){
     const h=chase[i]
     if(h.out>0)continue
     const dx=h.x-x,dy=h.y-y
     advance(h,dt*(power?2.1:min(4.8,2.75+level*.27)))
     if(!contact(dx,dy,h))continue
     if(power>0)chomp(h,i)
     else{
      tumble=lossTime
      if(--lives<=0)end(lossTime)
      return
     }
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
  let perfect=true,cleanHop=true,impact=0
  // One crossing per neighbor. Change the road only once the entire
  // queue has joined the cheering line. Keep the first street's timing.
  const count=pedestrians.length
  const streets=[
   {name:'PARK SLOPE',road:'#525c6d',curb:'#d3b69a',stripe:'#b0bbc0',
    lanes:[[-56,41,267,gold],[77,180,221,red],[-66,95,213,blue],[59,18,246,mint],[-96,206,288,'#cb7baa']]},
   {name:'RED HOOK',road:'#395766',curb:'#bc8d63',stripe:'#8ab4b5',
    lanes:[[82,14,238,mint],[89,167,246,cream],[0,0,0,null],[-86,223,217,blue],[-94,70,241,red]]},
   {name:'FLATBUSH',road:'#554755',curb:'#cd8266',stripe:'#d2946c',
    lanes:[[-81,267,322,gold,70],[68,157,211,blue],[-73,202,234,red],[93,61,341,gold,76],[-66,102,205,mint]]},
   {name:'CONEY ISLAND',road:'#302c58',curb:'#6964a3',stripe:'#746ca8',
    lanes:[[84,139,224,'#ed79a3'],[90,46,204,mint],[96,142,266,'#ff805a'],[68,47,192,'#81b5ff'],[94,132,209,gold]]},
   {name:'PROSPECT PARK',road:'#44627d',curb:'#c5e3e6',stripe:'#90b6d0',
    lanes:[[-68,205,292,blue,64],[90,71,218,red],[-92,51,260,mint],[84,222,311,cream,77],[-85,65,213,gold]]}
  ]
  const level=()=>Math.floor(wave/count),safe=()=>wave%count
  const clearTime=1.65,demoPeriod=4.4,hopTime=.17
  const pace=()=>1+min(.26,safe()*.09)+min(.18,Math.floor(level()/streets.length)*.06)
  let scene,street,lanes,prize,flash=0
  function nextStreet(){
   traffic=0
   scene=level()%streets.length
   street=streets[scene]
   const lap=Math.floor(level()/streets.length)
   // Returning to a neighborhood sends traffic back the other way.
   lanes=street.lanes.map(([v,x,gap,c,pair])=>[lap%2?-v:v,x+lap*49,gap,c,pair])
  }
  function placeStar(){
   // Optional detour, never a condition for crossing.
   prize={row:2+(safe()+level())%3,col:(wave%2?-1:1)*(2+wave%2)}
   flash=0
  }
  nextStreet();placeStar()
  const carRadius=26,laneRadius=12,laneSpacing=25
  const laneY=i=>189-laneSpacing*i
  const laneX=i=>160+i*22
  // Shoes straddle the traffic center. On the wider curbs, align with
  // the queue and clear the top score bar.
  const feetY=i=>i===0?204:i===6?47:laneY(i)
  const travelY=(from,to,t)=>feetY(from)+(feetY(to)-feetY(from))*t
  const walkerSize=1.5
  function cars(t,visit,attract=false,margin=27){
   for(const [i,[v,start,gap,c,pair]] of lanes.entries()){
    if(!v)continue
    // In attract mode each car completes whole laps and leaves a gap for
    // the demonstration hop. Real play uses independent speeds and offsets.
    const laps=Math.sign(v)*(abs(v)>70?2:1)
    const offset=attract?160+gap*(.5+laps*(t-.46-i*.56)/demoPeriod):start+t*v
    const pos=(offset%gap+gap)%gap
    for(let x=pos-gap;x<320+margin;x+=gap){
     if(x>-margin)visit(x,laneY(i+1),c,Math.sign(v),i)
     if(pair&&!attract&&x+pair>-margin&&x+pair<320+margin)visit(x+pair,laneY(i+1),c,Math.sign(v),i)
    }
   }
  }
  // Compare car and walker positions only while they share a lane.
  // The timing bonus is scored silently until the far sidewalk.
  function clearHop(across,forward){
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
   cleanHop=clearHop(dx,dy)
   hop=hopTime
  }
  function move(x,y){
   if(waiting>0)return
   if(hop>0)queued=[x,y]
   else beginHop(x,y)
  }
  function auto(x,y,c,dir,i){
   g.save();g.translate(x,y);g.scale(dir,1)
   if(scene===3){
    fill([[18,0],[42,-6],[42,7],[18,4]],'#ffe38145')
    rect(-26,0,7,3,'#f05986')
    rect(-30,3,4,2,'#f05986')
   }
   line([[-20,8],[20,8]],4,'#32364e')
   if(i===2){ // Delivery truck
    plate(-22,-11,27,19,3,ink);plate(-20,-9,23,15,2,cream)
    fill([[-12,-8],[-7,-8],[-10,-3],[-6,-3],[-14,5],[-12,0],[-16,0]],red)
    plate(3,-9,15,17,2,ink);rect(6,-7,10,6,blue)
    rect(7,-6,8,4,night);rect(4,0,16,6,c)
   }else{
    const cab=i===0||scene===2&&i===3,van=i===4,roof=van?-18:-12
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
  // Give each corner a landmark that reads at cabinet resolution.
  function corner(x,y,t){
   g.save();g.translate(x,y)
   if(scene===1){
    rect(-12,-6,24,16,'#69493a')
    for(const i of [-10,7])rect(i,-13,4,24,'#835130')
    for(const [w,c] of [[10,cream],[6,red],[3,'#69493a']]){
     rect(-w,-w+2,w*2,w*2-4,c);rect(-w+2,-w,w*2-4,w*2,c)
    }
    for(const d of [-1,1]){rect(d*8-2,-2,4,4,red);rect(-2,d*8-2,4,4,red)}
   }else if(scene===2){
    // Striped street cart with a little yellow umbrella.
    rect(-9,1,18,7,gold);rect(-1,-11,2,12,ink)
    for(let i=-2;i<=2;i++)rect(i*5-2,-11+2*abs(i),5,10-2*abs(i),i%2?cream:red)
    for(const i of [-7,5])rect(i,8,4,3,ink)
   }else if(scene===3){
    line([[-8,11],[0,-4],[8,11]],3,cream)
    for(let j=0;j<8;j++){
     const a=t*.64+j*PI/4,u=Math.round(10*cos(a)),v=Math.round(10*sin(a))-3
     line([[0,-3],[u,v]],1,blue);rect(u-2,v-2,5,5,[mint,gold,'#ff83a6',cream][j%4])
    }
    rect(-2,-5,5,5,gold)
   }else{
    rect(-2,-1,5,11,'#674535')
    const snowy=scene===4
    for(let i=0;i<3;i++){
     const r=11-i*3
     rect(-r,-4*i-2,r*2,6,snowy?'#318185':'#428555')
     rect(2-r,-4*i-4,r*2-4,4,snowy?cream:'#8ac36f')
    }
    rect(-2,-14,4,4,snowy?cream:'#8ac36f')
   }
   g.restore()
  }
  function draw(t,attract){
   rect(0,0,320,232,street.road)
   for(let j=0;j<2;j++){
    const y=j?177:20
    rect(0,y,320,34,street.curb)
    if(!attract&&phase!=='play'&&phase!=='fail')continue
    if(scene===1){
     for(let r=1;r<34;r+=7)rect(0,y+r,320,1,'#86533f')
    }else for(let x=12;x<320;x+=38)rect(x,y,2,34,'#271f4433')
    rect(0,j?177:50,320,4,scene===3?'#66f0da':cream)
    for(const x of [18,302])corner(x,y+17,t)
    rect(134,j?177:50,52,4,gold)
   }
   if(!attract&&phase!=='play'&&phase!=='fail')return
   // Park the waiting line at the near curb and collect the same people
   // at the destination, out of the way of the center lane.
   const done=attract?0:safe()
   // Reserve both ends of a sideways hop while it touches a queue.
   function queueX(slot,side){
    const near=side<0?row===0||row+dy===0:row===5&&dy===1
    const moving=!attract&&hop>0&&dx&&near
    const start=column*side,end=start+(moving?dx*side:0)
    if(!attract&&slot<=max(start,end))slot--
    if(moving&&slot<=min(start,end))slot--
    return laneX(side*slot)
   }
   for(let i=1;i<count-done;i++)walker(wave+i,queueX(1+i,-1),193,walkerSize,0)
   for(let i=0;i<done;i++){
    const cheer=Math.round(max(0,sin(t*6+i))*((waiting>0)?5:2))
    walker(i,queueX(5-i,1),37-cheer,walkerSize,t)
   }
   // Clear the signs when the player needs that curb.
   const toX=column+(hop?dx:0),toY=row+(hop?dy:0)
   if(max(row,toY)<5||min(column,toX)>-2){
    plate(38,26,87,20,3,night)
    text('LEVEL '+(level()+1),81,37,13,cream,79)
   }
   if(min(row,toY)>0||max(column,toX)<2)for(let i=0;i<count;i++){
    const x=210+14*i
    rect(x-1,188,11,11,night)
    rect(x+1,190,7,7,i<done+(waiting>0?1:0)?mint:street.curb)
    if(i===done&&waiting<=0)rect(x+1,190,7,7,gold)
   }
   for(let i=0;i<5;i++){
    rect(0,54+i*25,320,3,'#16203d26')
    const y=laneY(i+1)
    if(!lanes[i][0]){
     rect(0,y-10,320,20,'#428270');rect(0,y-8,320,15,'#72b591')
     for(let x=6;x<320;x+=28){rect(x,y-4,3,3,gold);rect(x+4,y+3,2,2,cream)}
    }
    for(const k of [-5,5])rect(136,y+k-3,48,6,street.stripe)
   }
   for(let y=76;y<177;y+=25){
    for(let x=8;x<320;x+=28)if(x<122||x>173)rect(x,y,15,2,y===126?gold:cream)
   }
   if(!attract&&prize){
    const x=laneX(prize.col),y=laneY(prize.row)
    sparkle(x,y,10,night);sparkle(x,y,7+sin(t*5),gold);rect(x-1,y-2,3,3,cream)
   }
   cars(attract?t:traffic,auto,attract)
   if(scene===4)for(let i=0;i<40;i++){
    rect((i*47+Math.round(t*14))%320,20+(i*89+Math.round(t*(24+i%5*5)))%190,2,2,'#efffffab')
   }
   const cycle=min(6,max(0,(t%demoPeriod-.33)/.56))
   const step=attract?Math.floor(cycle):row
   const advance=attract?min(1,(cycle-step)*.56/hopTime):hop>0?1-hop/hopTime:0
   const x=attract?160:laneX(column+dx*advance)
   const next=step+(attract?1:dy)
   const y=travelY(step,next,advance)
   if(phase==='fail'&&!attract){
    // Keep the impact on its exact lane, even halfway through a diagonal.
    const u=min(1,failTime/.56),spin=impact*(u*(2-u))
    const pad=max(17,min(303,x+impact*31*u))
    const lift=sin(PI*u)*min(34,y-39)+6*sin(PI*advance)*(1-u)
    line([[pad-9,y],[pad+9,y]],4,'#1f263988')
    if(u<.7)sparks(x,y-11,36,u/.7)
    g.save();g.translate(Math.round(pad),Math.round(y-10-lift))
    g.rotate(spin*PI*1.5)
    walker(wave,0,0,walkerSize,t)
    g.restore()
    if(u===1){
     for(let i=0;i<3;i++){
      const a=9*failTime+2*PI*i/3
      sparkle(pad+11*cos(a),y-24+4*sin(a),4,i===1?cream:gold)
     }
    }
    return
   }
   g.save();g.translate(Math.round(x),Math.round(y))
   line([[-7,0],[7,0]],4,'#1f263988')
   // walker() draws each shoe from 6 to 9 pixels below its origin.
   const lift=Math.round(6*sin(PI*advance))
   walker(wave,0,-Math.round(7.5*walkerSize)-lift,walkerSize,lift?t:0)
   g.restore()
   if(!attract&&flash>0){
    sparks(x,y-12,30,1-flash/.5);text('+3',x,y-30+12*flash,14,gold)
   }
   if(!attract&&waiting>0&&safe()===count-1){
    const p=1-waiting/clearTime
    plate(34,66,252,88,6,night)
    text('ALL '+count+' ACROSS!',160,88,22,gold)
    text('NEXT  '+streets[(level()+1)%streets.length].name,160,138,16,cream,229)
    for(let i=0;i<count;i++)walker(i,106+i*27,110-Math.round(2*sin(t*10+i)),1.25,t)
    for(let i=0;i<24;i++){
     const x=(i*53)%320
     if(x<34||x>286)rect(x,22+(i*47+Math.round(p*167))%180,4,6,[cream,red,mint,gold][i%4])
    }
   }else if(!attract&&waiting>0){
    const bonus=wave>0&&perfect
    plate(78,93,164,bonus?62:35,12,night)
    text('ACROSS!  +5',160,111,22,gold)
    if(bonus)text('CLEAN RUN!  +3',160,138,15,mint)
    sparks(x,39,65,1-waiting/.72)
   }
  }
  return {
   icon(t){walker(0,0,0,3,t)},goal:'Get all '+count+' neighbors across!',
   get hint(){
    const control=touch?'STICK':'ARROWS'
    if(phase!=='play'||!wave&&!row&&!hop)return touch?'STICK TO MOVE • HOLD TO HOP':control+' TO MOVE • '+action+' FORWARD'
    return street.name+'   '+(safe()+(waiting>0?1:0))+'/'+count+' SAFE'
   },
   tap(){move(0,1)},
   direction(dir){
    move(dir==='left'?-1:dir==='right'?1:0,dir==='down'?-1:dir==='up'?1:0)
   },
   steer(x,y,releasing){
    if(waiting>0)return
    const previous=held
    held=x||y?[x,y]:null
    if(releasing||!held)return
    // Merge the two keys of a diagonal at takeoff. Releasing one key
    // changes the next repeat without ordering an extra step.
    if(previous&&hop>hopTime-.05&&x&&y&&(!dx||!dy)){
     const remaining=hop
     beginHop(x,y);hop=remaining
    }else if(!previous||x*previous[0]+y*previous[1]<=0)move(x,y)
   },
   step(dt){
    if(phase==='fail')return
    flash=max(0,flash-dt)
    traffic+=dt*pace()
    if(waiting>0){
     waiting-=dt
     if(waiting<=0){
      row=column=furthest=dx=dy=repeat=0;wave++;perfect=true
      if(!safe())nextStreet()
      placeStar()
     }
     return
    }
    if(hop>0){
     hop=max(0,hop-dt)
     if(!hop){
      row+=dy;column+=dx
      if(!cleanHop)perfect=false
      if(row>furthest){furthest=row;score++}
      if(row===prize?.row&&column===prize.col){score+=3;prize=null;flash=.5}
      if(row===6){
       score+=wave>0&&perfect?8:5
       waiting=safe()===count-1?clearTime:.72;queued=held=null;return
      }
      repeat=.065
      if(queued){beginHop(...queued);queued=null}
     }
    }else if(held&&(repeat-=dt)<=0){
     beginHop(...held)
    }
    const progress=hop>0?1-hop/hopTime:0
    const px=laneX(column+dx*progress),py=travelY(row,row+dy,progress)
    cars(traffic,(x,cy,c,dir)=>{
     if(phase==='play'&&abs(x-px)<carRadius&&abs(cy-py)<laneRadius){
      impact=dir;end(1.13)
     }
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
  '...ssbbbbkkcy.',
  '...ssbbbbbbyyy',
  '...sbbbbbooo..',
  '..mmaaaaam....',
  '..mmmmmm......'
 ])
 const breast=sprite([
  '.........mmm...',
  '.......vmmmmaa.',
  '.....bbbaaaaaww',
  '...bbbaaaawwwww',
  '..bbbbbbwwwwwww',
  '.bsbbbbwwwwwwww',
  'ssbbbbwwwwwwwww',
  '.sssbbwwwwwwww.',
  '...ssbbwwwwww..',
  '.....sbbbwwc...',
  '.......sss.....'
 ])
 const wing=sprite([
  '.......bbbb..',
  '.....bbbwwbb.',
  '....bsbbbbbbs',
  '...bbbbbbbbbs',
  '..bsbbbbbbsbs',
  '.bssbbbbbsss.',
  'ssssbbbssss..',
  'nnnnsssss....'
 ])
 const raised=sprite([
  '..bb........',
  '.bsbb.......',
  'bbsbbb......',
  '.bsbbbb.....',
  'bssbbbbb....',
  '.bsbbbbbb...',
  '..ssbbbbwb..',
  '...ssbbbbb..',
  '....nssbbbb.',
  '.....nssbbbb',
  '......snvsss',
  '........sss.'
 ])
 const tail=sprite(['bbss........','ssssbbb.....','.ssssssbb...','..nnssssbb..','..nnnnsssbb.','...nnnnnnnss'])
 const wheel=sprite(['.wwww.','wwccww','wcoocw','ccoocc','.cccc.'])
 // Quarter-turns of the full-body spin. The beak and the back of the
 // snapback distinguish the two moments Tony passes through end-on.
 const faceOn=sprite([
  '..rrrrrr..','.rrrorrrr.','rrrorrrrrr','ddrrwwrrdd','rrrddddrrr',
  '.sbbbbbbb.','.bbwbbwbb.','.bkkbbkkb.','.sbbccbbs.','.sbyyyybs.',
  '..sboobs..','..maaaam..','..vmmmmv..'
 ])
 const faceAway=sprite([
  '..rrrrrr..','.rrrorrrr.','rrrorrrrrr','drroooorrd','dddddddddd',
  '.sbbbbbbb.','.sbbbbbbb.','.ssbbbbbs.','.ssbbbbbs.','.nssbbbss.',
  '..nnsssn..','..mmmaam..','..vmmmmv..'
 ])
 const frontBody=sprite([
  '...vmaamv...','..vmmaammv..','.bbvaaaavbb.','.bswwwwwwsb.',
  'bsswwwwwwssb','bsbwwwwwwbsb','nsvwwwwwwvsn','.svwwwwwcvs.',
  '..sbwwccbs..','...sbbbbn...','....ssss....'
 ])
 const rearBody=sprite([
  '...vmmmmv...','..bvvaavvb..','.ssbbvvbbss.','.vsbbbbbbsv.',
  'nnsvsbbsvsnn','nnsvbssbvssn','nsvsbssbsvsn','.nvsnnnnsvn.',
  '..snvnnvns..','..vnssssnv..','...nnvvnn...'
 ])
 const clamp01=n=>min(1,max(0,n))
 function pigeon(t,p=0,flip=0,land=0,move='kick',bailed=false){
  // Pop about the rear truck. At contact the tail is on the ground
  // (y=21) and the nose is already up. The front foot levels the board.
  const pop=clamp01((p-.04)/.034),level=clamp01((p-.14)/.30)
  const pitch=.58*pop*(1-level*(2-level)),s=sin(pitch),c=cos(pitch)
  const flight=clamp01((p-.12)/.88)
  const spin=sin(PI*flip),turn=move==='left',heel=move==='up'
  const angle=2*PI*flip
  const yaw=turn||move==='down'?angle:move==='right'?-angle:0
  const yawX=cos(yaw),yawY=sin(yaw)
  const rollAngle=turn||move==='down'?0:heel?-angle:angle
  const roll=cos(rollAngle),lift=Math.round(max(74*4*flight*(1-flight),spin*20))
  const base=14-lift-Math.round(11*s+4*c-4)+Math.round(spin*3)
  const deckY=x=>base+Math.round((.44*yawY-s)*x-3*roll*max(0,(abs(x)-16)/7))
  const deckX=x=>Math.round(x*c*yawX)
  const bend=sin(PI*clamp01(p/.105)),tuck=sin(PI*clamp01((p-.09)/.58))
  const dip=Math.round(6*bend+4*land),bx=Math.round(-3*bend+3*tuck)
  const by=base-16+dip-Math.round(3*pop*(1-level)+6*spin)
  const back=-12-9*clamp01(p/.06)*(1-level),front=7+8*tuck
  // Draw trucks behind the maple edge. The underside appears only as
  // the deck rolls, while the feet stay clear until Tony catches it.
  for(const x of [-11,11]){
   const cx=deckX(x),cy=deckY(x)+Math.round(4*c*roll)
   rect(cx-2,min(cy,deckY(x)),4,abs(cy-deckY(x))+1,'#584177')
   wheel(cx,cy)
  }
  // Project both axes of the deck. A shove-it exposes the grip through
  // the turn. A tre flip also flashes the red underside and yellow bolts.
  const face=Math.round(abs(sin(rollAngle))*10)
  if(yaw&&flip<1){
   for(let x=-23;x<=23;x++){
    const cx=deckX(x),cy=deckY(x),width=abs(x)>20?3:5
    for(let z=-width;z<=width;z++){
     const u=cx-Math.round(yawY*z*roll)
     const v=cy+Math.round(z*(.44*yawX*roll*abs(yawY)+sin(rollAngle)))
     const color=abs(z)===width?gold:roll<0?(abs(x)<6?gold:red):x>14?mint:'#413e72'
     rect(u,v,2,2,color)
    }
   }
  }else for(let x=-deckX(23);x<=deckX(23);x++){
   const y=deckY(x/c),top=y-Math.floor(face/2)
   if(face)rect(x,top,1,face,(roll<0)!==heel?(abs(x)<6?gold:red):'#413e72')
   rect(x,top+face,1,2,roll<0?gold:'#fa6939')
   if(roll>0)rect(x,top+face,1,1,gold)
   rect(x,top-1,1,1,roll<0?red:'#433456')
  }
  if(bailed)return
  if(p>.073&&p<.20){
   const d=Math.round(84*(p-.073))
   rect(-23-d,19-d,4,2,cream);rect(-29-d,20,3,1,gold)
   rect(-17,17-d,2,3,gold)
  }
  for(const foot of [back,front]){
   const side=foot<0?-1:1
   const x=turn?deckX(foot):Math.round(foot*c+(heel&&side>0?11*spin:0))
   const y=deckY(foot)-2-Math.round(turn?0:.44*yawY*foot+spin*(side>0?16:12))
   const hip=bx+side*5*(turn?yawX:1),knee=x+Math.round(side*(3+dip)+9*pop*(1-level))
   const mid=Math.round((by+6+y)/2)
   // Two jointed, stepped legs with toes planted on the grip.
   for(let row=by+5;row<y;row++){
    const u=row<mid?hip+(knee-hip)*(row-by-5)/max(1,mid-by-5):knee+(x-knee)*(row-mid)/max(1,y-mid)
    rect(Math.round(u)-1,row,3,1,side<0?'#d85338':'#ff8d37')
   }
   rect(x-2,y-1,8,2,'#d85338');rect(x-1,y-2,5,2,'#ffad36')
  }
  if(turn&&abs(yawX)<.62){
   const toward=yawY>0
   ;(toward?frontBody:rearBody)(bx,by,2)
   ;(toward?faceOn:faceAway)(bx,by-13,2)
   return
  }
  if(turn&&yawX<0){g.save();g.scale(-1,1)}
  tail(bx-14,by+1-Math.round(3*bend),2)
  breast(bx,by,2)
  const bob=p||land?0:Math.round(sin(10*t))
  cap(bx+8+dip,by-12+Math.round(dip*.6)+bob,2)
  if(tuck>.42||spin>.36)raised(bx-9,by-7-Math.round(5*tuck),2)
  else wing(bx-6,by-1-Math.round(tuck*8)+bob,2)
  if(turn&&yawX<0)g.restore()
 }
 function skate(){
  let track=0,jump=0,last=-1,queued=false,cleared=0,bonus=0
  let move=null,trick=0,trickClear=false,landed=0,settle=0,reward,pace=1
  let held=null,buffer=null,bufferTime=0,impact=0,ride=null
  const names={up:'HEELFLIP',down:'360 SHOVE-IT',left:'FRONTSIDE 360',right:'TRE FLIP',kick:'KICKFLIP'}
  const speed=()=>147+min(116,cleared*6+time)
  const bagHeight=24,bagCatch=(1-Math.sqrt(1-bagHeight/74))/2
  function choose(dir){
   if(move||!jump)return
   move=dir
   // A late flick gets a brief slow-motion catch. Scale the block and
   // jump together so this never moves the landing point forward.
   let remaining=jump*.86
   for(const ob of trash){
    if(ob.bin||ob.scored)continue
    // Wheels touch the top of a bag before they reach pavement.
    const touchAt=max((jump-bagCatch)*.86,(ob.x-97)/speed())
    if(touchAt>0&&ob.x-speed()*touchAt>47)remaining=min(remaining,touchAt)
   }
   pace=min(1,remaining/.39)
  }
  function ollie(){
   jump=1
   if(held||buffer)choose(held||buffer)
   buffer=null
  }
  function land(){
   if(trick===1&&trickClear){score+=3;landed=.48;reward=names[move]}
   trick=jump=0;move=null;trickClear=false;settle=pace=1
   if(queued){queued=false;ollie()}
  }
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
  function drawTrash(x,bin,blueBin,soft=false){
   x=Math.round(x)
   rect(x-14,181,31,3,'#b37962')
   if(!bin){
    if(soft){
     g.save();g.translate(x,182);g.scale(1.16,.6)
     sack(0,-15,2);g.restore()
    }else sack(x,167,2)
    return
   }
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
  const star=sprite(['...y...','..yyy..','yywwwyy','.ywwyy.','..yyy..','.yy.yy.','.y...y.'])
  function bail(){
   // The board kicks back while Tony carries forward over the nose,
   // bounces on the road and sees stars. Keep the offending bin visible.
   const crash=failTime,u=clamp01(crash/.45),bounce=sin(PI*clamp01((crash-.45)/.18))
   const x=Math.round(72+98*u+9*clamp01((crash-.45)/.18))
   const y=Math.round(159+(u-1)*impact+12*u-45*4*u*(1-u)-10*bounce)
   const skid=clamp01(crash/.67)
   g.save();g.translate(Math.round(72-57*skid*(2-skid)),161-Math.round((impact+3)*(1-u)))
   pigeon(0,.10*(1-u),0,0,'kick',true);g.restore()
   rect(x-19,181,47,3,'#995d66')
   tail(x-14,y-8,2);breast(x,y,2)
   if(u<.9)raised(x-9,y-11,2)
   else wing(x-7,y,2)
   cap(x+14,y-12+Math.round(11*u),2)
   if(u<1)return
   for(let i=0;i<3;i++){
    const a=i*2*PI/3+10*crash
    star(x+14+21*cos(a),y-28+6*sin(a),sin(a)>0?1.5:1)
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
    if(phase!=='play'&&phase!=='fail')return
    for(const ob of trash){drawTrash(ob.x,ob.bin,ob.blueBin,ob===ride);if(ob.token)token(ob.x,t)}
    if(phase==='fail'){bail();return}
    if(bonus>0)text('+2',72,37+bonus*40,17,night)
   }
   const p=attract?clamp01((dist%192-27)/122):jump?1-jump:0
   const air=4*p*(1-p)
   const flip=attract?clamp01((p-.3)/.4):trick
   const r=Math.round(22-11*air)
   rect(72-r,181,2*r,3,'#ab776a')
   const offset=ride&&!attract?Math.round(16*clamp01((ride.x-42)/22)):0
   g.save();g.translate(72,161-offset)
   pigeon(t,p,flip,sin(PI*settle),attract?['kick','up','left','right','down'][Math.floor(dist/192)%5]:move)
   g.restore()
   if(!attract&&landed>0){
    plate(5,98,154,24,10,night)
    text(reward+'  +3',82,111,15,gold,144)
    for(let i=0;i<6;i++){
     const a=PI*i/3,r=45-35*landed
     const dx=Math.round(72+r*cos(a)),dy=Math.round(157+r*.55*sin(a))
     rect(dx-3,dy,7,1,gold);rect(dx,dy-3,1,7,cream)
    }
   }
  }
  return {
   icon:()=>stamp(1,2,.84,pigeon),goal:'Land on bags. Clear bins!',
   get hint(){
    if(move&&phase==='play')return names[move]+'  •  CLEAR FOR +3'
    const control=touch?'STICK':'ARROWS'
    if(jump&&phase==='play')return control+' OR '+(touch?'PRESS':'TAP')+' AGAIN FOR A TRICK'
    return action+' TO OLLIE • '+control+' FOR TRICKS'
   },
   tap(){
    if(!jump)ollie()
    else if(jump<.19)queued=true
    else choose(held||buffer||'kick')
   },
   direction(dir){
    if(jump)choose(dir)
    else{
     // Preserve Up as a standalone ollie, including a simultaneous press.
     if(dir==='up')jump=1
     buffer=dir;bufferTime=.09
    }
   },
   steer(x,y,releasing){
    held=x?(x>0?'right':'left'):y?(y>0?'up':'down'):null
    buffer=null
    if(releasing||!held)return
    if(jump)choose(held)
    else if(held==='up')jump=1
   },
   step(dt){
    if(phase==='fail')return
    if((bufferTime-=dt)<=0)buffer=null
    // The blocks get faster, with enough room to land between bins.
    const dx=speed()*dt*pace
    track+=dx;bonus=max(0,bonus-dt)
    const airborne=jump>0
    jump=max(0,jump-dt*pace/.86)
    settle=jump?0:max(0,settle-dt/.16)
    landed=max(0,landed-dt)
    // Let the tail touch pavement before an early trick begins.
    if(move&&jump<.865)trick=min(1,trick+dt/.34)
    if(airborne&&!jump)land()
    for(const ob of trash){
     ob.x-=dx
     const height=74*4*jump*(1-jump)
     if(!ob.scored&&abs(ob.x-72)<25&&height<(ob.bin?33:bagHeight)){
      if(!ob.bin&&jump>0&&jump<.5){
       ride=ob;ob.scored=trickClear=true;score++;cleared++;land()
      }else{impact=height;end(1.6);return}
     }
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
    const next=trash.at(-1).x+max(219,speed()*.99)+last*29%56
    if(next<343)spawn(next)
   },draw
  }
 }
 function reset(){recordRun=false;failTime=failDuration=time=score=0;game=[mac,cross,skate][index]()}
 // applyUI replaces the paint function when the guide changes.
 let buttonPaint
 function paint(){
  buttonPaint=globalThis.scribbleButtonPaint
  game.draw(time,false)
  rect(0,0,320,20,night);rect(0,211,320,21,night)
  text('SCORE  '+score,66,11,15,cream,116);text('BEST  '+best,254,11,15,gold,116)
  if(phase==='play')game.hud?.()
  text(phase==='fail'?['PASTA DOWN!','WIPEOUT!','BAIL!'][index]:game.hint,160,222,14,accent,304)
  if(phase==='ready'||phase==='over'){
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
   const face=buttonPaint?.('arcadeStart','base',accent)??accent
   const label=buttonPaint?.('arcadeStart','ink',ink)??ink
   plate(68,141,184,31,15,face)
   fill([[87,150],[87,163],[97,156.5]],label)
   text(action+(ready?' TO START':' TO RETRY'),168,157,16,label,143)
  }
 }
 function playRound(){reset();phase='play';globalThis.lacesPlaytest?.activity(title)}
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
   if(phase==='fail')return
   if(phase!=='play'){playRound()}
   else game.tap()
   paint()
  },
  steer:index===1||index===2?(x,y,releasing=false)=>{
   if(phase==='fail')return
   if(phase!=='play'){
    if(releasing||!x&&!y)return
    playRound()
   }
   game.steer(x,y,releasing)
   paint()
  }:null,
  direction(dir){
   if(phase==='fail'||!directions.includes(dir))return
   if(phase!=='play'){playRound()}
   if(game.direction)game.direction(dir)
   else if(dir==='up')game.tap()
   paint()
  },
  frame(dt){
   if(phase!=='play'&&phase!=='fail'){
    if(buttonPaint!==globalThis.scribbleButtonPaint)paint()
    return
   }
   // Use the same clock for the last jump, impact and recovery.
   for(let left=min(.12,dt);left>0&&phase!=='over';){
    const step=min(left,1/120)
    if(phase==='fail'){
     failTime+=step
     if(failTime>=failDuration){phase='over';break}
    }
    time+=step;game.step(step);left-=step
   }
   paint()
  }
 }
}
