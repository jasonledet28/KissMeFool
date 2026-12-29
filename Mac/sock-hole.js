// Sock Hole. The pairs on the rails come from the player's actual catalog.
// Foot Rocker and this shop share the fitting screen, wallet and wardrobe.
;(()=>{
 const ink='#2d353a',cream='#fff7e6',teal='#448e96',pink='#d35d88',plum='#805278',
  olive='#93a250',gold='#f7bb4d',orange='#ea714b',glass='#334849',oak='#bb7952'
 const colors=[teal,pink,olive,gold,plum,orange],pi=Math.PI
 function pen(g){
  g.lineCap=g.lineJoin='round'
  const fill=(c,w=0,outline=ink)=>{
   if(c){g.fillStyle=c;g.fill()}
   if(w){g.strokeStyle=outline;g.lineWidth=w;g.stroke()}
  }
  function rect(x,y,w,h,c,line=0,r=0){
   g.beginPath();g.roundRect(x,y,w,h,r);fill(c,line)
  }
  function dot(x,y,r,c,line=0){
   g.beginPath();g.arc(x,y,r,0,2*pi);fill(c,line)
  }
  function path(d,c,line=0,edge){
   const p=new Path2D(d)
   if(c){g.fillStyle=c;g.fill(p)}
   if(line){g.strokeStyle=edge||ink;g.lineWidth=line;g.stroke(p)}
  }
  function text(s,x,y,size,c,w){
   g.font='1000 '+size+'px Nunito, ui-rounded, sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,w)
  }
  // A stray sock emerging from the hole with one darned heel.
  function mascot(x,y,scale=1,angle=0){
   g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(angle)
   dot(0,0,47,gold,3);dot(0,0,39,ink)
   path('M-27 -34L6 -38L10 -2Q11 5 21 1C44 -7 52 25 24 30L-4 33Q-22 35 -23 14Z',cream,3)
   path('M25 1Q15 14 26 29C51 22 41 -1 25 1Z',pink,2)
   path('M-23 14Q-6 11 -8 33Q-22 34 -23 14Z',teal,2)
   path('M-23 21L-15 14M-18 29L-8 20',null,1.6)
   path('M-31 -45L8 -50L10 -30L-29 -25Z',pink,3)
   path('M-28 -34L6 -38',null,3,cream)
   for(const u of [-14,0])dot(u,-13,2.8,ink)
   path('M-12 -6Q-6 0 0 -7',null,2.7)
   g.restore()
  }
  return {rect,dot,path,text,mascot}
 }
 function logo({g,W}){
  const {rect,text,mascot}=pen(g)
  rect(0,0,W,88,cream)
  rect(8,7,W-16,74,ink,2,30)
  const hues=[teal,pink,gold,olive,orange,teal,pink,gold]
  for(const [i,s] of [...'SOCKHOLE'].entries()){
   g.save();g.translate(W/2+(i-3.5)*52+(i<4?-55:55),47+(i%2?2:-2));g.rotate(.06*Math.sin(i*4))
   text(s,2,3,61,cream,48);text(s,0,0,61,hues[i],48)
   g.restore()
  }
  mascot(W/2,44,.91,-.22)
  for(const x of [45,W-45])for(let i=-1;i<=1;i++)rect(x-5,40+i*13,10,5,cream,0,3)
 }
 // Both display panels use the same four by three card positions. Pick
 // the live ID below the finger rather than guessing from the player's X.
 function display(socks){
  const laces=globalThis.DESIGNER_LACES
  const ids=socks?['pigeon','wildFox','cabs','slice','rainbow','mountain','wildFrog','court','paws','ghosts','wildAurora','cake']:
   laces.styles.slice(0,12).map(s=>s.id)
  const cells=ids.map((id,n)=>({id,x:12+138*(n%4),y:74+113*Math.floor(n/4)}))
  function draw({g}){
   const {rect,text,dot}=pen(g)
   rect(1,1,566,426,ink,2,10)
   rect(6,6,556,416,socks?'#b0d5c9':'#ebbdba',0,7)
   rect(8,8,552,50,socks?teal:plum,3,6)
   text(socks?'S O C K S':'L A C E S',284,36,40,cream,380)
   for(const x of [43,525])for(const dx of [-12,0,12])dot(x+dx,33,4,gold,1)
   for(const y of [71,184,297])rect(11,y-5,546,7,oak,2,3)
   for(const {id,x,y} of cells){
    rect(x+5,y+4,126,104,'#25191b35',0,9)
    rect(x+2,y,126,104,cream,2.4,9)
    rect(x+60,y-6,11,14,ink,1,4);dot(x+65.5,y+4,3.5,gold)
    const img=socks?sockKit.preview(id):laces.swatch(id)
    g.drawImage(img,x+4,y+9,122,73)
    const n=socks?sockKit.designs[id]:laces.styles.find(item=>item.id===id)
    text(n.name,x+65,y+90,16,ink,112)
   }
  }
  function pick(uv){
   const x=uv.x*568,y=(1-uv.y)*428
   return {socks,id:cells.find(c=>x>=c.x&&x<c.x+132&&y>=c.y&&y<c.y+106)?.id}
  }
  return {draw,pick}
 }
 function rail({g,W,H},side){
  const {rect,dot,path,text,mascot}=pen(g)
  rect(0,0,W,H,side<0?'#efc6b6':'#c6d7bb')
  rect(0,H-92,W,92,side<0?plum:teal)
  for(let x=0;x<W;x+=27)rect(x,H-90,2,90,'#29343855')
  for(const y of [0,H-95,H-15])rect(0,y,W,12,ink)
  for(let n=0;n<3;n++){
   const x=28+n*238
   rect(x,43,216,239,'#f3dfb9',3,4)
   for(let i=0;i<6;i++){
    const u=x+4+i*35
    for(let j=0;j<3;j++)rect(u,106-12*j,33,12,colors[(i+2*j+n)%6],1.7,5)
   }
   rect(x-2,116,220,11,oak,3);rect(x,137,216,6,ink)
   for(let i=0;i<5;i++){
    const k=i+n*3+(side>0?4:0)
    g.save();g.translate(x+37+i*36,148)
    path('M-4 -4Q-5 -15 1 -13Q8 -12 0 -3V3L-29 19H28L0 3',null,2.6)
    path('M-13 6L-34 16L-40 46L-27 53L-25 38L-27 113Q-4 119 24 113L23 41L28 54L43 47L36 16L13 6Q0 31 -13 6Z',colors[k%6],2.7)
    path('M-12 6Q0 37 13 6M-23 107Q-4 112 22 106',null,1.7)
    if(i===4)mascot(1,49,.34)
    g.restore()
   }
   rect(x,276,216,7,ink)
   for(let i=0;i<4;i++){
    rect(x+4+i*53,306,50,59,oak,2)
    rect(x+18+i*53,319,21,9,ink,0,4)
   }
   text(['ODDS & ENDS','THE GOOD PAIR','FRESH THREADS'][n],x+108,63,19,ink,171)
   for(const u of [x+13,x+204])dot(u,62,3,ink)
  }
 }
 function front({g,W,H}){
  const {rect,path,mascot}=pen(g)
  rect(0,0,W,H,'#f1caaa');rect(0,H-70,W,70,teal)
  rect(27,85,336,244,ink,4,4);rect(39,96,312,219,'#cee7e2')
  for(let j=0;j<4;j++){
   const x=39+78*j,y=132+j%2*16
   rect(x,y,78,160,j%2?'#c88059':'#ac6853',2)
   rect(x,y,78,6,cream,1.8)
   for(let i=0;i<6;i++)rect(x+11+i%2*33,y+18+Math.floor(i/2)*40,22,29,glass,2)
  }
  rect(39,275,312,40,'#ccc0aa');rect(39,286,312,18,'#8a8780')
  path('M40 96H149L74 315H40ZM269 96H309L235 315H195Z','#fffbd541')
  for(const x of [113,191,269])rect(x,95,7,220,ink)
  for(let i=0;i<12;i++)rect(23+i*29,72,29,52,i%2?cream:ink,1,10)
  mascot(630,202,1.14,.13)
  rect(0,H-14,W,14,ink)
 }
 ROOM_DEFS.socksShop={
  w:6.6,d:6.8,h:3.5,door:{side:'+z',c:-1.1,hw:.71},spawn:[-1.1,1.42,0],
  build(R,{tex,plane,group}){
   const {w,d,h}=R
   plane(w,d,tex(w,d,o=>{
    roomWood(o,'#d69a68',false)
    const {g,W,H}=o,{rect,mascot}=pen(g)
    rect(0,0,W,64,'#44221966')
    rect(0,64,74,H-140,'#5c3b2b33');rect(W-74,64,74,H-140,'#5c3b2b33')
    // Oversize woven rug with a checked border and stitched ends.
    for(let i=0;i<23;i++)for(const y of [195,449])rect(W/2-138+i*12,y,6,24,cream)
    rect(W/2-154,210,308,248,ink,3,10)
    rect(W/2-150,214,300,240,plum,0,6)
    for(let i=0;i<20;i++)for(let j=0;j<16;j++)if((i+j)%2===0)rect(W/2-150+15*i,214+j*15,15,15,cream)
    rect(W/2-122,242,244,184,pink,3,15)
    mascot(W/2,335,1.65,-.2)
    for(let i=0;i<23;i++)rect(W/2-121,245+i*7.8,242,1,'#f8ebd236')
    rect(131,H-90,222,89,ink,3,4)
    for(let i=0;i<20;i++)rect(142+i*10,H-84,3,79,'#667579')
   }),[0,0,0],0,-pi/2).material.transparent=false
   plane(w,d,tex(w,d,({g,W,H})=>pen(g).rect(0,0,W,H,'#f0dcc1')),[0,h,0],0,pi/2)
   plane(w,h,tex(w,h,o=>{
    const {g,W,H}=o,{rect}=pen(g)
    rect(0,0,W,H,'#e6cba6')
    for(let i=0;i<30;i++)rect(i*25,0,2,H,'#ae7a54')
    logo(o)
   }),[0,h/2,-d/2])
   roomPart(group,'Track lights',0,0,0,(box,disk,add)=>{
    for(const z of [-1.62,1.25]){
     box(0,h-.04,z,w,.065,.06,ink)
     for(const x of [-2.36,0,2.36]){
      box(x,h-.14,z,.03,.22,.03,glass)
      add(new THREE.CylinderGeometry(.08,.18,.135,16).translate(x,h-.27,z),ink)
      add(new THREE.CylinderGeometry(.158,.143,.02,16).translate(x,h-.34,z),gold)
     }
    }
   })
   const cabinets=roomPart(group,'Pegboard rails and drawers',0,0,0,(box,disk)=>{
    for(const x of [-1.49,1.49]){
     box(x,1.46,-3.207,2.91,2.22,.37,ink)
     box(x,.19,-3.132,2.91,.38,.51,ink)
     for(let i=0;i<4;i++){
      const u=x-1.06+i*.707
      box(u,.21,-2.864,.67,.28,.03,oak);disk(u,.225,-2.832,.048,.035,gold)
     }
     box(x,2.568,-3.158,2.94,.087,.48,oak)
     box(x,.364,-3.13,2.95,.072,.55,oak)
    }
   })
   const socks=display(true),laces=display(false)
   const panel=(x,art)=>plane(2.84,2.14,tex(568/110,428/110,art.draw),[x,1.46,-3.01])
   R.socks=panel(-1.49,socks);R.rack=panel(1.49,laces)
   R.catalogHit=ray=>{
    for(const [m,art] of [[R.socks,socks],[R.rack,laces]]){
     const hit=m.visible&&ray.intersectObject(m,false)[0]
     if(hit)return art.pick(hit.uv)
    }
   }
   for(const side of [-1,1])plane(d,h,tex(d,h,o=>rail(o,side)),[side*w/2,h/2,0],-side*pi/2)
   const bench=roomPart(group,'Try-on bench',-2.92,0,.16,box=>{
    for(const z of [-.94,.94])for(const x of [-.26,.26])box(x,.19,z,.07,.38,.08,ink)
    box(0,.37,0,.68,.08,2.26,ink)
    box(0,.46,0,.66,.12,2.24,olive)
    box(0,.52,0,.68,.027,2.25,ink)
    box(0,.54,0,.64,.023,2.2,olive)
   })
   const checkout=roomPart(group,'Till and folded socks',2.78,0,.52,(box,disk)=>{
    box(0,.46,0,.94,.92,1.94,ink)
    box(0,.48,0,.92,.79,1.96,teal)
    for(let i=0;i<10;i++)box(-.476,.48,i*.19-.846,.028,.79,.165,i%2?teal:'#509da2')
    box(0,.93,0,1.02,.09,2.04,ink);box(0,.998,0,1.05,.068,2.05,oak)
    box(.02,1.12,.46,.61,.2,.58,ink);box(.02,1.346,.62,.5,.304,.19,glass)
    box(.02,1.362,.722,.42,.148,.025,'#b5edcf')
    for(let j=0;j<3;j++)for(let i=0;i<5;i++)box(i*.092-.16,1.232,.27+j*.08,.07,.03,.06,j===0?gold:cream)
    for(let i=0;i<5;i++){
     box(-.045,1.086+i*.108,-.48,.6,.099,.44,colors[i])
     box(-.045,1.086+i*.108,-.48,.62,.1,.165,cream)
    }
    disk(0,.5,1,.24,.052,ink);disk(0,.5,1.04,.178,.032,gold)
    for(const x of [-.065,.065])disk(x,.55,1.065,.026,.02,ink)
    box(0,.446,1.07,.1,.033,.02,ink)
   })
   plane(w,h,tex(w,h,front),[0,h/2,d/2],pi)
   R.doorMesh=plane(1.6,2.8,tex(1.6,2.8,({box,ink:line})=>{
    box(0,0,1.6,2.8,ink)
    box(.09,2.39,1.51,2.73,'#cbe3dc');box(.09,.02,1.51,2.34,teal)
    box(.15,.12,1.45,.7,glass);box(.15,.81,1.45,2.27,'#b1d4d1')
    line([[.34,1.57],[.78,2.07]],3);line([[.51,1.53],[.73,1.78]],2)
    box(.115,1,.215,1.36,gold)
   }),[R.door.c,1.4,d/2-.02],pi)
   R.blocks.push([-w,-d,w,-2.57],[-w,-1.31,-2.3,1.63],[1.98,-.79,w,1.85])
   R.cutaway=()=>{
    const x=cam.position.x-group.position.x,z=cam.position.z-group.position.z
    cabinets.visible=R.rack.visible=R.socks.visible=z>-2.79
    checkout.visible=x<2;bench.visible=x>-2.31
   }
  }
 }
})();
