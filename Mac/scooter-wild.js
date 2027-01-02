// Tiny emblems for opposite sides of the post and the two ends of the footboard.
const scooterWild=[
 ['Tusk Club','walrus','124368 962e46 da824c ffc483'],
 ['Pink Lagoon','flamingo','094e43 ff6034 ffb32c ff97bf'],
 ['Thorn Patrol','hedgehog','ffb84b 593664 67345a fff1c2'],
 ['Big Bill','toucan','ff794a 165b49 ffd02c 20213a'],
 ['River Horse','hippo','48307a fbd056 ee8ecd a6aeff'],
 ['Wool Roll','sheep','3c9361 323141 ffb427 fff9dd'],
 ['Sea Unicorn','narwhal','35347e ff7cc3 fff495 84eaff'],
 ['Gecko Feet','lizard','12213a 9b59ef ff723b c7f54b'],
 ['Waffle Iron','waffle','751e45 562138 c36427 ffcb55'],
 ['Wasabi Dash','maki','93e8c0 146b52 ff6650 182137'],
 ['Olive Dive','olive','ffcec3 294725 e93636 799429'],
 ['Salt Knot','pretzel','152f74 842d45 fff3d4 f6973c'],
 ['Dragon Fruit','pitaya','341136 5ac769 fc278b fff5db'],
 ['Bao Bounce','bao','d23240 521b3f f9a149 fff4d4'],
 ['Gold Nibs','corn','1b4846 a0d649 51b776 ffce23']
].map(([name,slug,inks])=>{
 const [frame,grip,trim,accent]=inks.split(' ').map(v=>'#'+v)
 return {name,pattern:'wild-'+slug,frame,grip,trim,accent}
})

function paintWild(c,s,part){
 const {frame:f,grip:g,trim:t,accent:a}=s,k='#1c172b',w='#fff8e8'
 const id=s.pattern.slice(5)
 const path=(v,d)=>{c.fillStyle=v;c.fill(new Path2D(d))}
 const pen=(v,n,d)=>{c.strokeStyle=v;c.lineWidth=n;c.stroke(new Path2D(d))}
 const dot=(v,x,y,r,h=r,z=0)=>{c.fillStyle=v;c.beginPath();c.ellipse(x,y,r,h,z,0,2*Math.PI);c.fill()}
 const at=(x,y,r,fn)=>{c.save();c.translate(x,y);c.scale(r,r);fn();c.restore()}
 const pair=fn=>{for(const i of [-1,1])fn(i)}
 function badge(){
  switch(id){
   case 'walrus':
    dot(t,0,-6,34,26)
    pair(i=>{dot(k,i*17,-12,4);at(i*13,12,1,()=>path(w,'M-6 0H6L0 24Z'));dot(a,i*11,6,15,11)})
    dot(k,0,-1,8,5);break
   case 'flamingo':
    dot(a,-17,16,24,13,-.18)
    pen(a,11,'M-8 15C37 9 -8 -19 16 -21')
    dot(a,18,-20,13);dot(k,19,-23,3)
    path(t,'M26 -25Q49 -24 38 -3L24 -12Z');path(k,'M33 -15L41 -15L38 -3L30 -8Z');break
   case 'hedgehog':
    path(t,'M-45 18L-34 4L-44 -4L-27 -9L-34 -23L-14 -19L-9 -34L3 -22L17 -30L22 -12L31 -14L28 21H-34Z')
    path(a,'M-24 20Q-10 -30 15 -10L43 11Q33 25 -24 20');dot(k,43,11,5);dot(k,15,1,4);break
   case 'toucan':
    path(a,'M-38 32Q-44 -42 2 -30L8 28Z');dot(w,-12,-7,17,20);dot(k,-14,-12,5)
    path(t,'M0 -30Q53 -32 46 7L1 0Z');path(a,'M30 -24Q49 -16 46 7L31 5Z');break
   case 'hippo':
    pair(i=>dot(a,i*26,-22,10));dot(a,0,0,32,29);dot(t,0,12,38,17)
    pair(i=>{dot(k,15*i,-12,4);dot(g,23*i,10,5);dot(w,i*11,26,5,8)});break
   case 'sheep':
    for(let j=0;j<9;j++)dot(a,23*Math.cos(j*.698),19*Math.sin(j*.698),15)
    dot(g,0,2,18,22);pair(i=>{dot(g,i*20,-9,11,6,i*-.4);dot(w,i*8,0,3)})
    dot(t,0,26,6);break
   case 'narwhal':
    path(a,'M-56 -14Q-30 4 -20 -10Q24 -43 32 6Q17 38 -32 12L-55 21L-44 4Z')
    path(t,'M18 -15L59 -32L27 -4Z');dot(k,13,-4,4);dot(w,5,12,14,5);break
   case 'lizard':
    pen(a,11,'M-8 -4Q-40 26 -47 -1T-30 -12')
    pair(i=>{for(const x of [-9,17]){at(x,0,1,()=>pen(a,7,'M0 0L-6 '+i*19+'L6 '+i*26));dot(t,x+6,26*i,6)}})
    dot(a,0,0,26,13);dot(a,32,0,18,16);pair(i=>dot(k,34,i*9,4));break
   case 'waffle':
    dot(a,0,0,34)
    for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)if(x*x+y*y<7){c.fillStyle=t;c.fillRect(11*x-4,11*y-4,8,8)}
    path(w,'M-7 -5L11 -14L19 3L1 11Z');break
   case 'maki':
    dot(a,0,0,36,34);dot(w,0,0,28,26);dot(t,-7,-5,13);dot(g,10,6,8,14,.37);break
   case 'olive':
    pen(g,4,'M-41 30L42 -32');dot(a,0,0,36,23,-.58);dot(t,17,-12,11,14,-.63);dot(w,-20,4,8,3,-.73);break
   case 'pretzel':
    pen(a,13,'M24 22C-32 8 -11 -44 15 -22C81 37 -80 37 -15 -22C10 -44 31 8 -24 22')
    for(const x of [-25,-10,10,25])dot(t,x,Math.abs(x)>15?-9:21,3);break
   case 'pitaya':
    path(g,'M-48 14L-34 -3L-44 -20L-15 -16L0 -36L18 -18L44 -25L34 -4L47 16Z')
    dot(t,0,2,38,31);dot(a,0,2,29,23)
    for(let j=-2;j<=2;j++)pair(i=>dot(k,j*10,i*(j%2?13:6)+2,2.8,4,.5));break
   case 'bao':
    path(a,'M-36 12Q-35 -7 -12 -21L-16 -30L0 -26L14 -32L11 -19Q66 30 0 30Q-35 30 -36 12')
    pair(i=>{dot(t,i*8,-13,3,8,i*-.5);dot(g,i*13,6,4,6)});pen(g,3,'M-5 12Q0 18 5 12');break
   case 'corn':
    dot(a,0,-4,46,19)
    for(let x=-30;x<=30;x+=12)dot('#ef8523',x,-4,2,15)
    path(t,'M-46 -24Q-28 9 29 20Q-29 34 -46 -24');path(g,'M-47 -20Q-42 27 8 29Q-15 9 -47 -20')
  }
 }
 function rail(x,y,r){
  at(x,y,r,()=>{
   switch(id){
    case 'walrus':case 'narwhal':case 'hedgehog':path(a,'M-11 -11L0 12L11 -11Z');break
    case 'lizard':case 'flamingo':case 'corn':dot(a,-6,0,5,12,.47);dot(t,7,0,4,10,.47);break
    case 'waffle':case 'toucan':case 'pretzel':path(a,'M-13 0L0 -13L13 0L0 13Z');dot(t,0,0,5);break
    default:dot(a,0,0,12);dot(t,0,0,6)
   }
  })
 }
 c.save();c.lineCap='round';c.lineJoin='round';c.fillStyle=f;c.fillRect(0,0,360,part==='deck'?90:part==='edge'?30:108)
 if(part==='edge'){
  for(let x=15;x<360;x+=30)rail(x,15,1)
 }else if(part==='deck'){
  for(const x of [51,309])at(x,45,.79,badge)
  at(180,45,1.12,badge)
  for(const x of [108,252])for(const y of [19,45,71])rail(x,y,.7)
 }else{
  for(const y of [27,81]){
   for(const x of [47,180,313])at(x,y,.69,badge)
   for(const x of [101,126,234,259])rail(x,y,.78)
  }
 }
 c.restore()
}
