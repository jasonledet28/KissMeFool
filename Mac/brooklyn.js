// Street details use the same ink, lettering and palette as the town.
function brooklynArt(tone){
 const {doc,g,times,wrap}=streetKit
 const {box,line,e,p,label,star,ink,paper,denim,glass,pine,yellow,pink,sand,stone}=streetKit.pen(tone)
 const dark='#343738',hot='#bb4446'
 const sticker=g(e(0,0,12,12,paper,1)+e(0,0,9,9,yellow,1)+line('M-3 -4v3M3 -4v3M-5 2Q0 9 5 2',1.8),137,23,1,-14)
 const tag=line('M12 18l10 -8 -5 15 11 -13 -4 12 10 -5M13 29l24 -5',2.1)
 const ac=box(2,2,156,88,paper,5)+box(10,12,99,68,dark,3)+
  times(8,i=>g(line('M14 0Q58 -1 105 0',2.7,denim),0,19+i*7.6))+
  line('M33 14v63M83 14v63',3,dark)+box(118,12,32,68,denim,2)+
  times(6,i=>g(line('M123 0h22',4,dark),0,19+i*10.6))+
  p('M43 6h34l-3 12H46Z',paper,1.7)+star(60,12,.46,denim)+
  times(2,i=>e(6+i*148,85,1.8,1.8))+line('M14 86h18m3 0h6',2,stone)
 const enamel=box(3,3,154,134,'#ece5d3',4)+times(20,i=>g(line('M0 0h'+(8+i%5*6),1.6,stone),7+i*37%111,8+i*27%125))
 const bolts=times(4,i=>e(i%2?151:9,i<2?9:130,2,2))
 const no=enamel+
  line('M40 68L39 18L72 68L71 16M101 16C69 17 80 78 105 67S126 15 101 16Z',5.5,hot)
 const board=no+
  g(line('M-4 -4v2M4 -4v2M-6 3q5 8 12 -1',2.6,hot),102,42,1,-10)+
  g(label('PARKING',0,0,21,hot,2.2),80,86,1,-1,1.98)+tag+sticker+
  g(box(0,0,35,11,dark,1)+label('BKLYN',17,2,6,paper),110,68,1,5)+
  bolts
 const bin=g(e(0,0,13,13,paper,1.6)+e(0,0,11,11,yellow,1.5)+
  line('M-5 -3L-4 6H4L5 -3M-7 -4H7M-2 -5v-2h4v2M-1.7 -1v4M1.7 -1v4',1.9),138,25,1,12)
 const dumping=no+g(line('M-4 -4v2M4 -4v2M-6 6q5 -8 12 -1',2.6,hot),102,42,1,-10)+
  g(label('DUMPING',0,0,20,hot,2.2),80,84,1,-1,1.98)+tag+bin+
  g(box(0,0,35,11,dark,1)+label('BKLYN',17,2,6,paper),13,69,1,-6)+bolts
 const mail=box(6,9,88,124,dark,4)+box(1,3,98,14,ink,2)+line('M7 7h84',2,denim)+
  times(3,i=>g(box(0,0,14,20,paper,1)+label('331'[i],7,4,11),20+i*15,27-i,1,i*3-5))+
  e(50,75,32,20,stone,3)+e(50,73,30,17,paper,1)+label('MAIL',50,68,10)+line('M13 92v31h18',2,denim)
 const stickers=g(box(0,0,46,33,yellow,1)+tag,2,8,1,-6)+
  g(box(0,0,45,38,paper,1)+box(2,2,41,34,dark,0)+label('BK',22,6,16,paper)+label('11215',22,26,7,paper),4,55,1,4)+
  g(sticker,-113,101)+g(box(0,0,44,27,glass,1)+label('INK',21,7,12),2,164,1,-6)
 const garage=box(3,3,254,248,dark,4)+times(2,i=>g(
  box(0,0,119,233,i?'#77878a':denim,3)+line('M7 5h103M5 9v113',2,glass)+
  times(2,j=>g(p('M0 0h61l5 5 -5 5H0Z',denim,2)+times(3,k=>e(10+k*21,5,1.6,1.6)),i?119:0,j?211:12,i?-1:1,0,1))+
  times(7,j=>g(line('M0 0v-9m3 10v-4',2,stone),11+(i*31+j*53)%98,228-j%3*3)),10+121*i,14))+
  box(0,2,260,10,sand,3)+box(118,133,22,6,stone,2)+line('M132 143v-6q5 -9 9 0v6',3)+box(130,141,13,12,yellow,2)+e(136,146,2,2)+
  g(box(0,0,60,41,paper,2)+box(4,3,52,35,dark,1)+label('NO',30,6,13,pink,2)+
  g(label('PARKING',0,0,7,pink,2),30,22,1,0,1.8)+wrap(p('M-3 5L9 -4l5 4L1 11ZM48 41l14 -10 2 5 -10 8Z',stone,0),.8),38,58,1,-4)
 return {ac:doc(ac,160,92,2),board:doc(board,160,140,2),dumping:doc(dumping,160,140,2),mail:doc(mail,100,136,2),
  stickers:doc(stickers,54,200,2),garage:doc(garage,260,254,2)}
}
// Painted as one sheet per wall so the leadwork needs no extra geometry.
function chapelWall(tone,side){
 const {doc,g,times}=streetKit
 const {p,line,box,rect,e,star,sand,ink,paper}=streetKit.pen(tone)
 const gold='#f5be50',rose='#dc7965',blue='#41627c',mint='#70b6a9',sky='#a4d6d6',plum='#916b86'
 const smile=e(0,0,18,18,gold,2.5)+line('M-6 -6v4M5 -7v4M-10 3Q0 18 10 2',3)
 const bird=p('M-20 10L-10 2Q-4 -2 -5 -10C-5 -23 13 -23 12 -8Q11 -4 16 3C22 17 5 19 -9 12L-19 16Z',paper,2.6)+
  p('M12 -13l8 4 -8 3Z',rose,2)+e(6,-12,1.7,2)+line('M-3 -4Q2 -1 10 -5',3,mint)+
  p('M-13 6Q-5 -4 6 3Q3 15 -13 6Z',sky,2)+line('M-7 3l4 5M-2 2l4 5',2.5)+
  p('M-6 -20l-5 -9 7 3 3 -6 5 5 6 -5 -2 10Z',gold,2.2)
 const shoe=p('M-18 12Q-21 3 -12 1L-6 -4V-16Q4 -11 14 -15L15 13Z',paper,2.7)+
  p('M-19 8Q0 10 16 8V14H-19Z',paper,2)+line('M-10 -3h7M-9 -7h7M-12 1h6',2)+g(smile,7,-3,.31)
 const motifs=[smile,g(shoe,0,0,1,-12),g(bird,0,4,1),star(0,0,1.65,paper)]
 function arch(i){
  const a=[mint,rose,plum,blue][i],b=[blue,plum,mint,rose][i]
  return p('M0 193V52Q0 23 36 0Q72 23 72 52V193Z',paper,3.5)+
   p('M5 187V52Q5 25 36 7Q67 26 67 52V187Z',blue,3)+
   p('M36 7Q47 14 54 23L36 55 18 23Q25 14 36 7Z',a,2)+
   p('M5 54L36 32 67 54V137L36 162 5 137Z',sky,2)+
   p('M5 80L36 55 67 80V121L36 144 5 121Z',a,2)+
   p('M5 137L36 162 67 137V165L36 187 5 165Z',b,2)+
   p('M36 132L53 154 36 177 19 154Z',gold,2)+
   line('M36 7V187M5 99H67M5 187L19 154M53 154L67 187',2)+
   e(36,40,11,11,gold,2.5)+star(36,40,.67,paper)+
   e(36,99,30,31,paper,2.6)+e(36,99,26,27,b,2)+g(motifs[i],36,99)+
   box(-4,193,80,6,paper,2.5)
 }
 // Shared coordinates for the painted glass and the stonework in the street.
 const layout=chapelBays(side)
 const {width,scaleY,arches}=layout
 const base=chapelStone(streetKit.pen(tone),width,270)
 const lights=arches.map(({i,x,y})=>g(
  p('M-4 194V52Q-4 20 36 -5Q76 21 76 52V194Z','#816d58',2)+arch(i)
  +streetKit.wrap(line('M11 64l10 -11M11 72l6 -7M49 128l10 -10',2.4,paper),.74),
  x,y,1,0,scaleY)).join('')
 return doc(base+lights,width,270,2)
}

function chapelBays(side){
 const width=side?meetingSide:meetingFront,scaleY=side?.79:.73
 const sequence=side?[3,1,2,1,3]:[0,2,3,3,1,0]
 return {width,scaleY,arches:sequence.map((i,j)=>({i,x:side?40+j*108:16+j*99,y:134-99*scaleY}))}
}

// Warm limestone with intermittent joints rather than a uniform grid.
function chapelStone(c,w,h){
 const {rect,box,line,sand,paper,stone}=c,{g,times,wrap}=streetKit
 const seam='#a98d6e',base='#d8c7a8'
 const courses=times(Math.floor((h-44)/13),j=>{
  const x=10+(j*137+23)%(w-64),y=26+j*13
  return g(wrap(line('M0 0h36m-17 0v7m-11 0h36',1.3,seam),.58)
   +wrap(rect(4,-7,21,4,j%3?paper:seam,0),.34),x,y)
 })
 return rect(0,0,w,h,sand,0,0)+courses
  +wrap(rect(0,0,8,h,seam,0)+rect(0,9,w,14,seam,0),.36)
  +box(1,1,w-2,h-2,'none',2.5,'#695442')
  +rect(0,h-38,w,38,base,1.6,0,seam)
  +times(Math.floor(w/36),i=>line('M'+(14+36*i)+' '+(h-37)+'v19m17 0v18',1.2,seam))
  +line('M0 '+(h-18)+'h'+w,1.3,seam)+box(0,h-41,w,5,paper,2)
}

function meetingEntry(tone){
 const c=streetKit.pen(tone),{g,times,doc}=streetKit
 const {box,p,line,e,rect,label,paper,pine,sand,ink,denim,glass,blue,yellow,clay}=c
 const brass='#dba759',dark='#354e48',slate='#405768',gold='#ecc068'
 let art=chapelStone(c,240,560)
 // Paired louvres continue around the tower.
 art+=times(2,i=>g(p('M0 58V19Q1 2 17 0Q34 2 34 19V58Z',paper,2.5)
  +p('M5 53V19Q17 -6 29 19V53Z',dark,2)
  +times(6,j=>line('M7 '+(20+j*6)+'h20',2.5,pine))+box(-3,56,40,5,paper,2),76+i*54,43))
 // Leaded rosette with alternating amber and opal petals.
 art+=g(e(0,0,83,83,paper,3)+e(0,0,74,74,slate,3)+e(0,0,66,66,denim,2)
  +times(8,i=>g(line('M0 -73v57',2)+p('M0 -13C-35 -42 -8 -66 0 -65C10 -66 34 -40 0 -13Z',i%2?glass:gold,3)
    +line('M-8 -48q2 -6 6 -8',2,paper)+g(e(0,-57,6,6,i%2?blue:pine,2),0,0,1,22.5),0,0,1,i*45))
  +e(0,0,21,21,paper,3)+e(0,0,16,16,clay,2),120,218)
 art+=box(21,319,198,39,paper,3)+label('MEETING HOME',120,331,14.6,ink,1.7)
  +times(2,i=>e(29+182*i,338,2.3,2.3,brass,1.5))
 // Fanlight and inset paneled doors. Drawing scale is 40 units per local metre.
 art+=p('M56 556V425A64 64 0 0 1 184 425V556Z',paper,3)
  +p('M66 423A54 54 0 0 1 174 423Z',blue,3)
  +times(5,i=>g(line('M0 0V-52',2.5,dark),120,423,1,(i-2)*30))
  +p('M105 423A15 15 0 0 1 135 423Z',gold,2.6)
 art+=times(2,i=>g(box(0,0,52,129,pine,2.5)
  +box(6,7,40,59,dark,2)+box(9,10,34,53,blue,1.8)
  +p('M10 46L42 21V62H10Z',glass,0)+line('M14 30l9 -10m-5 15l5 -6',2,paper)
  +line('M26 9v55M9 32h34',2.4,dark)
  +box(6,79,40,42,dark,1.8)+box(10,83,32,34,pine,1.5)
  +rect(i?4:38,57,10,22,brass,1.6,3),68+i*52,427))
 return doc(art,240,560,3)
}

// PS 112. The classroom bays wrap the block at the same scale on every face.
function schoolArt(tone){
 const {g,doc,times,wrap}=streetKit
 const {box,line,p,e,rect,label,shine,star,ink,pine,paper,glass,blue,stone,brown,umber,clay,yellow,mint}=streetKit.pen(tone)
 const frame='#524338',shade='#704b39'
 const brick=wrap(line('M0 0h18m-6 0v6M5 6h16m-6 0v5M3 11h12',1.45,shade),.54)
 const gleam=wrap(line('M0 0h13m-5 0v5M3 5h14',1.6,paper),.46)
 function sash(i){
  const blind=i%4!==0,drop=[0,16,24,12][i%4]
  return wrap(box(3,5,67,83,shade,0),.58)+box(0,0,67,82,frame,2.5)+
   box(4,4,59,74,glass,0)+p('M4 4H63V20L4 46Z',blue,0)+
   shine(10,drop+5,.85,paper)+line('M54 49v20m-5-12v9',2,paper)+
   box(32,3,3,76,frame,0)+box(2,37,63,4,frame,0)+
   (blind?box(4,3,59,drop,i%3?clay:mint,0)+g(line('M0 0v14',1.6)+e(0,15,1.9,2.6),56,drop+1):'')
 }
 function bay(i){
  let a=rect(0,0,126,450,brown,0,0)
  for(let j=0;j<3;j++){
   const y=45+133*j
   a+=g(sash(3*i+j),29.5,y)
   a+=g(brick,4,y+32+(j+i)%3*13)+g(gleam,101,y+6+i*11)
   a+=g(brick,37+(i*17+j*29)%49,y+98)
   if(j===2&&i===1){
    // A few paper stars taped to a classroom window.
    a+=star(46,y+56,.68,yellow)+star(72,y+65,.5,clay)+star(82,y+50,.43,paper)
   }
  }
  return doc(a+rect(0,424,126,26,'#867565',0,0)+line('M0 424H126',2.6,frame),126,450,2)
 }
 const clock=e(150,126,65,65,shade,0)+e(150,122,64,64,paper,3.4)+e(150,122,56,56,pine,3)+
  e(150,122,50,50,paper,2.6)+times(12,i=>g(line('M0 -44v'+(i%3?5:9),i%3?2.7:4),150,122,1,i*30))+
  e(150,122,5.5,5.5,yellow,2.5)
 const door=i=>box(0,0,73,154,pine,3)+box(7,8,59,83,frame,2)+box(11,12,51,75,glass,0)+
  p('M11 12H62V26L11 59Z',blue,0)+shine(17,21,1.15)+line('M36 12V87M10 48H62',3.2,frame)+
  box(9,105,55,38,pine,2.5)+box(2,146,69,7,umber,1.3)+
  g(box(-4,-4,8,26,yellow,1.8)+line('M0 0V17',2,paper),i?10:63,93)
 const entry=rect(0,0,300,500,brown,0,0)+
  times(9,i=>g(brick,33+i*67%202,34+i*23))+
  times(2,i=>g(box(0,25,17,208,umber,2,shade)+times(6,j=>g(line('M3 0h11',1.6,brown),0,50+j*27)),i?252:31,0))+
  clock+g(gleam,69,64)+g(gleam,199,197)+
  box(68,303,164,197,frame,3)+box(76,312,148,28,blue,2)+
  times(4,i=>g(line('M0 0v28',3.2,frame),106+i*29,312))+
  g(door(0),76,345)+g(door(1),150,345)+
  times(2,i=>g(box(-10,0,20,32,pine,2.5)+box(-7,5,14,21,yellow,1.6)+line('M0 5v21',1.5),i?262:38,349))+
  box(27,240,246,59,paper,3.5)+box(33,246,234,47,paper,1.5,umber)+
  label('PS 112',150,255,29,ink,1.63)+star(51,270,.8,yellow)+star(249,270,.8,yellow)
 return {bays:[0,1,2,3].map(bay),entry:doc(entry,300,500,2)}
}

// Keep the masonry and dial in the static print. Three skips this small
// overlay when the school is asleep or the dial is outside the frustum.
function schoolClockHands(T,tone){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=160
 const map=new T.CanvasTexture(canvas)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const hands=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.MeshBasicMaterial({map,alphaTest:.45}))
 hands.name='PS 112 clock hands'
 hands.position.set(0,7.56,.035)
 const {ink,yellow}=streetKit.pen(tone)
 let minuteKey,shown
 hands.onBeforeRender=(_renderer,_scene,camera)=>{
  // Back-facing planes still get render callbacks.
  const m=hands.matrixWorld.elements,p=camera.matrixWorld.elements
  if((p[12]-m[12])*m[8]+(p[13]-m[13])*m[9]+(p[14]-m[14])*m[10]<=0)return
  const now=Date.now(),key=Math.floor(now/60000)
  if(key===minuteKey)return
  minuteKey=key
  const date=new Date(now),minutes=date.getMinutes(),time=date.getHours()%12*60+minutes
  if(shown===time)return
  shown=time
  const ctx=canvas.getContext('2d')
  ctx.setTransform(2,0,0,2,80,80)
  ctx.clearRect(-40,-40,80,80)
  ctx.lineCap='round';ctx.strokeStyle=ink;ctx.lineWidth=tone===3?3.8:5
  ctx.beginPath()
  for(const [turn,length] of [[time/720,27],[minutes/60,34]]){
   const angle=turn*2*Math.PI
   ctx.moveTo(0,0);ctx.lineTo(Math.sin(angle)*length,-Math.cos(angle)*length)
  }
  ctx.stroke()
  ctx.beginPath();ctx.arc(0,0,5.5,0,2*Math.PI)
  ctx.fillStyle=yellow;ctx.fill()
  map.needsUpdate=true
 }
 return hands
}
