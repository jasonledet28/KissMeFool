// Only the room being visited allocates geometry or textures. Each entry
// picks its own sign, paint, back-wall stock, foreground display and layout.
function neighborhoodRoom(id){
 const profile={
  earlyCup:['EARLY CUP','pine','cup','bun','cafe'],
  bagel:['SUNUP BAGELS','clay','bagel','bagel','cafe'],
  bagBakery:['CRUMB BAKERY','pink','bun','cake','cafe'],
  barber:['BARBER SHOP','denim','bottle','mirror','chair'],
  books:['Balcony Books','pine','books','books','reading'],
  cycleFix:['Pumped Up Bicycle','pine','wheel','bike','cycles'],
  tireShop:['TIRE SHOP','yellow','wheel','wheel','bench'],
  deli:['CORNER DELI','red','bottle','sandwich','cafe'],
  firehouse:['ENGINE HOUSE','red','helmet','hose','bench'],
  bodega:['BODEGA','pine','bottle','fruit','market'],
  toolsShop:['HARDWARE','green','tools','tools','bench'],
  records:['SIDE B RECORDS','blue','vinyl','vinyl','shop'],
  pizza:['PIZZA','red','bottle','pizza','cafe'],
  electronics:['ELECTRONICS','denim','radio','tv','market'],
  midCup:['CAFE CRANKY','umber','cup','cake','cafe'],
  vintageShop:['VINTAGE','pink','shirt','shirt','shop'],
  flowers:['TWO STEMS','mint','pot','flower','shop'],
  iceShop:['ICE CREAM','pink','cup','ice','cafe'],
  burgerShop:['BURGER JOINT','red','cup','burger','cafe'],
  petShop:['PET SHOP','blue','fish','cat','shop'],
  puppetStage:['PUPPETS WORKING','red','puppet','puppet','stage'],
  artShop:['ART SUPPLIES','clay','paint','paint','shop'],
  comicShop:['COMICS','yellow','covers','covers','shop'],
  toysShop:['TOY SHOP','red','bear','train','shop'],
  laundry:['SPIN CYCLE','blue','washer','basket','wash'],
  instrumentShop:['MUSIC SHOP','pine','guitar','keys','shop'],
  lateCup:['FILL IN THE BLANK STREET COFFEE','brown','cake','cup','cafe'],
  studio:['PRINT WORKSHOP','green','covers','press','bench'],
  school:['P.S. 112','pine','books','globe','school'],
  meetingHome:['MEETING HOME','sand','pot','books','meeting'],
  canalCondo:['CANAL','denim','pot','lamp','lounge'],
  apartment:['','mint','books','lamp','lounge'],
  library:['BRANCH LIBRARY','pine','books','globe','reading'],
  unionMarket:['SMITH UNION MARKET','clay','fruit','bottle','shop']
 }[id]
 if(!profile)return null
 const [title,paint,stock,feature,layout]=profile
 return {playtestLabel:title,w:6.8,d:7.4,h:3.6,door:{side:'+z',c:0,hw:.79},spawn:[0,1.38,0],build}
 function build(R,{plane,tex}){
  const T=THREE,c=streetKit.colors(window.roomTone??3)
  const {ink,paper,sand,green,pine,blue,denim,brown,umber,pink,red,yellow,mint,glass,stone}=c
  const accent=c[paint],light=['mint','yellow','pink','sand','blue'].includes(paint)
  const {w,d,h}=R,cycles=layout==='cycles',wood=cycles||['reading','lounge','meeting','stage','school','shop'].includes(layout)
  const balcony=id==='books',dedicated=cycles||balcony
  const sw=[red,yellow,denim,mint,pink,pine]
  // Opaque, single-sided walls let the chase camera look in from outside.
  function panel(a,b,pos,angle,pitch,draw,res=.72){
   const t=tex(a*res,b*res,({g,W,H})=>{
    g.scale(W/(a*100),H/(b*100))
    const rect=(x,y,r,s,color)=>{g.fillStyle=color;g.fillRect(x,y,r,s)}
    const line=(x,y,u,v,color=ink,n=2)=>{
     g.strokeStyle=color;g.lineWidth=n;g.lineCap='round'
     g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    }
    const label=(str,x,y,size,color,max)=>{
     g.font='900 '+size+'px Nunito, sans-serif';g.textAlign='center';g.fillStyle=color
     g.fillText(str,x,y,max)
    }
    draw(g,rect,line,label)
   })
   const wall=plane(a,b,t,pos,angle,pitch)
   wall.material.transparent=false
   return wall
  }
  panel(w,d,[0,0,0],0,-Math.PI/2,(g,rect,line)=>{
   if(balcony){
    const boards=['#b68050','#a56f45','#ba8456','#a87247','#b1794d']
    rect(0,0,680,740,umber)
    for(let x=0;x<680;x+=24)for(let y=-(x*13%161);y<740;y+=169){
     rect(x+1,y+1,23,168,boards[(x/24+Math.abs(y))%boards.length])
     line(x+7,y+16,x+6,y+44,umber,1.3);line(x+17,y+72,x+17,y+112,'#ca9665',1.5)
    }
    rect(234,616,212,78,pine);rect(242,620,3,70,sand);rect(435,620,3,70,sand)
    return
   }
   rect(0,0,680,740,wood?sand:paper)
   const step=wood?30:62
   for(let y=0;y<740;y+=step)for(let x=wood&&y%60?-88:0;x<680;x+=wood?176:62){
    if(wood){
     line(x,y,x+176,y+.5,brown,1.2);line(x,y,x,y+30,brown,1.5)
     line(x+26,y+17,x+48,y+16,paper,2)
    }else if((x+y)%124===0)rect(x,y,62,62,stone)
   }
   rect(237,608,206,89,umber);rect(241,612,198,81,accent)
   for(const x of [250,424])rect(x,614,5,77,paper)
   for(const z of [623,677])rect(250,z,179,3,paper)
  },.48)
  function wallArt(g,rect,line){
   if(balcony){
    rect(0,0,740,360,'#214c41')
    // A fern repeat on the wall texture keeps the greenery out of the mesh batch.
    for(let y=21;y<400;y+=75)for(let x=(y%2)*26;x<790;x+=52){
     g.save();g.translate(x,y);g.rotate(x%3*.19-.2)
     line(0,0,-6,52,mint,1.3)
     for(let j=0;j<4;j++)for(const s of [-1,1]){
      g.beginPath();g.ellipse(-1.3*j+8*s,4+11*j,3+j*.5,11+j*.6,.97*s,0,2*Math.PI)
      g.fillStyle=j===0?mint:green;g.fill()
     }
     g.restore()
    }
    rect(0,0,740,9,brown);rect(0,349,740,11,umber)
    return
   }
   if(cycles){
    rect(0,0,740,360,sand)
    for(let y=13;y<348;y+=15){
     rect(0,y,740,1.7,brown);rect(0,y+2,740,1.5,paper)
    }
    for(let x=31;x<740;x+=169){
     rect(x,0,7,360,umber);rect(x+2,0,6,360,brown)
    }
    rect(0,0,740,13,paper);rect(0,348,740,12,umber)
    return
   }
   rect(0,0,740,360,paper);rect(0,247,740,113,accent)
   for(let x=0;x<740;x+=24)line(x,249,x+1,353,light?brown:ink,1.2)
   rect(0,243,740,8,umber);rect(0,244,740,3,sand);rect(0,349,740,11,umber)
   rect(0,0,740,14,accent);rect(0,14,740,3,umber)
   for(let i=1;i<20;i++){
    const x=i*157%660,y=25+i*81%189
    line(x,y,x+18,y+.7,sand,3);line(x+8,y-3,x+8,y+4,sand,2)
    line(x+21,y,x+26,y,sand,2)
   }
  }
  R.doorMesh=panel(w,h,[0,h/2,d/2],Math.PI,0,(g,rect,line,label)=>{
   wallArt(g,rect,line)
   rect(253,102,174,258,umber)
   for(const x of [261,340]){
    rect(x,110,79,250,accent);rect(x+6,116,67,154,ink);rect(x+9,119,61,148,blue)
    line(x+15,202,x+60,146,glass,6);line(x+32,199,x+54,172,glass,2)
    rect(x+8,280,63,69,umber);rect(x+11,283,57,63,accent)
    const u=x===261?x+64:x+8
    rect(u,226,8,34,ink);rect(u+1,228,5,29,yellow)
   }
   rect(338,110,4,250,umber)
   rect(305,60,70,32,pine);label('EXIT',340,84,22,paper,61)
   for(const x of [35,452]){
    rect(x,73,193,166,brown);rect(x+5,78,183,156,blue)
    for(let j=0;j<3;j++){
     rect(x+6+j*60,118+j*9,59,96-j*9,sw[j])
     for(let i=0;i<2;i++)rect(x+16+j*60+i*21,149,14,27,glass)
    }
    rect(x+4,208,185,21,stone);rect(x+92,75,7,160,brown)
    line(x+19,148,x+48,102,paper,4);line(x+34,144,x+45,127,paper,2)
   }
  },1)
  panel(w,h,[0,h/2,-d/2],0,0,(g,rect,line,label)=>{
   wallArt(g,rect,line)
   if(!title)return
   if(balcony){
    rect(208,98,264,98,'#214c41')
    for(const y of [101,193])line(214,y,466,y,yellow,2)
    label('BALCONY',340,146,43,paper,240);label('BOOKS',340,185,40,sand,201)
    return
   }
   if(cycles){
    rect(191,80,304,108,umber);rect(188,76,304,107,paper)
    rect(188,178,304,6,yellow)
    for(const [word,y,width] of [['PUMPED UP',88,269],['BICYCLE',133,228]]){
     const run=streetKit.blockLetters(word)
     g.save();g.translate(340-width/2,y);g.scale(width/run.width,.36);g.fillStyle=ink
     for(const glyph of run.letters){
      g.save();g.translate(glyph.x,glyph.y);g.rotate(glyph.angle*Math.PI/180)
      g.fill(new Path2D(glyph.d),'evenodd');g.restore()
     }
     g.restore()
    }
    return
   }
   const bg=layout==='school'?pine:accent,fg=light?ink:paper
   rect(110,28,462,63,umber);rect(107,23,462,62,bg)
   line(110,25,545,25,sand,2)
   label(title,339,69,43,fg,420)
   for(const x of [119,557])for(const y of [34,75])rect(x,y,4,4,fg)
  })
  const side=panel(d,h,[-w/2,h/2,0],Math.PI/2,0,(g,rect,line,label)=>{
   wallArt(g,rect,line)
   if(dedicated)return
   for(let i=0;i<3;i++){
    const x=90+i*211
    rect(x,62,147,161,umber);rect(x+4,66,139,153,glass)
    rect(x+12,74,123,137,sw[(i+title.length)%6])
    if(layout==='school'||layout==='reading')label('ABC'[i],x+73,179,96,paper,100)
    else{
     rect(x+14,154,119,55,denim)
     for(let j=0;j<4;j++){
      const y=109+(j*37+i*13)%44
      rect(x+14+j*29,y,29,187-y,sw[j])
      for(let n=0;n<2;n++)rect(x+18+j*29+n*11,y+10,6,13,paper)
     }
     line(x+22,134,x+51,88,glass,5);line(x+39,126,x+56,102,glass,2)
    }
   }
  })
  const other=plane(d,h,side.material.map,[w/2,h/2,0],-Math.PI/2)
  other.material.transparent=false
  // One indexed color batch for every fixture and product in this room.
  const pos=[],rgb=[],base=[],index=[]
  function add(geo,color){
   const col=new T.Color(color),{position:p,normal:n}=geo.attributes,offset=pos.length/3
   for(let i=0;i<p.count;i++){
    const f=.75+.2*n.getY(i)+.13*n.getZ(i)-.065*n.getX(i)
    pos.push(p.getX(i),p.getY(i),p.getZ(i))
    base.push(col.r,col.g,col.b)
    rgb.push(col.r*f,col.g*f,col.b*f)
   }
   for(let i=0;i<geo.index.count;i++)index.push(offset+geo.index.getX(i))
  }
  const cube=new T.BoxGeometry()
  const box=(x,y,z,a,b,e,color,t=0)=>add(cube.clone().scale(a,b,e).rotateZ(t).translate(x,y,z),color)
  const disk=(x,y,z,r,color,thick=.07)=>add(new T.CylinderGeometry(r,r,thick,12).rotateX(Math.PI/2).translate(x,y,z),color)
  const bulb=(x,y,z,r,color)=>add(new T.SphereGeometry(r,8,5).translate(x,y,z),color)
  const pot=(x,y,z,r,b,color)=>add(new T.CylinderGeometry(r,r*.77,b,9).translate(x,y,z),color)
  const block=(x,z,a,b)=>R.blocks.push([x-a/2,z-b/2,x+a/2,z+b/2])
  // Low-poly silhouettes read from the entry. Units below are relative to
  // the supporting surface so the same stock can sit on a rack or counter.
  function item(kind,x,y,z,i){
   const tint=sw[i%6]
   const B=(a,b,m,n,col,r=0,e=.2,o=0)=>box(x+a,y+b,z+o,m,n,e,col,r)
   const D=(a,b,r,col,o=.12)=>disk(x+a,y+b,z+o,r,col)
   switch(kind){
   case 'bagel':case 'wheel':case 'vinyl':case 'hose':
    D(0,.24,.24,kind==='bagel'?brown:ink,0)
    D(0,.24,.2,({bagel:yellow,hose:red,wheel:c.road,vinyl:ink})[kind],.03)
    D(0,.24,kind==='vinyl'?.082:.1,kind==='wheel'?stone:tint,.07)
    D(0,.24,.031,ink,.11)
    break
   case 'cup':case 'bottle':case 'paint':
    pot(x,y+.15,z,.14,.3,kind==='cup'?paper:tint)
    if(kind==='cup'){pot(x,y+.31,z,.16,.04,umber);D(0,.16,.061,green,.105)}
    if(kind==='bottle'){B(0,.34,.105,.115,glass);B(0,.42,.13,.05,red);B(0,.18,.16,.1,paper,0,.02,.13)}
    if(kind==='paint')for(let j=-1;j<=1;j++)B(j*.064,.37,.036,.3,sw[j+3],-j*.24,.035)
    break
   case 'fruit':case 'bun':case 'sandwich':case 'burger':case 'cake':
    if(kind==='fruit'){
     B(0,.1,.61,.2,brown,0,.42)
     for(let j=0;j<5;j++)bulb(x+(j%3-1)*.17,y+.21+.065*(j%2),z+(j%2-.5)*.16,.104,i%2?yellow:red)
    }else{
     B(0,.035,.45,.07,paper,0,.36)
     const stack={bun:[brown,yellow],cake:[pink,paper,pink,paper],burger:[yellow,green,umber,red,yellow],sandwich:[sand,green,red,sand]}[kind]
     stack.forEach((col,j)=>B(0,.103+j*.058,.36-j*.01,.061,col,0,.31))
     if(kind==='cake')bulb(x,y+.35,z,.06,red)
    }
    break
   case 'pizza':
    pot(x,y+.045,z,.32,.09,brown);pot(x,y+.097,z,.29,.025,yellow)
    for(let j=0;j<6;j++)pot(x+.18*Math.sin(j),y+.118,z+.18*Math.cos(j),.045,.015,red)
    break
   case 'ice':
    add(new T.CylinderGeometry(.13,.02,.29,8).translate(x,y+.15,z),yellow)
    bulb(x,y+.36,z,.152,i%2?pink:mint);bulb(x,y+.51,z,.067,red)
    break
   case 'tv':case 'radio':case 'washer':case 'fish':
    B(0,.26,.67,.52,kind==='washer'?glass:ink,0,.32)
    if(kind==='washer'){D(0,.245,.21,denim,.164);D(0,.245,.16,blue,.18);D(.24,.46,.024,red,.2)}
    if(kind==='radio'){for(const s of [-1,1])D(s*.176,.21,.122,denim,.17);B(0,.422,.45,.055,yellow,0,.02,.18)}
    if(kind==='tv'||kind==='fish'){
     B(0,.26,.59,.44,blue,0,.02,.17)
     if(kind==='tv')B(0,.26,.36,.062,paper,.5,.02,.19)
     else{D(0,.24,.1,yellow,.18);B(-.117,.24,.095,.095,red,.78,.05,.19);D(.05,.26,.018,ink,.21)}
    }
    break
   case 'pot':case 'flower':
    pot(x,y+.117,z,.16,.235,brown)
    for(let j=-1;j<=1;j++){
     B(j*.068,.355,.06,.32,green,-.44*j,.05)
     bulb(x+.13*j,y+.5-.07*Math.abs(j),z,.094,kind==='flower'?sw[(j+i+1)%6]:pine)
    }
    break
   case 'globe':case 'lamp':
    B(0,.04,.38,.08,brown);B(0,.28,.055,.5,umber)
    if(kind==='globe'){bulb(x,y+.46,z,.265,blue);D(.075,.47,.107,green,.215);D(-.115,.57,.072,mint,.21)}
    else add(new T.CylinderGeometry(.14,.31,.28,9).translate(x,y+.54,z),yellow)
    break
   case 'shirt':case 'tools':case 'guitar':
    if(kind==='tools'){B(0,.21,.08,.42,brown);B(.03,.422,.32,.123,denim)}
    if(kind==='shirt'){B(0,.23,.35,.46,tint);for(const s of [-1,1])B(.22*s,.36,.155,.18,tint,-s*.49);B(0,.24,.35,.058,paper,0,.02,.11)}
    if(kind==='guitar'){D(0,.15,.15,brown,0);D(0,.31,.11,brown,0);B(0,.46,.048,.36,umber);D(0,.23,.053,ink,.069)}
    break
   case 'covers':case 'books':
    if(kind==='covers'){B(0,.26,.41,.52,tint);D(0,.23,.135,yellow);B(0,.45,.34,.063,paper,.08,.02,.12)}
    else for(let j=0;j<5;j++){const b=.34+.054*((i+j)%3);B(j*.091-.18,b/2,.083,b,sw[(i+j)%6]);B(j*.091-.18,.1,.074,.025,paper,0,.02,.103)}
    break
   case 'bear':case 'cat':case 'puppet':case 'helmet':
    if(kind==='helmet'){bulb(x,y+.2,z,.19,red);B(0,.05,.53,.08,red);D(0,.22,.077,yellow,.158);break}
    bulb(x,y+.15,z,.15,tint);bulb(x,y+.36,z,.167,kind==='puppet'?sand:tint)
    for(const s of [-1,1]){
     if(kind==='cat')B(s*.107,.5,.11,.11,tint,.76,.08)
     else if(kind==='bear')D(s*.13,.49,.071,tint,0)
     else B(.165*s,.19,.075,.22,tint,-.97*s)
     D(s*.055,.381,.022,ink,.14)
    }
    D(0,.315,.026,umber,.14);break
   case 'keys':case 'press':case 'train':case 'basket':
    B(0,.14,.62,.28,kind==='keys'?ink:tint,0,.35)
    if(kind==='keys')for(let j=0;j<8;j++)B(j*.072-.25,.14,.061,.195,paper,0,.02,.182)
    if(kind==='train'){B(.18,.36,.25,.2,yellow);for(const s of [-1,1])D(s*.19,.076,.079,ink,.18)}
    if(kind==='press'){B(0,.42,.44,.29,stone);B(0,.38,.38,.04,ink,0,.02,.107)}
    if(kind==='basket')for(let j=0;j<4;j++)B(.03*j,.31+j*.054,.42,.05,sw[j])
    break
   case 'mirror':
    B(0,.53,.72,1.06,umber);B(0,.55,.64,.92,glass,0,.02,.11);B(0,.61,.48,.072,paper,.75,.02,.125)
   }
  }
  function table(x,z,a,b,y=.85){
   block(x,z,a,b)
   for(const s of [-1,1])for(const t of [-1,1])box(x+s*(a/2-.1),y/2,z+t*(b/2-.1),.11,y,.11,umber)
   box(x,y-.085,z,a,.095,b,umber);box(x,y-.035,z,a,.07,b,brown)
   box(x-.19,y-.05,z+b/2+.003,a*.45,.017,.009,sand)
  }
  function seat(x,z,width,color){
   block(x,z,width,.76)
   box(x,.2,z,width-.11,.4,.68,umber);box(x,.455,z,width,.145,.73,color)
   box(x,.77,z-.32,width,.54,.125,color)
   for(const s of [-1,1])box(x+s*(width/2-.066),.572,z,.13,.22,.7,color)
   box(x,.92,z-.25,width*.75,.028,.02,sand)
  }
  box(0,h+.04,0,w,.08,d,paper)
  if(balcony){
   // One sheet shared by the picture books and six different rows
   // of spines. Reuse the neighborhood illustrations at the centers of
   // Nib's deck prints, with the same titles in the children's section.
   const honey='#c88c54',shade='#805338',binding=[pine,red,denim,yellow,blue,ink,pink,paper,green]
   const art=[3,91,68,7,4,53,12,66,21,87,14,24]
   const atlas=tex(512/110,1152/110,({g})=>{
    function paint(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
    for(let j=0;j<art.length;j++){
     const x=j%4*128,y=Math.floor(j/4)*160
     if(globalThis.balconyBooks)g.drawImage(balconyBooks.page(j),x,y+672,128,160)
     paint(x,y,128,160,paper)
     if(typeof deckPrints!=='undefined'){
      g.save();g.beginPath();g.rect(x,y+31,128,129);g.clip()
      g.translate(x+64,y+96);g.scale(4.2,4.2);g.translate(0,-50)
      deckPrints.paint(g,art[j]);g.restore()
      g.font='900 19px Nunito,sans-serif';g.fillStyle=ink;g.textAlign='center'
      g.fillText(deckPrints.names[art[j]],x+65,y+24,112)
     }
     paint(x,y,7,160,binding[j%binding.length])
    }
    for(let j=0;j<6;j++){
     const u=j%2*256,v=480+64*Math.floor(j/2)
     paint(u,v,256,64,shade)
     for(let x=2,n=0;x<252;n++){
      const k=n*17+j*31,width=Math.min(254-x,7+k%9),height=38+(n*n+j*11+n*3)%22
      const color=binding[(n*n+j*7+n*2)%binding.length],stripe=color===paper||color===yellow?ink:sand
      paint(u+x,v+63-height,width-1,height,color)
      paint(u+x+1,v+67-height,width-3,2,stripe)
      paint(u+x+1,v+56,width-3,2,stripe)
      if(n%3)paint(u+x+width/2-1,v+73-height,2,height*.36,stripe)
      x+=width
     }
    }
   })
   const points=[],uv=[],faces=[]
   function print(x,y,z,w,h,u,v,a,b,side=0){
    const offset=points.length/3,dx=side?0:w/2,dz=side*w/2
    points.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz)
    const left=(u+1)/512,right=(u+a-1)/512,top=1-(v+1)/1152,bottom=1-(v+b-1)/1152
    uv.push(left,bottom,right,bottom,right,top,left,top)
    faces.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
   }
   function book(x,y,z,height,j){
    const width=height*.8
    box(x,y+height/2,z,width,height,.065,binding[j%binding.length])
    print(x,y,z+.047,width,height,j%4*128,j>=12?672+Math.floor((j-12)/4)*160:Math.floor(j/4)*160,128,160)
   }
   let picture=0
   function casework(x,z,width,rows,seed,side=0){
    const top=.16+rows*.49
    const board=(u,y,f,a,b,d,color)=>side?box(x-side*f,y,z+side*u,d,b,a,color):box(x+u,y,z+f,a,b,d,color)
    block(x,z,side?.52:width,side?width:.52)
    board(0,top/2,-.224,width,top,.065,shade)
    for(const s of [-1,1])board(s*(width/2-.035),top/2,0,.07,top,.49,honey)
    for(let j=0;j<=rows;j++){
     const y=.16+.49*j,k=(seed+5*j)%6
     board(0,y-.035,0,width,.07,.5,honey)
     board(0,y-.015,.252,width,.016,.01,sand)
     if(j===rows)continue
     if(!side&&j>0&&k%2){
      for(let i=-1;i<=1;i++){
       const u=i*.425
       board(u,y+.027,.04,.368,.054,.307,brown)
       book(x+u,y+.054,z+.123,.367,picture++%12)
      }
     }else{
      board(0,y+.203,-.038,width-.14,.406,.273,shade)
      print(x-side*.114,y,z+(side?0:.114),width-.14,.408,k%2*256,480+64*Math.floor(k/2),256,64,side)
     }
    }
    if(rows>3)for(let i=0;i<4;i++)board(-.22+i*.018,top+.035+i*.07,.01,.52,.068,.34,binding[(seed+i)%9])
   }
   for(const side of [-1,1]){
    casework(side*2.17,-3.4,1.55,5,side+3)
    casework(side*.7,-3.4,1.4,2,side+5)
    for(let j=0;j<4;j++)casework(side*3.106,-2.22+1.43*j,1.43,j<2?5:3,j+side+1,side)
    // Low stepped browsing bins leave an open route from the front door.
    const x=side*1.86
    block(x,-.15,1.68,1.07)
    for(let j=0;j<2;j++){
     const z=.1-j*.5,y=.24+j*.43
     box(x,y/2,z,1.65,y,.5,honey)
     box(x,y-.055,z+.252,1.65,.051,.02,shade)
     for(let i=-1;i<=1;i++){
      const u=x+i*.521
      for(let n=1;n<=3;n++)box(u,y+.23,z-n*.08,.41,.462,.074,binding[(n+i+j*3)%9])
      book(u,y,z,.536,13+i+3*j+(side>0?6:0))
      box(u,y+.037,z+.078,.48,.074,.065,brown)
     }
    }
    for(const s of [-1,1])box(x+s*.825,.42,-.4,.061,.84,.54,honey)
    for(let i=0;i<3;i++)book(side*.7+(i-1)*.417,1.14,-3.36,.462,(i+(side>0?3:0))%8)
    item('pot',side*3.08,1.63,1.97,1)
   }
   const sheet=new T.BufferGeometry()
   sheet.setAttribute('position',new T.Float32BufferAttribute(points,3))
   sheet.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   sheet.setIndex(faces)
   // Prevent z-fighting with the hardbacks when viewed down the aisle.
   const jackets=new T.Mesh(sheet,new T.MeshBasicMaterial({map:atlas,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}))
   jackets.name='Balcony Books · stock';R.group.add(jackets)
   const aisle=new T.Object3D()
   aisle.position.set(0,1.18,-.24);R.group.add(aisle)
   R.guestCue=()=>globalThis.classicBookCue?.(aisle)
  }
  if(cycles){
   // Freeze the real ride models on their rails. Bake each joint's neutral
   // transform before indexing all the stock together for a single draw.
   const stockParts=[]
   function display(kind,paint,x,y,z,scale,yaw=0,variant={}){
    const m=streetModel3(T,kind,{tone:window.roomTone??3,paint,...variant})
    m.scale.setScalar(scale);m.rotation.y=yaw;m.position.set(x,y,z);m.updateMatrixWorld(true)
    m.traverse(part=>{
     if(!part.isMesh)return
     const geo=part.geometry.applyMatrix4(part.matrixWorld)
     stockParts.push({color:part.material.color,back:false,p:geo.attributes.position.array})
     geo.dispose();part.material.dispose()
    })
   }
   const coral='#e65a50',sky='#99bcdc',gold='#ffbf24',teal='#56bcb1'
   // Two rows of ceiling strips and suspended wall stock above a low run of shelves.
   for(const s of [-1,1]){
    for(const z of [-2.33,0,2.33]){
     box(s*1.11,3.47,z,.34,.14,1.92,stone)
     box(s*1.11,3.39,z,.29,.05,1.83,paper)
    }
    const x=s*2.8
    box(x,3.43,0,.07,.08,5.2,ink)
    for(let j=0;j<2;j++){
     const z=-1.46+j*1.96,angle=-s*1.08
     display('bike',s<0?[gold,sky][j]:[teal,coral][j],x,1.72,z,.013,angle,{bikeStyle:j})
     for(const hub of [-.468,.468]){
      const dx=Math.cos(angle)*hub,dz=-Math.sin(angle)*hub
      box(x+dx,2.74,z+dz,.03,1.4,.03,ink)
      box(x+dx/2,3.43,z+dz,Math.abs(dx)+.05,.06,.06,ink)
     }
    }
    block(s*3.13,0,.54,5.6)
    for(let j=0;j<2;j++){
     const y=.28+j*.69
     box(s*3.14,y,0,.5,.075,5.58,brown)
     box(s*2.884,y,0,.025,.047,5.58,umber)
     for(let n=0;n<13;n++){
      const z=-2.51+n*.415,tint=sw[(n+j*3)%6]
      if(j&&n%3===1){
       bulb(s*3.13,y+.222,z,.188,tint)
       box(s*3.13,y+.132,z,.38,.058,.36,ink)
      }else{
       const height=.34+.07*(n%3)
       box(s*3.12,y+.04+height/2,z,.38,height,.36,tint)
       box(s*2.922,y+.25,z,.02,.116,.28,paper)
       box(s*2.909,y+.25,z,.01,.026,.19,denim)
      }
     }
    }
   }
   // Two labeled islands leave the route between the door and service desk open.
   for(const s of [-1,1]){
    const x=1.9*s,z=-.12
    block(x,z,1.96,.81)
    box(x,.177,z,1.9,.354,.74,ink)
    box(x,.376,z,1.96,.064,.81,brown)
    panel(1.84,.279,[x,.18,z+.38],0,0,(g,rect,line,label)=>{
     rect(0,0,184,28,ink);label(s<0?'BIKES':'SCOOTERS',92,23,24,paper,163)
    },1.65)
   }
   display('bike',coral,-1.9,.408,-.12,.015)
   display('scooter',teal,1.435,.398,-.12,.0093)
   display('scooter',gold,2.366,.398,-.12,.0093,0,{scooterModel:'comet'})
   table(-1.76,-3.08,2.4,.84,.48)
   display('bike',sky,-1.76,.48,-3.08,.016,0,{bikeStyle:2})
   batchEscape3(T,R.group,stockParts).children.at(-1).name='Pumped Up Bicycle · rides'
   // Tool wall, parts drawers and a walnut-topped fitting counter.
   block(1.61,-3.38,2.42,.61)
   box(1.61,.47,-3.38,2.42,.94,.61,umber)
   for(let i=0;i<6;i++){
    const x=.615+i*.4
    box(x,1.39,-3.61,.135,.49,.1,denim)
    box(x,1.225,-3.61,.135,.23,.125,sw[i])
    for(let j=0;j<3;j++){
     box(x,.18+j*.29,-3.057,.372,.26,.08,brown)
     box(x,.22+j*.29,-3,.153,.029,.072,ink)
    }
   }
   const x=1.6,z=-2.15
   block(x,z,2.46,.84)
   box(x,.48,z,2.34,.96,.76,pine)
   box(x,.1,z,2.4,.14,.79,ink)
   box(x,.984,z,2.46,.09,.84,brown)
   box(x,1.044,z,2.46,.03,.84,sand)
   // Keep the badge directly below the till, clear of the scooter deck at entry.
   panel(1.18,.43,[1.1,.646,z+.39],0,0,(g,rect,line,label)=>{
    rect(0,0,118,43,ink);rect(2,2,114,39,yellow)
    label('SERVICE',59,29,23,ink,103)
   },1.3)
   box(1.104,1.139,z,.55,.16,.39,ink)
   box(1.104,1.302,z,.5,.24,.128,denim)
   box(1.104,1.302,z+.07,.415,.162,.021,pine)
   item('bottle',2.298,1.059,z,0)
   R.bikeCounter=new T.Object3D()
   R.bikeCounter.position.set(x,1.22,-1.72);R.group.add(R.bikeCounter)
   R.guestCue=()=>globalThis.rideShopCue?.()
  }
  if(!cycles)for(const x of [-1.58,1.58]){
   box(x,3.35,-.58,.042,.5,.042,ink)
   pot(x,3.02,-.58,.47,.3,accent);pot(x,2.854,-.58,.448,.032,yellow)
   pot(x,2.83,-.58,.36,.028,paper)
  }
  const stage=layout==='stage',lounge=layout==='lounge'||layout==='meeting'
  const pizzeria=id==='pizza',grocery=id==='bodega'
  if(pizzeria){
   // A masonry arch, recessed firebox and projecting stone hearth.
   const x=-1.18
   block(x,-3.13,3.55,1.13)
   box(x,1.16,-3.26,3.5,2.32,.81,red)
   box(x,2.42,-3.26,3.62,.23,.87,umber)
   box(x,2.51,-3.25,3.64,.095,.91,sand)
   for(let i=0;i<8;i++)box(x,.18+i*.293,-2.847,3.48,.017,.02,brown)
   disk(x,1.27,-2.82,.92,ink,.12)
   box(x,1.06,-2.8,1.84,.48,.1,ink)
   for(let j=0;j<13;j++){
    const a=Math.PI*(j+.5)/13
    box(x+1.045*Math.cos(a),1.27+1.045*Math.sin(a),-2.8,.275,.238,.21,j%3?sand:yellow,a)
   }
   for(const side of [-1,1])box(x+side*1.044,1.05,-2.8,.26,.44,.21,sand)
   box(x,.425,-2.8,2.24,.85,.13,umber)
   for(let i=0;i<5;i++)box(x-.83+i*.415,.42,-2.72,.372,.71,.055,brown)
   box(x,.925,-2.71,2.81,.176,.53,stone)
   for(let i=-3;i<=3;i++){
    const flame=.29+.17*Math.cos(i*3)
    box(x+i*.196,1.27,-2.698,.182,flame, .061,red,i*.08)
    box(x+i*.196,1.21,-2.656,.108,flame*.75,.039,yellow,-.27)
   }
   // Keep the pie in view above the serving ledge.
   item('pizza',x,1.013,-2.619,1)
   block(1.84,-3.28,2.31,.84)
   box(1.84,.585,-3.26,2.3,1.17,.77,pine)
   for(const y of [1.21,1.93]){
    box(1.84,y,-3.26,2.31,.08,.79,brown)
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
     box(1.34+i,y+.104+j*.125,-3.23,.84,.117,.65,paper)
     box(1.34+i,y+.104+j*.125,-2.898,.32,.052,.02,red)
    }
   }
  }
  if(grocery){
   // Recess the bright drink case behind two sliding doors.
   block(.39,-3.26,2.84,.85)
   box(.39,1.28,-3.29,2.83,2.56,.79,denim)
   box(.39,1.32,-2.88,2.66,1.91,.04,blue)
   for(const x of [-.91,.39,1.69])box(x,1.31,-2.686,.072,1.97,.08,ink)
   for(let j=0;j<4;j++){
    const y=.44+.451*j
    box(.39,y,-2.78,2.53,.067,.253,paper)
    for(let i=0;i<8;i++){
     const x=-.7+(i%4)*.282+Math.floor(i/4)*1.318
     box(x,y+.21,-2.784,.206,.35,.153,sw[(i+2*j)%6])
     box(x,y+.214,-2.699,.167,.097,.02,paper,.12)
    }
   }
   for(const x of [.302,.478])box(x,1.36,-2.619,.05,.46,.06,glass)
   panel(2.6,.246,[.39,2.404,-2.885],0,0,(g,rect,line,label)=>{
    rect(0,0,260,25,glass);label('COLD  DRINKS',130,20,21,pine,231)
   },1.5)
   // Distinct cash machine at the left, separate from the right-hand till.
   block(-2.35,-3.23,1.14,.89)
   box(-2.35,1.065,-3.24,1.14,2.13,.872,ink)
   box(-2.35,1.01,-2.804,.992,1.94,.091,denim)
   box(-2.35,1.355,-2.739,.794,.63,.089,ink)
   box(-2.35,1.355,-2.686,.64,.474,.036,mint)
   box(-2.35,.855,-2.68,.87,.165,.388,stone)
   box(-2.35,.612,-2.742,.522,.085,.073,ink)
   for(let j=0;j<3;j++)box(-2.35,1.462-.09*j,-2.657,.415-j*.062,.043,.027,pine)
   panel(1.18,.34,[-2.35,2.137,-2.762],0,0,(g,rect,line,label)=>{
    rect(0,0,118,34,pine);label('ATM',59,28,31,paper,92)
   },1.5)
   block(2.55,-3.27,1.19,.82)
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    box(2.18+i*.368,.29+j*.554,-3.28,.354,.544,.7,sw[(i+j)%6])
    box(2.18+i*.368,.31+j*.554,-2.915,.24,.137,.047,sand)
   }
  }
  if(id==='meetingHome'){
   // Three leaded windows echo the warm geometric glass over the street entrance.
   for(const x of [-2.09,0,2.09]){
    box(x,1.42,-3.62,1.86,2.44,.12,umber)
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
     const y=.65+j*.74,u=x+i*.56
     box(u,y,-3.545,.51,.689,.045,[glass,mint,blue][(j+i+1)%3])
     box(u,y,-3.509,.296,.296,.026,j===1?yellow:paper,Math.PI/4)
    }
    disk(x,1.39,-3.48,.29,umber);disk(x,1.39,-3.43,.241,yellow)
    disk(x,1.39,-3.38,.146,red)
    box(x,.226,-3.525,1.98,.111,.27,stone)
   }
  }
  if(id==='canalCondo'){
   // The lounge looks across the canal through a bank of windows.
   panel(6.18,2.36,[0,1.46,-3.62],0,0,(g,rect,line)=>{
    rect(0,0,618,236,glass)
    g.fillStyle=yellow;g.beginPath();g.arc(422,46,31,0,Math.PI*2);g.fill()
    for(let j=0;j<14;j++){
     const x=j*45,y=52+31*Math.sin(j*2.7)+19
     rect(x,y,44,160-y,[brown,red,sand,denim][j%4])
     for(let i=0;i<3;i++)for(let t=y+8;t<145;t+=20)rect(x+6+11*i,t,6,11,paper)
    }
    rect(0,153,618,83,blue)
    for(let j=0;j<27;j++)rect(j*73%590,159+j*13%68,15+j%5*4,2,j%3?glass:paper)
    for(let i=0;i<5;i++)line(128*i+10,94,128*i+48,44,paper,5)
   })
   for(let i=-3;i<=3;i++)box(i*1.03,1.46,-3.58,.055,2.45,.07,ink)
   for(const y of [.27,1.92,2.65])box(0,y,-3.57,6.3,.062,.09,ink)
   for(const x of [-2.7,2.7]){
    pot(x,.35,-3.04,.36,.7,stone);item('pot',x,.7,-3.04,1);block(x,-3.04,.74,.74)
   }
  }
  const count=dedicated||pizzeria||grocery||id==='meetingHome'||id==='canalCondo'?0:layout==='school'?1:stage?2:3
  for(let j=0;j<count;j++){
   const x=(j-(count-1)/2)*(stage?4.42:2.14)
   block(x,-3.31,2,.76)
   box(x,1.275,-3.63,2,2.55,.11,layout==='wash'?stone:brown)
   for(const s of [-1,1])box(x+s*.957,1.275,-3.31,.083,2.55,.68,umber)
   for(let row=0;row<3;row++){
    const y=.23+row*.76
    box(x,y-.06,-3.32,1.87,.12,.714,sand)
    box(x,y-.098,-2.955,1.87,.045,.016,umber)
    for(let i=0;i<2;i++)item(stock,x+(i-.5)*.855,y,-3.255,i+2*row+j)
   }
   box(x,2.53,-3.31,2.068,.094,.77,accent)
  }
  if(layout==='school'){
   for(const x of [-2.067,2.067]){
    box(x,1.57,-3.625,1.9,1.76,.13,brown)
    box(x,1.57,-3.55,1.76,1.64,.055,pine)
    for(let i=0;i<6;i++)box(x-.1,2.13-i*.2,-3.515,.78+.48*Math.sin(i),.035,.01,paper,.014*Math.cos(i))
   }
  }
  if(stage){
   box(0,.53,-3.125,2.35,1.06,1.14,red);block(0,-3.125,2.35,1.14)
   box(0,1.06,-3.125,2.45,.095,1.14,yellow)
   for(const x of [-.96,.96])for(let i=-1;i<=1;i++)box(x+.12*i,1.85,-2.8,.124,1.63,.2, i===0?red:umber)
   for(let i=-1;i<=1;i++)item(feature,.52*i,1.11,-2.86,i+3)
  }else if(!dedicated&&!lounge&&layout!=='school'){
   const z=-2.15
   block(1.83,z,2.45,.84)
   box(1.83,.48,z,2.34,.96,.76,accent)
   box(1.83,.12,z,2.37,.12,.79,umber)
   box(1.83,.986,z,2.45,.096,.84,sand)
   for(let i=0;i<4;i++)box(1.03+i*.53,.58,z+.389,.43,.49,.022,light?paper:mint)
   if(layout==='market'){
    R.till={x:1.8,y:1.24,z}
    box(1.8,1.108,z,.55,.16,.39,ink)
    box(1.8,1.24,z,.51,.246,.128,denim)
    box(1.8,1.24,z+.071,.415,.162,.021,pine)
    for(let i=0;i<3;i++)box(1.75+i*.058,1.24,z+.087,.036,.066,.018,yellow)
    item(stock,2.61,1.034,z,1)
   }else if(pizzeria){
    for(const x of [.694,2.967])box(x,1.36,z,.047,.65,.047,ink)
    box(1.83,1.701,z,2.39,.088,.49,pine)
    for(const x of [1.14,1.83,2.52])item('pizza',x,1.034,z,1)
    panel(2.37,.49,[1.83,.567,z+.416],0,0,(g,rect,line,label)=>{
     rect(0,0,237,49,paper);label('HOT  PIES',119,37,35,red,194)
    })
   }else for(let i=0;i<2;i++)item(stock,1.28+i*1.09,1.034,z,i+3)
  }
  if(lounge){
   seat(0,-1.83,2.61,accent);table(-2.24,-1.78,.83,.82,.59)
   item(feature,-2.24,.59,-1.78,1)
   table(2.24,-1.78,.83,.82,.59);item('flower',2.24,.59,-1.78,3)
  }else if(!stage&&!dedicated){
   table(-1.89,-1.65,2.06,.86)
   if(['mirror','globe'].includes(feature))item(feature,-1.89,.85,-1.65,1)
   else for(let i=0;i<2;i++)item(feature,-2.36+.94*i,.85,-1.65,i+1)
  }
  if(!dedicated)for(const s of [-1,1]){
   const x=s*2.23
   if(layout==='chair'||layout==='reading'||lounge||stage)seat(x,.44,stage?1.9:1.39,accent)
   else if(layout==='cafe'){
    table(x,.46,1.26,.86,.71);item('cup',x,.71,.46,1)
    for(const dz of [-.824,.824]){
     block(x,.46+dz,.54,.54);pot(x,.235,.46+dz,.14,.47,umber);pot(x,.47,.46+dz,.283,.14,accent)
    }
   }else{
    table(x,.46,1.58,.83,.76)
    if(layout==='school')seat(x,1.35,.77,yellow)
    else item(s===1?stock:feature,x,.76,.46,5)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(index)
  for(const [key,values] of [['position',pos],['color',rgb],['unshaded',base]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true})
  if(globalThis.worldShadows)globalThis.worldShadows.bind(mat,'faces')
  else for(let i=0;i<rgb.length;i++)geo.attributes.color.array[i]=(base[i]+rgb[i])*.5
  const mesh=new T.Mesh(geo,mat)
  mesh.name=id+' · interior fixtures'
  R.group.add(mesh)
 }
}
