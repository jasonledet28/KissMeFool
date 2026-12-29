// Prospect Cinema. Draw the title short on its own screen at twelve frames
// per second. Its clock stops when the player leaves the auditorium.
window.roomArt.cinema=function(R,{tex,plane,group}){
 const {w,d,h}=R,T=THREE,pi=Math.PI
 const ink='#271e31',plum='#38263e',red='#a13643',gold='#f6bb57',light='#ffe2a0',paper='#fff2cc'
 const label=(g,s,x,y,n,c,max)=>{
  g.font='900 '+n+'px "Arial Rounded MT Bold",Nunito,sans-serif'
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,max)
 }
 const carpet=tex(w,d,({g,X,Y,W,H})=>{
  g.fillStyle=plum;g.fillRect(0,0,W,H)
  g.fillStyle='#84313e';g.fillRect(X(3.81),0,X(2.38),H)
  for(const x of [3.84,3.95,6.04,6.15]){
   g.fillStyle='#d49758';g.fillRect(X(x),0,3,H)
  }
  g.fillStyle='#ad4948'
  for(let i=0;i<5;i++)for(let j=0;j<28;j++){
   const x=X(4.18+i*.41),y=Y(.29+j*.43)
   g.beginPath();g.moveTo(x-5,y);g.lineTo(x,y-8);g.lineTo(x+5,y);g.lineTo(x,y+8);g.fill()
  }
 })
 plane(w,d,carpet,[0,0,0],0,-pi/2)
 const side=tex(d,h,({box,disc,g,X,Y,W,H})=>{
  box(0,0,d,h,plum);box(0,0,d,1,'#613347')
  for(const y of [.09,.9,4.65,5.24])box(0,y,d,y+.055,gold,2)
  for(let i=0;i<6;i++){
   const x=i*2+1
   box(x-.93,1.1,x+.93,4.52,'#523044',3)
   box(x-.83,1.2,x+.83,4.42,'#41273c',2)
   for(const s of [-1,1])box(x+s*.73,1.4,x+s*.73+.02,4.2,'#90524f',1)
   g.fillStyle='#fcbd571c'
   g.beginPath();g.moveTo(X(x-.24),Y(3.1));g.lineTo(X(x-.75),Y(4.43))
   g.lineTo(X(x+.75),Y(4.43));g.lineTo(X(x+.24),Y(3.1));g.fill()
   box(x-.28,2.6,x+.28,3.22,gold);box(x-.18,2.55,x+.18,3.25,light)
   for(const y of [2.66,3.1])box(x-.31,y,x+.31,y+.05,'#a56746',2)
   disc(x,2.41,.061,gold,2)
  }
 })
 for(const s of [-1,1])plane(d,h,side,[s*w/2,h/2,0],-s*pi/2)
 plane(w,d,tex(w,d,({box,disc})=>{
  box(0,0,w,d,ink)
  for(let i=0;i<5;i++){
   box(0,i*2.4,w,i*2.4+.07,'#56364d')
   for(const x of [1.2,8.8])disc(x,1+i*2.4,.16,gold)
  }
 }),[0,h,0],0,pi/2)
 plane(w,h,tex(w,h,({box,disc})=>{
  box(0,0,w,h,ink)
  for(let i=0;i<36;i++){
   const x=i*w/36
   box(x,0,x+w/36,h,i%2?'#8b2842':'#aa3645',2)
   box(x+.06,0,x+.12,h,'#bf444e',1)
  }
  box(.79,.61,9.21,5.16,gold,8)
  box(.86,.69,9.14,5.08,ink)
  for(let i=0;i<23;i++)disc(1.04+i*.36,5.4,.058,light,2)
 }),[0,h/2,-6])
 R.doorMesh=plane(w,h,tex(w,h,({box,disc,g,X,Y})=>{
  box(0,0,w,h,plum)
  for(let i=0;i<10;i++)box(i+.07,.06,i+.93,4.1,'#562b43',2)
  for(const x of [1.4,8.6]){
   box(x-.6,1,x+.6,2.95,gold)
   box(x-.55,1.06,x+.55,2.89,ink)
   for(let i=0;i<7;i++)disc(x,1.25+i*.235,.06,i%2?red:light)
  }
  box(3.82,0,6.18,2.68,ink)
  for(const x of [3.95,5.01]){
   box(x,0,x+1.04,2.53,red);box(x+.11,.15,x+.93,2.42,'#78273e')
   disc(x+.52,1.81,.29,gold);disc(x+.52,1.81,.228,'#adc3be')
   box(x+.08,.91,x+.96,1.02,light,2)
  }
  box(4.37,2.82,5.63,3.28,'#bf3e41')
  label(g,'EXIT',X(5),Y(3.04),36,paper,110)
  box(4.18,3.72,5.82,4.21,ink);disc(5,3.97,.17,light)
 }),[0,h/2,6],pi)
 // Keep both side aisles, the cross aisle and the center runner clear.
 const chairs=[]
 for(let row=0;row<4;row++)for(const s of [-1,1]){
  const z=-2.19+row*1.51,x=2.71*s
  R.blocks.push([x-1.75,z-.56,x+1.75,z+.6])
  const seats=roomPart(group,'Velvet seats '+(row+1)+(s<0?'L':'R'),x,0,z,(box,disk,add)=>{
   for(let i=0;i<4;i++){
    const u=(i-1.5)*.77
    box(u,.21,0,.18,.42,.18,ink)
    box(u,.39,-.04,.69,.17,.62,'#541c31')
    box(u,.45,-.06,.67,.12,.57,'#c44449')
    // Upholstered arched backs with a little piping.
    const back=new T.Shape()
    back.moveTo(-.345,0);back.lineTo(-.345,.49)
    back.bezierCurveTo(-.345,.74,.345,.74,.345,.49);back.lineTo(.345,0);back.closePath()
    add(new T.ExtrudeGeometry(back,{depth:.12,bevelEnabled:false,curveSegments:7}).translate(u,.35,.17),'#82243b')
    box(u,.62,.303,.61,.031,.013,'#c54a4d')
    box(u,.47,.304,.56,.04,.014,'#521e34')
    if(!i||i===3)disk(u,.78,.306,.041,.014,gold)
   }
   for(let i=0;i<5;i++){
    const u=(i-2)*.77
    box(u,.43,0,.08,.39,.54,ink);box(u,.63,-.02,.1,.083,.57,'#975248')
    if(!i||i===4)box(u,.24,.288,.058,.10,.023,light)
   }
  })
  chairs.push(seats)
 }
 const film=tex(7.94,4.03,()=>{}),canvas=film.image,g=canvas.getContext('2d')
 const screen=plane(7.94,4.03,film,[0,2.885,-5.935]);screen.name='A Pigeon on the Roof'
 screen.material.transparent=false
 function frame(n){
  const t=n/12
  g.save();g.scale(canvas.width/800,canvas.height/406)
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function path(d,c,stroke=plum,l=5){
   const p=new Path2D(d)
   if(c){g.fillStyle=c;g.fill(p)}
   if(stroke){g.lineWidth=l;g.strokeStyle=stroke;g.stroke(p)}
  }
  function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill()}
  g.lineCap='round';g.lineJoin='round'
  fill(0,0,800,406,'#ffcb68');fill(0,215,800,191,'#ed754e')
  oval(602,201,156,156,paper)
  for(let i=0;i<6;i++)fill((i*151+12*t)%1000-120,53+35*i,32+i*12,5,'#ffedbb')
  for(let i=0;i<16;i++){
   const y=251+((i*1927)%71)
   fill(50*i,y,51,180,'#af4545')
   for(let j=0;j<3;j++)for(let k=0;k<4;k++)fill(50*i+6+14*j,y+9+21*k,7,10,(j+k+i)%3?'#813143':'#ffd384')
  }
  path('M389 271L397 216H433L440 274M395 238L435 261M434 236L394 259',null,plum,6)
  path('M385 222V178L415 157L445 178V222Z',plum)
  path('M387 181H443M396 190V212M404 190V212',null,gold,3)
  g.save();g.translate(211,121);g.rotate(-.045)
  label(g,'A PIGEON',0,-60,75,plum,339);label(g,'ON THE',0,-1,36,'#b8443d',177)
  for(const x of [-143,91])fill(x,-4,52,6,'#b8443d')
  label(g,'ROOF',0,77,121,'#e66649',327);label(g,'ROOF',-4,70,121,plum,327);g.restore()
  path('M0 389L253 341L432 368L528 322H837V432H-22Z',plum)
  path('M438 370L533 333H800',null,'#df5846',6)
  // The feet stay on the cornice through the head bob and blink.
  path('M590 285V320L607 323M647 284V322L662 322',null,plum,9)
  g.save();g.translate(610,228);g.rotate(.03*Math.sin(2*pi*t/3))
  path('M-33 -2L-160 -47L-142 6L-32 53Z','#65769a')
  path('M-76 -13C-42 -29 -48 -81 -19 -108Q43 -139 77 -49C142 40 63 93 1 80Q-71 79 -107 16Z','#9fc3d2')
  g.save();g.translate(26+6*Math.sin(2*pi*t/3),-89+5*Math.cos(2*pi*t/3))
  path('M-69 37Q-76 -54 -4 -61C51 -66 73 -18 54 36L47 57Q-17 86 -69 37Z','#9fc3d2')
  path('M-68 15Q-29 57 58 23L65 46Q-5 87 -74 38Z','#34867e',null)
  path('M59 -24L100 -2L58 8Z','#f79732')
  oval(22,-17,16,18,gold)
  if(n%41===0||n%41===1)path('M13 -16L31 -16',null)
  else{oval(24,-17,9,14,plum);oval(27,-23,3,3,paper)}
  g.restore()
  path('M-122 5Q-67 15 -29 -23C42 -56 33 28 -9 47Q-76 74 -122 5Z','#64799c')
  path('M-62 6l13 21m11 -30l14 20',null,plum,6)
  g.restore();g.restore();film.needsUpdate=true
 }
 frame(2)
 let reel=2,last=2
 R.cutaway=dt=>{
  const z=cam.position.z-INTERIOR.O.z
  for(const row of chairs)row.visible=!(row.position.z>z&&row.position.z<P.z-INTERIOR.O.z-.1&&Math.abs(row.position.x-(P.x-INTERIOR.O.x))<1.8)
  const n=Math.floor(reel+=Math.min(.1,dt)*12)
  if(last!==n&&z>-5.8){frame(n);last=n}
 }
}
