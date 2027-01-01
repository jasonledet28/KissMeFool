// 72 by 96 hand-placed pixels. Collapse horizontal runs by ink for small static SVGs.
module.exports=poster=>{
 const W=72,H=96,{abs,sin,cos,hypot,atan2,round,floor,PI}=Math
 let a,colors,seed
 function start(pal){
  colors=pal.split(' ').map(c=>'#'+c)
  a=Array.from({length:H},()=>Array(W).fill(0));seed=972
 }
 const rand=n=>floor((seed=seed*48271%2147483647)/2147483647*n)
 const dot=(x,y,c)=>{x=round(x);y=round(y);if(a[y]&&x>=0&&x<W)a[y][x]=c}
 const all=f=>a.forEach((row,y)=>row.forEach((v,x)=>{let c=f(x,y,v);if(c!=null)row[x]=c}))
 const ink=(c,x,y)=>typeof c==='function'?c(x,y):c
 const duo=(u,v)=>(x,y)=>(x+y)%2?u:v
 const box=(x,y,w,h,c)=>{for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,ink(c,i,j))}
 const oval=(x,y,w,h,c)=>{for(let i=-w;i<=w;i++)for(let j=-h;j<=h;j++)if((i/w)**2+(j/h)**2<=1.002)dot(x+i,y+j,ink(c,round(x+i),round(y+j)))}
 const ball=(x,y,r,c)=>oval(x,y,r,r,c)
 function wire(c,p,r=0){
  for(let i=2;i<p.length;i+=2){
   let x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=Math.max(1,abs(dx),abs(dy))
   for(let j=0;j<=n;j++)r?ball(x+j*dx/n,y+j*dy/n,r,c):dot(x+j*dx/n,y+j*dy/n,c)
  }
 }
 function poly(c,p){
  all((x,y)=>{
   let on=false
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
    if((p[i+1]>y)!=(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on
   if(on)return ink(c,x,y)
  })
 }
 const sparkle=(x,y,r,c)=>{box(x-r,y,r*2+1,1,c);box(x,y-r-1,1,r*2+3,c);if(r>2)box(x-1,y-1,3,3,c)}
 const dust=(n,c,h=H)=>{for(let i=0;i<n;i++)dot(rand(W),rand(h),c)}
 const ramp=(y,h,...pal)=>all((x,j)=>{
  if(j<y||j>=y+h)return
  const k=(j-y)*(pal.length-1)/h
  return pal[floor(k)+(k%1>[.15,.7,.95,.45][x%2+2*(j%2)]?1:0)]
 })
 function print(name){
  const d=colors.map(()=>[])
  a.forEach((row,y)=>{
   for(let x=0;x<W;){
    let i=x++,c=row[i]
    while(x<W&&row[x]===c)x++
    if(c)d[c].push('M'+i+' '+y+'h'+(x-i)+'v1H'+i+'Z')
   }
  })
  poster(name,'Pixel','<g transform="scale(4.16666667)" shape-rendering="crispEdges"><rect width="72" height="96" fill="'+colors[0]+'"/>'+d.map((p,i)=>p.length?'<path fill="'+colors[i]+'" d="'+p.join('')+'"/>':'').join('')+'</g>')
 }
 // Luna moth, inlaid with a second pair of eyes.
 start('102929 c8ff5c 45ac79 163e44 fff6c9 ff7442')
 dust(90,3)
 for(let i=0;i<5;i++)sparkle([12,57,24,63,5][i],[8,12,78,70,58][i],2,4)
 poly(2,[31,45,10,42,11,57,15,63,18,64,18,80,23,89,22,79,27,66,31,63,35,50])
 poly(1,[32,47,12,43,13,55,18,62,20,78,24,65,30,61])
 poly(1,[35,37,23,28,4,19,1,20,3,36,9,45,22,49,34,48])
 wire(2,[3,23,15,40,32,45,13,32,4,21]);wire(2,[9,43,12,39,16,47,21,42,25,48,32,44])
 wire(4,[3,20,21,28,34,39],1)
 for(const [x,y,r] of [[19,36,5],[23,55,4]]){
  ball(x,y,r,0);ball(x,y,r-1,5);ball(x+1,y,r-2,0);dot(x,y-1,4)
 }
 wire(4,[34,46,35,60,35,33,31,22,27,20]);wire(1,[32,36,32,31,35,30,35,53],1)
 box(33,39,3,4,2);box(33,46,3,2,0)
 all((x,y)=>x>=36?a[y][71-x]:null)
 sparkle(35,14,4,4)
 print('Two Moons Moth')
 // A reflected moon, a cat and one lit apartment.
 start('131028 363474 925bbd f17493 ffb674 fff396')
 ramp(0,69,1,1,2,3,4);dust(40,5,32);ball(41,32,24,5)
 for(let i=0;i<14;i++){let x=rand(72),y=38+rand(22);box(x,y,rand(20)+4,1,3);box(x+5,y-1,6,1,3)}
 for(let x=-1;x<72;x+=8){let y=47+rand(21);box(x,y,9,40,1);box(x+3,y-4,2,4,1);for(let j=y+2;j<85;j+=4)box(x+2,j,rand(4)+1,2,rand(3)?2:4)}
 box(0,72,72,24,0);box(0,71,72,2,3)
 oval(34,59,11,15,0);ball(33,40,9,0);poly(0,[24,40,24,26,32,34,41,27,42,41])
 wire(0,[39,68,51,70,56,76,55,81,51,85,43,85,41,83],2)
 wire(2,[59,76,58,82,53,87,42,87]);wire(4,[23,38,23,31]);wire(4,[27,49,24,54,22,62])
 box(4,78,11,15,1);box(5,79,9,13,4);box(9,79,1,13,0);box(5,85,10,1,0)
 print('The Other Tenant')
 // White koi seen through concentric ripples.
 start('004d9d 1882da 70e6fd fff2d9 f6401f ffaa27 121738')
 for(const [x,y] of [[55,10],[6,74],[70,86],[32,44]])for(let r=7;r<37;r+=7)all((i,j,v)=>abs(hypot(i-x,(j-y)*1.2)-r)<.6?(r===14?2:1):v)
 poly(2,[39,55,58,48,64,54,55,60,40,60,27,38,11,40,17,29,29,28])
 poly(3,[26,32,38,30,48,38,52,51,51,61,45,69,34,76,34,87,18,94,24,84,11,84,30,74,39,63,37,53,26,45])
 oval(31,32,12,16,3);ball(28,21,7,3);ball(31,23,6,4)
 oval(26,39,6,7,4);ball(36,41,4,4);oval(46,55,5,8,4);ball(41,63,4,4);ball(32,75,2,4)
 for(const x of [21,40])ball(x,29,2,6)
 wire(3,[24,18,17,16,16,11]);wire(3,[34,18,40,13,40,10])
 for(const [x,y] of [[10,16],[12,55],[58,76],[55,32],[29,7]])sparkle(x,y,2,3)
 print('Koi Current')
 // Concentric halftone topography.
 start('f9f6df 2434ff dbfc19 151534')
 all((x,y)=>{
  const u=x-36,v=(y-47+.24*u)*1.47,t=atan2(v,u),d=hypot(u,v)+2*cos(4*t+1.7)
  if(d<15||d>32)return
  const l=sin(t+.85)*.45+.54*cos((d-20)*.15)
  return l>.67?2:l>.28?(x%2===y%2?2:1):l>-.17?1:duo(0,1)(x,y)
 })
 box(5,6,62,1,3);box(5,89,62,1,3)
 for(let x=6;x<67;x+=4)box(x,8,1,x%3?2:5,3)
 sparkle(36,47,2,1);sparkle(59,77,3,3)
 print('Phase Delay')
 // Desktop garden.
 start('ff9882 331f47 fbe4b4 b88cb0 087569 ceff49 149991')
 box(0,74,72,22,3);oval(41,82,32,6,1)
 wire(1,[60,55,65,55,69,61,69,73,60,79],1)
 for(let i=0;i<7;i++)box(10+i,24-i,47,44,i===6?1:3)
 box(10,23,47,46,1);box(11,24,45,44,2);box(13,26,41,34,3);box(14,27,39,32,1)
 box(16,29,35,28,4);box(17,30,33,26,6)
 box(13,62,12,2,1);box(47,63,5,2,4);box(21,69,25,4,1)
 poly(1,[11,72,53,72,58,84,6,84]);poly(2,[12,73,52,73,55,82,9,82])
 for(let y=74;y<81;y+=3)for(let x=13;x<52;x+=4)box(x,y,3,2,3)
 box(22,80,19,2,1)
 wire(5,[34,44,34,53,28,49,34,52,41,47],1)
 for(let k=0;k<6;k++)ball(34+round(6*cos(k*PI/3)),38+round(6*sin(k*PI/3)),4,2)
 ball(34,38,5,5);box(32,36,1,3,1);box(36,36,1,3,1);wire(1,[31,39,33,41,35,41,37,39])
 sparkle(8,13,3,2);sparkle(63,35,3,2);sparkle(52,9,2,1)
 print('Desktop Perennial')
 start('ffefc5 ec262c 760d45 fda395 174239 64992e')
 wire(4,[19,61,30,44,39,19,46,11,43,24,52,58],1)
 poly(4,[41,18,33,12,18,12,9,7,15,22,24,26,36,23]);wire(5,[15,13,24,18,38,19])
 for(const [x,y] of [[20,65],[51,58]]){
  ball(x,y,17,2);ball(x-2,y-3,15,1);oval(x-9,y-9,4,3,3);box(x-9,y-10,3,2,0)
  wire(2,[x-5,y-14,x,y-12,x+4,y-15]);sparkle(x+7,y+4,3,0)
 }
 print('Cherry Bombs')
 start('181441 4e2479 482df4 ff3aa4 ffd45f fff6bc')
 ramp(0,96,0,0,1,2);dust(95,5)
 all((x,y)=>y<=46&&hypot(x-36,y-43)<=25?3:null)
 // Alternating currents below the bell.
 for(let j=0;j<10;j++){ball(14+j*5,46,3,4);for(let y=47;y<75+j%4*5;y++)box(round(14+j*5+4*sin(y*.21+j)),y,1+j%3,1,j%2?3:4)}
 for(let i=0;i<4;i++)wire(4,[14+5*i,42,18+4*i,31,24+4*i,24,35,20])
 oval(47,28,5,3,5);ball(53,34,2,5);sparkle(9,13,3,5)
 print('Electric Medusa')
 start('12333a 0c9b72 eff6c7 ff4c16 94fd6d')
 all((x,y)=>{let r=hypot(x-36,y-49);return r>29&&floor((r+3*sin(6*atan2(y-49,x-36)))/4)%2?1:0})
 poly(3,[1,49,18,31,35,23,54,31,71,49,54,66,35,75,18,66])
 poly(2,[2,49,19,37,36,32,54,37,70,49,53,60,36,65,18,60])
 ball(36,49,17,0);ball(36,49,15,4);ball(36,49,10,0);ball(41,44,4,2)
 for(let i=-2;i<=2;i++)wire(0,[36+i*10,31+abs(i)*3,36+i*14,17+abs(i)*6],1)
 sparkle(36,80,4,2)
 print('See Through Sound')
 start('190c28 364ac3 6292fa fff9bc ff507b f8aa54')
 dust(80,3);ball(36,42,29,1);ball(36,42,26,2);ball(36,42,23,3)
 for(let i=0;i<9;i++){box(13,40+i*3,47,1,5);box(0,59+i*2,72,1,0)}
 for(let i=0;i<9;i++){let x=i*9,h=rand(16)+53;box(x,h,9,30,0);box(x+2,h+2,2,4,4)}
 wire(0,[0,45,71,30]);wire(0,[0,49,71,34])
 for(let x=1;x<71;x+=7)box(x,45-floor(x*.21),3,6,0)
 poly(0,[0,28,66,14,71,17,71,31,0,46]);poly(4,[0,30,65,16,69,19,69,30,0,44])
 for(let x=1;x<68;x+=8)box(x,32-floor(x*.21),6,7,x%3?0:3)
 box(9,42,3,30,0);box(58,32,3,30,0);box(0,72,72,24,0)
 for(let i=0;i<28;i++)box(rand(42)+7,rand(20)+75,rand(12)+2,1,i%3?1:4)
 print('Express at Dusk')
 start('142841 3f7087 a4c4bc f9e1b7 ff643f')
 ball(35,40,28,4)
 poly(0,[0,60,17,43,30,31,39,31,57,46,72,56,72,75,0,75]);poly(3,[19,41,30,30,39,30,53,44,41,39,44,45,35,36,29,43,29,38])
 for(let j=0;j<4;j++)for(let i=0;i<12;i++)ball(i*9-9,58+j*6+round(4*sin(i+j)),8,j%3+1)
 for(let x=0;x<72;x++)box(x,81-round(16*cos(x*.075)),1,40,0)
 for(let j=0;j<8;j++){let x=rand(20),y=52+rand(17);poly(0,[x,y,x-6,y+18,x+6,y+18])}
 print('White Summit')
 start('07132c 12888f a0f26c f9ffac ec3953 884dd4')
 dust(100,3);poly(1,[29,29,45,29,69,83,4,83]);poly(2,[31,26,42,26,55,80,18,80]);oval(36,78,37,12,1);oval(36,77,23,8,2)
 ball(36,26,16,5);ball(36,27,13,3);oval(36,28,31,8,5);oval(36,31,26,6,0)
 for(let x=16;x<=56;x+=8)ball(x,30+round(sin((x-16)*PI/40)*3),2,4)
 box(29,55,14,8,3);box(39,52,8,7,0);box(40,56,9,3,4);box(31,55,5,4,0);dot(44,54,3)
 for(let x of [29,33,38,41])box(x,62,2,4,0)
 wire(0,[29,55,25,54,24,50]);wire(0,[40,53,38,51,38,49,41,52,44,52,47,49,46,53])
 oval(36,78,9,2,1);box(0,87,72,10,0)
 print('Pasture Pickup')
 start('101423 2165ff 09cccc fffdca ff4472')
 dust(120,3);ball(50,19,12,4);ball(45,16,11,0)
 box(13,26,31,44,1);ball(28,26,15,1);box(17,26,23,35,3);ball(28,26,11,3)
 box(18,33,21,29,2);box(18,33,21,1,4)
 for(let i=0;i<10;i++){let x=17+i*3,y=42+i*5;poly(1,[x,y,x+24,y,x+29,y+3,x+4,y+3]);box(x+4,y+3,25,3,0);box(x,y,3,6,2);box(x+4,y+3,25,1,4)}
 sparkle(58,44,3,3);sparkle(13,78,4,4)
 print('Room Above Tomorrow')
 start('291059 6943ca ff77ce ffe8ca 272a9e 75e3ef')
 wire(3,[36,0,36,20]);dust(65,2)
 all((x,y)=>{let v=(y-46)/28,u=(x-36)/28,r=u*u+v*v;if(r>1)return
  let i=round(Math.asin(v)*5),j=round(Math.asin(u/Math.sqrt(1-v*v+.0001))*5)
  return abs(v*28-round(28*sin(i/5)))<.53||abs(u*28-round(28*sin(j/5)*Math.sqrt(1-v*v)))<.53?0:[3,5,1,2,4][(i*17+j*7+i*j+200)%5]})
 for(let [x,y,r] of [[16,29,8],[48,53,6],[51,19,3],[20,67,4],[60,77,2]])sparkle(x,y,r,3)
 print('Mirror Fever')
 start('ffb733 401831 faefce ff4e38 ff8644 40997b')
 wire(1,[38,46,59,7],1);wire(1,[42,47,69,11],1)
 for(let j=0;j<5;j++)for(let i=20;i<57;i++)box(round(28+sin(i*.41+j)*3+j*3),i,2,1,2)
 all((x,y)=>y>=55&&hypot(x-36,(y-57)*1.24)<=31?1:null);box(25,80,23,4,1)
 oval(36,54,32,13,1);oval(36,55,30,10,3)
 ball(20,51,11,2);ball(20,52,6,0);poly(5,[48,55,53,33,67,40,60,56])
 for(let j=0;j<30;j++)box(rand(34)+19,rand(5)+55,3,1,j%2?0:5)
 box(5,57,63,9,1)
 for(let x=11;x<64;x+=7)poly(3,[x,58,x+6,58,x+3,66])
 box(7,56,59,2,2);box(14,67,45,1,2)
 for(let i=0;i<3;i++)wire(3,[8+i*6,34,6+i*6,29,10+i*6,25,9+i*6,19])
 print('Hot Broth')
 start('eb3493 16204e eee9e4 23e0bd fffc49 753197')
 for(let i=0;i<13;i++)wire(5,[0,i*8+22,72,i*8-23])
 box(6,29,63,44,5);box(4,25,63,45,1);box(7,28,57,30,2)
 for(let i=0;i<4;i++)box(7,41+i*4,57,4,[0,4,3,5][i])
 box(12,37,47,17,1);box(29,41,13,9,2);box(29,41,5,9,5)
 for(let x of [20,50]){ball(x,45,6,2);ball(x,45,4,1);for(let i=0;i<6;i++)ball(x+4*cos(i*PI/3),45+4*sin(i*PI/3),1,2)}
 poly(2,[12,69,17,60,54,60,59,69]);box(12,32,44,1,1)
 for(let x of [20,28,42,50])ball(x,65,1,1)
 sparkle(59,17,4,4);sparkle(15,77,4,3)
 print('Rewind Season')
 start('070f2c 07578c 36aca3 99e1cb d8ff95 ff4b60 fff4de')
 dust(110,3)
 for(let i=0;i<5;i++){
  const [x,y,r]=[[6,22,10],[34,68,15],[60,34,13],[63,72,8],[32,10,6]][i]
  ball(x,y,r,1);ball(x,y,r-2,0);ball(x-3,y-3,1,4)
 }
 function cap(x,y,r){
  const h=floor(1.25*r)
  oval(x,y+h-2,r,4,0)
  oval(x,y+floor(r*.55),floor(r*.27),floor(r*.65),3);box(x-3,y,5,h-7,6)
  oval(x,y,r,4,5)
  all((i,j)=>j<=y&&hypot(i-x,(j-y)*1.19)<r?(j>y-4?2:4):null)
  for(let s of [-1,1])ball(x+s*r*.5,y-r*.35,floor(r*.14),6)
  ball(x,y-r*.6,floor(r*.12),6)
 }
 cap(36,40,24);cap(16,66,12);cap(56,62,9)
 for(let i=0;i<50;i++){let x=rand(72);wire(i%3+1,[x,96,x-5+rand(11),75+rand(21)])}
 sparkle(64,12,3,6);sparkle(10,46,2,6)
 print('Night Spores')
 start('fff4d3 142332 239c63 fc4527 fca315')
 const snake=[49,24,56,24,61,29,61,36,56,41,19,41,11,49,11,58,18,65,49,65,55,71,55,77,48,83,32,83]
 wire(1,snake,7);wire(2,snake,5)
 for(let x=18;x<55;x+=8)for(let y of [41,65]){ball(x,y,3,1);ball(x,y,1,4)}
 poly(1,[32,76,21,76,4,67,15,85,32,90]);poly(2,[32,78,21,78,8,71,17,83,32,88])
 oval(39,22,16,10,1);oval(39,22,14,8,2)
 ball(36,21,6,4);box(35,16,2,10,1);wire(3,[25,25,15,25,10,21],1);wire(3,[15,25,9,29],1)
 sparkle(35,53,4,3);sparkle(60,9,3,1)
 print('Garden Coil')
 start('131122 562daa e5ff64 f9f2df f9356b')
 ball(36,44,33,1);ball(36,44,31,0)
 for(let i=0;i<10;i++)wire(1,[35,42,35+round(30*cos(PI*i/5)),42+round(30*sin(PI*i/5))])
 ball(36,39,23,2);oval(32,35,18,17,3);box(17,42,39,16,2);box(24,57,25,14,3)
 for(let x of [26,46]){ball(x,43,8,0);ball(x,43,5,4);wire(0,[23+x-26,40,x+3,46],1);wire(0,[x-3,46,x+3,40],1)}
 poly(0,[36,49,32,56,41,56]);for(let x=27;x<49;x+=5)box(x,62,2,9,0)
 sparkle(12,19,3,3);sparkle(58,70,4,2)
 print('No Extra Lives')
 start('e3f9cc 163039 069596 f6d153 7bbc62 f0505b')
 for(let x=3;x<72;x+=7)box(x,8,1,80,3)
 oval(36,83,29,5,1)
 wire(1,[36,61,36,18],9);wire(2,[36,61,36,18],7)
 wire(1,[35,45,53,45,57,41,57,31],6);wire(4,[35,45,53,45,57,41,57,31],4)
 wire(1,[34,35,18,35,14,31,14,21],6);wire(2,[34,35,18,35,14,31,14,21],4)
 wire(4,[33,57,33,17],1)
 for(let j=19;j<51;j+=7)for(let x=31;x<45;x+=7)wire(0,[x-1,j-1,x+1,j+1])
 poly(1,[14,54,58,54,51,84,21,84]);box(12,53,48,9,1);box(14,55,44,5,5);poly(5,[18,62,54,62,49,81,23,81])
 for(let i=0;i<4;i++)poly(3,[20+i*8,66,28+i*8,66,24+i*8,75])
 ball(53,23,4,5);ball(61,23,4,5);ball(57,17,4,5);ball(57,23,3,3)
 print('Kitchen Prickles')
 start('161326 642786 f43c35 ff7c34 ffe995')
 ramp(0,77,0,1,2,3);ball(37,38,24,4)
 for(let i=0;i<65;i++)ball(22+rand(30),rand(24),5+rand(7),i%4===0?1:0)
 for(let i=0;i<36;i++)box(rand(55)+10,rand(33)+6,1,rand(4)+1,i%2?3:2)
 poly(0,[-4,78,22,51,31,37,43,37,51,49,78,72,78,96,-4,96])
 poly(2,[0,79,26,49,31,37,44,37,53,55,43,45,50,68,37,47,21,78,29,50])
 wire(4,[35,43,40,39,48,52]);wire(3,[39,37,32,50,30,62,19,82],1)
 for(let i=0;i<18;i++)box(rand(65),rand(15)+81,rand(14)+1,1,rand(3)+1)
 print('Caldera')
 start('f574ab 21182e 7b51cf 89dfcd ffec82 fff5e4')
 for(let i=0;i<5;i++)wire(i%2?2:3,[0,95-i*9,71,57-i*9],3)
 box(32,59,9,30,1);box(34,60,5,27,4)
 for(let i=0;i<3;i++){
  let x=36-i,y=27-i
  ball(x,y,22-i,1+i);box(x-22+i,y,45-i*2,39-i,1+i)
 }
 box(14,30,41,17,4);box(14,47,41,16,0);box(32,63,9,7,1);box(34,63,5,9,4)
 for(let x=16;x<52;x+=9){box(x,59,5,(x%7)+5,0);ball(x+2,64+(x%7),2,0)}
 for(let x of [25,42]){oval(x,40,3,5,1);dot(x,38,5)}
 wire(1,[30,44,33,47,35,47,38,44]);wire(5,[20,25,21,20,26,15],1)
 for(let [x,y] of [[57,10],[10,32],[24,79]])sparkle(x,y,3,5)
 print('Sidewalk Melt')
 start('01236f 1887f2 2bead4 fff9d3 ffa071')
 ball(46,31,21,4)
 for(let i=0;i<6;i++){
  const x=i*14-17,y=70+i%2*6
  ball(x,y,16,3);ball(x,y+4,16,1);ball(x,y+10,16,0)
 }
 ball(26,56,29,3);ball(25,60,29,2);ball(23,64,28,1);ball(24,67,27,0)
 ball(34,58,17,3);ball(36,60,17,2);ball(38,64,17,1)
 for(let i=0;i<45;i++){let t=PI*(rand(64)/64-.1);ball(28+27*cos(t),54-26*sin(t),rand(4)+1,3)}
 for(let i=0;i<6;i++)wire(i%2?1:3,[0,79+i*4,24,66+i*5,49,77+i*4,71,69+i*5],1)
 sparkle(11,14,3,3)
 print('Salt Spray')
 start('fcf1d8 183b2b 0b9767 fe7359 e9c44f')
 box(6,7,60,81,1);box(8,9,56,77,2)
 for(let x=8;x<64;x+=7)for(let y=9;y<86;y+=7)dot(x,y,0)
 ball(35,51,25,1);ball(35,49,24,3);ball(35,47,23,1)
 ball(39,40,14,0);ball(39,36,5,1);ball(39,44,6,1);ball(39,36,2,0);ball(39,44,3,0)
 wire(2,[18,41,16,47,18,55,23,60],1)
 sparkle(15,23,5,4);sparkle(56,69,4,0);sparkle(50,14,2,4)
 print('Eight on Felt')
 start('110f28 4a32d2 d742c5 ff9051 ffe1be')
 ramp(0,95,1,1,2,3,4);dust(90,4)
 // A roll of piano keys folding through the sky.
 for(let i=0;i<14;i++){
  let x=round(19+14*sin(i*.45)),y=7+6*i
  box(x,y,32,8,0);box(x+1,y+1,30,5,4)
  if(![2,6,9,13].includes(i))box(x-1,y-2,19,4,0)
 }
 sparkle(59,56,4,4);sparkle(9,16,3,4);sparkle(12,75,4,0)
 print('Glissando')
 start('ff512b 151522 f1ff6c fffce6 80524b')
 for(let y=0;y<96;y+=8)for(let x=0;x<72;x+=8)if((x+y)%16)box(x,y,8,8,4)
 oval(36,49,32,43,1);oval(36,49,30,41,0)
 poly(1,[9,29,37,20,45,50,65,59,67,75,8,75])
 poly(3,[11,31,35,23,43,53,60,59,64,67,10,67])
 box(10,69,55,4,3);poly(2,[12,34,30,28,37,55,16,63,11,59])
 for(let i=0;i<5;i++)wire(1,[31+i*2,33+i*5,38+i*2,31+i*5],1)
 ball(22,45,7,1);sparkle(22,45,4,3)
 wire(1,[11,64,37,63,51,57]);sparkle(48,24,4,2)
 print('High Top Heat')
}
