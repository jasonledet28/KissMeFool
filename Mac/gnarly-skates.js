// Gnarly Skates. The pro shop occupies the left bay. A gated practice
// ramp on the right leaves a clear cross aisle from the front door.
;(()=>{
 const T=THREE,pi=Math.PI
 const ink='#292a30',cream='#fff1d2',peach='#ee704c',lemon='#ffcb44',sea='#5abbab',blue='#5089aa',pink='#e18a98'
 const steel='#545a5b',ivory='#edebd2',pine='#34564f',walnut='#865341',ply='#e2ac69'
 const paints=[peach,lemon,sea,blue,pink,ink,cream,pine]
 function brush(g){
  g.lineJoin=g.lineCap='round'
  function paint(c,b,k=ink){
   if(c){g.fillStyle=c;g.fill()}
   if(b){g.strokeStyle=k;g.lineWidth=b;g.stroke()}
  }
  function rect(x,y,w,h,c,b=0,r=0,k=ink){
   g.beginPath()
   if(r)g.roundRect(x,y,w,h,r)
   else g.rect(x,y,w,h)
   paint(c,b,k)
  }
  function dot(x,y,r,c,b=0,k=ink){
   g.beginPath();g.arc(x,y,r,0,pi*2);paint(c,b,k)
  }
  function path(d,c,b=0,k=ink){
   g.beginPath();g.moveTo(d[0],d[1])
   for(let i=2;i<d.length;i+=2)g.lineTo(d[i],d[i+1])
   if(c)g.closePath()
   paint(c,b,k)
  }
  function text(str,x,y,size,width,c,b=0){
   g.font='900 '+size+'px Nunito, sans-serif'
   g.textAlign='center';g.textBaseline='middle'
   if(b){g.lineWidth=b;g.strokeStyle=ink;g.strokeText(str,x,y,width)}
   g.fillStyle=c;g.fillText(str,x,y,width)
  }
  function sticker(x,y,n,r=1,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r)
   const c=paints[n%8]
   if(n%3===0){
    dot(0,0,11,lemon,2,cream)
    for(const s of [-4,4])rect(s-1.4,-6,2.8,6,ink,0,1.3)
    g.beginPath();g.arc(0,0,7,.4,pi-.4);paint(null,2)
   }else if(n%3===1){
    path([-3,-11,9,-12,1,-2,9,-3,-7,12,-3,2,-10,2],c,2,cream)
   }else{
    rect(-17,-7,34,14,c,1.7,3,ivory)
    text(n%2?'BKLYN':'SK8',0,1,10,29,c===cream?ink:cream)
   }
   g.restore()
  }
  function deck(x,y,j,scale=1,turn=0){
   g.save();g.translate(x,y);g.rotate(turn);g.scale(scale,scale)
   rect(-15,-59,30,118,walnut,2.5,15)
   rect(-13.5,-58,27,114,paints[j%8],1.4,13)
   g.save();g.clip()
   if(j%3===0){
    for(let r=-4;r<=4;r++)for(let i=-2;i<2;i++)if((r+i)%2===0)rect(i*7,r*7-9,7,7,ink)
   }else if(j%3===1){
    for(let y=-54;y<85;y+=24)path([-16,y,17,y-20],null,8,j%2?cream:ink)
   }else{
    dot(-10,23,16,peach);dot(12,-30,20,lemon)
   }
   g.restore()
   sticker(0,-1,j,.88,-.13)
   for(const y of [-40,-34,34,40])for(const x of [-5,5])dot(x,y,1.3,ink)
   g.restore()
  }
  return {rect,dot,path,text,sticker,deck}
 }
 // Repeated racks are painted directly into their walls. Keep protruding
 // boards and shelves for the three designs the player can actually choose.
 function rack(g,x,y,first,count){
  const {rect,deck}=brush(g)
  for(const dx of [-46,46])rect(x+dx-2,y-12,5,count*25,steel,1.5)
  for(let i=0;i<count;i++){
   rect(x-60,y+i*25+8,123,7,walnut,1.4)
   deck(x,y+i*25,i+first,.81,pi/2+.015*Math.sin(i))
  }
 }
 function bricks({g,W,H,rr},color){
  const {rect,path}=brush(g)
  rect(0,0,W,H,color)
  for(let y=0;y<H-42;y+=17){
   for(let j=-1;j<W/40;j++)if(rr()<.36){
    const x=j*40+(y%2)*20
    path([x,y+16,x,y,x+38,y],null,1.5,'#342e282a')
   }
  }
  rect(0,H-43,W,43,pine,2);rect(0,H-48,W,5,peach)
 }
 function badge({g,W,H}){
  const {rect,dot,path,text}=brush(g)
  g.scale(W/322,H/90)
  rect(2,3,318,84,ink,3,41)
  rect(7,8,308,74,pine,2,37,cream)
  g.transform(1,0,-.18,1,6,0)
  text('GNARLY',163,35,56,206,peach,7)
  text('GNARLY',160,31,56,206,cream,2)
  text('S K A T E S',163,68,23,148,lemon)
  for(const s of [-1,1]){
   g.save();g.translate(162+s*122,46)
   path([-4,-22,14,-21,0,-4,10,-4,-9,21,-4,4,-15,4],lemon,3)
   dot(18*s,-14,2,cream);dot(19*s,12,2,cream);g.restore()
  }
 }
 function caseArt({g,W,H}){
  const {rect,dot,path}=brush(g)
  rect(0,0,W,H,ink)
  rect(6,5,W-12,H-10,'#53655f',1)
  for(let row=0;row<3;row++){
   const y=row*30+9
   for(let i=0;i<8;i++){
    const x=11+i*36
    rect(x,y,32,23,'#314449',1.6,2)
    if(row===1){
     rect(x+9,y+3,14,18,steel,1.8,3)
     path([x+16,y+15,x+16,y+9],null,7,cream);rect(x+2,y+5,28,4,'#cac7b7',1.2,2)
     dot(x+16,y+14,2.8,paints[i])
    }else{
     for(const u of [x+8,x+23]){
      dot(u,y+11,7,[lemon,peach,sea,pink,cream][(i+row)%5],1.5)
      dot(u,y+11,3,ink);dot(u,y+11,1,cream)
     }
    }
   }
   rect(7,y+23,W-14,4,ply,1.7)
   for(let i=0;i<4;i++)rect(23+72*i,y+23,13,4,cream,.6)
  }
  path([20,5,84,5,53,H-4,8,H-4,8,47],'#f4fff324')
  path([207,6,227,6,197,H-6,177,H-6],'#f4fff32e')
  for(let i=0;i<3;i++)rect(19+i*93,5,56,3,'#ffebad')
  rect(W/2-2,3,5,H-6,ink)
 }
 function locker({g,W,H}){
  const {rect,path,sticker}=brush(g)
  rect(2,1,W-4,H-3,'#354144',3,3)
  for(let i=0;i<4;i++)rect(11,10+i*5,W-22,2.5,ink,0,1)
  for(let i=0;i<18;i++){
   const x=16+i%2*30+Math.cos(i)*5,y=42+i*8.2
   sticker(x,y,i,.67+Math.sin(i)*.19,i*.73)
  }
  rect(6,85,6,23,steel,2,2);path([7,182,W-6,181],null,2,ink)
 }
 function ceiling(group,w,d,h){
  roomPart(group,'Steel conduit and caged strip lights',0,h,0,box=>{
   for(const z of [-2.84,-.3,2.52])box(0,-.065,z,w,.13,.12,steel)
   for(const x of [-3.8,-1.8,1.84,3.8])box(x,-.15,0,.05,.05,d,steel)
   for(const x of [-1.8,1.84])for(const z of [-1.55,1.86]){
    for(const s of [-.63,.63])box(x+s,-.24,z,.022,.24,.022,ink)
    box(x,-.355,z,1.77,.08,.51,ink)
    box(x,-.413,z,1.71,.062,.47,'#fffbe1')
    for(let i=-5;i<=5;i++)box(x+i*.165,-.43,z,.014,.08,.49,steel)
    for(const s of [-.23,0,.23])box(x,-.464,z+s,1.75,.018,.024,steel)
   }
  })
 }
 function practiceBay(R,plane,tex){
  const bay=new T.Group();R.group.add(bay);bay.position.set(2.04,0,-2.43)
  bay.name='Practice bay'
  // Real curved transitions with coping at each lip, seen through a
  // chain-link gate. A single blocker keeps the whole bay behind the fence.
  roomPart(bay,'Maple mini ramp',0,0,0,(box,disk,add)=>{
   const section=new T.Shape()
   section.moveTo(-2,0);section.lineTo(-2,1.08);section.lineTo(-1.55,1.08)
   section.quadraticCurveTo(-1.50,.14,-.49,.14)
   section.lineTo(.49,.14);section.quadraticCurveTo(1.50,.14,1.55,1.08)
   section.lineTo(2,1.08);section.lineTo(2,0);section.closePath()
   add(new T.ExtrudeGeometry(section,{depth:2.28,curveSegments:14,bevelEnabled:false}).translate(0,0,-1.14),ply)
   for(const s of [-1,1]){
    box(s*1.77,.99,0,.49,.21,2.32,walnut)
    box(s*1.77,1.095,0,.49,.032,2.32,lemon)
    add(new T.CylinderGeometry(.039,.039,2.38,12).rotateX(pi/2).translate(s*1.53,1.10,0),ink)
   }
   box(0,.11,1.28,4.14,.22,.12,walnut)
   box(0,.23,1.28,4.15,.038,.14,peach)
   for(const x of [-2.04,-.64,.66,2.04])box(x,.89,1.28,.045,1.43,.052,steel)
   for(const y of [.3,1.57])box(0,y,1.28,4.1,.05,.05,steel)
   for(const y of [.49,1.35])box(-.62,y,1.31,.1,.12,.04,ink)
   box(.59,.93,1.32,.13,.08,.06,lemon)
  })
  const mesh=tex(4.08,1.28,({g,W,H})=>{
   const {path}=brush(g)
   for(let x=-H;x<W+H;x+=21)for(const sign of [-1,1])
    path([x,0,x+sign*H,H],null,1.5,'#47504e')
  })
  const gate=plane(4.08,1.28,mesh,[0,.94,1.282],0)
  bay.add(gate)
  gate.material.alphaTest=.45;gate.material.transparent=false
  R.blocks.push([-.25,-3.81,4.21,-.85])
  return bay
 }
 ROOM_DEFS.skateShop={
  w:8.4,d:7.6,h:3.65,door:{side:'+z',c:-1.1,hw:.71},spawn:[-1.1,1.95,0],
  build(R,{group,tex,plane}){
   const {w,d,h}=R
   const floor=tex(w,d,({g,W,H,rr})=>{
    const {rect,path}=brush(g)
    rect(0,0,W,H,'#888984')
    for(let y=0;y<H;y+=142)rect(0,y,W,2,'#737775')
    for(let x=0;x<W;x+=152)rect(x,0,2,H,'#737775')
    path([487,H,911,H,808,360,526,394],'#fce9b126')
    rect(0,0,369,365,'#332e2b6a');rect(446,0,478,310,'#332e2b67')
    for(let i=0;i<4100;i++)rect(rr()*W,rr()*H,rr()*6,rr()*2+1,i%2?'#edecda33':'#343d4730')
    rect(227,H-94,230,94,ink,2,5);rect(233,H-88,218,82,steel,2,4)
    for(let i=0;i<21;i++)rect(239+i*10,H-82,2,69,ink)
   })
   plane(w,d,floor,[0,0,0],0,-pi/2).material.transparent=false
   plane(w,d,tex(w,d,({g,W,H})=>brush(g).rect(0,0,W,H,'#b6c1af')),[0,h,0],0,pi/2)
   ceiling(group,w,d,h)
   plane(w,h,tex(w,h,o=>{
    const {g,W,H}=o,{rect,deck}=brush(g)
    bricks(o,ivory)
    rect(432,0,W-432,H-51,'#a3bda2')
    rect(421,0,18,H,'#737c69',2)
    rect(0,214,419,8,walnut,2)
    rack(g,71,118,0,10);rack(g,204,118,3,10)
    rect(278,89,124,133,pine,3,3)
    for(let i=0;i<3;i++)deck(302+i*38,154,i+2,.95)
    for(let i=0;i<6;i++)deck(513+i*65,214,i,.94,i%2?.08:-.1)
   }),[0,h/2,-d/2])
   plane(3.04,.84,tex(4.56,1.26,badge),[2.01,2.77,-3.776])
   const shelves=tex(d,h,o=>{
    const {g,W}=o,{rect,deck}=brush(g)
    bricks(o,'#dfdfc6')
    for(let i=0;i<5;i++){
     const x=19+161*i
     rect(x,52,149,310,walnut,3)
     rect(x+5,58,139,301,'#b28b5c',2)
     for(let j=0;j<4;j++)deck(x+25+33*j,126,i*3+j,.96)
     rect(x,192,149,8,ply,2)
     rack(g,x+75,214,i*4,6)
    }
    rect(0,43,W,6,pine,2)
   })
   plane(d,h,shelves,[-w/2,h/2,0],pi/2)
   plane(d,h,shelves,[w/2,h/2,0],-pi/2)
   const bay=practiceBay(R,plane,tex)
   const counter=new T.Group()
   group.add(counter)
   roomPart(counter,'Glass case, till and sticker locker',0,0,0,box=>{
    box(-2.72,.51,-1.18,2.86,1.02,.86,steel)
    box(-2.72,.085,-1.18,2.9,.17,.89,ink)
    box(-2.72,1,-1.18,2.91,.052,.91,'#bee1d7')
    box(-2.72,1,-.72,2.92,.065,.026,ink)
    box(-3.68,1.096,-1.19,.44,.145,.41,ink)
    box(-3.68,1.224,-1.29,.4,.16,.12,steel)
    box(-3.68,1.23,-1.22,.33,.087,.02,sea)
    box(-.76,.865,-2.78,.64,1.73,.68,ink)
    box(-.76,1.75,-2.78,.68,.05,.71,ply)
   })
   const fixture=(...args)=>{
    const m=plane(...args);counter.add(m);return m
   }
   fixture(.76,.72,tex(1.52,1.44,({g})=>{
    const {rect,sticker}=brush(g)
    rect(2,2,163,154,pine,4,5)
    for(let j=0;j<12;j++)sticker(30+(j%3)*51,23+Math.floor(j/3)*37,j+5,1.38,.41*Math.sin(j))
   }),[-1.276,.566,-1.18],pi/2)
   fixture(2.82,.82,tex(2.82,.94,caseArt),[-2.72,.565,-.738])
   const stickers=tex(.64,1.73,locker)
   fixture(.64,1.73,stickers,[-.76,.865,-2.426])
   fixture(.64,1.73,stickers,[-.428,.865,-2.78],pi/2)
   // The actual Crown, Blue wave and Pink web models on the display rail.
   for(let i=0;i<3;i++){
    const board=streetModel3(T,'skate',{print:i})
    board.scale.setScalar(.0104);board.rotation.set(-pi/2,0,pi/2,'ZXY')
    board.position.set(-3.44+i*.61,1.96,-2.64)
    board.name='Custom board '+(i+1);counter.add(board)
   }
   roomPart(counter,'Display rail',0,0,0,box=>{
    box(-2.82,1.9,-2.941,2.2,1.47,.08,pine)
    box(-2.82,2.736,-2.92,2.36,.32,.14,ink)
    for(const x of [-3.93,-1.72])box(x,1.28,-2.86,.055,2.56,.06,ink)
    for(const y of [1.64,2.26])box(-2.82,y,-2.83,2.24,.064,.09,steel)
   })
   fixture(2.34,.3,tex(4.68,.6,({g,W,H})=>{
    const {rect,text}=brush(g)
    rect(0,0,W,H,ink);text('CUSTOM BOARDS',W/2,H/2,47,W*.91,cream)
   }),[-2.82,2.736,-2.842])
   R.blocks.push([-4.21,-3.81,-.98,-.46],[-1.1,-3.81,-.18,-2.16])
   R.skateCounter=new T.Object3D()
   R.skateCounter.position.set(-1.96,1.08,-.73);group.add(R.skateCounter)
   R.guestCue=()=>globalThis.rideShopCue?.()
   // Looking back through the open aisle, the street window is on the
   // left and the same metal-framed glass door swings from the right.
   plane(w,h,tex(w,h,o=>{
    const {g}=o,{rect,path,sticker}=brush(g)
    bricks(o,ivory)
    rect(32,91,407,250,ink,3)
    rect(41,101,389,227,'#beded7')
    for(let i=0;i<4;i++){
     const x=42+i*97
     rect(x,121+i%2*14,97,167,i%2?'#b7775a':'#ab6552',2)
     for(let j=0;j<6;j++)rect(x+14+j%2*41,150+Math.floor(j/2)*42,25,29,pine,4,1,cream)
    }
    rect(41,288,389,40,'#94a59d');rect(41,300,389,15,steel)
    path([70,103,148,103,92,327,42,327,42,236],'#ffefcc42')
    for(let i=0;i<3;i++)rect(136+i*98,96,6,238,ink)
    for(let j=0;j<7;j++)rect(25,70+j*8,417,8,steel,1)
    for(let i=0;i<4;i++){
     rect(716,96+i*60,161,54,ink,2,4)
     sticker(793,121+i*60,i+3,1.7,.1)
    }
   }),[0,h/2,d/2],pi)
   R.doorMesh=plane(1.6,2.8,tex(1.6,2.8,({box,ink:line})=>{
    box(0,0,1.6,2.8,ink);box(.09,2.39,1.51,2.73,'#b8dcd9')
    box(.09,.02,1.51,2.34,steel)
    box(.15,.09,1.45,.73,'#6e9390');box(.15,.84,1.45,2.27,'#badcd7')
    line([[.3,1.6],[.64,2.01]],3);line([[.5,1.54],[.68,1.77]],2)
    box(.12,1,.2,1.36,lemon)
   }),[R.door.c,1.4,d/2-.02],pi)
   R.cutaway=()=>{
    const z=cam.position.z-INTERIOR.O.z
    counter.visible=z>-.7
    bay.visible=z>-1.13
   }
  }
 }
})();
