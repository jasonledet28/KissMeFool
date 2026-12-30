// Pocket-sized Laces figures. Each mould is shared between the cabinet and
// the turntable. The shelf number may change, so keep saved IDs independent.
;(()=>{
 const items=[],moulds=new Map()
 const ink='#292329',cream='#fff1cf',milk='#fff8e8',snow='#fffdf4',black='#19181d',blush='#f0917b',
  blue='#528bbc',navy='#294565',sky='#9fd1de',red='#dd5036',ruby='#b3363f',pink='#ef8192',peach='#edb278',
  teal='#368977',mint='#83c8aa',gold='#ffc23c',ochre='#d38a39',leaf='#7fa64e',lime='#bdd679',
  brown='#835038',tan='#bd8761',lav='#b3a1cb',purple='#73508a',gray='#8a9499',stone='#c2c5b4',orange='#ee8039'
 const sides=[-1,1],pi=Math.PI
 let series
 function sculpt(id,name,detail,draw,castId){
  items.push({id,name,detail,series,...(castId?{castId}:{})})
  moulds.set(id,draw)
 }
 // Compact indexed geometry with four discrete ink shades. Light is baked
 // into the mould so a toy stays legible in the unlit arcade room.
 const swatches=new Map()
 function palette(c){
  if(!swatches.has(c)){
   const n=parseInt(c.slice(1),16)
   swatches.set(c,[.67,.81,.92,1].map(light=>[n>>16,n>>8&255,n&255].map(v=>Math.round(v*light))))
  }
  return swatches.get(c)
 }
 function make(T,item){
  const recipe=moulds.get(item.id)
  if(!recipe)throw Error('Unknown collectible '+item.id)
  const pos=[],rgb=[],index=[]
  // Local axes X right, Y up, Z toward the front. Radians about Z then X then Y.
  function part(geo,c,x,y,z,rz=0,rx=0,ry=0){
   const v=geo.attributes.position.array,idx=geo.index?.array
   const a=Math.cos(rz),b=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx),g=Math.cos(ry),h=Math.sin(ry)
   const p=new Float32Array(v.length)
   for(let i=0;i<v.length;i+=3){
    const u=v[i]*a-v[i+1]*b,l=v[i]*b+v[i+1]*a,d=l*f+v[i+2]*e
    p[i]=x+u*g+d*h;p[i+1]=y+l*e-v[i+2]*f;p[i+2]=z-u*h+d*g
   }
   const lookup=new Uint16Array(v.length/3*4),colors=palette(c)
   function vertex(i,t){
    const k=i*4+t
    if(!lookup[k]){
     lookup[k]=pos.length/3+1
     pos.push(p[3*i],p[3*i+1],p[3*i+2]);rgb.push(...colors[t])
    }
    index.push(lookup[k]-1)
   }
   for(let j=0;j<(idx?.length||p.length/3);j+=3){
    const i=(idx?idx[j]:j)*3,k=(idx?idx[j+1]:j+1)*3,l=(idx?idx[j+2]:j+2)*3
    const ax=p[k]-p[i],ay=p[k+1]-p[i+1],az=p[k+2]-p[i+2]
    const bx=p[l]-p[i],by=p[l+1]-p[i+1],bz=p[l+2]-p[i+2]
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
    const n=Math.sqrt(nx*nx+ny*ny+nz*nz)
    if(n<1e-6)continue
    const light=(-.45*nx+.7*ny+.52*nz)/n,t=light<-.55?0:light<-.1?1:light<.34?2:3
    vertex(i/3,t);vertex(k/3,t);vertex(l/3,t)
   }
  }
  // Dimensions are diameters for blocks and radii for round parts.
  function block(c,x,y,z,w,h,d,r=0,rz=0,rx=0,ry=0){
   r=Math.min(r,w*.495,h*.495,d*.495)
   const n=r>6?5:r?3:1,geo=new T.BoxGeometry(w,h,d,n,n,n)
   if(r){
    const p=geo.attributes.position.array
    const core=(v,size)=>Math.sign(v)*Math.min(size*.5-r,Math.abs(v))
    // Put the two inner-most rings precisely at the tangent of each fillet.
    for(let i=0;i<p.length;i+=3){
     let x=p[i],y=p[i+1],z=p[i+2]
     function ring(v,size){
      const k=Math.round(n*(.5-Math.abs(v)/size))
      return Math.sign(v)*(size*.5-r*k/((n-1)*.5))
     }
     x=ring(x,w);y=ring(y,h);z=ring(z,d)
     const u=core(x,w),v=core(y,h),m=core(z,d)
     const s=r/Math.hypot(x-u,y-v,z-m)
     p[i]=u+(x-u)*s;p[i+1]=v+(y-v)*s;p[i+2]=m+(z-m)*s
    }
   }
   part(geo,c,x,y,z,rz,rx,ry)
  }
  function ball(c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0){
   const n=Math.max(w,h,d)>17?16:Math.max(w,h,d)>6?10:8
   part(new T.SphereGeometry(1,n,n/2).scale(w,h,d),c,x,y,z,rz,rx,ry)
  }
  function tub(c,x,y,z,top,bottom,height,rz=0,rx=0,ry=0){
   part(new T.CylinderGeometry(top,bottom,height,Math.max(top,bottom)>10?20:10),c,x,y,z,rz,rx,ry)
  }
  function band(c,x,y,z,r,t,rz=0,rx=0,ry=0,arc=2*pi){
   part(new T.TorusGeometry(r,t,6,r>12?24:14,arc),c,x,y,z,rz,rx,ry)
  }
  function rod(c,a,b,r){
   const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   const geo=new T.CylinderGeometry(r,r,axis.length(),7)
   geo.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())))
   part(geo,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
  }
  function star(c,x,y,z,r,angle=0,points=5){
   const path=new T.Shape()
   for(let i=0;i<points*2;i++){
    const a=pi*i/points+angle,d=i%2?r*.51:r
    path[i?'lineTo':'moveTo'](-d*Math.sin(a),d*Math.cos(a))
   }
   path.closePath()
   part(new T.ExtrudeGeometry(path,{depth:r*.25,bevelEnabled:false}),c,x,y,z)
  }
  function eyes(y=56,z=24,spread=14,r=4.5,cheeks=true){
   for(const s of sides){
    const x=s*spread
    ball(black,x,y,z,r,r*1.06,r*.58)
    ball(snow,x-r*.24,y+r*.32,z+r*.51,r*.22)
    if(cheeks)ball(blush,x+s*4.2,y-r*1.5,z-1,2.5,1.45,1.5)
   }
  }
  function glasses(y=56,z=26,spread=14,r=9,c=ink){
   for(const s of sides){
    band(c,spread*s,y,z,r,1.25)
    rod(c,[s*(spread+r),y+2,z],[31*s,y+3,-4],1.15)
   }
   rod(c,[-spread+r,y+1,z],[spread-r,y+1,z],1.25)
  }
  function flower(x,y,z,c=milk,r=6){
   for(let i=0;i<5;i++){
    const a=i*pi*.4
    ball(c,x+Math.sin(a)*r*.64,y+Math.cos(a)*r*.64,z,r*.45,r*.5,r*.32,-a)
   }
   ball(gold,x,y,z+r*.28,r*.42,r*.42,r*.27)
  }
  function feet(c=milk){
   for(const s of sides){
    block(ink,s*9,10,0,9,11,11,2)
    block(ink,s*9,1.55,2,16,3,22,1.35)
    block(c,s*9,6,2,15,8,21,3.9)
    block(cream,s*9,4.8,9,15.3,5.2,8,2.4)
    for(const y of [7.7,9.8])block(c===milk?tan:milk,s*9,y,y===7.7?6.8:4.4,8,1.5,1.5,.7,.08*s)
   }
  }
  function outfit(c,hand=cream,shoe=milk,shorts=ink){
   feet(shoe)
   block(shorts,0,14,0,28,8,20,3)
   tub(c,0,26,0,11,16,20)
   tub(c,0,16.5,0,16.5,16.5,2)
   for(const s of sides){
    rod(hand,[s*15,27,0],[s*19,19,4],3.15)
    tub(c,s*15,28,0,4.2,5.65,10,.45*s)
    ball(hand,s*19,18,4,4.6,4.8,4.7)
    ball(hand,s*17.3,19,7.2,2.1)
   }
  }
  function head(c=milk){block(c,0,58,0,65,50,49,17)}
  function cap(c,visor=c,y=75,mark=cream){
   ball(c,0,y+2,0,35,18,27)
   block(c,0,y-1,0,68,7,52,3.4)
   ball(visor,0,y-3,22,32,2.5,14)
   ball(visor,0,y+16,0,3.4,2.4,3.4)
   if(mark)star(mark,0,y+4,25,5)
  }
  function crown(y=78,x=0){
   tub(gold,x,y+3,0,15,12,8)
   for(let i=0;i<5;i++){
    const a=i*pi*.4,u=x+Math.sin(a)*12,z=Math.cos(a)*12
    tub(gold,u,y+10,z,1,6,10);ball(gold,u,y+15,z,2)
   }
   ball(ruby,x,y+5,14,2.8,3,1.45)
  }
  function beanie(c){
   ball(c,0,76,0,35,18,27)
   block(c,0,73,0,69,11,54,5)
   for(let x=-21;x<=21;x+=6)block(c,x,73,27,.85,9,1,.41)
   block(milk,14,72,27.8,10,9,1.5,.7);star(ink,14,72,28.5,4)
  }
  function bird(c,wing,bill=gold){
   for(const s of sides){
    block(ochre,s*9,6,0,4,11,5,1)
    ball(bill,s*9,3,3,8,3,10,.04*s)
    ball(wing,s*16,18,-16,6,5,12,0,.48,s*.22)
   }
   ball(c,0,23,0,21,18,18)
   for(const s of sides){
    ball(wing,s*19,25,0,7,11,13,-s*.3,.35)
    ball(wing,s*17,20,-5,8,9,12,0,.45)
   }
  }
  function bill(y=50,z=24,c=gold,w=7){
   ball(ochre,0,y-2,z+2,w*.86,3,5)
   tub(c,0,y+1,z+3,0,w,10,0,pi/2)
  }
  function mouse(c,ear=cream){
   outfit(c,ink,c)
   const tail=[[-9,15,-7],[-19,12,-20],[-30,17,-21],[-32,24,-15],[-36,26,-9]]
   for(let i=1;i<tail.length;i++){rod(ink,tail[i-1],tail[i],1.65);ball(ink,...tail[i],1.65)}
   for(const s of sides){
    ball(ear,s*27,75,-3,14.8,15,8)
    ball(peach,s*27,75,1,10.8,11,5)
   }
   head(ear);eyes(56,24,13,4.2,false)
   ball(ear,0,49,23,11,7,6);ball(ink,0,50,28,3.6,3,2.4)
  }
  function curls(c=ink){
   ball(c,0,71,-7,35,20,26)
   for(let i=-2;i<=2;i++){
    const h=i%2?0:3
    ball(c,i*13,76+h,13,10,11,11)
    ball(c,i*12,83-h,1,11,11,10)
   }
  }
  function basketball(x,y,z,r=9){
   ball(orange,x,y,z,r)
   for(const a of [-.65,.65])band(ink,x,y,z,r,.52,0,0,a)
   band(ink,x,y,z,r,.52,0,pi/2)
  }
  recipe({block,ball,tub,band,rod,star,eyes,glasses,flower,feet,outfit,head,cap,crown,beanie,bird,bill,mouse,curls,basketball})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  geometry.setIndex(index)
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  const scale=.99/Math.max(max.y-min.y,max.x-min.x,max.z-min.z)
  geometry.translate(-(max.x+min.x)/2,-min.y,-(max.z+min.z)/2)
  geometry.scale(scale,scale,scale)
  const toy=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
  toy.name=item.name;toy.userData.collectibleId=item.id
  return toy
 }

 series='Block Party'
 sculpt('broccoli','Broccoli','A fresh crown of florets and a tiny green pocket.',({outfit,block,ball,eyes,rod})=>{
  outfit(milk)
  block(lime,0,56,0,42,49,38,14)
  for(const s of sides)rod(lime,[0,56,0],[s*24,76,1],8)
  for(const [x,y,z,r] of [[-23,75,-2,15],[24,75,-3,16],[-9,81,-7,16],[10,82,-5,17],[-9,76,11,12],[6,80,10,15]]){
   ball(leaf,x,y,z,r);ball(leaf,x+4,y+6,z,r*.76);ball(leaf,x-7,y+3,z,r*.63)
  }
  eyes(52,18.7,10,3.8,false);block(leaf,0,24,13.7,10,7,2,1)
 },'r27')
 sculpt('graffiti-kid','Graffiti Kid','Crown patch, red watch cap and a can of taxi yellow.',({outfit,head,eyes,beanie,tub,block,ball})=>{
  outfit(teal,cream,red);ball(teal,0,31,-10,19,12,13)
  head();block(ink,0,64,-6,67,42,41,14);block(ink,0,69,17,57,8,17,4,-.06)
  eyes();beanie(red)
  tub(gold,-20,21,11,5.1,5.1,15);tub(teal,-20,29,11,3,5.1,3);tub(ink,-20,31.5,11,2,2,2)
  tub(red,-20,16,11,5.3,5.3,3)
 },'artist')
 sculpt('owl','Owl','Sage ear tufts and a honey-colored beak.',({bird,head,tub,ball,eyes,bill})=>{
  bird(cream,mint);head(cream)
  for(const s of sides){
   tub(mint,s*23,81,0,.6,12,26,-s*.38)
   ball(snow,s*13,56,23,13.6,14,4.5)
  }
  eyes(56,27,13,5,false);bill(49,26)
 },'b11')
 sculpt('square-chick','Square Chick','Box-shaped fluff with a pair of apricot wings.',({bird,block,eyes,bill})=>{
  bird(milk,peach);block(milk,0,58,0,62,57,49,9);eyes(57,24.5,14,4,false);bill(51)
 },'b10')
 sculpt('tall-antenna','Tall Antenna','Tuned to the chatter on every fire escape.',({bird,block,eyes,bill,rod,ball})=>{
  bird(cream,sky);block(cream,0,54,0,52,54,43,18)
  for(const s of sides){rod(ink,[s*9,75,0],[s*19,96,1],1.9);ball(ink,s*19,96,1,4.3)}
  eyes(54,21,12,4,false);bill(47,21)
 },'b9')
 sculpt('ghost','Ghost','A hand-me-down sheet, a mint patch and a little gold crown.',({feet,block,tub,ball,eyes,crown})=>{
  feet();block(milk,0,56,0,60,59,46,20);tub(milk,0,29,0,25,33,25)
  for(let i=0;i<11;i++)ball(milk,Math.sin(i*.57)*24,18+(i%3),Math.cos(i*.57)*24,9,7,9)
  eyes(56,23,13,4.4,false);crown(82,-7)
  block(mint,13,26,27,9,9,4,1,-.28,0,.34)
 },'ghost')
 sculpt('royal-pigeon','Pigeon','The crowned guide with a double stripe of iridescent ink.',({bird,head,eyes,crown,bill,tub,block})=>{
  bird(cream,navy,orange);tub(teal,0,33,0,22,19,6);tub(lav,0,38,0,23,23,5)
  head(cream);eyes(56,24,14,4,true);bill(49,24,orange,8);crown(81)
  for(const s of sides)for(const h of [19,25])block(stone,s*20,h,9,10,2,4,.85,.32*s)
 },'b0')
 sculpt('rat-king','Rat King','Big pink ears, a blue bowling shirt and a crooked crown.',({mouse,crown,ball,rod})=>{
  mouse(blue,brown);crown(80,4)
  for(const s of sides){
   ball(blush,s*28,75,4,10,10,4)
   for(let i=-1;i<=1;i++)rod(ink,[s*6,48+i,27],[s*34,48+i*5,24],.67)
   for(const h of [20,26])rod(milk,[s*6,h,14],[s*5,h+3,13],.84)
  }
 },'king')
 sculpt('mountain-guy','Mountain Guy','Two small clouds keep the snowy peak company.',({feet,tub,ball,eyes})=>{
  feet();tub(cream,0,50,0,2,40,80);tub(snow,0,81,0,.5,12,24)
  eyes(48,19,11,4,false)
  for(const s of sides)for(const i of [-1,0,1])ball(snow,s*20+i*5,68+s*4,i,6,i?4:7,6)
 },'mountain')
 sculpt('jo','Jo','Number 21 at the neighborhood court.',({outfit,head,curls,eyes,block,basketball})=>{
  outfit(gold,cream,navy);head();curls();eyes(54,24)
  block(gold,0,69,2,69,6,50,2.9)
  for(const y of [20,24,28])block(ink,-3,y,14.25,6,1.6,2)
  for(const [x,y,h] of [[-1,26,4],[-5,22,4],[4,24,9]])block(ink,x,y,14.25,1.6,h,2)
  basketball(22,20,13)
 },'hoops')
 series='Rooftop Flock'
 sculpt('fluff-ball','Fluff Ball','A downy puff with mint wing tips.',({bird,ball,eyes,bill})=>{
  bird(milk,mint);ball(milk,0,57,0,33,32,26)
  for(let i=0;i<13;i++)ball(milk,Math.cos(i*.483)*29,57+Math.sin(i*.483)*28,0,9,9,15)
  eyes(59,23,13,4,false);bill(51,25)
 },'b1')
 sculpt('cap-bird','Flock Cap Bird','A sunflower cap for bright days on the wire.',({bird,head,eyes,bill,cap})=>{
  bird(cream,sky);head();cap(gold,ochre,74,null);eyes(55,24,14,4,false);bill(47)
 },'b2')
 sculpt('stripe-block','Stripe Block','Two little sailor stripes under a square bill.',({bird,block,eyes,bill,tub})=>{
  bird(cream,orange);block(cream,0,56,0,64,52,49,11);eyes(57,24.5);bill(51)
  for(const h of [21,27])tub(navy,0,h,0,19,19,2)
 },'b3')
 sculpt('spike-crest','Spike Crest','Three snowy points and two sage wings.',({bird,block,eyes,bill,tub})=>{
  bird(cream,mint);block(cream,0,54,0,56,46,47,13);eyes(54,23,12,4,false);bill(47,23)
  for(let i=-1;i<=1;i++)tub(cream,i*17,80,0,.4,14,i?29:37,-i*.5)
 },'b4')
 sculpt('spotted-egg','Spotted Egg','Speckled denim-blue plumage.',({bird,ball,eyes,bill})=>{
  bird(milk,blue);ball(milk,0,56,0,31,38,28);eyes(57,25,13,4,false);bill(49,27)
  for(const s of sides)for(const h of [35,72])ball(sky,s*18,h,18,3,3,2.5)
  ball(sky,0,38,24,3)
 },'b5')
 sculpt('glasses-chick','Glasses Chick','Peach wings and enormous reading glasses.',({bird,head,eyes,glasses,bill})=>{
  bird(cream,peach);head();eyes(57,24,13,4,false);glasses(57,27,13,12);bill(48)
 },'b6')
 sculpt('toucan','Toucan','An extra-long mango beak.',({bird,block,eyes,bill,tub,ball})=>{
  bird(cream,gold);block(milk,0,61,0,49,50,41,18);tub(cream,0,37,0,14,12,17)
  eyes(61,19,11,4,false);ball(gold,0,51,30,10,8,20);ball(orange,0,49,45,7.5,7,7)
 },'b7')
 sculpt('flamingo','Flamingo','A long-legged lookout with slate wing tips.',({bird,block,eyes,bill,tub,ball})=>{
  bird(milk,gray);tub(cream,0,46,0,10,8,29);block(milk,0,68,0,48,40,39,14)
  eyes(69,19,11,4,false);bill(62,19,ochre);ball(ink,0,58,26,5,5,6)
 },'b12')
 sculpt('fan-crest','Fan Crest','A five-feather salute to the morning train.',({bird,head,eyes,bill,ball})=>{
  bird(milk,peach);head();eyes();bill()
  for(let i=-2;i<=2;i++)ball(i%2?orange:peach,i*11,87-i*i,-3,6,17,6,-i*.35)
 },'b17')
 sculpt('aviator','Aviator','Turquoise goggles and a leather flight helmet.',({bird,head,eyes,bill,ball,block,glasses})=>{
  bird(cream,gray);head()
  block(blue,0,73,-3,68,30,51,14);block(ink,0,59,0,68,7,48,3)
  for(const s of sides){ball(blue,s*32,54,0,6,13,13);ball(sky,s*13,57,25,11,11,3)}
  glasses(57,27,13,11);eyes(57,28,13,4,false);bill(47)
 },'b19')

 series='Odd Orbits'
 sculpt('robot','Robot','An old-school antenna and a lit-up faceplate.',({outfit,block,rod,ball})=>{
  outfit(teal,gray,navy);block(cream,0,58,0,67,49,46,7);block(ink,0,58,23,56,29,4,2)
  for(const s of sides){ball(milk,s*13,58,25,4,5,2);ball(gray,s*34,54,0,4,8,7)}
  rod(ink,[0,81,0],[0,92,0],1.4);ball(red,0,93,0,4)
  block(milk,0,25,14,15,7,3,1);for(const x of [-4,0,4])ball(x?red:gold,x,25,16,1.5)
 },'r7')
 sculpt('astronaut','Astronaut','A dark moon visor with a double glint.',({outfit,head,block,ball})=>{
  outfit(milk,gray,milk,stone);head();block(ink,0,57,11,56,41,36,17)
  block(gray,0,27,-14,26,22,14,3)
  for(const s of sides){ball(milk,s*11,55,29,3.8,3.8,1.7);ball(stone,s*32,56,0,5,10,9)}
  block(cream,-13,70,28,10,2,1,.5,.5);block(orange,0,24,14,11,7,2,1)
 },'r13')
 sculpt('star-head','Star Head','A five-point star with two lucky satellites.',({outfit,star,eyes,ball})=>{
  outfit(milk,cream,purple);ball(cream,0,57,0,26,24,21)
  star(cream,0,57,3,42);eyes(56,18,12,4,true)
  star(purple,0,24,14,6)
  for(const s of sides)star(gold,s*27,80,3,5,.2*s)
 },'r14')
 sculpt('alien','Alien','A pocket flying saucer with amber running lights.',({feet,ball,tub,rod,band})=>{
  feet(teal);ball(milk,0,29,0,15,16,13);ball(cream,0,64,0,31,29,26)
  for(const s of sides){
   ball(ink,s*13,62,22,5.5,9,3,-s*.55);ball(snow,s*13-1,65,24.5,1.3)
   rod(ink,[s*9,89,0],[s*16,100,0],1.3);ball(ink,s*16,100,0,3)
  }
  tub(teal,0,19,0,24,20,8);band(mint,0,22,0,23,2,0,pi/2)
  for(let i=0;i<10;i++)ball(gold,22*Math.sin(i*.628),18,22*Math.cos(i*.628),2)
 },'r18')
 sculpt('tv','TV','Rabbit ears and a coiled power cord.',({feet,block,eyes,ball,rod,star})=>{
  feet();block(cream,0,49,0,70,71,44,10);block(brown,0,56,22,58,41,4,2);block(milk,0,56,24,54,37,3,1.5)
  eyes(56,25,14,4,false);star(gold,0,27,22,6)
  for(const s of sides){rod(ink,[0,81,0],[s*12,97,0],1.2);ball(cream,s*12,97,0,3.3)}
  rod(ink,[24,39,-7],[42,32,0],1.7);block(ink,42,37,0,9,11,6,3)
  for(const x of [40,44])block(ink,x,44,0,2,6,3)
 },'r21')
 sculpt('one-eye','One Eye','Three little lashes and a second eye on the shirt.',({outfit,ball,rod})=>{
  outfit(milk);ball(cream,0,63,0,33,33,30);ball(ink,0,63,28,13,15,6)
  ball(snow,0,63,30,11.5,13,5);ball(ink,-3,63,34,6,9,2);ball(snow,-5,67,36,1.6)
  for(let i=-1;i<=1;i++)rod(ink,[i*8,92,0],[i*11,102,0],1.2)
  ball(orange,0,24,14,7,6,1.4);ball(snow,0,24,15,8,4,1.7);ball(blue,0,24,17,3)
 },'r24')
 sculpt('rain-cloud','Rain Cloud','A rain-heavy cloud wearing its first drop.',({outfit,ball,block,eyes,tub})=>{
  outfit(milk,cream,sky)
  block(sky,0,48,0,64,28,45,13);block(milk,0,63,0,63,26,45,12)
  for(const [x,y,r] of [[-24,55,15],[-15,67,15],[1,72,19],[19,64,16],[25,54,14]])ball(milk,x,y,-1,r,r,r)
  eyes(51,22,13,4,false);ball(sky,0,22,15,4);tub(sky,1,26,15,0,4,7,-.4)
 },'r25')
 sculpt('planet-head','Planet Head','A golden ring tilted just past the ears.',({outfit,ball,band,eyes,star})=>{
  outfit(milk);ball(cream,0,62,0,30);eyes(61,26,12,4,false)
  band(gold,0,54,0,40,2.8,0,pi/2+.29,-.7);star(ink,0,24,14,6)
 },'r29')
 sculpt('house-head','House Head','A pair of windows and a chimney puff.',({outfit,block,ball})=>{
  outfit(cream);block(cream,0,55,0,53,46,40,4)
  for(const s of sides){
   block(red,s*15,82,0,42,6,48,2,-s*.66);block(ink,s*12,55,20,12,15,3,1.5)
   for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)block(cream,s*12+i*2.6,55+j*3.2,22,4,5,2)
  }
  block(brown,19,81,-5,7,19,9,1);ball(stone,20,96,-5,4);ball(stone,25,101,-5,5)
 },'r30')
 sculpt('high-five','High Five','A wave you can fit in your pocket.',({outfit,block,eyes,ball})=>{
  outfit(cream);block(milk,0,51,0,49,41,30,11)
  for(let i=0;i<4;i++)block(milk,-18+i*12,75,0,11.5,[28,37,42,31][i],18,5.6,.15-i*.1)
  ball(milk,-25,55,1,8,19,10,.7);eyes(51,15,11,3.7)
 },'r31')

 series='On the Stoop'
 sculpt('rabbit','Rabbit','One ear up, one ear flopped.',({outfit,head,eyes,ball,star})=>{
  outfit(milk,cream,red);head();eyes();star(red,0,24,14,6)
  ball(milk,-13,91,0,7,19,7,.15);ball(blush,-13,92,5,4,14,3,.15)
  ball(milk,13,87,0,8,12,7,-.4);ball(milk,22,88,4,7,11,7,.55);ball(ink,0,50,25,3,2,2)
  ball(milk,0,17,-14,6)
 },'r0')
 sculpt('stoop-cat','Stoop Cat','A tomato-red kerchief and six fine whiskers.',({outfit,head,eyes,tub,ball,rod})=>{
  outfit(milk);head();eyes();ball(ink,0,51,25,3,2,1.75)
  tub(red,0,31,0,18,15,6);tub(red,0,26,14,0,6,10,pi)
  for(const s of sides){
   tub(cream,s*23,80,1,0,12,29,-s*.38);tub(blush,s*23,81,5,0,9,18,-s*.38)
   for(let j=-1;j<=1;j++)rod(ink,[s*9,49+j,24],[s*37,49+5*j,22],.65)
  }
 },'r3')
 sculpt('dog','Dog','Soft black ears and a checked shirt tied at the waist.',({outfit,head,eyes,ball,tub,block})=>{
  outfit(milk,cream,blue,blue);head()
  for(const s of sides)ball(ink,s*33,60,3,8,23,14,-s*.2)
  ball(ink,-13,56,24,10,12,3);eyes(56,26,13,4,false)
  ball(cream,0,47,24,11,7,6);ball(ink,0,50,30,5,3.5,2)
  tub(gold,0,17,0,16,18,6);for(const x of [-6,0,6])block(brown,x,17,16,2,6,3)
 },'r10')
 sculpt('mushroom','Mushroom','A scarlet umbrella with white spots all around.',({outfit,head,eyes,ball,tub})=>{
  outfit(milk,cream,teal);head();eyes(53,24)
  ball(red,0,71,0,38,22,32);tub(red,0,70,0,37,39,5)
  for(let i=0;i<9;i++){const a=i*2.4;ball(milk,Math.sin(a)*(i%2?22:33),i%2?87:77,Math.cos(a)*(i%2?19:28),5,4,5)}
 },'r11')
 sculpt('duck','Duck','Three stray feathers and a golden bill.',({outfit,head,eyes,ball,rod})=>{
  outfit(sky,cream,gold);head();eyes();ball(ochre,0,47,26,12,3,8);ball(gold,0,49,26,13,3,9)
  for(let i=-1;i<=1;i++)rod(ink,[i*5,80,0],[i*8,91,0],1.1)
 },'r12')
 sculpt('bear','Bear','A crooked sleep mask for the longest nap.',({outfit,head,eyes,block,ball,star})=>{
  outfit(milk,cream,teal);head()
  for(const s of sides){ball(cream,s*22,78,0,11);ball(peach,s*22,79,5,7)}
  eyes();ball(milk,0,48,24,10,7,4);ball(ink,0,50,28,4,3,2)
  block(milk,0,67,25,69,13,5,2,-.47);star(gold,13,61,28,6)
 },'r19')
 sculpt('fish-head','Fish Head','Sunset fins and two floating bubbles.',({outfit,head,eyes,tub,ball})=>{
  outfit(milk,cream,blue);head();eyes()
  tub(gold,0,85,0,.3,12,17,-.28)
  for(const s of sides)ball(orange,-34,57+s*6,0,13,6,7,-s*.6)
  ball(sky,30,74,7,5);ball(sky,33,83,5,4)
 },'r26')
 sculpt('horned-monster','Horned Monster','Two striped horns and a very small pair of fangs.',({outfit,head,eyes,tub,block})=>{
  outfit(ink,cream,gold);head();eyes()
  for(const s of sides){
   tub(stone,s*27,82,0,.5,10,26,-s*.5);tub(brown,s*26,80,0,6,7,4,-s*.5)
   tub(snow,s*6,44,24,0,3,7,pi)
   block(gold,s*3,24,14,3,9,2,1,.45)
  }
 },'r28')
 sculpt('dinosaur','Dinosaur','Two lime spikes and bright orange sleeves.',({outfit,head,eyes,tub,ball})=>{
  outfit(orange,cream,blue);head();eyes()
  for(const s of sides)tub(leaf,s*12,85,0,.3,8,17,-s*.31)
  ball(mint,0,46,24,11,5,5)
  for(const s of sides)ball(ink,s*4,47,29,1.3)
  tub(mint,0,21,-23,0,11,26,0,-1.3)
 },'r32')
 sculpt('flower-face','Flower Face','A full halo of buttercup petals.',({outfit,ball,eyes,flower})=>{
  outfit(teal);for(let i=0;i<11;i++)ball(cream,Math.sin(i*.571)*32,59+Math.cos(i*.571)*30,0,10,11,9)
  ball(gold,0,59,4,28,26,21);eyes(58,22,11,4);flower(0,24,14,milk,5)
 },'r23')

 series='Mouse House'
 sculpt('overalls-mouse','Overalls Mouse','Copper buttons on a pair of work overalls.',({mouse,block,ball})=>{
  mouse(blue)
  for(const s of sides){block(navy,s*7,28,12,4,12,3,1);ball(gold,s*7,25,14,2)}
  block(sky,0,20,15,9,5,2,1)
 },'r33')
 sculpt('bookworm-mouse','Bookworm Mouse','Always one chapter away from bedtime.',({mouse,glasses,block})=>{
  mouse(leaf);glasses()
  for(const s of sides){block(teal,s*7,22,14,15,14,3,1,0,0,-s*.29);block(cream,s*7,22,16,13,12,2,1,0,0,-s*.29)}
 },'r35')
 sculpt('hoodie-mouse','Hoodie Mouse','Cinnamon hood and warm striped kicks.',({mouse,block,rod})=>{
  mouse(orange);block(orange,0,61,-4,72,56,51,18)
  for(const s of sides)rod(cream,[s*5,32,12],[s*6,21,16],1.15)
 },'r36')
 sculpt('king-mouse','King Mouse','A rival crown in deep plum velvet.',({mouse,crown,star,tub})=>{
  mouse(purple);crown(81,-5);star(gold,0,24,14,6);tub(milk,0,30,0,17,15,5)
 },'r37')
 sculpt('chef-mouse','Chef Mouse','A whipped cream toque with double buttons.',({mouse,block,ball})=>{
  mouse(red);block(milk,-4,84,0,33,10,24,3,.08)
  for(let i=-1;i<=1;i++)ball(milk,-4+i*12,91-i*i*3,0,10,11,11)
  for(const y of [21,27])ball(cream,0,y,y===21?15:13,2.1)
 },'r38')
 sculpt('dj-mouse','DJ Mouse','Over-ear cans and a little vinyl single.',({mouse,band,ball})=>{
  mouse(purple);band(ink,0,60,1,35,2,0,0,0,pi)
  for(const s of sides)ball(purple,s*33,54,1,7,12,11)
  ball(ink,0,23,14,7,7,2);ball(gold,0,23,16,2)
 },'r42')
 sculpt('doctor-mouse','Doctor Mouse','A polished reflector for evening rounds.',({mouse,block,ball})=>{
  mouse(teal);block(navy,0,72,0,64,5,48,2)
  ball(stone,0,72,25,8,8,2);ball(snow,0,72,27,5,5,1)
  for(const i of [0,1])block(milk,0,23,14,4,12,3,1,i*pi/2)
 },'r45')
 sculpt('firefighter-mouse','Firefighter Mouse','A brass badge on a cherry-red helmet.',({mouse,cap,block,tub})=>{
  mouse(red);cap(red,red,78,gold);block(gold,0,82,26,10,11,3,1)
  tub(gold,0,19,0,16,16,3)
 },'r48')
 sculpt('skater-mouse','Skater Mouse','A tiny board with tangerine wheels.',({mouse,block,ball})=>{
  mouse(blue);block(orange,0,72,-4,56,12,47,5,.16)
  block(blue,22,24,11,13,42,4,2,-.16)
  for(const y of [11,36])for(const s of sides)ball(orange,22+s*6+(y-24)*.16,y,15,3)
 },'r54')
 sculpt('space-mouse','Space Mouse','A moonwalk in a silver flight suit.',({mouse,block,band,star})=>{
  mouse(stone);band(blue,0,61,0,42,2.6);block(blue,0,23,-15,26,23,12,4)
  star(orange,0,24,15,6)
 },'r61')

 series='Shop Local'
 sculpt('spritz','Spritz','Fresh paint in an old-fashioned apron.',({outfit,tub,eyes,block})=>{
  outfit(milk);tub(cream,0,57,0,27,27,48)
  for(const y of [34,76])tub(red,0,y,0,28,28,4)
  tub(gray,0,82,0,13,24,8);block(gold,0,90,0,16,10,14,2);block(ink,0,90,7,6,5,2)
  eyes(55,24,12,4,false);block(orange,3,71,26,5,11,3,1.5)
 },'spritz')
 sculpt('sal','Sal','A sharp tie and a pie in a red box.',({outfit,head,eyes,block,ball,tub})=>{
  outfit(ink);head();eyes()
  block(ink,0,74,-6,67,28,45,12);ball(ink,5,76,16,25,9,12,.15)
  for(const s of sides)ball(ink,s*6,48,25,7,3,3,-s*.29)
  tub(red,0,25,14,2,4,12);block(red,-19,20,13,22,6,22,1);block(milk,-19,20,13,23,2,23)
 },'pizza')
 sculpt('bea','Bea','A daily delivery with a daisy badge.',({outfit,head,eyes,cap,flower,glasses,block,rod})=>{
  outfit(milk);head();eyes();glasses();cap(teal,navy,80,null);flower(0,86,26)
  rod(brown,[-13,32,12],[15,17,15],2)
  block(tan,13,17,14,18,13,7,2);block(brown,13,20,17,18,6,3,1)
 },'mail')
 sculpt('mrs-bloom','Mrs. Bloom','A flower in her bun and a loaf for the walk home.',({outfit,head,eyes,glasses,ball,flower,block})=>{
  outfit(milk);head();eyes();glasses();ball(stone,0,75,-5,34,14,25)
  ball(milk,0,88,-8,18,12,14);flower(-19,74,18,milk,9)
  block(tan,20,15,12,17,17,10,2);ball(ochre,23,28,12,4,13,4,-.3)
 },'bloom')
 sculpt('coffee-cop','Coffee Cop','Two shots of espresso under a navy brim.',({outfit,tub,ball,eyes,cap})=>{
  outfit(sky,cream,navy);tub(cream,0,58,0,30,22,49);tub(blue,0,37,0,24,23,7)
  tub(brown,0,83,0,29,29,2);cap(navy,navy,82,gold);eyes(58,23,13,4,false)
  for(const s of sides)ball(ink,s*6,49,25,7,3,3,-s*.26)
 },'cop')
 sculpt('curator','Curator','Cat-eye frames and a dotted dress.',({outfit,head,eyes,glasses,ball,block})=>{
  outfit(milk);head();eyes();glasses()
  block(ink,0,71,-6,68,35,44,15);ball(ink,-8,74,18,22,9,11,.36)
  for(const s of sides){block(ink,s*24,65,25,15,3,3,1,s*.5);ball(gold,s*31,46,4,4)}
  for(let i=-1;i<=1;i++)ball([orange,red,teal][i+1],8*i,22+i*3,14,2)
 },'curator')
 sculpt('gus','Gus','Bubblegum curls and a tiny movie camera.',({outfit,head,eyes,glasses,cap,ball,block,tub})=>{
  outfit(teal,blush);head(pink);eyes();glasses();cap(ink,gold,76,pink)
  for(const s of sides)ball(pink,s*28,51,-4,9,12,16)
  block(navy,19,23,13,17,12,9,2);tub(sky,19,23,19,5,4,7,0,pi/2)
 },'gus')
 sculpt('fry-guys','Fry Guys','A rust-colored suit and a pocket full of fries.',({outfit,head,eyes,ball,block})=>{
  outfit(red);head();eyes();block(ink,0,74,-4,66,26,44,11)
  ball(ink,-4,78,15,25,10,10,-.15)
  for(const s of sides)ball(ink,s*6,48,25,7,3,3,-s*.35)
  block(ruby,19,17,12,15,13,8,2)
  for(let i=-1;i<=1;i++)block(gold,19+i*4,26-i*i,12,3,11,4,1,-i*.2)
 },'buyer')
 sculpt('ollie','Ollie','Skullcap and a black lightning board.',({outfit,head,eyes,beanie,block,ball,star})=>{
  outfit(cream);head();eyes();beanie(stone)
  block(ink,-23,24,12,14,44,5,2.5,.13);star(gold,-23,23,15,6)
  for(const y of [11,36])for(const s of sides)ball(cream,-23+s*6-(y-24)*.13,y,16,3)
 },'skater')
 sculpt('dee','Dee','A cherry shirt and gold headphones.',({outfit,head,eyes,beanie,ball,band})=>{
  outfit(milk,cream,ruby);head();eyes();beanie(milk);band(ink,0,58,0,35,2,0,0,0,pi)
  for(const s of sides){ball(gold,s*33,55,0,7,13,11);ball(red,s*4,23,14,4);ball(leaf,s*3,28,13,2,4,2,-s*.5)}
 },'dance')

 series='Schoolyard'
 sculpt('kit','Kit','A backwards cap and chalk-white stripes.',({outfit,head,eyes,block,ball,tub})=>{
  outfit(stone);head();eyes();ball(teal,0,75,-1,35,18,28)
  block(navy,0,72,0,68,6,53,3,.09);ball(teal,0,72,-26,30,3,12)
  for(const y of [20,26])tub(milk,0,y,0,16-(y-20)*.25,16.5-(y-20)*.25,2.5)
 },'kid')
 sculpt('curly-girl','Curly Girl','A daisy tucked between the curls.',({outfit,head,eyes,curls,flower,ball})=>{
  outfit(peach,cream,orange);head();eyes();curls();flower(-18,74,24,milk,8)
  for(const s of sides)for(let i=0;i<4;i++)ball(ink,s*30,66-i*9,-2,8)
 },'r1')
 sculpt('windy-hat','Windy Hat','A monocle and a tiny shoulder parrot.',({outfit,head,eyes,band,ball,tub})=>{
  outfit(teal);head();eyes();band(ochre,-14,56,26,9,1.2)
  for(const s of sides)ball(ink,s*5,47,25,6,2.5,3,s*.32)
  ball(leaf,24,27,10,6,10,6);ball(red,24,35,12,6);ball(ink,24,36,18,1.7);tub(gold,24,32,19,0,3,5,0,pi/2)
 },'r2')
 sculpt('striped-kid','Striped Kid','A double part and a handful of green frog.',({outfit,head,eyes,tub,ball})=>{
  outfit(milk,cream,teal);head();eyes()
  for(const s of sides){ball(ink,s*16,75,2,21,15,22,-s*.36);ball(leaf,19+s*4,25,11,3)}
  for(const y of [21,27])tub(red,0,y,0,16-(y-21)*.25,16.5-(y-21)*.25,2)
  ball(leaf,19,21,11,8,5,5)
 },'r4')
 sculpt('star-glasses','Star Glasses','The brightest shades in the schoolyard.',({outfit,head,curls,eyes,star})=>{
  outfit(milk,cream,purple);head();curls()
  for(const s of sides)star(gold,s*14,56,24,14)
  eyes(56,27,14,3,false);star(red,0,24,14,6)
 },'r6')
 sculpt('hoodie-kid','Hoodie Kid','Sea green from hood to pocket.',({outfit,head,block,ball,rod})=>{
  outfit(teal);head(teal);block(ink,0,55,17,48,36,24,12)
  for(const s of sides){ball(cream,s*12,55,29,3.8);rod(milk,[s*5,37,22],[s*5,25,15],1)}
  block(mint,0,20,15,16,6,3,1)
 },'r8')
 sculpt('princess','Princess','Gold crown, pink star and a flared bob.',({outfit,head,eyes,crown,block,star,ball})=>{
  outfit(milk,cream,pink);head();eyes();block(ink,0,60,-8,70,50,42,16)
  for(const s of sides){ball(ink,s*15,74,11,19,11,13,-s*.25);ball(ink,s*31,53,-4,10,10,15)}
  crown(82);star(pink,0,24,14,6)
 },'r9')
 sculpt('flower-dress','Flower Dress','Two daisies for picture day.',({outfit,head,eyes,flower,ball,block})=>{
  outfit(cream,cream,blue);head();eyes();block(ink,0,59,-11,68,65,37,15)
  ball(ink,8,76,12,23,10,12,-.3);flower(-17,75,17);flower(0,23,15,pink)
 },'r15')
 sculpt('skeleton','Skeleton','A red heart behind three painted ribs.',({outfit,head,eyes,block,ball})=>{
  outfit(ink,cream,gray);head();eyes(59,24,14,6,false);ball(ink,0,51,24,2)
  block(ink,0,44,24,20,1.5,2);for(const x of [-6,0,6])block(ink,x,44,24,1.5,6,2)
  for(const y of [20,24,28])block(cream,0,y,16-y*.12,15,2,4,1)
  ball(red,5,28,15,3)
 },'r16')
 sculpt('cowboy','Cowboy','A spiky haircut and a chestnut hobby horse.',({outfit,head,eyes,tub,rod,ball,block})=>{
  outfit(brown);head();eyes();block(ink,0,75,-4,64,26,43,12)
  for(let i=-3;i<=3;i++)tub(ink,i*9,81-i*i,5,.4,13,31,-i*.27)
  tub(red,0,32,0,19,14,6);rod(brown,[-19,4,11],[-19,35,11],1.8)
  ball(tan,-22,34,12,9,5,6,.35);ball(ink,-22,35,18,1.7);tub(tan,-18,40,11,0,3,9)
 },'r17')

 series='Snack Run'
 sculpt('cheese-slice','Cheese Slice','Fold it over for the walk down Fifth.',({outfit,block,eyes,ball,tub})=>{
  outfit(red,peach,gold);tub(gold,0,58,0,5,37,57,pi)
  block(ochre,0,84,0,81,11,42,5)
  for(const [x,y,z] of [[0,71,27],[-20,74,21],[18,74,22],[0,46,15]])ball(red,x,y,z,6,6,2,0,-.48,x/26)
  eyes(60,18,11,4,false)
 })
 sculpt('bagel','Everything Bagel','Poppy seeds, sesame and extra scallion spread.',({outfit,band,eyes,ball})=>{
  outfit(mint);band(ochre,0,61,0,21,13);band(cream,0,61,-5,21,13.5)
  eyes(60,11,20,4,false)
  for(let i=0;i<15;i++){const a=i*.19-1.3;ball(i%3?cream:ink,(21+i%4)*Math.sin(a),61+(21+i%4)*Math.cos(a),13,.8,1.65,.9,i)}
 })
 sculpt('berry-softie','Berry Softie','Soft serve with a cherry on top.',({outfit,ball,eyes,tub,rod})=>{
  outfit(ochre,cream,ruby);tub(peach,0,39,0,23,14,25)
  for(let i=0;i<4;i++)ball(i%2?blush:pink,i%2?-2:2,54+i*10,0,31-i*5,13,28-i*5,i%2?.09:-.13)
  eyes(56,27,12,4,false);ball(ruby,0,95,0,7);rod(leaf,[0,97,0],[5,108,0],1.45)
 })
 sculpt('bodega-apple','Bodega Apple','A leaf that points toward the fruit stand.',({outfit,ball,eyes,rod})=>{
  outfit(teal,cream,gold);for(const s of sides)ball(red,s*10,59,0,23,28,23,-s*.12)
  eyes(56,23,13,4,false);rod(brown,[0,78,0],[6,98,1],3);ball(leaf,-6,92,0,13,5,7,-.39)
 })
 sculpt('jax-junior','Jax Junior','A lucky lobster in a sailor suit.',({outfit,head,eyes,ball,rod})=>{
  outfit(navy,red,red);head(red);eyes(56,24,14,4,false)
  for(const s of sides){
   rod(red,[s*12,78,1],[s*20,98,2],1.4);ball(orange,s*20,98,2,3)
   rod(red,[s*18,18,1],[s*32,27,8],4)
   ball(red,s*35,29,8,7,12,7,-s*.32);ball(red,s*28,31,9,4,7,4,s*.35)
  }
 })
 sculpt('pickle','Dill Pickle','Pickled in a barrel on the Lower East Side.',({outfit,block,ball,eyes})=>{
  outfit(milk,leaf,teal);block(leaf,0,60,0,50,63,45,21,-.08)
  for(let i=0;i<10;i++){const a=i*.65;ball(lime,Math.cos(a)*21,60+Math.sin(a)*25,14,3)}
  eyes(57,22,12,4,false)
 })
 sculpt('waffles','Waffle Stack','Golden edges with one pat of butter.',({outfit,block,eyes})=>{
  outfit(brown,peach,red)
  for(const y of [39,57,75])block(ochre,0,y,0,62,17,44,5)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)block(peach,i*11,83,j*8,8,3,6,1)
  block(gold,0,87,0,22,6,19,2,0,0,.4);eyes(57,22)
 })
 sculpt('patty','Patty','The tallest sandwich on the menu.',({outfit,ball,eyes,tub,block})=>{
  outfit(red,peach,gold);tub(peach,0,44,0,31,28,19);eyes(45,27,12,4,false)
  tub(brown,0,58,0,33,33,10);block(gold,0,64,0,55,4,55,2,0,0,.45);tub(leaf,0,68,0,34,34,5)
  ball(peach,0,73,0,33,15,33)
  for(let i=0;i<9;i++)ball(milk,Math.sin(i*2.4)*18,85,Math.cos(i*2.4)*18,2,1.5,1)
 })
 sculpt('lemon-soda','Lemon Soda','A paper straw and a big squeeze of sunshine.',({outfit,tub,eyes,rod,ball})=>{
  outfit(teal,milk,teal);tub(gold,0,58,0,30,21,50);tub(milk,0,83,0,32,32,5)
  eyes(56,22,12,4,false);rod(red,[0,85,0],[8,99,0],3);ball(orange,-20,87,7,11,11,3);ball(gold,-20,87,10,9,9,1)
 })
 sculpt('bubblegum','Bubblegum','A pink bubble the size of the block.',({outfit,block,eyes,ball})=>{
  outfit(purple,blush,blue);block(pink,0,57,0,57,49,44,12)
  for(const s of sides)block(blush,s*32,57,0,13,25,24,4,-s*.4)
  eyes(60,22,14,4,false);ball(blush,2,46,29,12);ball(snow,-2,50,39,2)
 })

 series='City Limits'
 sculpt('yellow-cab','Yellow Cab','Two headlamps and a rooftop taxi light.',({outfit,block,eyes,ball})=>{
  outfit(ink,gold,gold);block(gold,0,49,0,75,32,44,9);block(gold,0,67,-2,56,28,36,8)
  block(navy,0,70,13,47,15,8,3);block(milk,0,84,0,20,7,10,2)
  eyes(50,22,22,5,false)
  for(const s of sides)for(const z of [-11,10])ball(ink,s*36,41,z,4,9,9)
 })
 sculpt('water-tower','Water Tower','Little wooden staves under a slate blue roof.',({feet,tub,rod,eyes})=>{
  feet(blue);for(const s of sides)rod(navy,[10*s,7,0],[17*s,38,0],4)
  tub(tan,0,55,0,27,26,44);for(const y of [36,44,67,76])tub(brown,0,y,0,28,28,3)
  tub(navy,0,86,0,1,33,19);eyes(55,23,12,4,false)
 })
 sculpt('hydrant','Hydrant','Ready for the first hot day of summer.',({feet,tub,ball,eyes,block})=>{
  feet();tub(red,0,43,0,21,16,65)
  for(const y of [14,36,74])tub(ruby,0,y,0,25,25,6)
  ball(red,0,78,0,21,15,21);block(gray,0,94,0,11,9,11,2)
  for(const s of sides)tub(red,s*22,46,0,11,11,19,pi/2)
  eyes(58,17,10,4,false)
 })
 sculpt('brownstone','Brownstone','Four steps up to a mint-green door.',({feet,block,eyes})=>{
  feet(tan);block(brown,0,48,0,57,76,43,4);block(tan,0,85,0,64,8,49,2)
  for(const s of sides)block(peach,s*13,61,21,17,23,3,1)
  eyes(61,23,13,5,false)
  block(teal,0,30,22,14,24,3);for(let i=0;i<4;i++)block(tan,0,10+i*3,34-3*i,20,4,6)
 })
 sculpt('subway','Local Train','A cherry route marker on a silver train.',({outfit,block,eyes,ball})=>{
  outfit(navy,gray,ink);block(stone,0,58,0,62,53,50,9)
  for(const s of sides)block(sky,s*14,59,25,23,22,3,1)
  eyes(57,26,14,4,false);ball(red,0,76,25,6,6,2);block(navy,0,40,25,60,5,4)
 })
 sculpt('little-liberty','Little Liberty','A green comic, bright sneakers and a lifted paint can.',({outfit,head,eyes,tub,rod,block})=>{
  outfit(teal,mint);head(mint);eyes(56,24,14,4,false);block(teal,0,48,25,9,1.7,1.5)
  tub(teal,0,78,0,32,31,7)
  for(let i=-3;i<=3;i++)tub(mint,i*11,86-i*i*1.8,0,0,5,23,-i*.38)
  rod(mint,[-17,20,3],[-38,44,9],4);tub(gold,-39,50,9,5,5,16);tub(red,-39,60,9,2,4,4)
  block(leaf,16,22,12,17,22,5,1,-.18)
 })
 sculpt('traffic-cone','Traffic Cone','A walking detour with safety stripes.',({outfit,block,tub,eyes})=>{
  outfit(navy,orange,orange);block(orange,0,34,0,68,8,56,4)
  tub(orange,0,65,0,7,31,58);tub(milk,0,68,0,16.5,20,9);tub(milk,0,85,0,10.2,13,7)
  eyes(51,22,11,4,false)
 })
 sculpt('blue-mailbox','Blue Mailbox','A letter for the next block over.',({outfit,block,eyes,rod})=>{
  outfit(navy,blue,blue);block(blue,0,58,0,56,59,45,15)
  block(navy,0,72,21,42,7,5,2);block(milk,-8,79,23,18,11,2,1,.24);eyes(53,22)
  for(const s of sides)rod(milk,[s*12,26,14],[0,19,16],1.3)
 })
 sculpt('wheelie-bin','Wheelie Bin','The friendliest lid on trash night.',({outfit,block,eyes,rod,ball})=>{
  outfit(teal,ink,teal);block(leaf,0,54,0,52,48,41,6);block(teal,0,79,1,61,8,48,3,.07)
  block(teal,0,85,0,25,7,10,2);eyes(54,20)
  for(const s of sides)ball(ink,s*24,34,-17,5,10,10)
 })
 sculpt('street-light','Street Light','Three colors, one very short commute.',({outfit,block,ball,eyes})=>{
  outfit(ink,gold,gold);block(gold,0,61,0,49,66,41,6);block(ink,0,61,21,40,59,4,2)
  for(const [i,c] of [mint,gold,red].entries())ball(c,0,i*18+43,23,9,9,4)
  for(const s of sides)ball(milk,s*13,61,23,6,7,3)
  eyes(61,26,13,3,false)
 })

 series='Bonus Round'
 sculpt('domino','Double Six','A lucky tile from the park table.',({outfit,block,ball,eyes})=>{
  outfit(red);block(ink,0,59,0,48,64,26,6)
  block(milk,0,58,13,42,2,1)
  for(const s of sides)for(const y of [35,43,51,68,76,84])ball(milk,s*11,y,13,3,3,1)
  for(const s of sides)ball(milk,s*11,76,13,6,6,2)
  eyes(76,15,11,3,false)
 })
 sculpt('rook','Rook','A castle on a checkerboard.',({outfit,tub,block,eyes})=>{
  outfit(navy);tub(cream,0,55,0,26,20,48);tub(tan,0,76,0,29,29,8)
  for(let i=0;i<8;i++)block(cream,23*Math.sin(i*.785),85,23*Math.cos(i*.785),11,12,10,1,0,0,i*.785)
  eyes(56,20,11,4,false)
 })
 sculpt('checkers','Checkers','Stacked high with a crown on top.',({outfit,tub,eyes,crown})=>{
  outfit(ink);for(let i=0;i<5;i++)tub(i%2?ruby:red,0,37+9*i,0,28,28,9)
  eyes(55,25,12,4,false);crown(76)
 })
 sculpt('soccer','Goal Getter','Caught the last shot before recess.',({outfit,ball,eyes})=>{
  outfit(leaf,cream,leaf);ball(milk,0,62,0,31)
  for(let i=0;i<6;i++)ball(ink,Math.cos(i*1.05)*25,62+Math.sin(i*1.05)*25,10,8)
  eyes(61,28,11,4,false)
 })
 sculpt('vinyl','Vinyl Spin','Playing both sides on the stoop.',({outfit,band,tub,eyes})=>{
  outfit(purple);tub(ink,0,61,0,34,34,14,0,pi/2);tub(pink,0,61,8,18,18,4,0,pi/2)
  for(const r of [22,26,30])band(navy,0,61,7,r,.8)
  eyes(61,10,9,3,false)
 })
 sculpt('cabinet','Hi Score','A tiny cabinet for a big winner.',({outfit,block,ball,eyes})=>{
  outfit(navy,cream,red);block(red,0,60,0,57,61,43,6);block(ink,0,61,21,49,39,7,3)
  for(const s of sides)ball(sky,s*12,61,24,6)
  eyes(61,29,12,3,false);block(gold,0,36,24,56,6,14,2)
  ball(red,-15,43,30,4)
 })
 sculpt('moon-hop','Moon Hop','A pocket moon from the pinball table.',({outfit,ball,eyes,star})=>{
  outfit(navy,cream,blue);ball(gold,0,61,0,32);eyes(58,29,12,4,false)
  for(const x of [-16,-3,17])ball(ochre,x,80,21,5,5,3)
  star(gold,0,24,14,6)
 })
 sculpt('track-star','Track Star','One last lap around the school.',({outfit,head,eyes,block,ball})=>{
  outfit(orange,cream,orange);head();eyes()
  block(red,0,72,0,67,8,50,4)
  for(const s of sides)ball(gold,s*33,60,0,6,19,14,0,-.65)
 })
 sculpt('pool-float','Pool Float','A candy stripe ring for the shallow end.',({outfit,head,eyes,band,ball,glasses})=>{
  outfit(blue);head();ball(sky,0,75,0,34,17,28);eyes();glasses(56,27,14,10,blue)
  band(red,0,19,0,22,7,0,pi/2);for(let i=0;i<4;i++)ball(milk,22*Math.sin(i*1.57),19,22*Math.cos(i*1.57),7.5)
 })
 sculpt('lucky-claw','Lucky Claw','Built to pull its own prize.',({outfit,block,eyes,rod,tub,ball})=>{
  outfit(ruby,gray,gold);block(gold,0,54,0,58,44,44,9);eyes(54,22);tub(gray,0,81,0,7,8,14)
  ball(red,0,88,0,7)
  for(const s of sides){
   rod(gray,[s*14,29,0],[s*32,20,7],3);rod(gray,[s*32,20,7],[s*26,10,11],3)
  }
 })

 globalThis.ScribbleToys={items,make}
})()
